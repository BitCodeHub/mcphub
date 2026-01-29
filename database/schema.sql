-- MCPHub Marketplace Database Schema
-- PostgreSQL 15+
-- Generated: 2025

-- ============================================================================
-- EXTENSIONS
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";        -- For fuzzy text search
CREATE EXTENSION IF NOT EXISTS "btree_gin";      -- For composite GIN indexes

-- ============================================================================
-- ENUMS
-- ============================================================================

CREATE TYPE user_role AS ENUM ('user', 'developer', 'admin', 'moderator');
CREATE TYPE org_role AS ENUM ('owner', 'admin', 'member', 'billing');
CREATE TYPE verification_level AS ENUM ('unverified', 'email_verified', 'identity_verified', 'official');
CREATE TYPE server_status AS ENUM ('draft', 'pending_review', 'published', 'suspended', 'archived');
CREATE TYPE subscription_tier AS ENUM ('free', 'starter', 'professional', 'enterprise');
CREATE TYPE subscription_status AS ENUM ('active', 'past_due', 'canceled', 'paused', 'trialing');
CREATE TYPE api_key_scope AS ENUM ('read', 'write', 'admin');
CREATE TYPE featured_type AS ENUM ('homepage', 'category', 'search', 'staff_pick');
CREATE TYPE analytics_event AS ENUM ('view', 'install', 'uninstall', 'api_call', 'error', 'rating', 'review');

-- ============================================================================
-- USERS
-- ============================================================================

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) NOT NULL UNIQUE,
    email_verified_at TIMESTAMPTZ,
    username VARCHAR(50) NOT NULL UNIQUE,
    display_name VARCHAR(100),
    password_hash VARCHAR(255),  -- NULL for OAuth-only users
    avatar_url TEXT,
    bio TEXT,
    website_url VARCHAR(500),
    github_username VARCHAR(50),
    twitter_handle VARCHAR(50),
    role user_role NOT NULL DEFAULT 'user',
    verification_level verification_level NOT NULL DEFAULT 'unverified',
    is_active BOOLEAN NOT NULL DEFAULT true,
    last_login_at TIMESTAMPTZ,
    login_count INTEGER NOT NULL DEFAULT 0,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_created_at ON users(created_at DESC);
CREATE INDEX idx_users_github ON users(github_username) WHERE github_username IS NOT NULL;
CREATE INDEX idx_users_search ON users USING gin(username gin_trgm_ops, display_name gin_trgm_ops);

-- ============================================================================
-- ORGANIZATIONS
-- ============================================================================

CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    logo_url TEXT,
    website_url VARCHAR(500),
    github_org VARCHAR(50),
    support_email VARCHAR(255),
    billing_email VARCHAR(255),
    verification_level verification_level NOT NULL DEFAULT 'unverified',
    is_active BOOLEAN NOT NULL DEFAULT true,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_orgs_slug ON organizations(slug);
CREATE INDEX idx_orgs_name ON organizations USING gin(name gin_trgm_ops);
CREATE INDEX idx_orgs_verification ON organizations(verification_level);

-- Organization Members (many-to-many with roles)
CREATE TABLE organization_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role org_role NOT NULL DEFAULT 'member',
    invited_by UUID REFERENCES users(id) ON DELETE SET NULL,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(organization_id, user_id)
);

CREATE INDEX idx_org_members_org ON organization_members(organization_id);
CREATE INDEX idx_org_members_user ON organization_members(user_id);

-- ============================================================================
-- CATEGORIES
-- ============================================================================

CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    icon VARCHAR(50),          -- Icon identifier (e.g., 'database', 'cloud', 'ai')
    color VARCHAR(7),          -- Hex color code
    parent_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    display_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    server_count INTEGER NOT NULL DEFAULT 0,  -- Denormalized for performance
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_categories_slug ON categories(slug);
CREATE INDEX idx_categories_parent ON categories(parent_id);
CREATE INDEX idx_categories_order ON categories(display_order);

-- ============================================================================
-- TAGS
-- ============================================================================

CREATE TABLE tags (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(50) NOT NULL,
    description TEXT,
    usage_count INTEGER NOT NULL DEFAULT 0,  -- Denormalized for performance
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_tags_slug ON tags(slug);
CREATE INDEX idx_tags_usage ON tags(usage_count DESC);
CREATE INDEX idx_tags_search ON tags USING gin(name gin_trgm_ops);

-- ============================================================================
-- SERVERS (MCP Servers - Core Entity)
-- ============================================================================

CREATE TABLE servers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug VARCHAR(100) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    short_description VARCHAR(200) NOT NULL,
    description TEXT,                         -- Full markdown description
    readme TEXT,                              -- README content
    
    -- Ownership
    owner_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    owner_org_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
    
    -- Categorization
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    
    -- Repository & Package Info
    repository_url VARCHAR(500),
    homepage_url VARCHAR(500),
    documentation_url VARCHAR(500),
    npm_package VARCHAR(200),
    pypi_package VARCHAR(200),
    docker_image VARCHAR(200),
    
    -- Version & Compatibility
    latest_version VARCHAR(50),
    mcp_sdk_version VARCHAR(20),              -- Compatible MCP SDK version
    supported_transports TEXT[],              -- ['stdio', 'http', 'websocket']
    
    -- Media
    icon_url TEXT,
    banner_url TEXT,
    screenshots TEXT[],
    
    -- Server Capabilities (from MCP spec)
    capabilities JSONB DEFAULT '{}',          -- { tools: [], resources: [], prompts: [] }
    
    -- Stats (denormalized for performance)
    install_count INTEGER NOT NULL DEFAULT 0,
    view_count INTEGER NOT NULL DEFAULT 0,
    star_count INTEGER NOT NULL DEFAULT 0,
    rating_average DECIMAL(3,2) DEFAULT 0,
    rating_count INTEGER NOT NULL DEFAULT 0,
    review_count INTEGER NOT NULL DEFAULT 0,
    
    -- Status & Moderation
    status server_status NOT NULL DEFAULT 'draft',
    is_featured BOOLEAN NOT NULL DEFAULT false,
    is_official BOOLEAN NOT NULL DEFAULT false,  -- Official/first-party server
    is_deprecated BOOLEAN NOT NULL DEFAULT false,
    deprecation_message TEXT,
    
    -- Pricing
    is_free BOOLEAN NOT NULL DEFAULT true,
    pricing_model VARCHAR(20) DEFAULT 'free',    -- free, freemium, paid, contact
    price_monthly DECIMAL(10,2),
    price_yearly DECIMAL(10,2),
    
    -- Metadata
    keywords TEXT[],
    license VARCHAR(50),
    metadata JSONB DEFAULT '{}',
    
    -- Timestamps
    published_at TIMESTAMPTZ,
    last_updated_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT chk_server_owner CHECK (
        (owner_user_id IS NOT NULL AND owner_org_id IS NULL) OR
        (owner_user_id IS NULL AND owner_org_id IS NOT NULL)
    )
);

-- Primary indexes
CREATE INDEX idx_servers_slug ON servers(slug);
CREATE INDEX idx_servers_status ON servers(status);
CREATE INDEX idx_servers_category ON servers(category_id);
CREATE INDEX idx_servers_owner_user ON servers(owner_user_id) WHERE owner_user_id IS NOT NULL;
CREATE INDEX idx_servers_owner_org ON servers(owner_org_id) WHERE owner_org_id IS NOT NULL;

-- Discovery & ranking indexes
CREATE INDEX idx_servers_featured ON servers(is_featured, status) WHERE is_featured = true;
CREATE INDEX idx_servers_popular ON servers(install_count DESC, rating_average DESC) WHERE status = 'published';
CREATE INDEX idx_servers_recent ON servers(published_at DESC) WHERE status = 'published';
CREATE INDEX idx_servers_rating ON servers(rating_average DESC, rating_count DESC) WHERE status = 'published';

-- Search indexes
CREATE INDEX idx_servers_search ON servers USING gin(
    name gin_trgm_ops,
    short_description gin_trgm_ops
);
CREATE INDEX idx_servers_keywords ON servers USING gin(keywords);
CREATE INDEX idx_servers_capabilities ON servers USING gin(capabilities jsonb_path_ops);

-- Server-Tag relationship (many-to-many)
CREATE TABLE server_tags (
    server_id UUID NOT NULL REFERENCES servers(id) ON DELETE CASCADE,
    tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (server_id, tag_id)
);

CREATE INDEX idx_server_tags_server ON server_tags(server_id);
CREATE INDEX idx_server_tags_tag ON server_tags(tag_id);

-- Server Versions
CREATE TABLE server_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    server_id UUID NOT NULL REFERENCES servers(id) ON DELETE CASCADE,
    version VARCHAR(50) NOT NULL,
    changelog TEXT,
    release_notes TEXT,
    download_url TEXT,
    checksum_sha256 VARCHAR(64),
    file_size_bytes BIGINT,
    is_prerelease BOOLEAN NOT NULL DEFAULT false,
    is_yanked BOOLEAN NOT NULL DEFAULT false,
    download_count INTEGER NOT NULL DEFAULT 0,
    published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(server_id, version)
);

CREATE INDEX idx_server_versions_server ON server_versions(server_id);
CREATE INDEX idx_server_versions_published ON server_versions(server_id, published_at DESC);

-- Server Stars (bookmarks/favorites)
CREATE TABLE server_stars (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    server_id UUID NOT NULL REFERENCES servers(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, server_id)
);

CREATE INDEX idx_server_stars_server ON server_stars(server_id);
CREATE INDEX idx_server_stars_user ON server_stars(user_id);

-- ============================================================================
-- VERIFICATION STATUS
-- ============================================================================

CREATE TABLE verification_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Can verify either user or org
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    
    requested_level verification_level NOT NULL,
    current_level verification_level NOT NULL,
    
    -- Documentation
    documents JSONB DEFAULT '[]',             -- Array of document URLs/references
    notes TEXT,
    
    -- Review
    status VARCHAR(20) NOT NULL DEFAULT 'pending',  -- pending, approved, rejected
    reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMPTZ,
    rejection_reason TEXT,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    CONSTRAINT chk_verification_target CHECK (
        (user_id IS NOT NULL AND organization_id IS NULL) OR
        (user_id IS NULL AND organization_id IS NOT NULL)
    )
);

CREATE INDEX idx_verification_user ON verification_requests(user_id) WHERE user_id IS NOT NULL;
CREATE INDEX idx_verification_org ON verification_requests(organization_id) WHERE organization_id IS NOT NULL;
CREATE INDEX idx_verification_status ON verification_requests(status);

-- ============================================================================
-- REVIEWS & RATINGS
-- ============================================================================

CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    server_id UUID NOT NULL REFERENCES servers(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Rating (1-5 stars)
    rating SMALLINT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    
    -- Review content
    title VARCHAR(200),
    body TEXT,
    
    -- Detailed ratings (optional)
    rating_ease_of_use SMALLINT CHECK (rating_ease_of_use >= 1 AND rating_ease_of_use <= 5),
    rating_documentation SMALLINT CHECK (rating_documentation >= 1 AND rating_documentation <= 5),
    rating_reliability SMALLINT CHECK (rating_reliability >= 1 AND rating_reliability <= 5),
    rating_support SMALLINT CHECK (rating_support >= 1 AND rating_support <= 5),
    
    -- Version reviewed
    version VARCHAR(50),
    
    -- Moderation
    is_verified_install BOOLEAN NOT NULL DEFAULT false,  -- Did user actually install?
    is_approved BOOLEAN NOT NULL DEFAULT true,
    is_featured BOOLEAN NOT NULL DEFAULT false,
    flagged_count INTEGER NOT NULL DEFAULT 0,
    
    -- Helpfulness
    helpful_count INTEGER NOT NULL DEFAULT 0,
    unhelpful_count INTEGER NOT NULL DEFAULT 0,
    
    -- Developer response
    developer_response TEXT,
    developer_response_at TIMESTAMPTZ,
    developer_response_by UUID REFERENCES users(id) ON DELETE SET NULL,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    UNIQUE(server_id, user_id)  -- One review per user per server
);

CREATE INDEX idx_reviews_server ON reviews(server_id);
CREATE INDEX idx_reviews_user ON reviews(user_id);
CREATE INDEX idx_reviews_rating ON reviews(server_id, rating);
CREATE INDEX idx_reviews_recent ON reviews(server_id, created_at DESC);
CREATE INDEX idx_reviews_helpful ON reviews(server_id, helpful_count DESC);
CREATE INDEX idx_reviews_featured ON reviews(is_featured) WHERE is_featured = true;

-- Review helpfulness votes
CREATE TABLE review_votes (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    review_id UUID NOT NULL REFERENCES reviews(id) ON DELETE CASCADE,
    is_helpful BOOLEAN NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, review_id)
);

CREATE INDEX idx_review_votes_review ON review_votes(review_id);

-- ============================================================================
-- FEATURED LISTINGS
-- ============================================================================

CREATE TABLE featured_listings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    server_id UUID NOT NULL REFERENCES servers(id) ON DELETE CASCADE,
    
    feature_type featured_type NOT NULL,
    category_id UUID REFERENCES categories(id) ON DELETE CASCADE,  -- For category features
    
    -- Display
    title VARCHAR(100),           -- Custom title for feature
    subtitle VARCHAR(200),        -- Custom subtitle
    custom_image_url TEXT,        -- Override server icon
    
    -- Scheduling
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    display_order INTEGER NOT NULL DEFAULT 0,
    
    -- Tracking
    impression_count INTEGER NOT NULL DEFAULT 0,
    click_count INTEGER NOT NULL DEFAULT 0,
    
    -- Admin
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_featured_server ON featured_listings(server_id);
CREATE INDEX idx_featured_type ON featured_listings(feature_type);
CREATE INDEX idx_featured_dates ON featured_listings(start_date, end_date);
CREATE INDEX idx_featured_active ON featured_listings(feature_type, is_active, start_date, end_date)
    WHERE is_active = true;
CREATE INDEX idx_featured_category ON featured_listings(category_id) WHERE category_id IS NOT NULL;

-- ============================================================================
-- ANALYTICS
-- ============================================================================

CREATE TABLE analytics_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_type analytics_event NOT NULL,
    
    -- Context
    server_id UUID REFERENCES servers(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    session_id UUID,
    
    -- Event data
    event_data JSONB DEFAULT '{}',
    
    -- Client info
    ip_address INET,
    user_agent TEXT,
    referrer TEXT,
    country_code CHAR(2),
    
    -- Timestamp (partitionable)
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
) PARTITION BY RANGE (created_at);

-- Create partitions for analytics (monthly)
CREATE TABLE analytics_events_2025_01 PARTITION OF analytics_events
    FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');
CREATE TABLE analytics_events_2025_02 PARTITION OF analytics_events
    FOR VALUES FROM ('2025-02-01') TO ('2025-03-01');
CREATE TABLE analytics_events_2025_03 PARTITION OF analytics_events
    FOR VALUES FROM ('2025-03-01') TO ('2025-04-01');
CREATE TABLE analytics_events_2025_04 PARTITION OF analytics_events
    FOR VALUES FROM ('2025-04-01') TO ('2025-05-01');
CREATE TABLE analytics_events_2025_05 PARTITION OF analytics_events
    FOR VALUES FROM ('2025-05-01') TO ('2025-06-01');
CREATE TABLE analytics_events_2025_06 PARTITION OF analytics_events
    FOR VALUES FROM ('2025-06-01') TO ('2025-07-01');
CREATE TABLE analytics_events_2025_07 PARTITION OF analytics_events
    FOR VALUES FROM ('2025-07-01') TO ('2025-08-01');
CREATE TABLE analytics_events_2025_08 PARTITION OF analytics_events
    FOR VALUES FROM ('2025-08-01') TO ('2025-09-01');
CREATE TABLE analytics_events_2025_09 PARTITION OF analytics_events
    FOR VALUES FROM ('2025-09-01') TO ('2025-10-01');
CREATE TABLE analytics_events_2025_10 PARTITION OF analytics_events
    FOR VALUES FROM ('2025-10-01') TO ('2025-11-01');
CREATE TABLE analytics_events_2025_11 PARTITION OF analytics_events
    FOR VALUES FROM ('2025-11-01') TO ('2025-12-01');
CREATE TABLE analytics_events_2025_12 PARTITION OF analytics_events
    FOR VALUES FROM ('2025-12-01') TO ('2026-01-01');

CREATE INDEX idx_analytics_server ON analytics_events(server_id, created_at DESC);
CREATE INDEX idx_analytics_user ON analytics_events(user_id, created_at DESC) WHERE user_id IS NOT NULL;
CREATE INDEX idx_analytics_type ON analytics_events(event_type, created_at DESC);
CREATE INDEX idx_analytics_session ON analytics_events(session_id) WHERE session_id IS NOT NULL;

-- Aggregated daily stats (materialized for performance)
CREATE TABLE analytics_daily_stats (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    server_id UUID NOT NULL REFERENCES servers(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    
    views INTEGER NOT NULL DEFAULT 0,
    unique_views INTEGER NOT NULL DEFAULT 0,
    installs INTEGER NOT NULL DEFAULT 0,
    uninstalls INTEGER NOT NULL DEFAULT 0,
    api_calls INTEGER NOT NULL DEFAULT 0,
    errors INTEGER NOT NULL DEFAULT 0,
    
    -- Geographic breakdown
    country_stats JSONB DEFAULT '{}',
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    UNIQUE(server_id, date)
);

CREATE INDEX idx_analytics_daily_server ON analytics_daily_stats(server_id, date DESC);
CREATE INDEX idx_analytics_daily_date ON analytics_daily_stats(date DESC);

-- ============================================================================
-- API KEYS
-- ============================================================================

CREATE TABLE api_keys (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Ownership
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    
    -- Key info
    name VARCHAR(100) NOT NULL,
    key_prefix VARCHAR(8) NOT NULL,           -- First 8 chars for identification
    key_hash VARCHAR(64) NOT NULL,            -- SHA-256 hash of full key
    
    -- Permissions
    scopes api_key_scope[] NOT NULL DEFAULT '{read}',
    allowed_servers UUID[],                    -- NULL = all servers
    allowed_ips INET[],                        -- NULL = any IP
    
    -- Rate limiting
    rate_limit_per_minute INTEGER DEFAULT 60,
    rate_limit_per_day INTEGER DEFAULT 10000,
    
    -- Usage tracking
    last_used_at TIMESTAMPTZ,
    usage_count BIGINT NOT NULL DEFAULT 0,
    
    -- Lifecycle
    expires_at TIMESTAMPTZ,
    is_active BOOLEAN NOT NULL DEFAULT true,
    revoked_at TIMESTAMPTZ,
    revoked_by UUID REFERENCES users(id) ON DELETE SET NULL,
    revocation_reason TEXT,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    CONSTRAINT chk_api_key_owner CHECK (
        (user_id IS NOT NULL AND organization_id IS NULL) OR
        (user_id IS NULL AND organization_id IS NOT NULL)
    )
);

CREATE INDEX idx_api_keys_prefix ON api_keys(key_prefix);
CREATE INDEX idx_api_keys_hash ON api_keys(key_hash);
CREATE INDEX idx_api_keys_user ON api_keys(user_id) WHERE user_id IS NOT NULL;
CREATE INDEX idx_api_keys_org ON api_keys(organization_id) WHERE organization_id IS NOT NULL;
CREATE INDEX idx_api_keys_active ON api_keys(is_active) WHERE is_active = true;

-- ============================================================================
-- SUBSCRIPTIONS
-- ============================================================================

CREATE TABLE subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Subscriber
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    
    -- Plan details
    tier subscription_tier NOT NULL,
    status subscription_status NOT NULL DEFAULT 'active',
    
    -- Billing
    stripe_customer_id VARCHAR(50),
    stripe_subscription_id VARCHAR(50),
    
    -- Limits
    server_limit INTEGER NOT NULL DEFAULT 5,
    api_calls_limit INTEGER NOT NULL DEFAULT 10000,
    team_members_limit INTEGER NOT NULL DEFAULT 1,
    
    -- Period
    current_period_start TIMESTAMPTZ NOT NULL,
    current_period_end TIMESTAMPTZ NOT NULL,
    trial_end TIMESTAMPTZ,
    cancel_at TIMESTAMPTZ,
    canceled_at TIMESTAMPTZ,
    
    -- Usage this period
    servers_used INTEGER NOT NULL DEFAULT 0,
    api_calls_used INTEGER NOT NULL DEFAULT 0,
    
    metadata JSONB DEFAULT '{}',
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    CONSTRAINT chk_subscription_owner CHECK (
        (user_id IS NOT NULL AND organization_id IS NULL) OR
        (user_id IS NULL AND organization_id IS NOT NULL)
    )
);

CREATE INDEX idx_subscriptions_user ON subscriptions(user_id) WHERE user_id IS NOT NULL;
CREATE INDEX idx_subscriptions_org ON subscriptions(organization_id) WHERE organization_id IS NOT NULL;
CREATE INDEX idx_subscriptions_status ON subscriptions(status);
CREATE INDEX idx_subscriptions_tier ON subscriptions(tier);
CREATE INDEX idx_subscriptions_stripe ON subscriptions(stripe_subscription_id) WHERE stripe_subscription_id IS NOT NULL;
CREATE INDEX idx_subscriptions_period_end ON subscriptions(current_period_end);

-- Subscription invoices
CREATE TABLE subscription_invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    subscription_id UUID NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
    
    stripe_invoice_id VARCHAR(50),
    
    amount_cents INTEGER NOT NULL,
    currency CHAR(3) NOT NULL DEFAULT 'USD',
    status VARCHAR(20) NOT NULL,  -- draft, open, paid, void, uncollectible
    
    invoice_url TEXT,
    pdf_url TEXT,
    
    period_start TIMESTAMPTZ NOT NULL,
    period_end TIMESTAMPTZ NOT NULL,
    paid_at TIMESTAMPTZ,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_invoices_subscription ON subscription_invoices(subscription_id);
CREATE INDEX idx_invoices_stripe ON subscription_invoices(stripe_invoice_id) WHERE stripe_invoice_id IS NOT NULL;

-- ============================================================================
-- AUDIT LOG
-- ============================================================================

CREATE TABLE audit_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Actor
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    api_key_id UUID REFERENCES api_keys(id) ON DELETE SET NULL,
    
    -- Action
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(50) NOT NULL,
    resource_id UUID,
    
    -- Details
    old_values JSONB,
    new_values JSONB,
    metadata JSONB DEFAULT '{}',
    
    -- Context
    ip_address INET,
    user_agent TEXT,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_user ON audit_log(user_id, created_at DESC);
CREATE INDEX idx_audit_resource ON audit_log(resource_type, resource_id, created_at DESC);
CREATE INDEX idx_audit_action ON audit_log(action, created_at DESC);
CREATE INDEX idx_audit_created ON audit_log(created_at DESC);

-- ============================================================================
-- HELPER FUNCTIONS
-- ============================================================================

-- Update updated_at timestamp automatically
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to all tables with updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_orgs_updated_at BEFORE UPDATE ON organizations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_servers_updated_at BEFORE UPDATE ON servers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON reviews
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_featured_updated_at BEFORE UPDATE ON featured_listings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON subscriptions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_api_keys_updated_at BEFORE UPDATE ON api_keys
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_verification_updated_at BEFORE UPDATE ON verification_requests
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to update server rating stats
CREATE OR REPLACE FUNCTION update_server_rating_stats()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        UPDATE servers SET
            rating_count = (SELECT COUNT(*) FROM reviews WHERE server_id = OLD.server_id),
            rating_average = COALESCE((SELECT AVG(rating)::DECIMAL(3,2) FROM reviews WHERE server_id = OLD.server_id), 0),
            review_count = (SELECT COUNT(*) FROM reviews WHERE server_id = OLD.server_id AND body IS NOT NULL)
        WHERE id = OLD.server_id;
        RETURN OLD;
    ELSE
        UPDATE servers SET
            rating_count = (SELECT COUNT(*) FROM reviews WHERE server_id = NEW.server_id),
            rating_average = COALESCE((SELECT AVG(rating)::DECIMAL(3,2) FROM reviews WHERE server_id = NEW.server_id), 0),
            review_count = (SELECT COUNT(*) FROM reviews WHERE server_id = NEW.server_id AND body IS NOT NULL)
        WHERE id = NEW.server_id;
        RETURN NEW;
    END IF;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_server_ratings AFTER INSERT OR UPDATE OR DELETE ON reviews
    FOR EACH ROW EXECUTE FUNCTION update_server_rating_stats();

-- Function to update tag usage count
CREATE OR REPLACE FUNCTION update_tag_usage_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        UPDATE tags SET usage_count = (
            SELECT COUNT(*) FROM server_tags WHERE tag_id = OLD.tag_id
        ) WHERE id = OLD.tag_id;
        RETURN OLD;
    ELSE
        UPDATE tags SET usage_count = (
            SELECT COUNT(*) FROM server_tags WHERE tag_id = NEW.tag_id
        ) WHERE id = NEW.tag_id;
        RETURN NEW;
    END IF;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_tag_counts AFTER INSERT OR DELETE ON server_tags
    FOR EACH ROW EXECUTE FUNCTION update_tag_usage_count();

-- Function to update category server count
CREATE OR REPLACE FUNCTION update_category_server_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'DELETE' OR (TG_OP = 'UPDATE' AND OLD.category_id IS DISTINCT FROM NEW.category_id) THEN
        IF OLD.category_id IS NOT NULL THEN
            UPDATE categories SET server_count = (
                SELECT COUNT(*) FROM servers WHERE category_id = OLD.category_id AND status = 'published'
            ) WHERE id = OLD.category_id;
        END IF;
    END IF;
    
    IF TG_OP = 'INSERT' OR (TG_OP = 'UPDATE' AND OLD.category_id IS DISTINCT FROM NEW.category_id) THEN
        IF NEW.category_id IS NOT NULL THEN
            UPDATE categories SET server_count = (
                SELECT COUNT(*) FROM servers WHERE category_id = NEW.category_id AND status = 'published'
            ) WHERE id = NEW.category_id;
        END IF;
    END IF;
    
    IF TG_OP = 'DELETE' THEN
        RETURN OLD;
    ELSE
        RETURN NEW;
    END IF;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_category_counts AFTER INSERT OR UPDATE OR DELETE ON servers
    FOR EACH ROW EXECUTE FUNCTION update_category_server_count();

-- Function to update server star count
CREATE OR REPLACE FUNCTION update_server_star_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        UPDATE servers SET star_count = (
            SELECT COUNT(*) FROM server_stars WHERE server_id = OLD.server_id
        ) WHERE id = OLD.server_id;
        RETURN OLD;
    ELSE
        UPDATE servers SET star_count = (
            SELECT COUNT(*) FROM server_stars WHERE server_id = NEW.server_id
        ) WHERE id = NEW.server_id;
        RETURN NEW;
    END IF;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_star_counts AFTER INSERT OR DELETE ON server_stars
    FOR EACH ROW EXECUTE FUNCTION update_server_star_count();

-- ============================================================================
-- VIEWS
-- ============================================================================

-- Popular servers view
CREATE VIEW v_popular_servers AS
SELECT 
    s.*,
    u.username AS owner_username,
    u.display_name AS owner_display_name,
    o.name AS owner_org_name,
    o.slug AS owner_org_slug,
    c.name AS category_name,
    c.slug AS category_slug
FROM servers s
LEFT JOIN users u ON s.owner_user_id = u.id
LEFT JOIN organizations o ON s.owner_org_id = o.id
LEFT JOIN categories c ON s.category_id = c.id
WHERE s.status = 'published'
ORDER BY s.install_count DESC, s.rating_average DESC;

-- Server search view with all relevant data
CREATE VIEW v_server_search AS
SELECT 
    s.id,
    s.slug,
    s.name,
    s.short_description,
    s.icon_url,
    s.latest_version,
    s.install_count,
    s.rating_average,
    s.rating_count,
    s.is_featured,
    s.is_official,
    s.is_free,
    s.published_at,
    s.keywords,
    c.slug AS category_slug,
    c.name AS category_name,
    COALESCE(u.username, o.slug) AS owner_slug,
    COALESCE(u.display_name, o.name) AS owner_name,
    CASE WHEN o.id IS NOT NULL THEN 'organization' ELSE 'user' END AS owner_type,
    COALESCE(u.verification_level, o.verification_level) AS owner_verification,
    array_agg(DISTINCT t.name) FILTER (WHERE t.id IS NOT NULL) AS tags
FROM servers s
LEFT JOIN users u ON s.owner_user_id = u.id
LEFT JOIN organizations o ON s.owner_org_id = o.id
LEFT JOIN categories c ON s.category_id = c.id
LEFT JOIN server_tags st ON s.id = st.server_id
LEFT JOIN tags t ON st.tag_id = t.id
WHERE s.status = 'published'
GROUP BY s.id, c.id, u.id, o.id;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on sensitive tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE organization_members ENABLE ROW LEVEL SECURITY;

-- Users can view their own data (policies would be expanded with proper auth context)
-- These are placeholder policies - actual implementation depends on auth system

CREATE POLICY users_self_access ON users
    FOR ALL USING (true);  -- Simplified; real policy checks auth.uid()

CREATE POLICY api_keys_owner_access ON api_keys
    FOR ALL USING (true);  -- Simplified; real policy checks ownership

CREATE POLICY subscriptions_owner_access ON subscriptions
    FOR ALL USING (true);  -- Simplified; real policy checks ownership

-- ============================================================================
-- SAMPLE DATA SEEDING (for development)
-- ============================================================================

-- Insert default categories
INSERT INTO categories (slug, name, description, icon, display_order) VALUES
('ai-ml', 'AI & Machine Learning', 'Servers for AI models, embeddings, and ML tools', 'brain', 1),
('databases', 'Databases', 'Database connectors and query tools', 'database', 2),
('cloud', 'Cloud Services', 'AWS, GCP, Azure, and other cloud integrations', 'cloud', 3),
('devtools', 'Developer Tools', 'Code analysis, testing, and development utilities', 'code', 4),
('productivity', 'Productivity', 'Task management, notes, and workflow automation', 'check-square', 5),
('communication', 'Communication', 'Email, messaging, and notification services', 'message-circle', 6),
('file-systems', 'File Systems', 'File management and storage integrations', 'folder', 7),
('search', 'Search & Discovery', 'Search engines and content discovery tools', 'search', 8),
('security', 'Security', 'Authentication, encryption, and security tools', 'shield', 9),
('data', 'Data & Analytics', 'Data processing, visualization, and analytics', 'bar-chart', 10);

-- Insert common tags
INSERT INTO tags (slug, name) VALUES
('official', 'Official'),
('open-source', 'Open Source'),
('enterprise', 'Enterprise'),
('beta', 'Beta'),
('new', 'New'),
('popular', 'Popular'),
('free', 'Free'),
('premium', 'Premium'),
('self-hosted', 'Self-Hosted'),
('cloud-hosted', 'Cloud Hosted'),
('stdio', 'STDIO Transport'),
('http', 'HTTP Transport'),
('websocket', 'WebSocket Transport');

COMMENT ON TABLE servers IS 'Core table for MCP server listings in the marketplace';
COMMENT ON TABLE users IS 'User accounts for the marketplace';
COMMENT ON TABLE organizations IS 'Organization/team accounts that can publish servers';
COMMENT ON TABLE reviews IS 'User reviews and ratings for servers';
COMMENT ON TABLE analytics_events IS 'Partitioned table for event tracking (monthly partitions)';
COMMENT ON TABLE api_keys IS 'API keys for programmatic marketplace access';
COMMENT ON TABLE subscriptions IS 'User/org subscription plans and billing';
