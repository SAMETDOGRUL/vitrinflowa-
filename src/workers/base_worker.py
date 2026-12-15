import asyncio
import random
from abc import ABC, abstractmethod
from datetime import datetime
from pathlib import Path
from typing import Optional
from loguru import logger
from playwright.async_api import async_playwright, BrowserContext, Page
from playwright_stealth import stealth_async
from sqlalchemy import select

from src.config import settings
from src.db.models import PlatformListing, Product, ListingEvent
from src.db.session import get_db_session


class BaseMarketplaceWorker(ABC):
    def __init__(self, platform_name: str):
        self.platform_name = platform_name
        self.profile_dir = settings.STORAGE_PROFILES_DIR / platform_name
        self.profile_dir.mkdir(parents=True, exist_ok=True)
        self.context: Optional[BrowserContext] = None

    async def human_delay(self, min_ms: int = 800, max_ms: int = 2500):
        """Random delay to mimic human behavior."""
        ms = random.randint(min_ms, max_ms)
        await asyncio.sleep(ms / 1000.0)

    async def human_type(self, page: Page, selector: str, text: str):
        """Types text character by character with random intervals."""
        await page.click(selector)
        await self.human_delay(200, 500)
        for char in text:
            await page.keyboard.type(char)
            await asyncio.sleep(random.uniform(0.04, 0.12))
        await self.human_delay(300, 700)

    async def create_stealth_context(self, playwright_instance) -> BrowserContext:
        """Launches persistent context with stealth settings."""
        context = await playwright_instance.chromium.launch_persistent_context(
            user_data_dir=str(self.profile_dir),
            headless=settings.PLAYWRIGHT_HEADLESS,
            viewport={"width": 1280, "height": 800},
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
            locale="tr-TR",
            timezone_id="Europe/Istanbul",
            args=[
                "--disable-blink-features=AutomationControlled",
                "--no-sandbox",
                "--disable-dev-shm-usage"
            ]
        )
        return context

    async def claim_next_job(self) -> Optional[int]:
        """Claims next scheduled job with FOR UPDATE SKIP LOCKED pattern."""
        async with get_db_session() as session:
            stmt = (
                select(PlatformListing)
                .where(PlatformListing.platform == self.platform_name)
                .where(PlatformListing.state == "queued")
                .where(PlatformListing.scheduled_at <= datetime.utcnow())
                .order_by(PlatformListing.scheduled_at.asc())
                .limit(1)
                .with_for_update(skip_locked=True)
            )
            job = (await session.execute(stmt)).scalar_one_or_none()
            if not job:
                return None

            job.state = "publishing"
            job.locked_by = f"worker-{self.platform_name}"
            job.locked_at = datetime.utcnow()
            await session.flush()
            return job.id

    async def run_once(self) -> bool:
        """Processes one queued item."""
        job_id = await self.claim_next_job()
        if not job_id:
            return False

        logger.info(f"[{self.platform_name.upper()}] Claimed job #{job_id}. Starting publish process...")

        async with get_db_session() as session:
            stmt = select(PlatformListing).where(PlatformListing.id == job_id)
            listing = (await session.execute(stmt)).scalar_one()

            prod_stmt = select(Product).where(Product.id == listing.product_id)
            product = (await session.execute(prod_stmt)).scalar_one()

            try:
                external_id, external_url = await self.publish_listing(product, listing)

                listing.state = "published"
                listing.published_at = datetime.utcnow()
                listing.external_listing_id = external_id
                listing.external_url = external_url
                listing.locked_by = None

                event = ListingEvent(
                    product_id=product.id,
                    platform_listing_id=listing.id,
                    event_type="published_success",
                    payload={"url": external_url, "id": external_id}
                )
                session.add(event)
                logger.info(f"[{self.platform_name.upper()}] Successfully published listing #{listing.id}: {external_url}")
                return True

            except Exception as e:
                logger.error(f"[{self.platform_name.upper()}] Publish failed for listing #{listing.id}: {e}")
                listing.retry_count += 1
                listing.last_error_message = str(e)
                listing.locked_by = None

                if listing.retry_count < listing.max_retries:
                    listing.state = "queued"
                    listing.scheduled_at = datetime.utcnow() + random.randint(300, 600)  # retry after 5-10m
                else:
                    listing.state = "failed"

                event = ListingEvent(
                    product_id=product.id,
                    platform_listing_id=listing.id,
                    event_type="publish_error",
                    payload={"error": str(e), "retry": listing.retry_count}
                )
                session.add(event)
                return False

    @abstractmethod
    async def publish_listing(self, product: Product, listing: PlatformListing) -> tuple[str, str]:
        """Publishes item to the marketplace and returns (external_id, external_url)."""
        pass
