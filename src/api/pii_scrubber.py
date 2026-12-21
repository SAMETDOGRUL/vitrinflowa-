"""
Presidio-inspired PII & Marketplace Contact Scrubber for VitrinFlow AI.
Automatically detects and removes Turkish phone numbers, WhatsApp links,
IBANs, emails, and external URLs from wholesale Telegram texts so listings
comply with Dolap & Gardrops policies.
"""
from __future__ import annotations

import re
from typing import Any

PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("WHATSAPP_LINK", re.compile(r"https?://(?:wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com)/\S+", re.IGNORECASE)),
    ("TELEGRAM_LINK", re.compile(r"(?:https?://)?t\.me/\S+", re.IGNORECASE)),
    ("URL", re.compile(r"https?://\S+|www\.\S+", re.IGNORECASE)),
    ("EMAIL_ADDRESS", re.compile(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}")),
    ("TR_IBAN", re.compile(r"\bTR\d{2}(?:\s?\d{4}){5}\s?\d{2}\b", re.IGNORECASE)),
    ("TR_PHONE_NUMBER", re.compile(r"(?:\+90|0090|0)?[\s\-\.]?\(?5\d{2}\)?[\s\-\.]?\d{3}[\s\-\.]?\d{2}[\s\-\.]?\d{2}")),
]


def scrub_pii(text: str) -> dict[str, Any]:
    """Return cleaned text and list of detected PII entity types."""
    if not text:
        return {"cleaned_text": "", "removed_entities": [], "was_cleaned": False}

    cleaned = text
    removed: list[str] = []

    for entity_name, pattern in PATTERNS:
        if pattern.search(cleaned):
            removed.append(entity_name)
            cleaned = pattern.sub("", cleaned)

    # Collapse leftover extra spaces/newlines cleanly
    cleaned = re.sub(r"[ \t]{2,}", " ", cleaned)
    cleaned = re.sub(r"\n{3,}", "\n\n", cleaned).strip()

    return {
        "cleaned_text": cleaned,
        "removed_entities": removed,
        "was_cleaned": len(removed) > 0,
    }
