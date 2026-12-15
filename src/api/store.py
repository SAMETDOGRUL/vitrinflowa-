from __future__ import annotations

import math
from datetime import datetime, timedelta, timezone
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
    """Multi-tenant store seeded with realistic demo data for immediate local SaaS testing."""

    def __init__(self) -> None:
        now = datetime.now(timezone.utc)
        self.org_id = "org_vitrin_demo"
        self.pairing_code = "VTR-8492"
        self.telegram_connected = True
        self.telegram_channel_name = "VitrinFlow Seçim Kanalı"
        self.plan = {
            "name": "Büyüme / Pro",
            "price_tl": 1290,
            "monthly_quota": 1000,
            "used_quota": 642,
            "max_accounts": 6,
        }
        self.rule = PricingRule()

        self.accounts: list[MarketplaceAccount] = [
            MarketplaceAccount(
                id="acc_dolap_1",
                organization_id=self.org_id,
                platform="dolap",
                account_name="@modavitrini_ist",
                status="connected",
                proxy_label="TR-Istanbul-Res-01",
                daily_published=84,
                daily_limit=150,
                last_sync_at=now - timedelta(minutes=3),
            ),
            MarketplaceAccount(
                id="acc_gardrops_1",
                organization_id=self.org_id,
                platform="gardrops",
                account_name="@modavitrini",
                status="connected",
                proxy_label="TR-Istanbul-Res-02",
                daily_published=79,
                daily_limit=150,
                last_sync_at=now - timedelta(minutes=5),
            ),
            MarketplaceAccount(
                id="acc_dolap_2",
                organization_id=self.org_id,
                platform="dolap",
                account_name="@butik_outlet_tr",
                status="paused",
                proxy_label="TR-Ankara-Res-04",
                daily_published=42,
                daily_limit=120,
                last_sync_at=now - timedelta(minutes=28),
            ),
        ]

        self.drafts: list[DraftItem] = [
            DraftItem(
                id=1041,
                organization_id=self.org_id,
                title="Kadın Kruvaze Kesim Astarlı Siyah Blazer Ceket",
                description="Klasik kruvaze kesime sahip, içi tam astarlı şık siyah blazer ceket. Günlük ve ofis kombinlerinde rahatlıkla kullanılabilir. Kalıbı tamdır, M beden.",
                category_path="Kadın > Giyim > Ceket & Blazer",
                brand="Butik / Belirtilmemiş",
                condition_label="Yeni Etiketli",
                size_label="M",
                color_label="Siyah",
                source_cost_tl=380,
                final_price_tl=690,
                confidence_score=0.95,
                target_platforms=["dolap", "gardrops"],
                status="needs_review",
                image_url="https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400&q=80",
                created_at=now - timedelta(minutes=4),
            ),
            DraftItem(
                id=1042,
                organization_id=self.org_id,
                title="Yüksek Bel Geniş Paça Koyu Mavi Denim Pantolon",
                description="Tok kumaşlı, yüksek bel ve geniş paça kesim koyu mavi denim pantolon. 38 beden, hiç kullanılmamış yeni etiketli ürün.",
                category_path="Kadın > Giyim > Pantolon & Jean",
                brand="Butik / Belirtilmemiş",
                condition_label="Yeni Etiketli",
                size_label="38",
                color_label="Lacivert",
                source_cost_tl=290,
                final_price_tl=540,
                confidence_score=0.92,
                target_platforms=["dolap", "gardrops"],
                status="needs_review",
                image_url="https://images.unsplash.com/photo-1541099649105-f69ad21f3240?w=400&q=80",
                created_at=now - timedelta(minutes=9),
            ),
            DraftItem(
                id=1043,
                organization_id=self.org_id,
                title="Kapitone Zincir Askılı Krem Omuz Çantası",
                description="Şık kapitone dokulu, altın rengi zincir askılı krem omuz çantası. İçi astarlı ve fermuarlı gözlüdür.",
                category_path="Kadın > Çanta > Omuz Çantası",
                brand="Butik / Belirtilmemiş",
                condition_label="Yeni Etiketli",
                size_label="Standart",
                color_label="Krem",
                source_cost_tl=240,
                final_price_tl=480,
                confidence_score=0.84,
                target_platforms=["dolap"],
                status="needs_review",
                image_url="https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400&q=80",
                created_at=now - timedelta(minutes=16),
            ),
            DraftItem(
                id=1044,
                organization_id=self.org_id,
                title="Oversize Kaşe Uzun Bej Trençkot Kaban",
                description="Sonbahar ve kış aylarına uygun oversize kesim uzun bej kaban. Kemerli ve ceplidir, S-M uyumludur.",
                category_path="Kadın > Giyim > Kaban & Trençkot",
                brand="Butik / Belirtilmemiş",
                condition_label="Yeni Etiketli",
                size_label="S/M",
                color_label="Bej",
                source_cost_tl=520,
                final_price_tl=890,
                confidence_score=0.96,
                target_platforms=["dolap", "gardrops"],
                status="published",
                image_url="https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=400&q=80",
                created_at=now - timedelta(minutes=35),
            ),
        ]

        self.queue: list[QueueItem] = [
            QueueItem(
                id=501,
                draft_id=1044,
                title="Oversize Kaşe Uzun Bej Trençkot Kaban",
                platform="dolap",
                account_name="@modavitrini_ist",
                state="published",
                scheduled_at=now - timedelta(minutes=22),
            ),
            QueueItem(
                id=502,
                draft_id=1044,
                title="Oversize Kaşe Uzun Bej Trençkot Kaban",
                platform="gardrops",
                account_name="@modavitrini",
                state="publishing",
                scheduled_at=now - timedelta(minutes=1),
            ),
            QueueItem(
                id=503,
                draft_id=1039,
                title="V Yaka Triko Örgü Ekru Kazak",
                platform="dolap",
                account_name="@butik_outlet_tr",
                state="failed",
                scheduled_at=now - timedelta(minutes=12),
                retry_count=2,
                last_error="SESSION_EXPIRED: Dolap oturumu yenilenmeli",
            ),
        ]

    def summary(self) -> dict[str, Any]:
        return {
            "organization": {
                "id": self.org_id,
                "name": "Moda Vitrini Butik",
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
