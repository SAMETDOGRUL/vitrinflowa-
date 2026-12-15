from pathlib import Path
from typing import Optional
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

    # Telegram
    TELEGRAM_BOT_TOKEN: str = ""
    SELECTION_CHANNEL_ID: Optional[int] = None
    ADMIN_CHAT_ID: Optional[int] = None

    # Database & Redis
    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/listing_db"
    REDIS_URL: str = "redis://localhost:6379/0"

    # AI Configuration
    AI_PROVIDER: str = "gemini"  # gemini or openai
    GEMINI_API_KEY: str = ""
    OPENAI_API_KEY: str = ""
    AI_MODEL_NAME: str = "gemini-2.5-flash"

    # Default Pricing Rules
    DEFAULT_MARKUP_PERCENT: int = 35
    DEFAULT_MIN_PROFIT_TL: int = 120
    DEFAULT_ROUND_TO: int = 10

    # Workers
    PLAYWRIGHT_HEADLESS: bool = False
    WORKER_JITTER_MIN_SECONDS: int = 180
    WORKER_JITTER_MAX_SECONDS: int = 420
    WORKER_MAX_RETRIES: int = 3

    # Storage Paths
    STORAGE_RAW_DIR: Path = Path("./storage/media_raw")
    STORAGE_PROCESSED_DIR: Path = Path("./storage/media_processed")
    STORAGE_PROFILES_DIR: Path = Path("./storage/profiles")

    def ensure_directories(self) -> None:
        self.STORAGE_RAW_DIR.mkdir(parents=True, exist_ok=True)
        self.STORAGE_PROCESSED_DIR.mkdir(parents=True, exist_ok=True)
        self.STORAGE_PROFILES_DIR.mkdir(parents=True, exist_ok=True)
        (self.STORAGE_PROFILES_DIR / "dolap").mkdir(parents=True, exist_ok=True)
        (self.STORAGE_PROFILES_DIR / "gardrops").mkdir(parents=True, exist_ok=True)


settings = Settings()
settings.ensure_directories()
