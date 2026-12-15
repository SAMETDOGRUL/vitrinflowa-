import hashlib
from pathlib import Path
from typing import List, Optional
from aiogram import F, Router
from aiogram.types import Message
from loguru import logger
from sqlalchemy import select

from src.config import settings
from src.db.models import Product, ProductMedia
from src.db.session import get_db_session
from src.media.processor import MediaProcessor
from src.ai_pipeline.enricher import AIEnricher
from src.telegram_bot.keyboards import get_approval_keyboard

router = Router(name="ingest_router")
ai_enricher = AIEnricher()


def format_preview_card(product: Product) -> str:
    """Formats Markdown preview card for Telegram."""
    lines = [
        f"🧥 <b>Taslak #{product.id}</b> — <i>Durum: Onay Bekliyor</i>",
        f"🏷️ <b>Başlık:</b> {product.title or 'Belirtilmedi'}",
        f"📂 <b>Kategori:</b> <code>{product.category_path or 'Belirtilmedi'}</code>",
        f"📏 <b>Beden:</b> {product.size_label or 'Belirtilmedi'} | 🎨 <b>Renk:</b> {product.color_label or 'Belirtilmedi'}",
        f"💎 <b>Durum:</b> {product.condition_label or 'Yeni Etiketli'} | 🏢 <b>Marka:</b> {product.brand or 'Belirtilmedi'}",
        f"💰 <b>Geliş:</b> {product.source_cost_tl or '?'} TL ➔ <b>Satış:</b> <u>{product.final_price_tl or '?'} TL</u>",
        "",
        "📝 <b>Açıklama:</b>",
        f"{product.description or 'Açıklama yok'}",
    ]

    if product.image_warnings:
        lines.append("")
        lines.append(f"⚠️ <b>Görsel Uyarıları:</b> {', '.join(product.image_warnings)}")

    if product.user_override_note:
        lines.append(f"📌 <b>Kullanıcı Notu:</b> <i>{product.user_override_note}</i>")

    return "\n".join(lines)


@router.message(F.photo)
async def handle_incoming_product(message: Message, album_messages: Optional[List[Message]] = None):
    """Handles forwarded product photos or albums."""
    all_messages = album_messages if album_messages else [message]
    first_msg = all_messages[0]

    # Combine captions
    captions = [m.caption for m in all_messages if m.caption]
    raw_text = captions[0] if captions else ""

    # Generate content fingerprint
    fingerprint = hashlib.sha256(
        f"{first_msg.chat.id}:{first_msg.message_id}:{raw_text}".encode()
    ).hexdigest()

    async with get_db_session() as session:
        # Check duplicate
        stmt = select(Product).where(Product.content_fingerprint == fingerprint)
        existing = (await session.execute(stmt)).scalar_one_or_none()
        if existing:
            await message.reply(f"ℹ️ Bu ürün daha önce işlenmiş (Taslak #{existing.id}).")
            return

        # Create Product record
        product = Product(
            source_chat_id=first_msg.chat.id,
            source_message_id=first_msg.message_id,
            telegram_group_id=first_msg.forward_from_chat.id if first_msg.forward_from_chat else None,
            media_group_id=first_msg.media_group_id,
            raw_text=raw_text,
            content_fingerprint=fingerprint,
            status="ai_processing"
        )
        session.add(product)
        await session.flush()

        # Download and process photos
        downloaded_paths: List[Path] = []
        for idx, msg in enumerate(all_messages):
            if not msg.photo:
                continue
            highest_res = msg.photo[-1]
            raw_path = settings.STORAGE_RAW_DIR / f"{product.id}_{idx}_{highest_res.file_id}.jpg"
            proc_path = settings.STORAGE_PROCESSED_DIR / f"{product.id}_{idx}.jpg"

            # Download
            file = await message.bot.get_file(highest_res.file_id)
            await message.bot.download_file(file.file_path, destination=raw_path)

            # Process with Pillow (1:1 square padding)
            MediaProcessor.process_image(raw_path, proc_path)
            downloaded_paths.append(proc_path)

            media_rec = ProductMedia(
                product_id=product.id,
                telegram_file_id=highest_res.file_id,
                sort_order=idx,
                raw_local_path=str(raw_path),
                processed_path=str(proc_path)
            )
            session.add(media_rec)

        await session.flush()

        # Send processing notification
        status_msg = await message.reply("⏳ Yapay zeka ürünü inceliyor ve pazaryerlerine hazırlıyor...")

        # Run AI Enrichment
        enrichment = await ai_enricher.enrich_listing(
            raw_text=raw_text,
            user_override_note="",
            image_paths=downloaded_paths
        )

        if enrichment:
            product.title = enrichment.title
            product.description = enrichment.description
            product.category_path = enrichment.category_path
            product.dolap_category_hint = enrichment.platform_mapping.dolap_category_hint
            product.gardrops_category_hint = enrichment.platform_mapping.gardrops_category_hint
            product.brand = enrichment.attributes.brand
            product.condition_label = enrichment.attributes.condition
            product.size_label = enrichment.attributes.size
            product.color_label = enrichment.attributes.color
            product.material_label = enrichment.attributes.material
            product.source_cost_tl = enrichment.pricing.source_cost_tl
            product.final_price_tl = enrichment.pricing.suggested_price_tl
            product.ai_raw_json = enrichment.model_dump()
            product.ai_confidence = enrichment.confidence_score
            product.missing_fields = enrichment.missing_fields
            product.image_warnings = enrichment.image_warnings
            product.status = "needs_review"
            target_platforms = enrichment.target_platforms
        else:
            product.title = "AI Ayrıştırma Hatası"
            product.status = "needs_review"
            target_platforms = ["dolap", "gardrops"]

        # Send Approval Card
        card_text = format_preview_card(product)
        kb = get_approval_keyboard(product.id, target_platforms)

        card_msg = await message.answer(card_text, reply_markup=kb, parse_mode="HTML")
        product.approval_chat_id = card_msg.chat.id
        product.approval_message_id = card_msg.message_id

        try:
            await status_msg.delete()
        except Exception:
            pass
