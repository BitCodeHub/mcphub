# MCPHub API Server

Backend API for MCPHub - the directory for discovering and sharing MCP (Model Context Protocol) servers.

## Features

- 🔐 **Authentication** - JWT-based auth with signup, login, profile management
- 📦 **Server Registry** - CRUD operations, search, filter by category/tags
- ⭐ **Reviews** - User reviews with ratings, helpful votes, author responses
- ✅ **Verification** - Server and publisher verification system
- 🐙 **GitHub Import** - Import server metadata directly from GitHub repos
- 💳 **Billing** - Stripe integration for premium listings

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Start production server
npm start
```

## Environment Variables

Copy `.env.example` to `.env` and configure:

```env
PORT=3001
NODE_ENV=development
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173

# Optional: Stripe for billing
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Optional: GitHub for enhanced imports
GITHUB_TOKEN=ghp_...
```

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| PATCH | `/api/auth/me` | Update profile |
| POST | `/api/auth/refresh` | Refresh token |
| POST | `/api/auth/change-password` | Change password |

### Servers
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/servers` | List servers (search, filter, paginate) |
| GET | `/api/servers/featured` | Get featured servers |
| GET | `/api/servers/categories` | Get categories with counts |
| GET | `/api/servers/:id` | Get server details |
| POST | `/api/servers` | Create server |
| PATCH | `/api/servers/:id` | Update server |
| DELETE | `/api/servers/:id` | Delete server |
| POST | `/api/servers/:id/star` | Star a server |
| GET | `/api/servers/user/:username` | Get user's servers |

### Reviews
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reviews/server/:serverId` | Get server reviews |
| POST | `/api/reviews/server/:serverId` | Create review |
| PATCH | `/api/reviews/:id` | Update review |
| DELETE | `/api/reviews/:id` | Delete review |
| POST | `/api/reviews/:id/helpful` | Mark helpful |
| POST | `/api/reviews/:id/respond` | Author response |

### Verification
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/verification/server/:serverId` | Request server verification |
| POST | `/api/verification/publisher` | Request publisher verification |
| GET | `/api/verification/my-requests` | Get user's requests |
| GET | `/api/verification/pending` | Admin: pending requests |
| POST | `/api/verification/:id/approve` | Admin: approve |
| POST | `/api/verification/:id/reject` | Admin: reject |

### GitHub Import
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/github/import` | Import server from GitHub |
| GET | `/api/github/preview` | Preview import metadata |
| GET | `/api/github/search` | Search GitHub for MCP servers |
| POST | `/api/github/sync/:serverId` | Sync from GitHub |

### Billing
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/billing/plans` | Get available plans |
| GET | `/api/billing/subscription` | Get current subscription |
| POST | `/api/billing/checkout` | Create checkout session |
| POST | `/api/billing/portal` | Customer portal |
| POST | `/api/billing/cancel` | Cancel subscription |
| POST | `/api/billing/feature-server/:id` | Feature a server |
| GET | `/api/billing/invoices` | Get invoice history |

### Other
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | API info |
| GET | `/health` | Health check |
| GET | `/api/stats` | Global statistics |

## Query Parameters

### Server Listing `/api/servers`
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20, max: 50)
- `search` - Search term
- `category` - Filter by category ID
- `tags` - Comma-separated tags
- `sort` - `newest`, `popular`, `rating`, `downloads`
- `featured` - Filter featured (`true`/`false`)
- `verified` - Filter verified
- `official` - Filter official

## Data Models

### Server
```json
{
  "id": "srv_xxx",
  "name": "my-server",
  "displayName": "My Server",
  "description": "Full description",
  "shortDescription": "Brief description",
  "authorId": "user_xxx",
  "authorUsername": "username",
  "githubUrl": "https://github.com/...",
  "npmPackage": "@scope/package",
  "category": "dev-tools",
  "tags": ["tag1", "tag2"],
  "installCommand": "npx -y package-name",
  "configExample": "{}",
  "capabilities": ["tools", "resources"],
  "isVerified": false,
  "isOfficial": false,
  "isFeatured": false,
  "status": "published",
  "version": "1.0.0",
  "license": "MIT",
  "stats": {
    "downloads": 0,
    "stars": 0,
    "reviews": 0,
    "rating": 0
  }
}
```

### Categories
- `ai-ml` - AI & Machine Learning
- `data` - Data & Analytics
- `dev-tools` - Developer Tools
- `productivity` - Productivity
- `communication` - Communication
- `security` - Security
- `cloud` - Cloud Services
- `media` - Media & Files
- `finance` - Finance
- `other` - Other

## Development

```bash
# Run with nodemon
npm run dev

# Run tests
npm test

# Lint
npm run lint
```

## Demo Credentials

```
Email: demo@mcphub.io
Password: demo123
```

## Architecture

```
src/
├── index.js          # Express app entry point
├── routes/           # API route handlers
│   ├── auth.js       # Authentication
│   ├── servers.js    # Server CRUD
│   ├── reviews.js    # Reviews
│   ├── verification.js
│   ├── github.js     # GitHub import
│   ├── billing.js    # Stripe billing
│   └── webhooks.js   # Stripe webhooks
├── middleware/
│   ├── auth.js       # JWT auth middleware
│   ├── validate.js   # Request validation
│   └── errorHandler.js
├── services/
│   └── github.js     # GitHub API service
├── data/
│   └── store.js      # In-memory data store
└── utils/
    ├── ApiError.js   # Custom error class
    └── logger.js     # Winston logger
```

## Production Notes

- Replace in-memory store with PostgreSQL/MongoDB
- Add Redis for caching and rate limiting
- Configure proper CORS origins
- Use strong JWT secret
- Set up Stripe webhook endpoint
- Enable HTTPS

## License

MIT
