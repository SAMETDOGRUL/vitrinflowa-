from __future__ import annotations

from datetime import datetime
from typing import Literal
from pydantic import BaseModel, Field


class LoginRequest(BaseModel):
    email: str
    password: str


class RegisterRequest(BaseModel):
    full_name: str = "Mağaza Yöneticisi"
    workspace_name: str
    email: str
    password: str


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict
    organization: dict


PlatformType = Literal["dolap", "gardrops", "zebramo", "modacruz", "bebecruz"]


class DraftItem(BaseModel):
    id: int
    organization_id: str
    title: str
    description: str
    category_path: str
    brand: str
    condition_label: str
    size_label: str | None = None
    color_label: str
    source_cost_tl: float
    final_price_tl: int
    confidence_score: float
    target_platforms: list[PlatformType]
    status: Literal["needs_review", "approved", "queued", "publishing", "published", "failed", "rejected"]
    image_url: str
    created_at: datetime


class DraftCreateRequest(BaseModel):
    raw_text: str
    source_cost_tl: float = Field(ge=1)
    size_label: str | None = "M"
    target_platforms: list[PlatformType] = ["dolap", "gardrops"]
    image_url: str = "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&q=80"


class DraftUpdateRequest(BaseModel):
    title: str | None = Field(default=None, max_length=60)
    description: str | None = Field(default=None, max_length=1000)
    final_price_tl: int | None = Field(default=None, ge=1)
    target_platforms: list[PlatformType] | None = None


class BulkActionRequest(BaseModel):
    draft_ids: list[int]
    action: Literal["approve", "reject"]


class MarketplaceAccount(BaseModel):
    id: str
    organization_id: str
    platform: PlatformType
    account_name: str
    status: Literal["connected", "paused", "session_expired", "captcha_required"]
    proxy_label: str
    daily_published: int
    daily_limit: int
    last_sync_at: datetime


class MarketplaceAccountCreate(BaseModel):
    platform: PlatformType
    account_name: str
    proxy_label: str = "TR-Istanbul-Res-Auto"
    daily_limit: int = Field(default=150, ge=10, le=1000)


class PricingRule(BaseModel):
    margin_percent: float = 35.0
    min_profit_tl: int = 120
    shipping_buffer_tl: int = 45
    dolap_commission_rate: float = 0.15
    gardrops_commission_rate: float = 0.12
    round_to_nearest: int = 10
    auto_approve_enabled: bool = True
    auto_approve_min_confidence: float = 0.88


class QueueItem(BaseModel):
    id: int
    draft_id: int
    title: str
    platform: Literal["dolap", "gardrops"]
    account_name: str
    state: Literal["queued", "publishing", "published", "failed", "paused"]
    scheduled_at: datetime
    retry_count: int = 0
    last_error: str | None = None


class PlanUpgradeRequest(BaseModel):
    plan_code: Literal["starter", "pro", "scale"]
