-- 002_saas_multitenant.sql: Multi-Tenant SaaS Migration for VitrinFlow AI

-- 1. Users & Workspaces (Organizations)
CREATE TABLE IF NOT EXISTS users (
    id              BIGSERIAL PRIMARY KEY,
    email           TEXT NOT NULL UNIQUE,
    full_name       TEXT NOT NULL,
    password_hash   TEXT NOT NULL,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    last_login_at   TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS organizations (
    id              BIGSERIAL PRIMARY KEY,
    name            TEXT NOT NULL,
    slug            TEXT NOT NULL UNIQUE,
    owner_user_id   BIGINT NOT NULL REFERENCES users(id),
    timezone        TEXT NOT NULL DEFAULT 'Europe/Istanbul',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS organization_members (
    id              BIGSERIAL PRIMARY KEY,
    organization_id BIGINT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    user_id         BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role            VARCHAR(20) NOT NULL CHECK (role IN ('owner', 'admin', 'editor', 'viewer')),
    invited_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    accepted_at     TIMESTAMPTZ,
    CONSTRAINT uq_org_member UNIQUE (organization_id, user_id)
);

-- 2. SaaS Plans, Subscriptions & Usage Metering
CREATE TABLE IF NOT EXISTS plans (
    id                      VARCHAR(32) PRIMARY KEY, -- 'starter', 'pro', 'agency'
    name                    TEXT NOT NULL,
    monthly_price_tl        INTEGER NOT NULL,
    monthly_ai_quota        INTEGER NOT NULL,
    max_store_pairs         INTEGER NOT NULL,
    max_team_members        INTEGER NOT NULL,
    dedicated_proxy_allowed BOOLEAN NOT NULL DEFAULT FALSE,
    api_access_allowed      BOOLEAN NOT NULL DEFAULT FALSE
);

INSERT INTO plans (id, name, monthly_price_tl, monthly_ai_quota, max_store_pairs, max_team_members, dedicated_proxy_allowed, api_access_allowed)
VALUES
    ('starter', 'Başlangıç', 499, 150, 1, 1, FALSE, FALSE),
    ('pro', 'Büyüme / Pro', 1290, 1000, 3, 3, TRUE, FALSE),
    ('agency', 'Ajans / Scale', 3490, 5000, 15, 99, TRUE, TRUE)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS subscriptions (
    id                      BIGSERIAL PRIMARY KEY,
    organization_id         BIGINT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    plan_id                 VARCHAR(32) NOT NULL REFERENCES plans(id),
    status                  VARCHAR(24) NOT NULL CHECK (status IN ('trialing', 'active', 'past_due', 'canceled')),
    provider                VARCHAR(24) NOT NULL DEFAULT 'iyzico',
    external_sub_id         TEXT,
    current_period_start    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    current_period_end      TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '30 days'),
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_subscriptions_org_status ON subscriptions (organization_id, status);

CREATE TABLE IF NOT EXISTS usage_records (
    id              BIGSERIAL PRIMARY KEY,
    organization_id BIGINT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    period_month    CHAR(7) NOT NULL, -- YYYY-MM
    ai_enrich_used  INTEGER NOT NULL DEFAULT 0,
    listings_pub    INTEGER NOT NULL DEFAULT 0,
    storage_mb      NUMERIC(10, 2) NOT NULL DEFAULT 0,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_usage_org_month UNIQUE (organization_id, period_month)
);

-- 3. Per-Tenant Telegram & Marketplace Connections
CREATE TABLE IF NOT EXISTS telegram_connections (
    id                  BIGSERIAL PRIMARY KEY,
    organization_id     BIGINT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    pairing_code        VARCHAR(16) UNIQUE,
    selection_chat_id   BIGINT UNIQUE,
    approval_chat_id    BIGINT,
    channel_title       TEXT,
    mode                VARCHAR(16) NOT NULL DEFAULT 'shared_bot' CHECK (mode IN ('shared_bot', 'custom_bot')),
    custom_bot_token_enc TEXT,
    is_active           BOOLEAN NOT NULL DEFAULT TRUE,
    connected_at        TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS marketplace_accounts (
    id                      BIGSERIAL PRIMARY KEY,
    organization_id         BIGINT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    platform                VARCHAR(20) NOT NULL CHECK (platform IN ('dolap', 'gardrops')),
    store_handle            TEXT NOT NULL,
    session_status          VARCHAR(24) NOT NULL DEFAULT 'needs_login' CHECK (session_status IN ('active', 'expired', 'paused', 'needs_login')),
    encrypted_state_uri     TEXT,
    proxy_endpoint_enc      TEXT,
    jitter_min_sec          INTEGER NOT NULL DEFAULT 180,
    jitter_max_sec          INTEGER NOT NULL DEFAULT 420,
    daily_limit             INTEGER NOT NULL DEFAULT 40,
    last_verified_at        TIMESTAMPTZ,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_marketplace_accounts_org ON marketplace_accounts (organization_id, platform);

-- 4. Per-Tenant Smart Pricing Rules (Commission-Aware)
CREATE TABLE IF NOT EXISTS pricing_rules (
    id                      BIGSERIAL PRIMARY KEY,
    organization_id         BIGINT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name                    TEXT NOT NULL,
    category_pattern        TEXT DEFAULT '*',
    margin_percent          NUMERIC(5, 2) NOT NULL DEFAULT 35.0,
    min_net_profit_tl       INTEGER NOT NULL DEFAULT 120,
    platform_commission_pct NUMERIC(5, 2) NOT NULL DEFAULT 15.0,
    shipping_buffer_tl      INTEGER NOT NULL DEFAULT 0,
    round_to_nearest        INTEGER NOT NULL DEFAULT 10,
    is_default              BOOLEAN NOT NULL DEFAULT FALSE,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Add Tenant Ownership to Core Tables from 001_init.sql
ALTER TABLE products
    ADD COLUMN IF NOT EXISTS organization_id BIGINT REFERENCES organizations(id) ON DELETE CASCADE,
    ADD COLUMN IF NOT EXISTS created_by_user_id BIGINT REFERENCES users(id);

CREATE INDEX IF NOT EXISTS idx_products_org_status ON products (organization_id, status, created_at DESC);

ALTER TABLE platform_listings
    ADD COLUMN IF NOT EXISTS organization_id BIGINT REFERENCES organizations(id) ON DELETE CASCADE,
    ADD COLUMN IF NOT EXISTS marketplace_account_id BIGINT REFERENCES marketplace_accounts(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_platform_listings_tenant_queue
    ON platform_listings (organization_id, platform, scheduled_at)
    WHERE state = 'queued';

ALTER TABLE listing_events
    ADD COLUMN IF NOT EXISTS organization_id BIGINT REFERENCES organizations(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_listing_events_org ON listing_events (organization_id, created_at DESC);
