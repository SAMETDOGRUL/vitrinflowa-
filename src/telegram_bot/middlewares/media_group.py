import asyncio
from typing import Any, Awaitable, Callable, Dict, List
from aiogram import BaseMiddleware
from aiogram.types import Message
from loguru import logger


class MediaGroupMiddleware(BaseMiddleware):
    def __init__(self, latency: float = 2.0):
        self.latency = latency
        self.album_data: Dict[str, List[Message]] = {}
        super().__init__()

    async def __call__(
        self,
        handler: Callable[[Message, Dict[str, Any]], Awaitable[Any]],
        event: Message,
        data: Dict[str, Any]
    ) -> Any:
        if not event.media_group_id:
            # Single photo or text message - pass directly
            return await handler(event, data)

        mg_id = event.media_group_id

        if mg_id not in self.album_data:
            self.album_data[mg_id] = [event]
            # Wait for subsequent photos to arrive
            await asyncio.sleep(self.latency)

            messages = self.album_data.pop(mg_id, [])
            if not messages:
                return

            # Combine messages into album list
            data["album_messages"] = messages
            logger.info(f"Aggregated {len(messages)} photos for media_group_id={mg_id}")
            return await handler(event, data)
        else:
            self.album_data[mg_id].append(event)
            return
