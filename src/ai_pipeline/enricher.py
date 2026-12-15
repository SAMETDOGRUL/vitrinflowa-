import json
from pathlib import Path
from typing import List, Optional
from loguru import logger
from PIL import Image

from src.config import settings
from src.ai_pipeline.schema import ListingEnrichmentResult
from src.ai_pipeline.prompts import SYSTEM_PROMPT, build_user_prompt


class AIEnricher:
    def __init__(self):
        self.provider = settings.AI_PROVIDER
        self.model_name = settings.AI_MODEL_NAME

    async def enrich_listing(
        self,
        raw_text: str,
        user_override_note: str = "",
        image_paths: Optional[List[Path]] = None
    ) -> Optional[ListingEnrichmentResult]:
        """
        Enriches product listing with Multimodal Vision & Text.
        Returns a validated ListingEnrichmentResult instance.
        """
        user_prompt = build_user_prompt(
            raw_telegram_text=raw_text,
            user_override_note=user_override_note,
            default_markup_percent=settings.DEFAULT_MARKUP_PERCENT,
            min_profit_tl=settings.DEFAULT_MIN_PROFIT_TL,
            round_to=settings.DEFAULT_ROUND_TO
        )

        try:
            if self.provider == "gemini":
                return await self._enrich_gemini(user_prompt, image_paths)
            elif self.provider == "openai":
                return await self._enrich_openai(user_prompt, image_paths)
            else:
                raise ValueError(f"Unsupported AI provider: {self.provider}")
        except Exception as e:
            logger.error(f"Error in AI enrichment pipeline: {e}")
            return None

    async def _enrich_gemini(
        self,
        user_prompt: str,
        image_paths: Optional[List[Path]] = None
    ) -> ListingEnrichmentResult:
        import google.generativeai as genai

        genai.configure(api_key=settings.GEMINI_API_KEY)

        # JSON schema enforcement with generation_config
        generation_config = {
            "response_mime_type": "application/json",
            "temperature": 0.2,
        }

        model = genai.GenerativeModel(
            model_name=self.model_name,
            system_instruction=SYSTEM_PROMPT,
            generation_config=generation_config
        )

        content_parts = [user_prompt]
        if image_paths:
            for p in image_paths[:5]:  # Send up to 5 images to save bandwidth
                if p.exists():
                    try:
                        img = Image.open(p)
                        content_parts.append(img)
                    except Exception as img_err:
                        logger.warning(f"Failed to open image for Gemini: {p} ({img_err})")

        response = await model.generate_content_async(content_parts)
        raw_json_str = response.text

        data = json.loads(raw_json_str)
        result = ListingEnrichmentResult.model_validate(data)
        logger.info(f"AI enrichment successful: '{result.title}' - Suggested: {result.pricing.suggested_price_tl} TL")
        return result

    async def _enrich_openai(
        self,
        user_prompt: str,
        image_paths: Optional[List[Path]] = None
    ) -> ListingEnrichmentResult:
        import base64
        from openai import AsyncOpenAI

        client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
        messages = [
            {"role": "system", "content": SYSTEM_PROMPT}
        ]

        user_content = [{"type": "text", "text": user_prompt}]
        if image_paths:
            for p in image_paths[:5]:
                if p.exists():
                    with open(p, "rb") as f:
                        b64 = base64.b64encode(f.read()).decode("utf-8")
                        user_content.append({
                            "type": "image_url",
                            "image_url": {"url": f"data:image/jpeg;base64,{b64}"}
                        })

        messages.append({"role": "user", "content": user_content})

        response = await client.chat.completions.create(
            model=self.model_name or "gpt-4o",
            messages=messages,
            response_format={"type": "json_object"},
            temperature=0.2
        )

        raw_json_str = response.choices[0].message.content
        data = json.loads(raw_json_str)
        return ListingEnrichmentResult.model_validate(data)
