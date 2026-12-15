from aiogram.types import InlineKeyboardButton, InlineKeyboardMarkup


def get_approval_keyboard(product_id: int, target_platforms: list[str]) -> InlineKeyboardMarkup:
    """Builds inline action keyboard for listing approval card."""
    target_str = "+".join(p.capitalize() for p in target_platforms) if target_platforms else "Seçilmedi"

    keyboard = [
        [
            InlineKeyboardButton(text="✅ Kuyruğa Al & Onayla", callback_data=f"approve:{product_id}")
        ],
        [
            InlineKeyboardButton(text="➕ 50 TL", callback_data=f"price_mod:{product_id}:50"),
            InlineKeyboardButton(text="➖ 50 TL", callback_data=f"price_mod:{product_id}:-50"),
            InlineKeyboardButton(text="✏️ Fiyat", callback_data=f"price_custom:{product_id}")
        ],
        [
            InlineKeyboardButton(text=f"🔀 Hedef: {target_str}", callback_data=f"toggle_target:{product_id}"),
            InlineKeyboardButton(text="📝 Metin", callback_data=f"edit_text:{product_id}")
        ],
        [
            InlineKeyboardButton(text="❌ Atla / Reddet", callback_data=f"reject:{product_id}")
        ]
    ]
    return InlineKeyboardMarkup(inline_keyboard=keyboard)
