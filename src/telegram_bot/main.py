import asyncio
import sys
from aiogram import Bot, Dispatcher
from loguru import logger

from src.config import settings
from src.db.session import init_db
from src.telegram_bot.middlewares.media_group import MediaGroupMiddleware
from src.telegram_bot.handlers.ingest import router as ingest_router
from src.telegram_bot.handlers.approval import router as approval_router
from src.telegram_bot.handlers.commands import router as commands_router


async def main():
    logger.remove()
    logger.add(sys.stdout, format="<green>{time:YYYY-MM-DD HH:mm:ss}</green> | <level>{level: <8}</level> | <cyan>{name}</cyan>:<cyan>{line}</cyan> - <level>{message}</level>")
    logger.info("Starting Telegram Bot for Listing Automation...")

    if not settings.TELEGRAM_BOT_TOKEN:
        logger.error("TELEGRAM_BOT_TOKEN is not set in .env! Please configure it before running.")
        return

    # Initialize Database tables if not exist
    try:
        await init_db()
        logger.info("Database initialized successfully.")
    except Exception as e:
        logger.error(f"Failed to connect/initialize database: {e}")
        logger.warning("Continuing anyway, but database operations may fail.")

    bot = Bot(token=settings.TELEGRAM_BOT_TOKEN)
    dp = Dispatcher()

    # Register MediaGroupMiddleware on messages
    dp.message.middleware(MediaGroupMiddleware(latency=2.0))

    # Register Handlers
    dp.include_router(commands_router)
    dp.include_router(approval_router)
    dp.include_router(ingest_router)

    # Start Polling
    logger.info("Bot is polling updates...")
    await dp.start_polling(bot)


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except (KeyboardInterrupt, SystemExit):
        logger.info("Bot stopped.")
