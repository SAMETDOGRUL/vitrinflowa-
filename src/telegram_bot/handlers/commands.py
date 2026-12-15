from aiogram import Router
from aiogram.filters import Command
from aiogram.types import Message
from sqlalchemy import select, func

from src.config import settings
from src.db.models import PlatformListing, Product
from src.db.session import get_db_session

router = Router(name="commands_router")


@router.message(Command("start"))
@router.message(Command("yardim"))
async def cmd_start(message: Message):
    text = (
        "👋 <b>Otomatik İlan Yükleme Botuna Hoş Geldiniz!</b>\n\n"
        "<b>Nasıl Kullanılır?</b>\n"
        "1. Kaynak kanallardan/gruplardan beğendiğiniz ürünleri bu bota veya belirlediğiniz Seçim Kanalına iletin (Forward).\n"
        "2. İletirken isterseniz nota <i>'fiyat +150', 'sadece M beden', 'sadece dolap'</i> gibi komutlar ekleyebilirsiniz.\n"
        "3. Yapay zeka ilanı hazırlar ve onay kartı sunar. Onayladığınızda sistem sıraya alır ve otomatik yükler.\n\n"
        "<b>Komutlar:</b>\n"
        "• /kuyruk - Yükleme kuyruğunu ve istatistikleri listeler\n"
        "• /duraklat - Yükleme işçilerini geçici olarak durdurur\n"
        "• /devam - Yükleme işçilerini tekrar başlatır\n"
        "• /fiyat_kurali - Varsayılan kâr oranlarını gösterir"
    )
    await message.answer(text, parse_mode="HTML")


@router.message(Command("kuyruk"))
async def cmd_kuyruk(message: Message):
    async with get_db_session() as session:
        # Count listings by state and platform
        stmt = (
            select(
                PlatformListing.platform,
                PlatformListing.state,
                func.count(PlatformListing.id)
            )
            .group_by(PlatformListing.platform, PlatformListing.state)
        )
        results = (await session.execute(stmt)).all()

        counts = {"dolap": {}, "gardrops": {}}
        for platform, state, count in results:
            if platform in counts:
                counts[platform][state] = count

        dolap_q = counts["dolap"].get("queued", 0)
        dolap_pub = counts["dolap"].get("published", 0)
        dolap_fail = counts["dolap"].get("failed", 0)

        gard_q = counts["gardrops"].get("queued", 0)
        gard_pub = counts["gardrops"].get("published", 0)
        gard_fail = counts["gardrops"].get("failed", 0)

        text = (
            "📊 <b>Kuyruk ve Yayın Durumu:</b>\n\n"
            f"🛒 <b>Dolap:</b>\n"
            f"  • Bekleyen (Sırada): {dolap_q}\n"
            f"  • Yayında (Başarılı): {dolap_pub}\n"
            f"  • Hatalı / Tekrar Denenecek: {dolap_fail}\n\n"
            f"👗 <b>Gardrops:</b>\n"
            f"  • Bekleyen (Sırada): {gard_q}\n"
            f"  • Yayında (Başarılı): {gard_pub}\n"
            f"  • Hatalı / Tekrar Denenecek: {gard_fail}"
        )
        await message.answer(text, parse_mode="HTML")


@router.message(Command("fiyat_kurali"))
async def cmd_fiyat_kurali(message: Message):
    text = (
        "📈 <b>Mevcut Fiyatlandırma Kuralı:</b>\n\n"
        f"• Varsayılan Kâr Marjı: %{settings.DEFAULT_MARKUP_PERCENT}\n"
        f"• Minimum Net Kâr: {settings.DEFAULT_MIN_PROFIT_TL} TL\n"
        f"• Yuvarlama Basamağı: {settings.DEFAULT_ROUND_TO} TL\n\n"
        "<i>Not: Ürünü iletirken nota '+150' veya 'fiyat 650' yazarak bu kuralı tek seferlik geçersiz kılabilirsiniz.</i>"
    )
    await message.answer(text, parse_mode="HTML")
