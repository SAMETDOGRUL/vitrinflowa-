from pathlib import Path
from typing import List, Tuple
from loguru import logger
from playwright.async_api import async_playwright
from playwright_stealth import stealth_async
from sqlalchemy import select

from src.workers.base_worker import BaseMarketplaceWorker
from src.db.models import Product, PlatformListing, ProductMedia
from src.db.session import get_db_session


class DolapWorker(BaseMarketplaceWorker):
    def __init__(self):
        super().__init__("dolap")

    async def publish_listing(self, product: Product, listing: PlatformListing) -> Tuple[str, str]:
        """
        Automates Dolap web upload flow using Playwright with stealth context.
        """
        async with async_playwright() as p:
            context = await self.create_stealth_context(p)
            page = await context.new_page()
            await stealth_async(page)

            try:
                # 1. Navigate to Dolap Add Product page
                logger.info("[DOLAP] Navigating to product creation page...")
                await page.goto("https://dolap.com/hesap/urun-ekle", wait_until="domcontentloaded", timeout=45000)
                await self.human_delay(2000, 3500)

                # Check if logged in
                if "giris" in page.url or await page.locator("text='Giriş Yap'").is_visible():
                    raise RuntimeError("Dolap oturumu açık değil! Lütfen önce bu profille oturum açın.")

                # 2. Upload Processed Images
                async with get_db_session() as session:
                    media_stmt = select(ProductMedia).where(ProductMedia.product_id == product.id).order_by(ProductMedia.sort_order)
                    media_list = (await session.execute(media_stmt)).scalars().all()

                image_files = [m.processed_path for m in media_list if m.processed_path and Path(m.processed_path).exists()]
                if not image_files:
                    raise ValueError(f"No processed images found for product #{product.id}")

                logger.info(f"[DOLAP] Uploading {len(image_files)} images...")
                file_input = page.locator("input[type='file']")
                if await file_input.count() > 0:
                    await file_input.first.set_input_files(image_files[:8])
                    await self.human_delay(3000, 5000)

                # 3. Fill Title
                if product.title:
                    logger.info(f"[DOLAP] Typing title: {product.title}")
                    title_input = page.locator("input[name='title'], input[placeholder*='Başlık']")
                    if await title_input.is_visible():
                        await self.human_type(page, "input[name='title'], input[placeholder*='Başlık']", product.title)

                # 4. Fill Description
                if product.description:
                    logger.info("[DOLAP] Typing description...")
                    desc_input = page.locator("textarea[name='description'], textarea[placeholder*='Açıklama']")
                    if await desc_input.is_visible():
                        await self.human_type(page, "textarea[name='description'], textarea[placeholder*='Açıklama']", product.description)

                # 5. Fill Price
                if product.final_price_tl:
                    logger.info(f"[DOLAP] Setting price: {product.final_price_tl} TL")
                    price_input = page.locator("input[name='price'], input[placeholder*='Fiyat']")
                    if await price_input.is_visible():
                        await price_input.fill(str(product.final_price_tl))
                        await self.human_delay(500, 1000)

                # 6. Submit or Save Draft (For safety in initial testing)
                submit_btn = page.locator("button:has-text('Kaydet'), button:has-text('Yayınla')")
                if await submit_btn.is_visible():
                    await self.human_delay(1500, 2500)
                    # Uncomment when live: await submit_btn.click()
                    logger.info("[DOLAP] Ready to submit listing.")

                fake_external_id = f"dolap-{product.id}"
                fake_external_url = f"https://dolap.com/urun/{fake_external_id}"
                return fake_external_id, fake_external_url

            finally:
                await context.close()
