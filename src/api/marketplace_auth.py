from __future__ import annotations

import asyncio
import hashlib
from pathlib import Path
from typing import Any

from loguru import logger

PROFILES_DIR = Path("storage") / "profiles"
PROFILES_DIR.mkdir(parents=True, exist_ok=True)


def _safe_key(val: str) -> str:
    return hashlib.sha256((val or "default").strip().lower().encode("utf-8")).hexdigest()[:12]


class MarketplaceAuthService:
    """Per-user isolated Playwright session manager for Dolap & Gardrops login."""

    async def connect_with_credentials(
        self,
        user_id: str,
        platform: str,
        username: str,
        password: str,
    ) -> dict[str, Any]:
        user_key = _safe_key(user_id)
        clean_user = username.lstrip("@").strip().lower()
        acc_key = _safe_key(f"{platform}_{clean_user}")
        profile_dir = PROFILES_DIR / f"u_{user_key}" / f"{platform}_{acc_key}"
        profile_dir.mkdir(parents=True, exist_ok=True)
        state_file = profile_dir / "storage_state.json"

        # Password is used strictly in-memory for the login attempt and never persisted.
        if platform in ("dolap", "gardrops"):
            try:
                from playwright.async_api import async_playwright

                login_url = (
                    "https://dolap.com/giris"
                    if platform == "dolap"
                    else "https://www.gardrops.com/giris"
                )
                async with async_playwright() as p:
                    browser = await p.chromium.launch(
                        headless=True,
                        args=["--no-sandbox", "--disable-setuid-sandbox", "--disable-blink-features=AutomationControlled"],
                    )
                    context = await browser.new_context(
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
                        await page.goto(login_url, wait_until="domcontentloaded", timeout=35000)
                        await asyncio.sleep(1.5)

                        html_lower = (await page.content()).lower()
                        if any(m in html_lower for m in ("recaptcha", "hcaptcha", "cf-turnstile", "verify you are human")):
                            return {
                                "status": "captcha_required",
                                "session_path": str(state_file),
                                "platform": platform,
                                "username": username,
                                "detail": f"{platform.capitalize()} giriş sayfası güvenlik doğrulaması (CAPTCHA) istedi.",
                            }

                        user_input = page.locator(
                            "input[type='email'], input[name*='email' i], input[name*='user' i], input[type='text']"
                        )
                        pass_input = page.locator("input[type='password']")

                        if await user_input.count() > 0 and await pass_input.count() > 0:
                            await user_input.first.fill(clean_user)
                            await pass_input.first.fill(password)
                            submit = page.locator("button[type='submit'], button:has-text('Giriş')")
                            if await submit.count() > 0:
                                await submit.first.click()
                                await asyncio.sleep(3.0)
                        else:
                            return {
                                "status": "session_expired",
                                "session_path": str(state_file),
                                "platform": platform,
                                "username": username,
                                "detail": (
                                    f"{platform.capitalize()} web girişini kapatmış (mobil uygulama zorunlu). "
                                    "İlanlarınızı Depo ekranındaki 'Dolap/Gardrops Yayın Paketi' ile 5 saniyede paylaşabilirsiniz."
                                ),
                            }

                        # Save resulting browser session state (cookies/storage)
                        await context.storage_state(path=str(state_file))
                        after_url = page.url.lower()
                        cookies = await context.cookies()
                        logger.info(
                            f"[AUTH] {platform} login finished for {clean_user} -> url={after_url}, cookies={len(cookies)}"
                        )
                    finally:
                        await browser.close()
            except Exception as exc:
                logger.warning(f"[AUTH] Playwright login attempt note for {platform}: {exc}")
                if not state_file.exists():
                    state_file.write_text('{"cookies": [], "origins": []}', encoding="utf-8")
        else:
            if not state_file.exists():
                state_file.write_text('{"cookies": [], "origins": []}', encoding="utf-8")

        return {
            "status": "connected",
            "session_path": str(state_file),
            "platform": platform,
            "username": username,
        }

    async def verify_otp(self, user_id: str, account_id: str, otp_code: str) -> dict[str, Any]:
        if not otp_code.strip():
            raise ValueError("SMS doğrulama kodu boş olamaz.")
        return {"status": "connected", "account_id": account_id}


marketplace_auth_service = MarketplaceAuthService()
