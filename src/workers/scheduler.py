import argparse
import asyncio
import sys
from loguru import logger
from playwright.async_api import async_playwright

from src.config import settings
from src.workers.dolap_worker import DolapWorker
from src.workers.gardrops_worker import GardropsWorker


async def run_worker_loop():
    """Continuously polls the queue and runs workers when scheduled_at <= NOW()."""
    logger.info("Starting Queue Scheduler for Dolap & Gardrops...")
    dolap_worker = DolapWorker()
    gardrops_worker = GardropsWorker()

    while True:
        try:
            # Check Dolap queue
            dolap_processed = await dolap_worker.run_once()

            # Check Gardrops queue
            gardrops_processed = await gardrops_worker.run_once()

            # If no work was done, wait 15 seconds before next poll
            if not dolap_processed and not gardrops_processed:
                await asyncio.sleep(15)
            else:
                # Brief pause between executions
                await asyncio.sleep(5)

        except (KeyboardInterrupt, SystemExit):
            logger.info("Worker scheduler stopped.")
            break
        except Exception as e:
            logger.error(f"Unexpected error in scheduler loop: {e}")
            await asyncio.sleep(10)


async def open_login_browser(platform: str):
    """
    Opens a visible browser with the persistent profile so the user can log in manually once.
    """
    profile_dir = settings.STORAGE_PROFILES_DIR / platform
    profile_dir.mkdir(parents=True, exist_ok=True)

    url = "https://dolap.com/giris" if platform == "dolap" else "https://www.gardrops.com/login"
    logger.info(f"Opening visible browser for {platform.upper()} login at: {url}")
    logger.info(f"Using profile directory: {profile_dir}")
    logger.info("Please log in manually inside the browser window. Once logged in, close the browser or press Ctrl+C here.")

    async with async_playwright() as p:
        context = await p.chromium.launch_persistent_context(
            user_data_dir=str(profile_dir),
            headless=False,
            viewport={"width": 1280, "height": 800},
            locale="tr-TR"
        )
        page = await context.new_page()
        await page.goto(url)

        # Wait indefinitely until browser closed by user
        try:
            await page.wait_for_timeout(3600000)  # 1 hour
        except Exception:
            pass
        finally:
            await context.close()
            logger.info(f"Profile saved for {platform.upper()}!")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Marketplace Worker & Login Helper")
    parser.add_argument("--login", choices=["dolap", "gardrops"], help="Open browser to log in to specified platform")
    args = parser.parse_args()

    if args.login:
        asyncio.run(open_login_browser(args.login))
    else:
        asyncio.run(run_worker_loop())
