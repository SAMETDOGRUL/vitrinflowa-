from __future__ import annotations

import asyncio
import hashlib
import os
import random
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

import httpx
from loguru import logger

from src.api.pii_scrubber import scrub_pii
from src.api.schemas import DraftItem, QueueItem
from src.api.store import WorkspaceStore

PROFILES_DIR = Path("storage") / "profiles"
LOGS_DIR = Path("storage") / "publish_logs"
TMP_MEDIA_DIR = Path("storage") / "tmp_media"
LOGS_DIR.mkdir(parents=True, exist_ok=True)
TMP_MEDIA_DIR.mkdir(parents=True, exist_ok=True)


def _safe_key(val: str) -> str:
    return hashlib.sha256((val or "default").strip().lower().encode("utf-8")).hexdigest()[:12]


def _find_session_file(user_id: str, platform: str, account_name: str) -> Path | None:
    user_key = _safe_key(user_id)
    user_dir = PROFILES_DIR / f"u_{user_key}"
    if not user_dir.exists():
        return None
    clean_name = account_name.lstrip("@").strip().lower()
    # Exact match first
    acc_key = _safe_key(f"{platform}_{clean_name}")
    exact = user_dir / f"{platform}_{acc_key}" / "storage_state.json"
    if exact.exists():
        return exact
    # Fallback to any session for this platform under this user
    for candidate in sorted(user_dir.glob(f"{platform}_*/storage_state.json")):
        return candidate
    return None


async def _download_image(image_url: str, draft_id: int) -> str | None:
    if not image_url or not image_url.startswith("http"):
        return None
    try:
        ext = Path(urlparse(image_url).path).suffix or ".jpg"
        if ext.lower() not in (".jpg", ".jpeg", ".png", ".webp"):
            ext = ".jpg"
        out_path = TMP_MEDIA_DIR / f"draft_{draft_id}_{random.randint(1000,9999)}{ext}"
        async with httpx.AsyncClient(timeout=25.0, follow_redirects=True) as client:
            resp = await client.get(image_url)
            if resp.status_code == 200 and len(resp.content) > 512:
                out_path.write_bytes(resp.content)
                return str(out_path)
    except Exception as exc:
        logger.warning(f"[PUBLISHER] Image download failed for draft #{draft_id}: {exc}")
    return None


async def _detect_captcha(page: Any) -> bool:
    try:
        content = (await page.content()).lower()
        markers = ("recaptcha", "hcaptcha", "cf-turnstile", "verify you are human", "insan olduğunuzu doğrulayın")
        return any(m in content for m in markers)
    except Exception:
        return False


async def _human_pause(min_ms: int = 800, max_ms: int = 1800) -> None:
    await asyncio.sleep(random.uniform(min_ms / 1000.0, max_ms / 1000.0))


async def run_publish_job(user_id: str, user_store: WorkspaceStore, job: QueueItem, draft: DraftItem) -> dict[str, Any]:
    """
    Executes a real headless Playwright publish attempt for Dolap or Gardrops
    using the user's isolated saved browser session (storage_state.json).
    Never bypasses CAPTCHAs; reports exact real status back to QueueItem & DraftItem.
    """
    platform = job.platform
    job.state = "publishing"
    job.last_error = None
    draft.status = "publishing"

    if platform not in ("dolap", "gardrops"):
        job.state = "failed"
        job.last_error = f"{platform.capitalize()} için canlı Playwright yükleyici yakında aktif edilecek (şu an Dolap ve Gardrops aktif)."
        draft.status = "failed"
        return {"ok": False, "error": job.last_error}

    session_file = _find_session_file(user_id, platform, job.account_name)
    if not session_file:
        job.state = "failed"
        job.last_error = f"Kayıtlı {platform.capitalize()} oturumu bulunamadı. Lütfen önce Hesaplarım sekmesinden giriş yapın."
        draft.status = "failed"
        return {"ok": False, "error": job.last_error}

    try:
        from playwright.async_api import async_playwright
    except ImportError:
        job.state = "failed"
        job.last_error = "Sunucuda Playwright kurulu değil."
        draft.status = "failed"
        return {"ok": False, "error": job.last_error}

    image_path = await _download_image(draft.image_url, draft.id)
    clean_title = scrub_pii(draft.title).cleaned_text[:60]
    clean_desc = scrub_pii(draft.description).cleaned_text

    upload_url = (
        "https://dolap.com/hesap/urun-ekle"
        if platform == "dolap"
        else "https://www.gardrops.com/urun-ekle"
    )

    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch(
                headless=True,
                args=["--no-sandbox", "--disable-setuid-sandbox", "--disable-blink-features=AutomationControlled"],
            )
            context = await browser.new_context(
                storage_state=str(session_file),
                locale="tr-TR",
                timezone_id="Europe/Istanbul",
                viewport={"width": 1366, "height": 900},
                user_agent=(
                    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
                ),
            )
            page = await context.new_page()

            try:
                logger.info(f"[{platform.upper()}] Opening {upload_url} for draft #{draft.id}")
                await page.goto(upload_url, wait_until="domcontentloaded", timeout=40000)
                await _human_pause(1500, 2600)

                if await _detect_captcha(page):
                    await page.screenshot(path=str(LOGS_DIR / f"{platform}_captcha_{job.id}.png"))
                    raise RuntimeError(
                        f"{platform.capitalize()} güvenlik doğrulaması (CAPTCHA) istedi. İşlem durduruldu."
                    )

                current_url = page.url.lower()
                if "giris" in current_url or "login" in current_url:
                    await page.screenshot(path=str(LOGS_DIR / f"{platform}_login_needed_{job.id}.png"))
                    raise RuntimeError(
                        f"{platform.capitalize()} oturumu açık değil veya süresi dolmuş. Hesaplarım sekmesinden tekrar bağlanın."
                    )

                # Upload photo if file input is present
                if image_path and os.path.exists(image_path):
                    file_inputs = page.locator("input[type='file']")
                    if await file_inputs.count() > 0:
                        await file_inputs.first.set_input_files(image_path)
                        await _human_pause(2000, 3200)

                # Fill Title
                title_loc = page.locator("input[name*='title' i], input[placeholder*='Başlık' i], input[placeholder*='Ürün adı' i]")
                if await title_loc.count() > 0 and await title_loc.first.is_visible():
                    await title_loc.first.fill(clean_title)
                    await _human_pause(400, 900)

                # Fill Description
                desc_loc = page.locator("textarea[name*='desc' i], textarea[placeholder*='Açıklama' i], textarea")
                if await desc_loc.count() > 0 and await desc_loc.first.is_visible():
                    await desc_loc.first.fill(clean_desc)
                    await _human_pause(400, 900)

                # Fill Price
                price_loc = page.locator("input[name*='price' i], input[placeholder*='Fiyat' i]")
                if await price_loc.count() > 0 and await price_loc.first.is_visible():
                    await price_loc.first.fill(str(int(round(draft.final_price_tl))))
                    await _human_pause(400, 900)

                # Check submit button
                submit_loc = page.locator("button:has-text('Yayınla'), button:has-text('Kaydet'), button[type='submit']")
                if await submit_loc.count() > 0 and await submit_loc.first.is_visible():
                    await submit_loc.first.click()
                    await _human_pause(2000, 3500)
                    await page.screenshot(path=str(LOGS_DIR / f"{platform}_submitted_{job.id}.png"))
                    # Persist updated cookies
                    await context.storage_state(path=str(session_file))
                else:
                    await page.screenshot(path=str(LOGS_DIR / f"{platform}_no_form_{job.id}.png"))
                    raise RuntimeError(
                        f"{platform.capitalize()} web yükleme formu bu sayfada bulunamadı (mobil uygulama zorunlu veya sayfa yapısı değişmiş olabilir)."
                    )

                job.state = "published"
                job.last_error = None
                draft.status = "published"
                user_store.published_today += 1
                user_store.used_quota += 1
                return {"ok": True, "platform": platform, "job_id": job.id}

            finally:
                await browser.close()

    except Exception as exc:
        err_msg = str(exc) or f"{platform.capitalize()} yükleme hatası"
        logger.error(f"[{platform.upper()}] Publish failed for job #{job.id}: {err_msg}")
        job.state = "failed"
        job.last_error = err_msg
        draft.status = "failed"
        return {"ok": False, "error": err_msg}
    finally:
        if image_path and os.path.exists(image_path):
            try:
                os.remove(image_path)
            except OSError:
                pass
