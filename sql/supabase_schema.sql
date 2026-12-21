-- ==============================================================================
-- VitrinFlow AI — Tek Parça Supabase SQL Şeması (001 + 002 + Telegram Kanalları)
-- Supabase Dashboard -> SQL Editor -> New Query -> Yapıştır -> Run
-- ==============================================================================

-- 1. Users & Organizations
CREATE TABLE IF NOT EXISTS public.users (
    id              BIGSERIAL PRIMARY KEY,
    email           TEXT NOT NULL UNIQUE,
    full_name       TEXT NOT NULL,
    password_hash   TEXT NOT NULL,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    last_login_at   TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.organizations (
    id              BIGSERIAL PRIMARY KEY,
    name            TEXT NOT NULL,
    slug            TEXT NOT NULL UNIQUE,
    owner_user_id   BIGINT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    timezone        TEXT NOT NULL DEFAULT 'Europe/Istanbul',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.organization_members (
    id              BIGSERIAL PRIMARY KEY,
    organization_id BIGINT NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    user_id         BIGINT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    role            VARCHAR(20) NOT NULL CHECK (role IN ('owner', 'admin', 'editor', 'viewer')),
    invited_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    accepted_at     TIMESTAMPTZ,
    CONSTRAINT uq_org_member UNIQUE (organization_id, user_id)
);

-- 2. SaaS Plans & Subscriptions
CREATE TABLE IF NOT EXISTS public.plans (
    id                      VARCHAR(32) PRIMARY KEY,
    name                    TEXT NOT NULL,
    monthly_price_tl        INTEGER NOT NULL,
    monthly_ai_quota        INTEGER NOT NULL,
    max_store_pairs         INTEGER NOT NULL,
    max_team_members        INTEGER NOT NULL,
    dedicated_proxy_allowed BOOLEAN NOT NULL DEFAULT FALSE,
    api_access_allowed      BOOLEAN NOT NULL DEFAULT FALSE
);

INSERT INTO public.plans (id, name, monthly_price_tl, monthly_ai_quota, max_store_pairs, max_team_members, dedicated_proxy_allowed, api_access_allowed)
VALUES
    ('starter', 'Başlangıç', 499, 150, 1, 1, FALSE, FALSE),
    ('pro', 'Büyüme / Pro', 1290, 1000, 3, 3, TRUE, FALSE),
    ('agency', 'Ajans / Scale', 3490, 5000, 15, 99, TRUE, TRUE)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.subscriptions (
    id                      BIGSERIAL PRIMARY KEY,
    organization_id         BIGINT NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    plan_id                 VARCHAR(32) NOT NULL REFERENCES public.plans(id),
    status                  VARCHAR(24) NOT NULL CHECK (status IN ('trialing', 'active', 'past_due', 'canceled')),
    provider                VARCHAR(24) NOT NULL DEFAULT 'iyzico',
    external_sub_id         TEXT,
    current_period_start    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    current_period_end      TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '30 days'),
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Telegram Kanalları & Mağaza Hesapları
CREATE TABLE IF NOT EXISTS public.telegram_channels (
    id                  BIGSERIAL PRIMARY KEY,
    organization_id     BIGINT REFERENCES public.organizations(id) ON DELETE CASCADE,
    name                TEXT NOT NULL,
    username            TEXT NOT NULL,
    chat_id             BIGINT,
    is_active           BOOLEAN NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.marketplace_accounts (
    id                      BIGSERIAL PRIMARY KEY,
    organization_id         BIGINT REFERENCES public.organizations(id) ON DELETE CASCADE,
    platform                VARCHAR(20) NOT NULL CHECK (platform IN ('dolap', 'gardrops')),
    store_handle            TEXT NOT NULL,
    session_status          VARCHAR(24) NOT NULL DEFAULT 'active' CHECK (session_status IN ('active', 'expired', 'paused', 'needs_login')),
    encrypted_state_uri     TEXT,
    proxy_label             TEXT DEFAULT 'TR-Istanbul-Res-Auto',
    daily_limit             INTEGER NOT NULL DEFAULT 150,
    last_verified_at        TIMESTAMPTZ,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Fiyat Kuralları
CREATE TABLE IF NOT EXISTS public.pricing_rules (
    id                      BIGSERIAL PRIMARY KEY,
    organization_id         BIGINT REFERENCES public.organizations(id) ON DELETE CASCADE,
    name                    TEXT NOT NULL DEFAULT 'Varsayılan Kural',
    margin_percent          NUMERIC(5, 2) NOT NULL DEFAULT 35.0,
    min_net_profit_tl       INTEGER NOT NULL DEFAULT 120,
    platform_commission_pct NUMERIC(5, 2) NOT NULL DEFAULT 15.0,
    shipping_buffer_tl      INTEGER NOT NULL DEFAULT 45,
    round_to_nearest        INTEGER NOT NULL DEFAULT 10,
    auto_approve_enabled    BOOLEAN NOT NULL DEFAULT TRUE,
    auto_approve_min_conf   NUMERIC(4, 3) NOT NULL DEFAULT 0.880,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Ürünler, Görseller, Kuyruk ve Olay Logları
CREATE TABLE IF NOT EXISTS public.products (
    id                     BIGSERIAL PRIMARY KEY,
    organization_id        BIGINT REFERENCES public.organizations(id) ON DELETE CASCADE,
    source_chat_id         BIGINT NOT NULL DEFAULT 0,
    source_message_id      BIGINT NOT NULL DEFAULT 0,
    raw_text               TEXT,
    content_fingerprint    TEXT NOT NULL DEFAULT '',
    title                  VARCHAR(100),
    description            TEXT,
    category_path          TEXT,
    brand                  TEXT,
    condition_label        TEXT,
    size_label             TEXT,
    color_label            TEXT,
    source_cost_tl         NUMERIC(10, 2),
    final_price_tl         INTEGER,
    ai_confidence          NUMERIC(4, 3),
    status                 VARCHAR(32) NOT NULL DEFAULT 'needs_review',
    created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.product_media (
    id                BIGSERIAL PRIMARY KEY,
    product_id        BIGINT NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    telegram_file_id  TEXT,
    image_url         TEXT,
    sort_order        INTEGER NOT NULL DEFAULT 0,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.platform_listings (
    id                     BIGSERIAL PRIMARY KEY,
    organization_id        BIGINT REFERENCES public.organizations(id) ON DELETE CASCADE,
    product_id             BIGINT NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    marketplace_account_id BIGINT REFERENCES public.marketplace_accounts(id) ON DELETE SET NULL,
    platform               VARCHAR(20) NOT NULL CHECK (platform IN ('dolap', 'gardrops')),
    state                  VARCHAR(32) NOT NULL DEFAULT 'queued',
    scheduled_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    published_at           TIMESTAMPTZ,
    external_url           TEXT,
    retry_count            INTEGER NOT NULL DEFAULT 0,
    last_error_message     TEXT,
    created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.listing_events (
    id                  BIGSERIAL PRIMARY KEY,
    organization_id     BIGINT REFERENCES public.organizations(id) ON DELETE CASCADE,
    product_id          BIGINT REFERENCES public.products(id) ON DELETE CASCADE,
    platform_listing_id BIGINT REFERENCES public.platform_listings(id) ON DELETE CASCADE,
    event_type          VARCHAR(40) NOT NULL,
    payload             JSONB,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
