const express = require('express');
const { body, query, param } = require('express-validator');
const { servers, users, reviews, categories, generateId } = require('../data/store');
const { authenticate, optionalAuth, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

const router = express.Router();

/**
 * GET /api/servers
 * List servers with search, filter, and pagination
 */
router.get('/', optionalAuth, [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
  query('search').optional().trim(),
  query('category').optional().trim(),
  query('tags').optional().trim(),
  query('sort').optional().isIn(['newest', 'popular', 'rating', 'downloads']),
  query('featured').optional().isBoolean().toBoolean(),
  query('verified').optional().isBoolean().toBoolean(),
  query('official').optional().isBoolean().toBoolean()
], validate, (req, res) => {
  const {
    page = 1,
    limit = 20,
    search,
    category,
    tags,
    sort = 'popular',
    featured,
    verified,
    official
  } = req.query;

  let results = Array.from(servers.values()).filter(s => s.status === 'published');

  // Search filter
  if (search) {
    const searchLower = search.toLowerCase();
    results = results.filter(s =>
      s.name.toLowerCase().includes(searchLower) ||
      s.displayName.toLowerCase().includes(searchLower) ||
      s.description.toLowerCase().includes(searchLower) ||
      s.tags.some(t => t.toLowerCase().includes(searchLower))
    );
  }

  // Category filter
  if (category) {
    results = results.filter(s => s.category === category);
  }

  // Tags filter (comma-separated)
  if (tags) {
    const tagList = tags.split(',').map(t => t.trim().toLowerCase());
    results = results.filter(s =>
      tagList.some(tag => s.tags.map(t => t.toLowerCase()).includes(tag))
    );
  }

  // Featured filter
  if (featured !== undefined) {
    results = results.filter(s => s.isFeatured === featured);
  }

  // Verified filter
  if (verified !== undefined) {
    results = results.filter(s => s.isVerified === verified);
  }

  // Official filter
  if (official !== undefined) {
    results = results.filter(s => s.isOfficial === official);
  }

  // Sort
  switch (sort) {
    case 'newest':
      results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      break;
    case 'rating':
      results.sort((a, b) => (b.stats.rating || 0) - (a.stats.rating || 0));
      break;
    case 'downloads':
      results.sort((a, b) => b.stats.downloads - a.stats.downloads);
      break;
    case 'popular':
    default:
      results.sort((a, b) => {
        const scoreA = a.stats.downloads + (a.stats.stars * 2) + (a.stats.rating * 100);
        const scoreB = b.stats.downloads + (b.stats.stars * 2) + (b.stats.rating * 100);
        return scoreB - scoreA;
      });
  }

  // Pagination
  const total = results.length;
  const totalPages = Math.ceil(total / limit);
  const offset = (page - 1) * limit;
  const paginatedResults = results.slice(offset, offset + limit);

  res.json({
    servers: paginatedResults.map(s => ({
      id: s.id,
      name: s.name,
      displayName: s.displayName,
      shortDescription: s.shortDescription,
      authorUsername: s.authorUsername,
      category: s.category,
      tags: s.tags,
      isVerified: s.isVerified,
      isOfficial: s.isOfficial,
      isFeatured: s.isFeatured,
      version: s.version,
      stats: s.stats,
      createdAt: s.createdAt,
      updatedAt: s.updatedAt
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages
    }
  });
});

/**
 * GET /api/servers/featured
 * Get featured servers
 */
router.get('/featured', (req, res) => {
  const featured = Array.from(servers.values())
    .filter(s => s.status === 'published' && s.isFeatured)
    .sort((a, b) => b.stats.downloads - a.stats.downloads)
    .slice(0, 6);

  res.json({ servers: featured });
});

/**
 * GET /api/servers/categories
 * Get all categories with server counts
 */
router.get('/categories', (req, res) => {
  const categoriesWithCounts = categories.map(cat => {
    const count = Array.from(servers.values())
      .filter(s => s.status === 'published' && s.category === cat.id).length;
    return { ...cat, serverCount: count };
  });

  res.json({ categories: categoriesWithCounts });
});

/**
 * GET /api/servers/:id
 * Get server details by ID
 */
router.get('/:id', optionalAuth, [
  param('id').notEmpty()
], validate, (req, res, next) => {
  const server = servers.get(req.params.id);

  if (!server) {
    return next(ApiError.notFound('Server not found'));
  }

  // Only show published servers unless owner or admin
  if (server.status !== 'published') {
    if (!req.user || (req.user.id !== server.authorId && req.user.role !== 'admin')) {
      return next(ApiError.notFound('Server not found'));
    }
  }

  // Get author info
  const author = users.get(server.authorId);

  // Get server reviews
  const serverReviews = Array.from(reviews.values())
    .filter(r => r.serverId === server.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  res.json({
    server: {
      ...server,
      author: author ? {
        username: author.username,
        name: author.name,
        avatarUrl: author.avatarUrl,
        isVerified: author.isVerified
      } : null
    },
    recentReviews: serverReviews
  });
});

/**
 * POST /api/servers
 * Create a new server
 */
router.post('/', authenticate, [
  body('name').trim().isLength({ min: 2, max: 50 }).matches(/^[a-zA-Z0-9_-]+$/)
    .withMessage('Name must be 2-50 characters, alphanumeric with _ or -'),
  body('displayName').trim().isLength({ min: 2, max: 100 }),
  body('description').trim().isLength({ min: 20, max: 5000 }),
  body('shortDescription').trim().isLength({ min: 10, max: 200 }),
  body('category').isIn(categories.map(c => c.id)),
  body('tags').isArray({ min: 1, max: 10 }),
  body('githubUrl').optional().isURL(),
  body('npmPackage').optional().trim(),
  body('installCommand').trim().notEmpty(),
  body('configExample').optional().trim(),
  body('capabilities').isArray(),
  body('license').optional().trim()
], validate, async (req, res, next) => {
  try {
    const {
      name, displayName, description, shortDescription,
      category, tags, githubUrl, npmPackage, installCommand,
      configExample, capabilities, license
    } = req.body;

    // Check if server name exists
    const existingServer = Array.from(servers.values()).find(s => s.name === name);
    if (existingServer) {
      throw ApiError.conflict('Server name already exists');
    }

    const user = users.get(req.user.id);
    const serverId = generateId('srv');

    const server = {
      id: serverId,
      name,
      displayName,
      description,
      shortDescription,
      authorId: req.user.id,
      authorUsername: user.username,
      githubUrl: githubUrl || null,
      npmPackage: npmPackage || null,
      category,
      tags: tags.map(t => t.toLowerCase()),
      installCommand,
      configExample: configExample || null,
      capabilities,
      isVerified: false,
      isOfficial: false,
      isFeatured: false,
      status: 'published',
      version: '1.0.0',
      license: license || 'MIT',
      stats: {
        downloads: 0,
        stars: 0,
        reviews: 0,
        rating: 0
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    servers.set(serverId, server);

    // Update user stats
    user.stats.serversPublished++;

    logger.info(`New server created: ${name} by ${user.username}`);

    res.status(201).json({
      message: 'Server created successfully',
      server
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PATCH /api/servers/:id
 * Update a server
 */
router.patch('/:id', authenticate, [
  param('id').notEmpty(),
  body('displayName').optional().trim().isLength({ min: 2, max: 100 }),
  body('description').optional().trim().isLength({ min: 20, max: 5000 }),
  body('shortDescription').optional().trim().isLength({ min: 10, max: 200 }),
  body('category').optional().isIn(categories.map(c => c.id)),
  body('tags').optional().isArray({ min: 1, max: 10 }),
  body('githubUrl').optional().isURL(),
  body('npmPackage').optional().trim(),
  body('installCommand').optional().trim().notEmpty(),
  body('configExample').optional().trim(),
  body('capabilities').optional().isArray(),
  body('version').optional().trim(),
  body('license').optional().trim()
], validate, async (req, res, next) => {
  try {
    const server = servers.get(req.params.id);

    if (!server) {
      return next(ApiError.notFound('Server not found'));
    }

    // Check ownership
    if (server.authorId !== req.user.id && req.user.role !== 'admin') {
      return next(ApiError.forbidden('You can only edit your own servers'));
    }

    const updates = req.body;
    const allowedFields = [
      'displayName', 'description', 'shortDescription', 'category',
      'tags', 'githubUrl', 'npmPackage', 'installCommand',
      'configExample', 'capabilities', 'version', 'license'
    ];

    allowedFields.forEach(field => {
      if (updates[field] !== undefined) {
        server[field] = field === 'tags' 
          ? updates[field].map(t => t.toLowerCase())
          : updates[field];
      }
    });

    server.updatedAt = new Date().toISOString();

    logger.info(`Server updated: ${server.name}`);

    res.json({
      message: 'Server updated',
      server
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/servers/:id
 * Delete a server
 */
router.delete('/:id', authenticate, [
  param('id').notEmpty()
], validate, async (req, res, next) => {
  try {
    const server = servers.get(req.params.id);

    if (!server) {
      return next(ApiError.notFound('Server not found'));
    }

    // Check ownership
    if (server.authorId !== req.user.id && req.user.role !== 'admin') {
      return next(ApiError.forbidden('You can only delete your own servers'));
    }

    // Delete associated reviews
    Array.from(reviews.keys()).forEach(key => {
      const review = reviews.get(key);
      if (review.serverId === server.id) {
        reviews.delete(key);
      }
    });

    servers.delete(server.id);

    // Update user stats
    const user = users.get(req.user.id);
    if (user) user.stats.serversPublished--;

    logger.info(`Server deleted: ${server.name}`);

    res.json({ message: 'Server deleted' });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/servers/:id/star
 * Star/unstar a server
 */
router.post('/:id/star', authenticate, [
  param('id').notEmpty()
], validate, (req, res, next) => {
  const server = servers.get(req.params.id);

  if (!server || server.status !== 'published') {
    return next(ApiError.notFound('Server not found'));
  }

  // Toggle star (simplified - in production, track per-user)
  server.stats.stars++;
  server.updatedAt = new Date().toISOString();

  res.json({
    message: 'Server starred',
    stars: server.stats.stars
  });
});

/**
 * GET /api/servers/user/:username
 * Get servers by user
 */
router.get('/user/:username', optionalAuth, [
  param('username').notEmpty()
], validate, (req, res, next) => {
  const author = Array.from(users.values()).find(u => u.username === req.params.username);

  if (!author) {
    return next(ApiError.notFound('User not found'));
  }

  let userServers = Array.from(servers.values())
    .filter(s => s.authorId === author.id);

  // Only show published unless owner
  if (!req.user || req.user.id !== author.id) {
    userServers = userServers.filter(s => s.status === 'published');
  }

  userServers.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  res.json({
    author: {
      username: author.username,
      name: author.name,
      bio: author.bio,
      avatarUrl: author.avatarUrl,
      isVerified: author.isVerified,
      stats: author.stats
    },
    servers: userServers
  });
});

module.exports = router;
