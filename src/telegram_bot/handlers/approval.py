from datetime import datetime, timedelta
import random
from aiogram import F, Router
from aiogram.types import CallbackQuery
from loguru import logger
from sqlalchemy import select, func

from src.config import settings
from src.db.models import Product, PlatformListing, ListingEvent
from src.db.session import get_db_session
from src.telegram_bot.keyboards import get_approval_keyboard
from src.telegram_bot.handlers.ingest import format_preview_card

router = Router(name="approval_router")


@router.callback_query(F.data.startswith("approve:"))
async def handle_approve(callback: CallbackQuery):
    product_id = int(callback.data.split(":")[1])

    async with get_db_session() as session:
        stmt = select(Product).where(Product.id == product_id)
        product = (await session.execute(stmt)).scalar_one_or_none()

        if not product:
            await callback.answer("❌ Ürün bulunamadı!", show_alert=True)
            return

        product.status = "approved"

        # Determine target platforms from ai_raw_json or default both
        target_platforms = ["dolap", "gardrops"]
        if product.ai_raw_json and "target_platforms" in product.ai_raw_json:
            target_platforms = product.ai_raw_json["target_platforms"]

        # Calculate scheduled_at with jitter
        for platform in target_platforms:
            # Check last scheduled item in queue
            last_q_stmt = (
                select(func.max(PlatformListing.scheduled_at))
                .where(PlatformListing.platform == platform)
                .where(PlatformListing.state == "queued")
            )
            last_scheduled = (await session.execute(last_q_stmt)).scalar()

            base_time = last_scheduled if (last_scheduled and last_scheduled > datetime.utcnow()) else datetime.utcnow()
            jitter_seconds = random.randint(
                settings.WORKER_JITTER_MIN_SECONDS,
                settings.WORKER_JITTER_MAX_SECONDS
            )
            scheduled_at = base_time + timedelta(seconds=jitter_seconds)

            # Insert or update listing
            listing_stmt = select(PlatformListing).where(
                PlatformListing.product_id == product.id,
                PlatformListing.platform == platform
            )
            listing = (await session.execute(listing_stmt)).scalar_one_or_none()

            if not listing:
                listing = PlatformListing(
                    product_id=product.id,
                    platform=platform,
                    state="queued",
                    scheduled_at=scheduled_at
                )
                session.add(listing)
            else:
                listing.state = "queued"
                listing.scheduled_at = scheduled_at

            # Add event log
            event = ListingEvent(
                product_id=product.id,
                platform_listing_id=listing.id,
                event_type="queued",
                payload={"scheduled_at": scheduled_at.isoformat(), "jitter_seconds": jitter_seconds}
            )
            session.add(event)

        await session.flush()

        # Update card text
        updated_text = (
            f"✅ <b>Kuyruğa Alındı!</b> (Taslak #{product.id})\n"
            f"🎯 <b>Hedef:</b> {', '.join(target_platforms).upper()}\n"
            f"💰 <b>Onaylanan Satış:</b> {product.final_price_tl} TL\n\n"
            f"⏳ İlanlar ban riskine karşı aralıklı olarak otomatik yüklenecektir."
        )

        try:
            await callback.message.edit_text(updated_text, parse_mode="HTML")
            await callback.answer("İlan başarıyla kuyruğa alındı!")
        except Exception as e:
            logger.warning(f"Failed to edit message: {e}")


@router.callback_query(F.data.startswith("price_mod:"))
async def handle_price_mod(callback: CallbackQuery):
    _, pid_str, delta_str = callback.data.split(":")
    product_id = int(pid_str)
    delta = int(delta_str)

    async with get_db_session() as session:
        stmt = select(Product).where(Product.id == product_id)
        product = (await session.execute(stmt)).scalar_one_or_none()

        if not product or product.final_price_tl is None:
            await callback.answer("Fiyat güncellenemedi!", show_alert=True)
            return

        new_price = max(10, product.final_price_tl + delta)
        product.final_price_tl = new_price

        target_platforms = ["dolap", "gardrops"]
        if product.ai_raw_json and "target_platforms" in product.ai_raw_json:
            target_platforms = product.ai_raw_json["target_platforms"]

        new_card_text = format_preview_card(product)
        kb = get_approval_keyboard(product.id, target_platforms)

        try:
            await callback.message.edit_text(new_card_text, reply_markup=kb, parse_mode="HTML")
            await callback.answer(f"Fiyat güncellendi: {new_price} TL")
        except Exception:
            await callback.answer()


@router.callback_query(F.data.startswith("toggle_target:"))
async def handle_toggle_target(callback: CallbackQuery):
    product_id = int(callback.data.split(":")[1])

    async with get_db_session() as session:
        stmt = select(Product).where(Product.id == product_id)
        product = (await session.execute(stmt)).scalar_one_or_none()

        if not product:
            await callback.answer("Ürün bulunamadı!", show_alert=True)
            return

        targets = product.ai_raw_json.get("target_platforms", ["dolap", "gardrops"]) if product.ai_raw_json else ["dolap", "gardrops"]

        # Cycle: both -> dolap -> gardrops -> both
        if "dolap" in targets and "gardrops" in targets:
            new_targets = ["dolap"]
        elif "dolap" in targets:
            new_targets = ["gardrops"]
        else:
            new_targets = ["dolap", "gardrops"]

        if not product.ai_raw_json:
            product.ai_raw_json = {}
        product.ai_raw_json["target_platforms"] = new_targets

        kb = get_approval_keyboard(product.id, new_targets)
        try:
            await callback.message.edit_reply_markup(reply_markup=kb)
            await callback.answer(f"Hedef: {' + '.join(new_targets).upper()}")
        except Exception:
            await callback.answer()


@router.callback_query(F.data.startswith("reject:"))
async def handle_reject(callback: CallbackQuery):
    product_id = int(callback.data.split(":")[1])

    async with get_db_session() as session:
        stmt = select(Product).where(Product.id == product_id)
        product = (await session.execute(stmt)).scalar_one_or_none()

        if product:
            product.status = "rejected"
            await session.flush()

        try:
            await callback.message.edit_text(
                f"❌ <b>Taslak #{product_id} Reddedildi / Atlandı.</b>",
                parse_mode="HTML"
            )
            await callback.answer("Ürün atlandı.")
        except Exception:
            pass
