from __future__ import annotations

import hashlib
import os
import re
from pathlib import Path
from typing import Any

from dotenv import load_dotenv
from telethon import TelegramClient
from telethon.errors import SessionPasswordNeededError

from .pii_scrubber import scrub_pii

load_dotenv()

SESSION_DIR = Path("storage") / "telegram_sessions"
SESSION_DIR.mkdir(parents=True, exist_ok=True)


def _safe_user_key(user_id: str) -> str:
    clean = (user_id or "default").strip().lower()
    if len(clean) == 16 and all(c in "0123456789abcdef" for c in clean):
        return clean
    return hashlib.sha256(clean.encode("utf-8")).hexdigest()[:16]


class TelegramUserbotService:
    """Multi-tenant MTProto (Telethon) manager: every user gets an isolated session & client."""

    def __init__(self) -> None:
        self._clients: dict[str, TelegramClient] = {}
        self._phone_code_hashes: dict[str, str] = {}
        self._phones: dict[str, str] = {}

    def _get_credentials(self) -> tuple[int, str]:
        load_dotenv(override=True)
        api_id_raw = (os.getenv("TELEGRAM_API_ID") or "").strip()
        api_hash = (os.getenv("TELEGRAM_API_HASH") or "").strip()
        if not api_id_raw or not api_hash:
            raise ValueError(
                "TELEGRAM_API_ID ve TELEGRAM_API_HASH .env dosyasında tanımlı değil."
            )
        return int(api_id_raw), api_hash

    async def _ensure_client(self, user_id: str) -> TelegramClient:
        key = _safe_user_key(user_id)
        if key not in self._clients:
            api_id, api_hash = self._get_credentials()
            session_path = str(SESSION_DIR / f"user_{key}")
            self._clients[key] = TelegramClient(session_path, api_id, api_hash)
        client = self._clients[key]
        if not client.is_connected():
            await client.connect()
        return client

    async def status(self, user_id: str) -> dict[str, Any]:
        try:
            client = await self._ensure_client(user_id)
            authorized = await client.is_user_authorized()
            me = await client.get_me() if authorized else None
            return {
                "configured": True,
                "authorized": authorized,
                "user": {
                    "id": me.id,
                    "first_name": me.first_name,
                    "username": me.username,
                    "phone": me.phone,
                }
                if me
                else None,
            }
        except ValueError as e:
            return {"configured": False, "authorized": False, "error": str(e)}
        except Exception as e:
            return {"configured": True, "authorized": False, "error": str(e)}

    async def send_code(self, user_id: str, phone: str) -> dict[str, Any]:
        key = _safe_user_key(user_id)
        client = await self._ensure_client(user_id)
        sent = await client.send_code_request(phone.strip())
        self._phones[key] = phone.strip()
        self._phone_code_hashes[key] = sent.phone_code_hash
        return {"status": "code_sent", "phone": self._phones[key]}

    async def verify_code(
        self, user_id: str, phone: str, code: str, password: str | None = None
    ) -> dict[str, Any]:
        key = _safe_user_key(user_id)
        client = await self._ensure_client(user_id)
        target_phone = (phone or self._phones.get(key, "")).strip()
        try:
            await client.sign_in(
                phone=target_phone,
                code=code.strip(),
                phone_code_hash=self._phone_code_hashes.get(key),
            )
        except SessionPasswordNeededError:
            if not password:
                return {"status": "2fa_required", "detail": "İki adımlı doğrulama şifresi gerekli."}
            await client.sign_in(password=password)
        me = await client.get_me()
        return {
            "status": "authorized",
            "user": {"id": me.id, "first_name": me.first_name, "username": me.username},
        }

    async def list_dialogs(self, user_id: str, limit: int = 80) -> list[dict[str, Any]]:
        client = await self._ensure_client(user_id)
        if not await client.is_user_authorized():
            raise PermissionError("Telegram hesabınız bağlı değil. Önce telefon ve kod ile giriş yapın.")
        dialogs = await client.get_dialogs(limit=limit)
        results: list[dict[str, Any]] = []
        for d in dialogs:
            if d.is_group or d.is_channel:
                entity = d.entity
                username = getattr(entity, "username", None)
                results.append(
                    {
                        "id": str(d.id),
                        "name": d.name or "İsimsiz Grup",
                        "username": f"@{username}" if username else "Özel / Davetli Grup",
                        "type": "channel" if d.is_channel else "group",
                        "unread_count": d.unread_count,
                        "active": True,
                    }
                )
        return results

    async def get_group_messages(self, user_id: str, chat_id: int, limit: int = 40) -> list[dict[str, Any]]:
        client = await self._ensure_client(user_id)
        if not await client.is_user_authorized():
            raise PermissionError("Telegram hesabınız bağlı değil.")
        messages = await client.get_messages(chat_id, limit=limit)
        items: list[dict[str, Any]] = []
        for msg in messages:
            if not msg.photo:
                continue
            text = (msg.message or "").strip()
            scrubbed = scrub_pii(text)
            clean_text = scrubbed["cleaned_text"]
            price_match = re.search(r"(\d{2,5})\s*(?:tl|₺)", text, flags=re.IGNORECASE)
            cost_tl = int(price_match.group(1)) if price_match else 0
            api_base = (
                os.getenv("RENDER_EXTERNAL_URL")
                or os.getenv("PUBLIC_API_URL")
                or "http://localhost:8000"
            ).rstrip("/")
            items.append(
                {
                    "id": msg.id,
                    "channel_name": str(chat_id),
                    "raw_text": clean_text or "(Fotoğraflı ürün — açıklama yok)",
                    "cost_tl": cost_tl,
                    "size": "M",
                    "has_photo": True,
                    "pii_cleaned": scrubbed["was_cleaned"],
                    "removed_entities": scrubbed["removed_entities"],
                    "image_url": f"{api_base}/api/v1/telegram/photo/{chat_id}/{msg.id}?u={_safe_user_key(user_id)}",
                    "imported": False,
                }
            )
        return items

    async def download_photo_bytes(self, user_id: str, chat_id: int, msg_id: int) -> bytes | None:
        client = await self._ensure_client(user_id)
        if not await client.is_user_authorized():
            return None
        msg = await client.get_messages(chat_id, ids=msg_id)
        if not msg or not msg.photo:
            return None
        return await client.download_media(msg, file=bytes)


userbot_service = TelegramUserbotService()
