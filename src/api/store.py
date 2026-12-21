from __future__ import annotations

import math
from typing import Any

from .schemas import DraftItem, MarketplaceAccount, PricingRule, QueueItem


def calculate_net_profit_price(
    cost_tl: float,
    rule: PricingRule,
    platform: str = "dolap",
) -> int:
    """Commission-aware net profit pricing formula from SAAS_ARCHITECTURE.md."""
    commission = (
        rule.dolap_commission_rate if platform == "dolap" else rule.gardrops_commission_rate
    )
    target_profit = max(cost_tl * (rule.margin_percent / 100.0), float(rule.min_profit_tl))
    raw_price = (cost_tl + target_profit + rule.shipping_buffer_tl) / max(1.0 - commission, 0.1)
    step = max(rule.round_to_nearest, 1)
    return int(math.ceil(raw_price / step) * step)


class InMemorySaaSStore:
    """Clean multi-tenant store with zero mock/demo data."""

    def __init__(self) -> None:
        self.org_id = "org_vitrin_live"
        self.pairing_code = "VTR-8492"
        self.telegram_connected = False
        self.telegram_channel_name = "Bağlı değil"
        self.plan = {
            "name": "Büyüme / Pro",
            "price_tl": 1290,
            "monthly_quota": 1000,
            "used_quota": 0,
            "max_accounts": 6,
        }
        self.rule = PricingRule()
        self.accounts: list[MarketplaceAccount] = []
        self.drafts: list[DraftItem] = []
        self.queue: list[QueueItem] = []

    def summary(self) -> dict[str, Any]:
        return {
            "organization": {
                "id": self.org_id,
                "name": "VitrinFlow Mağazam",
                "pairing_code": self.pairing_code,
                "telegram_connected": self.telegram_connected,
                "telegram_channel_name": self.telegram_channel_name,
            },
            "plan": self.plan,
            "kpis": {
                "published_today": sum(a.daily_published for a in self.accounts),
                "pending_review": sum(1 for d in self.drafts if d.status == "needs_review"),
                "queued_jobs": sum(1 for q in self.queue if q.state in ("queued", "publishing")),
                "failed_jobs": sum(1 for q in self.queue if q.state == "failed"),
                "active_accounts": sum(1 for a in self.accounts if a.status == "connected"),
                "total_accounts": len(self.accounts),
            },
        }


store = InMemorySaaSStore()

_user_stores: dict[str, InMemorySaaSStore] = {}


def get_store(user_id: str = "default") -> InMemorySaaSStore:
    key = (user_id or "default").strip().lower()
    if key not in _user_stores:
        s = InMemorySaaSStore()
        s.org_id = f"org_{abs(hash(key)) % 100000}"
        _user_stores[key] = s
    return _user_stores[key]
