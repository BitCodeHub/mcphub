const express = require('express');
const { body, query } = require('express-validator');
const githubService = require('../services/github');
const { servers, users, categories, generateId } = require('../data/store');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

const router = express.Router();

/**
 * POST /api/github/import
 * Import server metadata from GitHub URL
 */
router.post('/import', authenticate, [
  body('githubUrl').isURL().withMessage('Valid GitHub URL required'),
  body('category').isIn(categories.map(c => c.id)).withMessage('Valid category required')
], validate, async (req, res, next) => {
  try {
    const { githubUrl, category } = req.body;

    // Import metadata from GitHub
    const metadata = await githubService.importFromGitHub(githubUrl);

    // Check if server with same name exists
    const existingServer = Array.from(servers.values())
      .find(s => s.name === metadata.name || s.githubUrl === githubUrl);
    
    if (existingServer) {
      throw ApiError.conflict('A server with this name or GitHub URL already exists');
    }

    const user = users.get(req.user.id);
    const serverId = generateId('srv');

    // Create server from imported metadata
    const server = {
      id: serverId,
      name: metadata.name,
      displayName: metadata.displayName,
      description: metadata.description,
      shortDescription: metadata.shortDescription,
      authorId: req.user.id,
      authorUsername: user.username,
      githubUrl: metadata.githubUrl,
      npmPackage: metadata.npmPackage,
      category,
      tags: metadata.tags,
      installCommand: metadata.installCommand || `npx -y ${metadata.npmPackage || metadata.name}`,
      configExample: metadata.configExample,
      capabilities: metadata.capabilities,
      isVerified: false,
      isOfficial: false,
      isFeatured: false,
      status: 'draft', // Start as draft for review
      version: metadata.version,
      license: metadata.license,
      stats: {
        downloads: 0,
        stars: metadata.stats?.stars || 0,
        reviews: 0,
        rating: 0
      },
      importedFrom: {
        source: 'github',
        repository: metadata.repository,
        importedAt: new Date().toISOString()
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    servers.set(serverId, server);

    // Update user stats
    user.stats.serversPublished++;

    logger.info(`Server imported from GitHub: ${metadata.name} by ${user.username}`);

    res.status(201).json({
      message: 'Server imported successfully',
      server,
      importedMetadata: metadata
    });
  } catch (error) {
    if (error instanceof ApiError) {
      return next(error);
    }
    logger.error('GitHub import failed:', error);
    next(ApiError.badRequest(error.message));
  }
});

/**
 * GET /api/github/preview
 * Preview server metadata from GitHub URL without creating
 */
router.get('/preview', authenticate, [
  query('url').isURL().withMessage('Valid GitHub URL required')
], validate, async (req, res, next) => {
  try {
    const metadata = await githubService.importFromGitHub(req.query.url);

    // Check if already exists
    const existingServer = Array.from(servers.values())
      .find(s => s.name === metadata.name || s.githubUrl === req.query.url);

    res.json({
      metadata,
      alreadyExists: !!existingServer,
      existingServer: existingServer ? {
        id: existingServer.id,
        name: existingServer.name,
        authorUsername: existingServer.authorUsername
      } : null
    });
  } catch (error) {
    logger.error('GitHub preview failed:', error);
    next(ApiError.badRequest(error.message));
  }
});

/**
 * GET /api/github/search
 * Search GitHub for MCP servers
 */
router.get('/search', [
  query('q').optional().trim(),
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 30 }).toInt()
], validate, async (req, res, next) => {
  try {
    const { q = 'mcp', page = 1, limit = 10 } = req.query;

    const results = await githubService.searchMcpServers(q, page, limit);

    // Mark which ones are already in our registry
    const enrichedResults = results.items.map(item => {
      const existing = Array.from(servers.values())
        .find(s => s.githubUrl?.includes(item.fullName));
      
      return {
        ...item,
        inRegistry: !!existing,
        registryId: existing?.id || null
      };
    });

    res.json({
      total: results.total,
      page,
      servers: enrichedResults
    });
  } catch (error) {
    logger.error('GitHub search failed:', error);
    next(ApiError.internal('GitHub search failed'));
  }
});

/**
 * POST /api/github/sync/:serverId
 * Sync server metadata from GitHub (update from source)
 */
router.post('/sync/:serverId', authenticate, async (req, res, next) => {
  try {
    const server = servers.get(req.params.serverId);

    if (!server) {
      return next(ApiError.notFound('Server not found'));
    }

    // Only owner or admin can sync
    if (server.authorId !== req.user.id && req.user.role !== 'admin') {
      return next(ApiError.forbidden('You can only sync your own servers'));
    }

    if (!server.githubUrl) {
      return next(ApiError.badRequest('Server has no GitHub URL to sync from'));
    }

    // Fetch latest metadata
    const metadata = await githubService.importFromGitHub(server.githubUrl);

    // Update server with synced data
    server.description = metadata.description || server.description;
    server.shortDescription = metadata.shortDescription || server.shortDescription;
    server.version = metadata.version || server.version;
    server.license = metadata.license || server.license;
    server.installCommand = metadata.installCommand || server.installCommand;
    server.configExample = metadata.configExample || server.configExample;
    server.capabilities = metadata.capabilities.length > 0 ? metadata.capabilities : server.capabilities;
    server.stats.stars = metadata.stats?.stars || server.stats.stars;
    
    if (server.importedFrom) {
      server.importedFrom.lastSyncedAt = new Date().toISOString();
    }
    
    server.updatedAt = new Date().toISOString();

    logger.info(`Server synced from GitHub: ${server.name}`);

    res.json({
      message: 'Server synced successfully',
      server,
      syncedFrom: metadata.repository
    });
  } catch (error) {
    logger.error('GitHub sync failed:', error);
    next(ApiError.badRequest(`Sync failed: ${error.message}`));
  }
});

module.exports = router;
