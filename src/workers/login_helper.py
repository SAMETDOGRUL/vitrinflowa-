"""
Tek seferlik Dolap / Gardrops oturum kaydetme aracı.

Kullanım:
    python -m src.workers.login_helper dolap
    python -m src.workers.login_helper gardrops
"""
from __future__ import annotations

import asyncio
import sys
from pathlib import Path

from playwright.async_api import async_playwright

PLATFORM_URLS = {
    "dolap": "https://dolap.com/giris",
    "gardrops": "https://www.gardrops.com/giris",
}


async def save_session(platform: str) -> None:
    if platform not in PLATFORM_URLS:
        print("Hata: Platform 'dolap' veya 'gardrops' olmalıdır.")
        sys.exit(1)

    profile_dir = Path("storage") / "profiles" / platform
    profile_dir.mkdir(parents=True, exist_ok=True)
    state_file = profile_dir / "storage_state.json"

    print(f"[{platform.upper()}] Tarayıcı açılıyor... Lütfen hesabınıza normal şekilde giriş yapın.")
    async with async_playwright() as p:
        context = await p.chromium.launch_persistent_context(
            user_data_dir=str(profile_dir / "browser_data"),
            headless=False,
            viewport={"width": 1280, "height": 860},
            locale="tr-TR",
        )
        page = context.pages[0] if context.pages else await context.new_page()
        await page.goto(PLATFORM_URLS[platform], wait_until="domcontentloaded")

        input(
            f"\n[{platform.upper()}] Giriş işlemini (SMS/şifre dahil) tamamladıktan sonra "
            "oturumu kaydetmek için ENTER tuşuna basın..."
        )
        await context.storage_state(path=str(state_file))
        await context.close()

    print(f"Başarılı! Oturum kaydedildi: {state_file}")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Kullanım: python -m src.workers.login_helper <dolap|gardrops>")
        sys.exit(1)
    asyncio.run(save_session(sys.argv[1].lower()))
