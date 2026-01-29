# MCPHub Deployment Guide

Production deployment configuration for MCPHub - the marketplace for Model Context Protocol (MCP) servers.

## 📁 Files Overview

| File | Purpose |
|------|---------|
| `Dockerfile` | Multi-stage production build |
| `docker-compose.yml` | Local development environment |
| `render.yaml` | Render.com infrastructure blueprint |
| `.env.example` | Environment variables template |

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- Docker & Docker Compose v2+
- Node.js 20+ (for local development without Docker)
- GitHub Personal Access Token (for server discovery)

### 1. Setup Environment

```bash
# Navigate to deploy directory
cd projects/mcphub/deploy

# Copy environment template
cp .env.example .env

# Edit with your values (at minimum, set GitHub token)
nano .env
```

### 2. Start Services

```bash
# Start all services (postgres + redis + app)
docker compose up -d

# View logs
docker compose logs -f app

# Start with hot-reload client (development)
docker compose --profile dev up -d

# Start with sandbox for testing MCP servers
docker compose --profile sandbox up -d
```

### 3. Access the App

| Service | URL |
|---------|-----|
| Application | http://localhost:3000 |
| Vite Dev Server | http://localhost:5173 |
| PostgreSQL | localhost:5432 |
| Redis | localhost:6379 |

### 4. Stop Services

```bash
# Stop all services
docker compose down

# Stop and remove volumes (fresh start)
docker compose down -v
```

---

## ☁️ Render.com Deployment

### Option A: Blueprint Deployment (Recommended)

1. **Fork the Repository**
   ```bash
   # Ensure repo is at github.com/BitCodeHub/mcphub
   ```

2. **Deploy via Render Dashboard**
   - Go to [Render Dashboard](https://dashboard.render.com)
   - Click "New" → "Blueprint"
   - Connect GitHub and select `mcphub` repo
   - Render reads `render.yaml` and creates all services

3. **Set Integration Keys**
   - Navigate to each service in Render Dashboard
   - Set `GITHUB_TOKEN` for server discovery
   - Set `NPM_TOKEN` for package validation
   - These are marked `sync: false` for security

### What Gets Deployed

| Service | Type | Purpose |
|---------|------|---------|
| mcphub-api | Web Service | Main API + Dashboard |
| mcphub-landing | Static Site | Marketing landing page |
| mcphub-indexer | Worker | Background server discovery |
| mcphub-db | PostgreSQL | Primary database |
| mcphub-redis | Redis | Cache & sessions |

### Option B: Manual Deployment

1. **Create PostgreSQL Database**
   ```
   Name: mcphub-db
   Plan: Free
   Region: Oregon
   ```

2. **Create Redis Instance**
   ```
   Name: mcphub-redis
   Plan: Free
   Region: Oregon
   ```

3. **Create Static Site (Landing)**
   ```
   Name: mcphub-landing
   Build Command: cd landing && npm install && npm run build
   Publish Directory: ./landing/dist
   ```

4. **Create Web Service (API)**
   ```
   Name: mcphub-api
   Environment: Docker
   Dockerfile Path: ./deploy/Dockerfile
   ```

5. **Create Worker (Indexer)**
   ```
   Name: mcphub-indexer
   Environment: Docker
   Docker Command: node workers/server-indexer.js
   ```

6. **Link Services**
   - Add `DATABASE_URL` from PostgreSQL
   - Add `REDIS_URL` from Redis

---

## 🔒 Security Configuration

### Production Checklist

- [ ] Generate unique `JWT_SECRET` (min 32 chars)
- [ ] Generate unique `SESSION_SECRET` (min 32 chars)
- [ ] Generate unique `ENCRYPTION_KEY` (exactly 32 chars)
- [ ] Set `NODE_ENV=production`
- [ ] Configure `ALLOWED_ORIGINS` for CORS
- [ ] Enable `TRUST_PROXY=true` behind load balancer
- [ ] Set strong database passwords
- [ ] Enable rate limiting
- [ ] Configure GitHub token with minimal scopes

### Generate Secrets

```bash
# Generate secure random strings
openssl rand -base64 32

# Or using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### GitHub Token Scopes

For the server indexer, create a token with these scopes:
- `public_repo` - Read public repositories
- `read:org` - Read organization membership (optional)

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Load Balancer                     │
│                  (Render / Nginx)                    │
└───────────┬─────────────────────────┬───────────────┘
            │                         │
┌───────────▼───────────┐  ┌─────────▼────────────────┐
│   MCPHub Landing       │  │      MCPHub API           │
│   (Static Site)        │  │  (Node.js + React SPA)    │
│   mcphub.io            │  │  api.mcphub.io:3000       │
└───────────────────────┘  └──────────┬───────────────┘
                                      │
            ┌─────────────────────────┼─────────────────────────┐
            │                         │                         │
┌───────────▼───────────┐  ┌─────────▼─────────┐  ┌────────────▼────────────┐
│     PostgreSQL         │  │      Redis         │  │   MCPHub Indexer        │
│   (Primary Store)      │  │  (Cache/Sessions)  │  │   (Background Worker)   │
│   - Servers            │  │   Port 6379        │  │   - GitHub scanning     │
│   - Users              │  │                    │  │   - NPM validation      │
│   - Reviews            │  │                    │  │   - Stats updates       │
│     Port 5432          │  │                    │  │                         │
└───────────────────────┘  └────────────────────┘  └─────────────────────────┘
```

---

## 📊 Health Checks

The app exposes a health endpoint for monitoring:

```bash
# Check health
curl http://localhost:3000/health

# Expected response
{
  "status": "healthy",
  "timestamp": "2024-01-28T00:00:00.000Z",
  "services": {
    "database": "connected",
    "redis": "connected"
  },
  "stats": {
    "totalServers": 150,
    "activeUsers": 42
  }
}
```

---

## 🔧 Troubleshooting

### Database Connection Issues

```bash
# Check PostgreSQL is running
docker compose ps postgres

# View PostgreSQL logs
docker compose logs postgres

# Connect directly to database
docker compose exec postgres psql -U mcphub -d mcphub
```

### Redis Connection Issues

```bash
# Check Redis is running
docker compose ps redis

# Test Redis connection
docker compose exec redis redis-cli -a mcphub_redis_dev ping
```

### Application Issues

```bash
# View application logs
docker compose logs -f app

# Enter container for debugging
docker compose exec app sh

# Check environment variables
docker compose exec app env | grep -E "(DATABASE|REDIS|NODE|GITHUB)"
```

### Indexer Issues

```bash
# Check indexer logs
docker compose logs -f indexer

# Manually trigger indexing
curl -X POST http://localhost:3000/api/admin/index-servers \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

### Build Issues

```bash
# Rebuild from scratch
docker compose build --no-cache

# Clean up everything
docker compose down -v --rmi all
docker system prune -af
```

---

## 🔄 CI/CD Integration

### GitHub Actions (Example)

```yaml
name: Deploy to Render

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Deploy to Render
        env:
          RENDER_API_KEY: ${{ secrets.RENDER_API_KEY }}
        run: |
          curl -X POST \
            "https://api.render.com/v1/services/$SERVICE_ID/deploys" \
            -H "Authorization: Bearer $RENDER_API_KEY"
```

### Deploy via Render API

```bash
# Using the Render API key from TOOLS.md
curl -X POST \
  "https://api.render.com/v1/services/srv_xxxx/deploys" \
  -H "Authorization: Bearer rnd_uKzrkA9u7JdzwgMPTjjRaxPHHM1y"
```

---

## 📈 Scaling (Future)

When ready to scale beyond free tier:

1. **Database**: Upgrade to Render PostgreSQL Standard ($7/mo)
2. **Redis**: Upgrade to Render Redis Standard ($10/mo)
3. **API Service**: Upgrade to Starter ($7/mo) or Standard ($25/mo)
4. **Add Workers**: Scale indexer for faster discovery
5. **CDN**: Add Cloudflare for static assets

### Performance Tips

- Enable Redis caching for server listings
- Use database connection pooling
- Implement pagination for large result sets
- Add CDN for server icons/assets

---

## 🔌 MCP Server Discovery

The indexer automatically discovers MCP servers by:

1. **GitHub Search**: Scanning repos with `mcp-server` topic
2. **NPM Registry**: Finding packages with `mcp` keywords
3. **Manual Submission**: User-submitted servers via API

### Indexer Configuration

```env
# How often to scan (default: 1 hour)
INDEXER_INTERVAL_MS=3600000

# Batch size per run
INDEXER_BATCH_SIZE=50

# Topics to search
MCP_SEARCH_TOPICS=mcp-server,model-context-protocol,mcp
```

---

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/BitCodeHub/mcphub/issues)
- **Docs**: [MCPHub Documentation](https://docs.mcphub.io)
- **Discord**: [MCPHub Community](https://discord.gg/mcphub)

---

*Built with ❤️ for the MCP community*
