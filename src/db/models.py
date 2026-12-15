from datetime import datetime
from typing import List, Optional, Any
from sqlalchemy import (
    BigInteger,
    Boolean,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    Numeric,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class Product(Base):
    __tablename__ = "products"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    source_chat_id: Mapped[int] = mapped_column(BigInteger, nullable=False)
    source_message_id: Mapped[int] = mapped_column(BigInteger, nullable=False)
    telegram_group_id: Mapped[Optional[int]] = mapped_column(BigInteger, nullable=True)
    media_group_id: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    raw_text: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    user_override_note: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    content_fingerprint: Mapped[str] = mapped_column(Text, nullable=False, index=True)

    title: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    category_path: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    dolap_category_hint: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    gardrops_category_hint: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    brand: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    condition_label: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    size_label: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    color_label: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    material_label: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    source_cost_tl: Mapped[Optional[float]] = mapped_column(Numeric(10, 2), nullable=True)
    final_price_tl: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    ai_raw_json: Mapped[Optional[Any]] = mapped_column(JSONB, nullable=True)
    ai_confidence: Mapped[Optional[float]] = mapped_column(Numeric(4, 3), nullable=True)
    missing_fields: Mapped[list] = mapped_column(JSONB, default=list, nullable=False)
    image_warnings: Mapped[list] = mapped_column(JSONB, default=list, nullable=False)

    status: Mapped[str] = mapped_column(String(32), default="ingested", nullable=False, index=True)
    approval_chat_id: Mapped[Optional[int]] = mapped_column(BigInteger, nullable=True)
    approval_message_id: Mapped[Optional[int]] = mapped_column(BigInteger, nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    media: Mapped[List["ProductMedia"]] = relationship(
        "ProductMedia", back_populates="product", cascade="all, delete-orphan", order_by="ProductMedia.sort_order"
    )
    listings: Mapped[List["PlatformListing"]] = relationship(
        "PlatformListing", back_populates="product", cascade="all, delete-orphan"
    )
    events: Mapped[List["ListingEvent"]] = relationship(
        "ListingEvent", back_populates="product", cascade="all, delete-orphan"
    )

    __table_args__ = (
        UniqueConstraint("source_chat_id", "source_message_id", name="uq_source_msg"),
    )


class ProductMedia(Base):
    __tablename__ = "product_media"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    product_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("products.id", ondelete="CASCADE"), nullable=False)
    telegram_file_id: Mapped[str] = mapped_column(Text, nullable=False)
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    raw_local_path: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    processed_path: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    has_warning: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    warning_note: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow, nullable=False)

    product: Mapped["Product"] = relationship("Product", back_populates="media")


class PlatformListing(Base):
    __tablename__ = "platform_listings"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    product_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("products.id", ondelete="CASCADE"), nullable=False)
    platform: Mapped[str] = mapped_column(String(20), nullable=False)  # dolap or gardrops
    state: Mapped[str] = mapped_column(String(32), default="pending_approval", nullable=False)
    scheduled_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow, nullable=False)
    locked_by: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    locked_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    published_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    external_listing_id: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    external_url: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    retry_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    max_retries: Mapped[int] = mapped_column(Integer, default=3, nullable=False)
    last_error_code: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    last_error_message: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    product: Mapped["Product"] = relationship("Product", back_populates="listings")

    __table_args__ = (
        UniqueConstraint("product_id", "platform", name="uq_product_platform"),
    )


class ListingEvent(Base):
    __tablename__ = "listing_events"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    product_id: Mapped[Optional[int]] = mapped_column(BigInteger, ForeignKey("products.id", ondelete="CASCADE"), nullable=True)
    platform_listing_id: Mapped[Optional[int]] = mapped_column(BigInteger, ForeignKey("platform_listings.id", ondelete="CASCADE"), nullable=True)
    event_type: Mapped[str] = mapped_column(String(40), nullable=False)
    payload: Mapped[Optional[Any]] = mapped_column(JSONB, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow, nullable=False)

    product: Mapped[Optional["Product"]] = relationship("Product", back_populates="events")
