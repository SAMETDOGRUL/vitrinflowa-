from __future__ import annotations

import os
import re
from pathlib import Path
from typing import Any

from dotenv import load_dotenv
from telethon import TelegramClient
from telethon.errors import SessionPasswordNeededError

load_dotenv()

SESSION_DIR = Path("storage") / "telegram_sessions"
SESSION_DIR.mkdir(parents=True, exist_ok=True)


class TelegramUserbotService:
    """Manages user MTProto (Telethon) login and reading private/invite-only wholesale groups."""

    def __init__(self) -> None:
        self._client: TelegramClient | None = None
        self._phone_code_hash: str | None = None
        self._phone: str | None = None

    def _get_credentials(self) -> tuple[int, str]:
        load_dotenv(override=True)
        api_id_raw = (os.getenv("TELEGRAM_API_ID") or "").strip()
        api_hash = (os.getenv("TELEGRAM_API_HASH") or "").strip()
        if not api_id_raw or not api_hash:
            raise ValueError(
                "TELEGRAM_API_ID ve TELEGRAM_API_HASH .env dosyasında tanımlı değil "
                "(https://my.telegram.org adresinden alın)."
            )
        return int(api_id_raw), api_hash

    async def _ensure_client(self) -> TelegramClient:
        if self._client is None:
            api_id, api_hash = self._get_credentials()
            session_path = str(SESSION_DIR / "user_main")
            self._client = TelegramClient(session_path, api_id, api_hash)
        if not self._client.is_connected():
            await self._client.connect()
        return self._client

    async def status(self) -> dict[str, Any]:
        try:
            client = await self._ensure_client()
            authorized = await client.is_user_authorized()
            me = await client.get_me() if authorized else None
            return {
                "configured": True,
                "authorized": authorized,
                "user": {
                    "id": me.id,
                    "first_name": me.first_name,
                    "username": me.username,
                    "phone": me.phone,
                }
                if me
                else None,
            }
        except ValueError as e:
            return {"configured": False, "authorized": False, "error": str(e)}
        except Exception as e:
            return {"configured": True, "authorized": False, "error": str(e)}

    async def send_code(self, phone: str) -> dict[str, Any]:
        client = await self._ensure_client()
        sent = await client.send_code_request(phone.strip())
        self._phone = phone.strip()
        self._phone_code_hash = sent.phone_code_hash
        return {"status": "code_sent", "phone": self._phone}

    async def verify_code(self, phone: str, code: str, password: str | None = None) -> dict[str, Any]:
        client = await self._ensure_client()
        target_phone = (phone or self._phone or "").strip()
        try:
            await client.sign_in(
                phone=target_phone,
                code=code.strip(),
                phone_code_hash=self._phone_code_hash,
            )
        except SessionPasswordNeededError:
            if not password:
                return {"status": "2fa_required", "detail": "İki adımlı doğrulama şifresi gerekli."}
            await client.sign_in(password=password)
        me = await client.get_me()
        return {
            "status": "authorized",
            "user": {"id": me.id, "first_name": me.first_name, "username": me.username},
        }

    async def list_dialogs(self, limit: int = 80) -> list[dict[str, Any]]:
        client = await self._ensure_client()
        if not await client.is_user_authorized():
            raise PermissionError("Telegram hesabınız bağlı değil. Önce telefon ve kod ile giriş yapın.")
        dialogs = await client.get_dialogs(limit=limit)
        results: list[dict[str, Any]] = []
        for d in dialogs:
            if d.is_group or d.is_channel:
                entity = d.entity
                username = getattr(entity, "username", None)
                results.append(
                    {
                        "id": str(d.id),
                        "name": d.name or "İsimsiz Grup",
                        "username": f"@{username}" if username else "Özel / Davetli Grup",
                        "type": "channel" if d.is_channel else "group",
                        "unread_count": d.unread_count,
                        "active": True,
                    }
                )
        return results

    async def get_group_messages(self, chat_id: int, limit: int = 20) -> list[dict[str, Any]]:
        client = await self._ensure_client()
        if not await client.is_user_authorized():
            raise PermissionError("Telegram hesabınız bağlı değil.")
        messages = await client.get_messages(chat_id, limit=limit)
        items: list[dict[str, Any]] = []
        for msg in messages:
            text = (msg.message or "").strip()
            if not text and not msg.photo:
                continue
            price_match = re.search(r"(\d{2,5})\s*(?:tl|₺)", text, flags=re.IGNORECASE)
            cost_tl = int(price_match.group(1)) if price_match else 300
            items.append(
                {
                    "id": msg.id,
                    "channel_name": str(chat_id),
                    "raw_text": text or "(Sadece fotoğraf — açıklama yok)",
                    "cost_tl": cost_tl,
                    "size": "M",
                    "has_photo": bool(msg.photo),
                    "image_url": (
                        f"http://localhost:8000/api/v1/telegram/photo/{chat_id}/{msg.id}"
                        if msg.photo
                        else "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400&q=80"
                    ),
                    "imported": False,
                }
            )
        return items

    async def download_photo_bytes(self, chat_id: int, msg_id: int) -> bytes | None:
        client = await self._ensure_client()
        if not await client.is_user_authorized():
            return None
        msg = await client.get_messages(chat_id, ids=msg_id)
        if not msg or not msg.photo:
            return None
        return await client.download_media(msg, file=bytes)


userbot_service = TelegramUserbotService()
