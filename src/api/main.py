from __future__ import annotations

import asyncio
import uuid
from datetime import datetime, timedelta, timezone
from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response

from .auth import create_access_token, hash_password, verify_password
from .schemas import (
    AuthResponse,
    BulkActionRequest,
    DraftCreateRequest,
    DraftItem,
    DraftUpdateRequest,
    LoginRequest,
    MarketplaceAccount,
    MarketplaceAccountCreate,
    PlanUpgradeRequest,
    PricingRule,
    QueueItem,
    RegisterRequest,
)
from .store import calculate_net_profit_price, get_store, store
from .telegram_userbot import userbot_service
from .marketplace_auth import marketplace_auth_service
from .pii_scrubber import scrub_pii
from .live_publisher import run_publish_job

app = FastAPI(
    title="VitrinFlow AI SaaS API",
    version="1.1.0",
    description="Multi-tenant Telegram -> AI -> Dolap & Gardrops SaaS API",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

PLAN_CATALOG = {
    "starter": {"name": "Ücretsiz", "price_tl": 0, "monthly_quota": 20, "max_accounts": 2},
    "pro": {"name": "Butik", "price_tl": 299, "monthly_quota": 1000, "max_accounts": 4},
    "scale": {"name": "Pro / Ajans", "price_tl": 799, "monthly_quota": 5000, "max_accounts": 10},
}


@app.get("/health")
async def health() -> dict:
    return {"status": "ok", "service": "vitrinflow-saas-api", "version": "1.2.0"}


@app.post("/api/v1/privacy/scrub")
async def privacy_scrub_text(payload: dict) -> dict:
    return scrub_pii(str(payload.get("text", "")))


import json
from pathlib import Path

USERS_FILE = Path("storage") / "users.json"
USERS_FILE.parent.mkdir(parents=True, exist_ok=True)


def _load_users() -> dict[str, dict]:
    if not USERS_FILE.exists():
        return {}
    try:
        return json.loads(USERS_FILE.read_text(encoding="utf-8"))
    except Exception:
        return {}


def _save_users(users: dict[str, dict]) -> None:
    USERS_FILE.write_text(json.dumps(users, ensure_ascii=False, indent=2), encoding="utf-8")


@app.post("/api/v1/auth/login", response_model=AuthResponse)
async def login(payload: LoginRequest) -> AuthResponse:
    email = payload.email.strip().lower()
    users = _load_users()
    user = users.get(email)
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(
            status_code=401,
            detail="E-posta veya şifre hatalı. Henüz hesabınız yoksa önce '14 Gün Ücretsiz Kayıt' sekmesinden hesap oluşturun.",
        )
    user_store = get_store(email)
    token = create_access_token({"sub": email, "org_id": user_store.org_id, "role": "owner"})
    return AuthResponse(
        access_token=token,
        user={"id": user["id"], "email": email, "full_name": user["full_name"], "role": "owner"},
        organization={"id": user_store.org_id, "name": user["workspace_name"], "plan": user_store.plan["name"]},
    )


@app.post("/api/v1/auth/register", response_model=AuthResponse)
async def register(payload: RegisterRequest) -> AuthResponse:
    email = payload.email.strip().lower()
    if len(payload.password) < 6:
        raise HTTPException(status_code=400, detail="Şifreniz en az 6 karakter olmalıdır.")
    users = _load_users()
    if email in users:
        raise HTTPException(status_code=409, detail="Bu e-posta adresi zaten kayıtlı. Lütfen Giriş Yap sekmesini kullanın.")
    user_id = f"usr_{uuid.uuid4().hex[:8]}"
    users[email] = {
        "id": user_id,
        "email": email,
        "full_name": payload.full_name.strip() or "Mağaza Yöneticisi",
        "workspace_name": payload.workspace_name.strip() or "Mağazam",
        "password_hash": hash_password(payload.password),
    }
    _save_users(users)
    user_store = get_store(email)
    token = create_access_token({"sub": email, "org_id": user_store.org_id, "role": "owner"})
    return AuthResponse(
        access_token=token,
        user={"id": user_id, "email": email, "full_name": users[email]["full_name"], "role": "owner"},
        organization={"id": user_store.org_id, "name": users[email]["workspace_name"], "plan": user_store.plan["name"]},
    )


@app.get("/api/v1/dashboard/summary")
async def get_dashboard_summary(x_user_id: str = Header(default="default")) -> dict:
    return get_store(x_user_id).summary()


@app.get("/api/v1/drafts")
async def list_drafts(status: str | None = None, x_user_id: str = Header(default="default")) -> list[dict]:
    items = get_store(x_user_id).drafts
    if status and status != "all":
        items = [d for d in items if d.status == status]
    return [d.model_dump(mode="json") for d in items]


@app.post("/api/v1/drafts")
async def create_draft(payload: DraftCreateRequest, x_user_id: str = Header(default="default")) -> dict:
    user_store = get_store(x_user_id)
    now = datetime.now(timezone.utc)
    next_id = max((d.id for d in user_store.drafts), default=1040) + 1
    clean_title = payload.raw_text.strip().capitalize()[:58]
    price = calculate_net_profit_price(payload.source_cost_tl, user_store.rule, "dolap")
    auto_approved = user_store.rule.auto_approve_enabled and 0.91 >= user_store.rule.auto_approve_min_confidence

    draft = DraftItem(
        id=next_id,
        organization_id=user_store.org_id,
        title=clean_title,
        description=f"{clean_title}. Özenle seçilmiş, temiz ve kullanıma hazır ürün. Beden: {payload.size_label or 'Standart'}.",
        category_path="Kadın > Giyim > Genel",
        brand="Butik / Belirtilmemiş",
        condition_label="Yeni Etiketli",
        size_label=payload.size_label,
        color_label="Belirtilmemiş",
        source_cost_tl=payload.source_cost_tl,
        final_price_tl=price,
        confidence_score=0.91,
        target_platforms=payload.target_platforms,
        status="queued" if auto_approved else "needs_review",
        image_url=payload.image_url,
        created_at=now,
    )
    user_store.drafts.insert(0, draft)
    user_store.plan["used_quota"] += 1

    if auto_approved:
        for idx, platform in enumerate(draft.target_platforms):
            acc = next((a for a in user_store.accounts if a.platform == platform), None)
            user_store.queue.insert(
                0,
                QueueItem(
                    id=len(user_store.queue) + 501,
                    draft_id=draft.id,
                    title=draft.title,
                    platform=platform,
                    account_name=acc.account_name if acc else f"@{platform}_magaza",
                    state="queued",
                    scheduled_at=now + timedelta(seconds=40 * (idx + 1)),
                ),
            )
    return draft.model_dump(mode="json")


@app.patch("/api/v1/drafts/{draft_id}")
async def update_draft(draft_id: int, payload: DraftUpdateRequest) -> dict:
    for draft in store.drafts:
        if draft.id == draft_id:
            if payload.title is not None:
                draft.title = payload.title
            if payload.description is not None:
                draft.description = payload.description
            if payload.final_price_tl is not None:
                draft.final_price_tl = payload.final_price_tl
            if payload.target_platforms is not None:
                draft.target_platforms = payload.target_platforms
            return draft.model_dump(mode="json")
    raise HTTPException(status_code=404, detail="Taslak bulunamadı")


@app.post("/api/v1/drafts/bulk-action")
async def bulk_action_drafts(
    payload: BulkActionRequest,
    x_user_id: str = Header(default="default"),
) -> dict:
    user_store = get_store(x_user_id)
    now = datetime.now(timezone.utc)
    updated = 0
    for draft in user_store.drafts:
        if draft.id in payload.draft_ids:
            if payload.action == "approve":
                draft.status = "queued"
                for idx, platform in enumerate(draft.target_platforms):
                    acc = next((a for a in user_store.accounts if a.platform == platform), None)
                    job = QueueItem(
                        id=len(user_store.queue) + 501,
                        draft_id=draft.id,
                        title=draft.title,
                        platform=platform,
                        account_name=acc.account_name if acc else f"@{platform}_magaza",
                        state="queued",
                        scheduled_at=now + timedelta(seconds=5 * (idx + 1)),
                    )
                    user_store.queue.insert(0, job)
                    # Dispatch real Playwright publisher in background on VDS
                    asyncio.create_task(run_publish_job(x_user_id, user_store, job, draft))
            else:
                draft.status = "rejected"
            updated += 1
    return {"updated": updated, "action": payload.action}


@app.get("/api/v1/accounts")
async def list_accounts(x_user_id: str = Header(default="default")) -> dict:
    user_store = get_store(x_user_id)
    return {
        "telegram": {
            "connected": user_store.telegram_connected,
            "channel_name": user_store.telegram_channel_name,
            "pairing_code": user_store.pairing_code,
            "bot_username": "@VitrinFlowBOT",
        },
        "marketplace_accounts": [a.model_dump(mode="json") for a in user_store.accounts],
    }


@app.post("/api/v1/accounts")
async def create_account(payload: MarketplaceAccountCreate, x_user_id: str = Header(default="default")) -> dict:
    user_store = get_store(x_user_id)
    acc = MarketplaceAccount(
        id=f"acc_{payload.platform}_{uuid.uuid4().hex[:6]}",
        organization_id=user_store.org_id,
        platform=payload.platform,
        account_name=payload.account_name if payload.account_name.startswith("@") else f"@{payload.account_name}",
        status="connected",
        proxy_label=payload.proxy_label,
        daily_published=0,
        daily_limit=payload.daily_limit,
        last_sync_at=datetime.now(timezone.utc),
    )
    user_store.accounts.append(acc)
    return acc.model_dump(mode="json")


@app.post("/api/v1/accounts/connect-login")
async def connect_account_login(payload: dict, x_user_id: str = Header(default="default")) -> dict:
    platform = str(payload.get("platform", "dolap")).lower()
    username = str(payload.get("username", "")).strip()
    password = str(payload.get("password", "")).strip()
    daily_limit = int(payload.get("daily_limit", 50))
    if platform not in ("dolap", "gardrops", "zebramo", "modacruz", "bebecruz") or not username or not password:
        raise HTTPException(status_code=400, detail="Pazaryeri, kullanıcı adı ve şifre zorunludur.")

    result = await marketplace_auth_service.connect_with_credentials(
        user_id=x_user_id,
        platform=platform,
        username=username,
        password=password,
    )
    user_store = get_store(x_user_id)
    acc = MarketplaceAccount(
        id=f"acc_{platform}_{uuid.uuid4().hex[:6]}",
        organization_id=user_store.org_id,
        platform=platform,  # type: ignore[arg-type]
        account_name=username if username.startswith("@") else f"@{username}",
        status=result["status"],  # type: ignore[arg-type]
        proxy_label="TR-Vulut-VDS",
        daily_published=0,
        daily_limit=daily_limit,
        last_sync_at=datetime.now(timezone.utc),
    )
    user_store.accounts.append(acc)
    return {
        "status": result["status"],
        "detail": result.get("detail"),
        "account": acc.model_dump(mode="json"),
    }


@app.post("/api/v1/accounts/verify-otp")
async def verify_account_otp(payload: dict, x_user_id: str = Header(default="default")) -> dict:
    account_id = str(payload.get("account_id", "")).strip()
    otp_code = str(payload.get("otp_code", "")).strip()
    try:
        return await marketplace_auth_service.verify_otp(x_user_id, account_id, otp_code)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/api/v1/accounts/{account_id}/toggle-pause")
async def toggle_account_pause(account_id: str, x_user_id: str = Header(default="default")) -> dict:
    for acc in get_store(x_user_id).accounts:
        if acc.id == account_id:
            acc.status = "paused" if acc.status == "connected" else "connected"
            return acc.model_dump(mode="json")
    raise HTTPException(status_code=404, detail="Hesap bulunamadı")


@app.delete("/api/v1/accounts/{account_id}")
async def delete_account(account_id: str, x_user_id: str = Header(default="default")) -> dict:
    user_store = get_store(x_user_id)
    before = len(user_store.accounts)
    user_store.accounts = [a for a in user_store.accounts if a.id != account_id]
    if len(user_store.accounts) == before:
        raise HTTPException(status_code=404, detail="Hesap bulunamadı")
    return {"deleted": account_id}


@app.get("/api/v1/queue")
async def list_queue(x_user_id: str = Header(default="default")) -> list[dict]:
    return [q.model_dump(mode="json") for q in get_store(x_user_id).queue]


@app.post("/api/v1/queue/{job_id}/retry")
async def retry_queue_job(job_id: int, x_user_id: str = Header(default="default")) -> dict:
    user_store = get_store(x_user_id)
    for job in user_store.queue:
        if job.id == job_id:
            job.state = "queued"
            job.retry_count += 1
            job.last_error = None
            job.scheduled_at = datetime.now(timezone.utc) + timedelta(seconds=5)
            draft = next((d for d in user_store.drafts if d.id == job.draft_id), None)
            if draft:
                asyncio.create_task(run_publish_job(x_user_id, user_store, job, draft))
            return job.model_dump(mode="json")
    raise HTTPException(status_code=404, detail="Kuyruk işi bulunamadı")


@app.post("/api/v1/queue/pause-all")
async def pause_all_queue(x_user_id: str = Header(default="default")) -> dict:
    user_store = get_store(x_user_id)
    for acc in user_store.accounts:
        if acc.status == "connected":
            acc.status = "paused"
    for job in user_store.queue:
        if job.state == "queued":
            job.state = "paused"
    return {"status": "paused"}


@app.post("/api/v1/queue/resume-all")
async def resume_all_queue(x_user_id: str = Header(default="default")) -> dict:
    user_store = get_store(x_user_id)
    for acc in user_store.accounts:
        if acc.status == "paused":
            acc.status = "connected"
    for job in user_store.queue:
        if job.state == "paused":
            job.state = "queued"
    return {"status": "resumed"}


@app.get("/api/v1/rules")
async def get_rules() -> dict:
    return store.rule.model_dump(mode="json")


@app.put("/api/v1/rules")
async def update_rules(payload: PricingRule) -> dict:
    store.rule = payload
    return store.rule.model_dump(mode="json")


@app.get("/api/v1/rules/preview")
async def preview_pricing(cost_tl: float = 380.0) -> dict:
    return {
        "cost_tl": cost_tl,
        "dolap_price_tl": calculate_net_profit_price(cost_tl, store.rule, "dolap"),
        "gardrops_price_tl": calculate_net_profit_price(cost_tl, store.rule, "gardrops"),
    }


@app.post("/api/v1/billing/upgrade")
async def upgrade_plan(payload: PlanUpgradeRequest) -> dict:
    plan = PLAN_CATALOG[payload.plan_code]
    store.plan.update(plan)
    return {"status": "upgraded", "plan": store.plan}


# ==============================================================================
# Telegram MTProto (Telethon) — Per-User Isolated Wholesale Group Access
# ==============================================================================
@app.get("/api/v1/telegram/status")
async def telegram_userbot_status(x_user_id: str = Header(default="default")) -> dict:
    return await userbot_service.status(x_user_id)


@app.post("/api/v1/telegram/send-code")
async def telegram_send_code(payload: dict, x_user_id: str = Header(default="default")) -> dict:
    phone = str(payload.get("phone", "")).strip()
    if not phone:
        raise HTTPException(status_code=400, detail="Telefon numarası gerekli (ör. +905XXXXXXXXX)")
    try:
        return await userbot_service.send_code(x_user_id, phone)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/api/v1/telegram/verify-code")
async def telegram_verify_code(payload: dict, x_user_id: str = Header(default="default")) -> dict:
    phone = str(payload.get("phone", "")).strip()
    code = str(payload.get("code", "")).strip()
    password = payload.get("password")
    if not code:
        raise HTTPException(status_code=400, detail="Telegram'a gelen 5 haneli kod gerekli.")
    try:
        return await userbot_service.verify_code(x_user_id, phone, code, password)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/api/v1/telegram/dialogs")
async def telegram_list_dialogs(x_user_id: str = Header(default="default")) -> list[dict]:
    try:
        return await userbot_service.list_dialogs(x_user_id)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/api/v1/telegram/messages/{chat_id}")
async def telegram_group_messages(chat_id: int, x_user_id: str = Header(default="default")) -> list[dict]:
    try:
        return await userbot_service.get_group_messages(x_user_id, chat_id)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/api/v1/telegram/photo/{chat_id}/{msg_id}")
async def telegram_message_photo(
    chat_id: int, msg_id: int, u: str = "default", x_user_id: str = Header(default="")
) -> Response:
    uid = x_user_id or u
    data = await userbot_service.download_photo_bytes(uid, chat_id, msg_id)
    if not data:
        raise HTTPException(status_code=404, detail="Fotoğraf bulunamadı")
    return Response(
        content=data,
        media_type="image/jpeg",
        headers={"Cache-Control": "public, max-age=3600"},
    )
