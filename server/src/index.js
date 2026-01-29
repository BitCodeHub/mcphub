require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const authRoutes = require('./routes/auth');
const serverRoutes = require('./routes/servers');
const reviewRoutes = require('./routes/reviews');
const verificationRoutes = require('./routes/verification');
const githubRoutes = require('./routes/github');
const billingRoutes = require('./routes/billing');
const webhookRoutes = require('./routes/webhooks');

const errorHandler = require('./middleware/errorHandler');
const logger = require('./utils/logger');
const { servers, categories } = require('./data/store');

const app = express();
const PORT = process.env.PORT || 3001;

// Trust proxy for rate limiting behind reverse proxy
app.set('trust proxy', 1);

// Security middleware
app.use(helmet());

// CORS
app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:3000',
    'http://localhost:3003',
    process.env.FRONTEND_URL
  ].filter(Boolean),
  credentials: true
}));

// Logging
app.use(morgan('combined', { stream: { write: msg => logger.info(msg.trim()) } }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: { error: 'Too many requests, please try again later.' }
});
app.use('/api/', limiter);

// Body parsing - Note: webhooks need raw body, so we handle it specially
app.use('/api/webhooks/stripe', express.raw({ type: 'application/json' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Root endpoint - API info
app.get('/', (req, res) => {
  res.json({
    name: 'MCPHub API',
    version: '1.0.0',
    description: 'Discover and share MCP (Model Context Protocol) servers',
    status: 'operational',
    endpoints: {
      health: '/health',
      auth: '/api/auth',
      servers: '/api/servers',
      reviews: '/api/reviews',
      verification: '/api/verification',
      github: '/api/github',
      billing: '/api/billing'
    },
    stats: {
      totalServers: Array.from(servers.values()).filter(s => s.status === 'published').length,
      categories: categories.length
    },
    documentation: 'https://mcphub.io/docs',
    website: 'https://mcphub.io'
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/servers', serverRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/verification', verificationRoutes);
app.use('/api/github', githubRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/webhooks', webhookRoutes);

// Stats endpoint
app.get('/api/stats', (req, res) => {
  const allServers = Array.from(servers.values()).filter(s => s.status === 'published');
  
  const stats = {
    totalServers: allServers.length,
    verifiedServers: allServers.filter(s => s.isVerified).length,
    officialServers: allServers.filter(s => s.isOfficial).length,
    featuredServers: allServers.filter(s => s.isFeatured).length,
    totalDownloads: allServers.reduce((sum, s) => sum + s.stats.downloads, 0),
    totalStars: allServers.reduce((sum, s) => sum + s.stats.stars, 0),
    categoriesBreakdown: categories.map(c => ({
      id: c.id,
      name: c.name,
      count: allServers.filter(s => s.category === c.id).length
    })),
    recentServers: allServers
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5)
      .map(s => ({
        id: s.id,
        name: s.name,
        displayName: s.displayName,
        createdAt: s.createdAt
      })),
    topServers: allServers
      .sort((a, b) => b.stats.downloads - a.stats.downloads)
      .slice(0, 5)
      .map(s => ({
        id: s.id,
        name: s.name,
        displayName: s.displayName,
        downloads: s.stats.downloads
      }))
  };

  res.json(stats);
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Global error handler
app.use(errorHandler);

app.listen(PORT, () => {
  logger.info(`🚀 MCPHub API server running on port ${PORT}`);
  logger.info(`📦 Environment: ${process.env.NODE_ENV || 'development'}`);
  logger.info(`🔗 API URL: http://localhost:${PORT}`);
});

module.exports = app;
