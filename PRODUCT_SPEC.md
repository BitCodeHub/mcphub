# MCPHub Product Specification

**Version:** 1.0  
**Date:** January 2026  
**Status:** Draft  

---

## Executive Summary

MCPHub is a curated marketplace for MCP (Model Context Protocol) connectors that solves the critical discovery and trust problem in the rapidly growing MCP ecosystem. With 10,000+ servers in the wild but no centralized quality control, developers waste hours evaluating options and often deploy insecure or abandoned servers. MCPHub provides verified, searchable, one-click installable MCP servers with community reviews and security scoring.

---

## 1. Problem Statement

### The MCP Discovery Crisis

The MCP ecosystem has exploded from zero to 10,000+ servers in just over a year, adopted by every major AI platform (OpenAI, Google, Microsoft, Anthropic). However, **finding a quality, secure, maintained MCP server is a nightmare**.

#### Current Pain Points

| Problem | Impact |
|---------|--------|
| **Fragmented Discovery** | Servers scattered across GitHub, npm, PyPI, Docker Hub, and 4+ unofficial directories (mcp.so, pulsemcp.com, mcpindex.net, open-mcp.org) |
| **No Quality Signals** | No way to know if a server is secure, maintained, or actually works |
| **Security Risks** | 53% of MCP servers use hardcoded credentials (Astrix Security research) |
| **Abandonment** | Many servers are proof-of-concepts, unmaintained after initial commit |
| **Installation Friction** | Complex setup: clone repo → install deps → configure → add to client config |
| **No Reviews** | Developers can't learn from others' experiences |

#### Supporting Data

From our [MCP Ecosystem Research](/Users/jimmysmacstudio/clawd/research/mcp-ecosystem.md):

- **53% of servers** have hardcoded credentials (CVE-2025-6514)
- **Protocol v2** (with OAuth) has limited adoption—most servers stuck on v1
- Enterprise adoption blocked by: security, permissions, SSO, visibility gaps
- Official registry exists but is **metadata-only** (points elsewhere, no curation)

#### User Quotes (Synthesized from Community)

> "I spent 3 hours finding a Postgres MCP server that actually worked with Claude Desktop. Half were broken, one had my connection string hardcoded in the example."

> "We can't use community MCP servers in production. No security audits, no SLAs, no support."

> "The official registry just lists packages—no reviews, no security info, no 'does this thing even work?'"

---

## 2. Solution: MCPHub

### Vision

**MCPHub is the App Store for MCP servers**—a curated marketplace where developers discover, evaluate, and install trusted MCP connectors with confidence.

### Core Value Proposition

| For | We Provide |
|-----|------------|
| **Individual Developers** | Searchable directory with reviews, one-click install, and security scores |
| **Teams** | Shared server configurations, private registries, and usage analytics |
| **Enterprises** | Verified publishers, SLA-backed servers, compliance certifications, and audit logs |
| **Server Authors** | Distribution channel, visibility, monetization, and feedback |

### Differentiation from Existing Solutions

| Solution | Limitation | MCPHub Advantage |
|----------|------------|------------------|
| **Official MCP Registry** | Metadata only, no curation | Full curation, reviews, security scores |
| **mcp.so / pulsemcp.com** | Lists exist, no quality control | Verification program, automated testing |
| **GitHub Search** | Noise, no MCP-specific context | MCP-native UX, protocol version tracking |
| **awesome-mcp-servers** | Static list, no discovery UX | Dynamic, searchable, sortable, filterable |

---

## 3. Target Users

### Primary Personas

#### 1. **Indie AI Developer (Alex)**
- **Role:** Building AI-powered apps with Claude/OpenAI APIs
- **Pain:** Can't find reliable MCP servers, wastes time on broken ones
- **Goal:** Get working integrations fast
- **MCPHub Value:** One-click install, reviews, "it just works"

#### 2. **Startup Tech Lead (Jordan)**
- **Role:** Leading 5-person team building AI product
- **Pain:** Team using inconsistent MCP servers, no shared config
- **Goal:** Standardize on vetted servers
- **MCPHub Value:** Team workspaces, shared configs, private bookmarks

#### 3. **Enterprise Architect (Morgan)**
- **Role:** Platform team at Fortune 500
- **Pain:** Can't approve community servers without audits
- **Goal:** Secure, compliant MCP deployment
- **MCPHub Value:** Verified publishers, SOC2 servers, private registry

#### 4. **MCP Server Author (Sam)**
- **Role:** Built an MCP server for internal tool, wants to share
- **Pain:** No distribution channel, no feedback, invisible
- **Goal:** Get users, build reputation, maybe monetize
- **MCPHub Value:** Publishing platform, analytics, verified badge, tipping

### User Segments by Size

| Segment | Count (Est.) | Needs | Willingness to Pay |
|---------|--------------|-------|---------------------|
| Hobbyists | 100K+ | Free tier, reviews | $0 |
| Indie Devs | 50K | One-click install, bookmarks | $0-10/mo |
| Startups | 10K | Team features, priority support | $99-299/mo |
| Enterprises | 500+ | Private registry, compliance | $999+/mo |

---

## 4. Core Features

### 4.1 Server Directory

**The browsable catalog of all MCP servers**

#### Features
- **Category Taxonomy:** Databases, APIs, DevTools, Productivity, Communication, etc.
- **Rich Metadata:** Description, author, license, protocol version, supported clients
- **Screenshots/Videos:** Demo recordings showing server in action
- **Changelog:** Version history with release notes
- **Dependencies:** What the server requires (env vars, API keys, external services)

#### Information Architecture
```
MCPHub
├── Categories
│   ├── Databases (PostgreSQL, MySQL, MongoDB, Redis...)
│   ├── Cloud Platforms (AWS, GCP, Azure, Cloudflare...)
│   ├── Version Control (GitHub, GitLab, Bitbucket...)
│   ├── Communication (Slack, Discord, Email...)
│   ├── Productivity (Notion, Airtable, Linear...)
│   ├── File Systems (Local, Google Drive, S3...)
│   ├── Search (Brave, Elasticsearch, Algolia...)
│   ├── Browser Automation (Puppeteer, Playwright...)
│   ├── Developer Tools (Docker, Kubernetes, Sentry...)
│   └── [20+ categories based on ecosystem research]
├── Collections
│   ├── Staff Picks
│   ├── Most Popular
│   ├── Rising Stars
│   ├── Enterprise Ready
│   └── Security Audited
└── Publishers
    ├── Official (MCP Steering Group)
    ├── Verified Companies
    └── Community
```

### 4.2 Search & Discovery

**Find the right server in seconds**

#### Search Capabilities
- **Full-text search:** Server names, descriptions, tools, resources
- **Filters:**
  - Protocol version (v1, v2)
  - Transport (stdio, HTTP+SSE, Streamable HTTP)
  - SDK/Language (TypeScript, Python, Go, Rust...)
  - Client compatibility (Claude Desktop, Cursor, VS Code...)
  - Security score (A/B/C/D/F)
  - Verification status (Official, Verified, Community)
  - License (MIT, Apache, GPL, Commercial)
  - Last updated (within week/month/year)
  
- **Sort options:** Popularity, rating, recent, security score, downloads

#### Smart Recommendations
- "Developers who installed X also installed Y"
- "Similar servers to [current view]"
- "Trending in your tech stack"

### 4.3 Verification Program

**Trust badges that mean something**

#### Verification Tiers

| Tier | Badge | Requirements | Cost |
|------|-------|--------------|------|
| **Community** | None | Any published server | Free |
| **Verified** | ✓ | Identity verified, basic security check, working installation | $99/year |
| **Featured** | ⭐ | Verified + code review, uptime monitoring, priority listing | $299/year |
| **Enterprise** | 🏢 | Featured + security audit, SLA, compliance docs, dedicated support | $999/year |

#### Security Scoring

Automated analysis on every server:

| Check | Weight | Description |
|-------|--------|-------------|
| **No Hardcoded Secrets** | 30% | Static analysis for credentials in code |
| **Env Var Configuration** | 20% | Proper use of environment variables |
| **Dependency Audit** | 20% | npm audit / pip-audit / cargo audit |
| **Protocol Compliance** | 15% | Validates against MCP spec |
| **Maintenance Signal** | 15% | Recent commits, issue response time |

Score displayed as letter grade: **A** (90+), **B** (80+), **C** (70+), **D** (60+), **F** (<60)

### 4.4 One-Click Install

**From discovery to running in 30 seconds**

#### Installation Methods

**1. Claude Desktop Integration**
```bash
# User clicks "Install for Claude Desktop"
# MCPHub CLI adds to claude_desktop_config.json automatically
mcphub install @stripe/mcp-server --client claude
```

**2. VS Code Extension**
- Install MCPHub extension
- Browse servers in sidebar
- Click to add to `.vscode/mcp.json`

**3. Universal CLI**
```bash
# Install MCPHub CLI
npm install -g mcphub

# Search
mcphub search postgres

# Install with guided setup
mcphub install @postgresql/mcp --configure

# List installed
mcphub list
```

**4. Docker Compose Generator**
```yaml
# MCPHub generates for remote servers
services:
  postgres-mcp:
    image: mcphub.io/postgresql/mcp:latest
    environment:
      - DATABASE_URL=${DATABASE_URL}
    ports:
      - "3001:3001"
```

#### Configuration Wizard
- Detects required environment variables
- Prompts for values (with validation)
- Stores securely in system keychain (optional)
- Generates client-specific config files

### 4.5 Reviews & Ratings

**Learn from the community**

#### Review System
- **Star rating:** 1-5 stars (required)
- **Written review:** Optional but encouraged
- **Verified install badge:** Only users who installed can review
- **Helpful votes:** Community can upvote useful reviews
- **Author responses:** Publishers can respond to reviews

#### Review Prompts
- Does it work out of the box?
- How is the documentation?
- How responsive is the maintainer?
- Would you recommend for production?

#### Moderation
- AI-assisted spam detection
- Flag system for inappropriate content
- Publisher appeal process

### 4.6 Publisher Dashboard

**For server authors**

#### Features
- **Analytics:** Installs, page views, search impressions, review sentiment
- **Version management:** Publish updates, manage releases
- **Feedback inbox:** Direct messages from users
- **Webhook integrations:** CI/CD triggers on publish
- **Revenue (future):** Tips, premium tiers, sponsorships

---

## 5. Revenue Model

### Pricing Tiers

#### Free (Developers)
- Browse all servers
- One-click install
- Read reviews
- Basic bookmarks
- **Target:** 90% of users

#### Verified Publisher ($99/year)
- Verification badge
- Priority in search results
- Analytics dashboard
- Review response tools
- **Target:** Indie authors, small companies

#### Featured Publisher ($299/year)
- Everything in Verified
- Homepage placement
- Category sponsorship
- Code review included
- Uptime monitoring
- **Target:** Serious publishers, funded startups

#### Enterprise Publisher ($999/year)
- Everything in Featured
- Security audit report
- SLA (99.9% registry uptime)
- Compliance documentation (SOC2, GDPR)
- Dedicated support channel
- Private registry option
- **Target:** Enterprise vendors, Fortune 500

### Revenue Projections (Year 1)

| Tier | Price | Customers | ARR |
|------|-------|-----------|-----|
| Verified | $99 | 200 | $19,800 |
| Featured | $299 | 50 | $14,950 |
| Enterprise | $999 | 20 | $19,980 |
| **Total** | | **270** | **$54,730** |

### Future Revenue Streams
- **Team Plans:** $29/mo for workspace features
- **Enterprise Search API:** Usage-based pricing
- **Sponsored Listings:** Pay-per-impression for non-verified servers
- **Marketplace Transactions:** 15% cut on paid servers

---

## 6. MVP Scope (30 Days)

### Sprint 1: Foundation (Days 1-10)

#### Deliverables
- [ ] Landing page with value proposition
- [ ] Server listing page (paginated)
- [ ] Individual server detail page
- [ ] Basic search (name, description)
- [ ] Category filtering
- [ ] GitHub OAuth login

#### Data
- Seed 100 servers from awesome-mcp-servers
- Scrape metadata from npm/PyPI/GitHub
- Manual curation of top 20

#### Tech Stack
- **Frontend:** Next.js 15, Tailwind, shadcn/ui
- **Backend:** Next.js API routes, Prisma
- **Database:** PostgreSQL (Supabase)
- **Auth:** NextAuth.js
- **Deploy:** Vercel

### Sprint 2: Core Features (Days 11-20)

#### Deliverables
- [ ] Advanced filters (protocol version, language, client compatibility)
- [ ] Security score calculation (basic static analysis)
- [ ] Review submission (logged-in users)
- [ ] Review display with ratings
- [ ] Bookmark/save servers
- [ ] Install command generator (copy-paste)

#### Integrations
- [ ] npm API (package metadata)
- [ ] GitHub API (repo stats, last commit)
- [ ] Basic security scanning (secrets detection)

### Sprint 3: Polish & Launch (Days 21-30)

#### Deliverables
- [ ] Publisher claim flow (verify ownership via npm/GitHub)
- [ ] Verified badge display
- [ ] CLI tool (mcphub search/install)
- [ ] Email notifications (review alerts)
- [ ] SEO optimization (meta tags, sitemap)
- [ ] Public launch on Product Hunt

#### Launch Goals
- 500 servers indexed
- 100 registered users
- 50 reviews
- 10 verified publishers

---

## 7. User Flows

### 7.1 Developer Discovery Flow

```
┌─────────────────┐
│  Landing Page   │
│  "Find MCP      │
│   Servers"      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Search Bar     │
│  "postgres"     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Results Page   │
│  - Filter by    │
│    security A/B │
│  - Sort by      │
│    popularity   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Server Detail  │
│  - Description  │
│  - Security: A  │
│  - Reviews (4.5)│
│  - Install btn  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Install Modal  │
│  "Select your   │
│   client"       │
│  [Claude] [VSC] │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Config Wizard  │
│  DATABASE_URL:  │
│  [___________]  │
│  [Generate]     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Success!       │
│  "Restart your  │
│   client"       │
│  [Leave Review] │
└─────────────────┘
```

### 7.2 Publisher Verification Flow

```
┌─────────────────┐
│  Server Detail  │
│  (Unclaimed)    │
│  [Claim Server] │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Login/Signup   │
│  via GitHub     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Verify Owner   │
│  "Add this to   │
│   package.json" │
│  {"mcphub":...} │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Verify Check   │
│  [Checking...]  │
│  ✓ Verified!    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Upgrade Prompt │
│  "Get Verified  │
│   badge - $99"  │
│  [Upgrade][Skip]│
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Publisher      │
│  Dashboard      │
│  - Analytics    │
│  - Reviews      │
│  - Settings     │
└─────────────────┘
```

### 7.3 One-Click Install Flow (Claude Desktop)

```
┌─────────────────┐
│  Server Detail  │
│  [Install for   │
│   Claude]       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Detect CLI     │
│  "MCPHub CLI    │
│   not found"    │
│  [Install CLI]  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Terminal Cmd   │
│  $ npm i -g     │
│    mcphub       │
│  [Copy]         │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Install via    │
│  Protocol       │
│  mcphub://      │
│  install/...    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  CLI Wizard     │
│  Enter vars:    │
│  > DATABASE_URL │
│  postgresql://  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Config Written │
│  ~/Library/.../│
│  claude_desktop │
│  _config.json   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Success!       │
│  Restart Claude │
│  Desktop        │
└─────────────────┘
```

### 7.4 Review Submission Flow

```
┌─────────────────┐
│  Server Detail  │
│  [Write Review] │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Auth Check     │
│  (Logged in?)   │
└────────┬────────┘
         │ No
         ▼
┌─────────────────┐
│  Login Modal    │
│  [GitHub Login] │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Install Check  │
│  "Have you      │
│   installed?"   │
│  [Yes] [No]     │
└────────┬────────┘
         │ Yes
         ▼
┌─────────────────┐
│  Review Form    │
│  ★★★★☆ (4/5)   │
│  [Text area]    │
│  □ Works OOTB   │
│  □ Good docs    │
│  [Submit]       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Review Posted  │
│  "Thanks for    │
│   your review!" │
│  [View Review]  │
└─────────────────┘
```

---

## 8. Technical Architecture

### System Diagram

```
┌──────────────────────────────────────────────────────────────────┐
│                           MCPHub                                  │
├──────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐               │
│  │   Next.js   │  │   Next.js   │  │   MCPHub    │               │
│  │   Frontend  │  │     API     │  │     CLI     │               │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘               │
│         │                │                │                       │
│         └────────────────┼────────────────┘                       │
│                          │                                        │
│                          ▼                                        │
│                   ┌─────────────┐                                 │
│                   │  PostgreSQL │                                 │
│                   │  (Supabase) │                                 │
│                   └──────┬──────┘                                 │
│                          │                                        │
│  ┌───────────────────────┼───────────────────────┐               │
│  │                       │                       │                │
│  ▼                       ▼                       ▼                │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐               │
│  │  GitHub API │  │   npm API   │  │  PyPI API   │               │
│  │  (repos)    │  │ (packages)  │  │ (packages)  │               │
│  └─────────────┘  └─────────────┘  └─────────────┘               │
│                                                                   │
│  ┌─────────────────────────────────────────────────┐             │
│  │              Background Jobs (Cron)              │             │
│  ├─────────────────────────────────────────────────┤             │
│  │  • Sync package metadata (hourly)               │             │
│  │  • Security scan (on publish, weekly)           │             │
│  │  • Uptime checks (every 5min for Featured+)    │             │
│  │  • Search index rebuild (daily)                 │             │
│  └─────────────────────────────────────────────────┘             │
│                                                                   │
└──────────────────────────────────────────────────────────────────┘
```

### Data Model (Simplified)

```sql
-- Core entities
servers (id, slug, name, description, category_id, publisher_id, 
         protocol_version, transport, security_score, created_at)

publishers (id, user_id, name, verified_at, tier, stripe_customer_id)

users (id, github_id, email, name, avatar_url, created_at)

reviews (id, server_id, user_id, rating, content, verified_install, 
         helpful_count, created_at)

categories (id, slug, name, parent_id, icon)

-- Metadata
server_clients (server_id, client_name) -- claude, cursor, vscode
server_languages (server_id, language) -- typescript, python
server_tools (server_id, tool_name, description) -- extracted from MCP manifest

-- Analytics
installs (id, server_id, user_id, client, method, created_at)
page_views (id, server_id, source, created_at)
```

---

## 9. Success Metrics

### North Star Metric
**Monthly Active Installs (MAI):** Number of successful server installations per month via MCPHub

### Primary Metrics

| Metric | MVP Target | 6-Month Target |
|--------|------------|----------------|
| Servers Indexed | 500 | 3,000 |
| Registered Users | 100 | 10,000 |
| Monthly Installs | 200 | 5,000 |
| Reviews Submitted | 50 | 1,000 |
| Verified Publishers | 10 | 100 |

### Secondary Metrics
- Search-to-install conversion rate
- Review submission rate (installs → reviews)
- Publisher upgrade rate (free → paid)
- Return visitor rate
- CLI adoption rate

---

## 10. Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Official registry adds curation | Medium | High | Move fast, build community moat |
| Security incident with listed server | High | High | Clear disclaimers, rapid removal process |
| Low publisher adoption | Medium | Medium | Seed with top servers, offer free first year |
| Competitor (VC-funded) emerges | Medium | Medium | Focus on community, open-source CLI |
| MCP protocol changes break servers | Low | Medium | Version tracking, deprecation warnings |

---

## 11. Open Questions

1. **Monetization timing:** Should we launch paid tiers in MVP or wait for traction?
2. **Official partnership:** Should we pursue MCP Steering Group endorsement?
3. **Server hosting:** Should MCPHub offer hosted MCP servers (managed service)?
4. **Enterprise features:** How deep should we go on private registries in v1?
5. **Geographic expansion:** Multi-language support priority?

---

## 12. Appendix

### A. Competitive Landscape

| Competitor | Strengths | Weaknesses |
|------------|-----------|------------|
| mcp.so | First mover, decent SEO | No verification, no reviews |
| pulsemcp.com | Good design | Limited metadata |
| MCP Registry (official) | Authoritative | Metadata only, no UX |
| awesome-mcp-servers | Comprehensive | Static, GitHub-only |

### B. References

- [MCP Ecosystem Research](/Users/jimmysmacstudio/clawd/research/mcp-ecosystem.md)
- [MCP Specification](https://spec.modelcontextprotocol.io)
- [Astrix Security Research on MCP](https://astrix.security/research/mcp-vulnerabilities)
- [AAIF Announcement](https://aaif.io)

### C. Changelog

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | Jan 2026 | Initial specification |

---

*Document maintained by: Product Team*  
*Next review: After MVP launch*
