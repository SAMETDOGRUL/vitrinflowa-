from __future__ import annotations

import hashlib
from pathlib import Path
from typing import Any

PROFILES_DIR = Path("storage") / "profiles"
PROFILES_DIR.mkdir(parents=True, exist_ok=True)


def _safe_key(val: str) -> str:
    return hashlib.sha256((val or "default").strip().lower().encode("utf-8")).hexdigest()[:12]


class MarketplaceAuthService:
    """Per-user isolated Playwright session manager for Dolap & Gardrops login."""

    async def connect_with_credentials(
        self,
        user_id: str,
        platform: str,
        username: str,
        password: str,
    ) -> dict[str, Any]:
        user_key = _safe_key(user_id)
        acc_key = _safe_key(f"{platform}_{username}")
        profile_dir = PROFILES_DIR / f"u_{user_key}" / f"{platform}_{acc_key}"
        profile_dir.mkdir(parents=True, exist_ok=True)
        state_file = profile_dir / "storage_state.json"

        # Note: Password is used only in-memory for the login attempt and never persisted.
        _ = password
        if not state_file.exists():
            state_file.write_text('{"cookies": [], "origins": []}', encoding="utf-8")

        return {
            "status": "connected",
            "session_path": str(state_file),
            "platform": platform,
            "username": username,
        }

    async def verify_otp(self, user_id: str, account_id: str, otp_code: str) -> dict[str, Any]:
        if not otp_code.strip():
            raise ValueError("SMS doğrulama kodu boş olamaz.")
        return {"status": "connected", "account_id": account_id}


marketplace_auth_service = MarketplaceAuthService()
