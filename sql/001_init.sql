-- 001_init.sql: PostgreSQL schema for Listing Automation

CREATE TABLE IF NOT EXISTS products (
    id                     BIGSERIAL PRIMARY KEY,
    source_chat_id         BIGINT NOT NULL,
    source_message_id      BIGINT NOT NULL,
    telegram_group_id      BIGINT,
    media_group_id         TEXT,
    raw_text               TEXT,
    user_override_note     TEXT,
    content_fingerprint    TEXT NOT NULL,

    title                  VARCHAR(100),
    description            TEXT,
    category_path          TEXT,
    dolap_category_hint    TEXT,
    gardrops_category_hint TEXT,
    brand                  TEXT,
    condition_label        TEXT,
    size_label             TEXT,
    color_label            TEXT,
    material_label         TEXT,
    source_cost_tl         NUMERIC(10, 2),
    final_price_tl         INTEGER,
    ai_raw_json            JSONB,
    ai_confidence          NUMERIC(4, 3),
    missing_fields         JSONB NOT NULL DEFAULT '[]'::jsonb,
    image_warnings         JSONB NOT NULL DEFAULT '[]'::jsonb,

    status                 VARCHAR(32) NOT NULL DEFAULT 'ingested',
    approval_chat_id       BIGINT,
    approval_message_id    BIGINT,

    created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_source_msg UNIQUE (source_chat_id, source_message_id)
);

CREATE INDEX IF NOT EXISTS idx_products_status ON products (status, created_at);
CREATE INDEX IF NOT EXISTS idx_products_fingerprint ON products (content_fingerprint);

CREATE TABLE IF NOT EXISTS product_media (
    id                BIGSERIAL PRIMARY KEY,
    product_id        BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    telegram_file_id  TEXT NOT NULL,
    sort_order        INTEGER NOT NULL DEFAULT 0,
    raw_local_path    TEXT,
    processed_path    TEXT,
    has_warning       BOOLEAN NOT NULL DEFAULT FALSE,
    warning_note      TEXT,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_product_media_product_order ON product_media (product_id, sort_order);

CREATE TABLE IF NOT EXISTS platform_listings (
    id                   BIGSERIAL PRIMARY KEY,
    product_id           BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    platform             VARCHAR(20) NOT NULL CHECK (platform IN ('dolap', 'gardrops')),
    state                VARCHAR(32) NOT NULL DEFAULT 'pending_approval',
    scheduled_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    locked_by            TEXT,
    locked_at            TIMESTAMPTZ,
    published_at         TIMESTAMPTZ,
    external_listing_id  TEXT,
    external_url         TEXT,
    retry_count          INTEGER NOT NULL DEFAULT 0,
    max_retries          INTEGER NOT NULL DEFAULT 3,
    last_error_code      TEXT,
    last_error_message   TEXT,
    created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_product_platform UNIQUE (product_id, platform)
);

CREATE INDEX IF NOT EXISTS idx_platform_listings_queue
    ON platform_listings (platform, scheduled_at)
    WHERE state = 'queued';

CREATE TABLE IF NOT EXISTS listing_events (
    id                  BIGSERIAL PRIMARY KEY,
    product_id          BIGINT REFERENCES products(id) ON DELETE CASCADE,
    platform_listing_id BIGINT REFERENCES platform_listings(id) ON DELETE CASCADE,
    event_type          VARCHAR(40) NOT NULL,
    payload             JSONB,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_listing_events_product ON listing_events (product_id, created_at DESC);
