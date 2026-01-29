const express = require('express');
const { body, query, param } = require('express-validator');
const { servers, users, reviews, generateId } = require('../data/store');
const { authenticate, optionalAuth } = require('../middleware/auth');
const validate = require('../middleware/validate');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

const router = express.Router();

/**
 * GET /api/reviews/server/:serverId
 * Get reviews for a server
 */
router.get('/server/:serverId', optionalAuth, [
  param('serverId').notEmpty(),
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
  query('sort').optional().isIn(['newest', 'oldest', 'highest', 'lowest', 'helpful'])
], validate, (req, res, next) => {
  const { serverId } = req.params;
  const { page = 1, limit = 20, sort = 'newest' } = req.query;

  const server = servers.get(serverId);
  if (!server || server.status !== 'published') {
    return next(ApiError.notFound('Server not found'));
  }

  let serverReviews = Array.from(reviews.values())
    .filter(r => r.serverId === serverId);

  // Sort
  switch (sort) {
    case 'oldest':
      serverReviews.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      break;
    case 'highest':
      serverReviews.sort((a, b) => b.rating - a.rating);
      break;
    case 'lowest':
      serverReviews.sort((a, b) => a.rating - b.rating);
      break;
    case 'helpful':
      serverReviews.sort((a, b) => b.helpful - a.helpful);
      break;
    case 'newest':
    default:
      serverReviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  // Pagination
  const total = serverReviews.length;
  const totalPages = Math.ceil(total / limit);
  const offset = (page - 1) * limit;
  const paginatedReviews = serverReviews.slice(offset, offset + limit);

  // Calculate rating distribution
  const ratingDist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  serverReviews.forEach(r => ratingDist[r.rating]++);

  res.json({
    reviews: paginatedReviews.map(r => ({
      id: r.id,
      username: r.username,
      rating: r.rating,
      title: r.title,
      content: r.content,
      helpful: r.helpful,
      createdAt: r.createdAt,
      response: r.response || null
    })),
    stats: {
      total,
      average: total > 0 
        ? serverReviews.reduce((sum, r) => sum + r.rating, 0) / total 
        : 0,
      distribution: ratingDist
    },
    pagination: {
      page,
      limit,
      total,
      totalPages
    }
  });
});

/**
 * POST /api/reviews/server/:serverId
 * Create a review for a server
 */
router.post('/server/:serverId', authenticate, [
  param('serverId').notEmpty(),
  body('rating').isInt({ min: 1, max: 5 }),
  body('title').trim().isLength({ min: 3, max: 100 }),
  body('content').trim().isLength({ min: 10, max: 2000 })
], validate, async (req, res, next) => {
  try {
    const { serverId } = req.params;
    const { rating, title, content } = req.body;

    const server = servers.get(serverId);
    if (!server || server.status !== 'published') {
      return next(ApiError.notFound('Server not found'));
    }

    // Check if user already reviewed this server
    const existingReview = Array.from(reviews.values())
      .find(r => r.serverId === serverId && r.userId === req.user.id);
    
    if (existingReview) {
      throw ApiError.conflict('You have already reviewed this server');
    }

    // Can't review your own server
    if (server.authorId === req.user.id) {
      throw ApiError.badRequest('You cannot review your own server');
    }

    const user = users.get(req.user.id);
    const reviewId = generateId('rev');

    const review = {
      id: reviewId,
      serverId,
      userId: req.user.id,
      username: user.username,
      rating,
      title,
      content,
      helpful: 0,
      createdAt: new Date().toISOString(),
      response: null
    };

    reviews.set(reviewId, review);

    // Update server stats
    const serverReviews = Array.from(reviews.values()).filter(r => r.serverId === serverId);
    server.stats.reviews = serverReviews.length;
    server.stats.rating = serverReviews.reduce((sum, r) => sum + r.rating, 0) / serverReviews.length;
    server.updatedAt = new Date().toISOString();

    logger.info(`New review for ${server.name} by ${user.username}: ${rating} stars`);

    res.status(201).json({
      message: 'Review submitted',
      review
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PATCH /api/reviews/:id
 * Update a review
 */
router.patch('/:id', authenticate, [
  param('id').notEmpty(),
  body('rating').optional().isInt({ min: 1, max: 5 }),
  body('title').optional().trim().isLength({ min: 3, max: 100 }),
  body('content').optional().trim().isLength({ min: 10, max: 2000 })
], validate, async (req, res, next) => {
  try {
    const review = reviews.get(req.params.id);

    if (!review) {
      return next(ApiError.notFound('Review not found'));
    }

    // Check ownership
    if (review.userId !== req.user.id && req.user.role !== 'admin') {
      return next(ApiError.forbidden('You can only edit your own reviews'));
    }

    const { rating, title, content } = req.body;

    if (rating !== undefined) review.rating = rating;
    if (title !== undefined) review.title = title;
    if (content !== undefined) review.content = content;
    review.updatedAt = new Date().toISOString();

    // Update server rating
    const server = servers.get(review.serverId);
    if (server) {
      const serverReviews = Array.from(reviews.values()).filter(r => r.serverId === review.serverId);
      server.stats.rating = serverReviews.reduce((sum, r) => sum + r.rating, 0) / serverReviews.length;
    }

    logger.info(`Review updated: ${review.id}`);

    res.json({
      message: 'Review updated',
      review
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/reviews/:id
 * Delete a review
 */
router.delete('/:id', authenticate, [
  param('id').notEmpty()
], validate, async (req, res, next) => {
  try {
    const review = reviews.get(req.params.id);

    if (!review) {
      return next(ApiError.notFound('Review not found'));
    }

    // Check ownership
    if (review.userId !== req.user.id && req.user.role !== 'admin') {
      return next(ApiError.forbidden('You can only delete your own reviews'));
    }

    const serverId = review.serverId;
    reviews.delete(review.id);

    // Update server stats
    const server = servers.get(serverId);
    if (server) {
      const serverReviews = Array.from(reviews.values()).filter(r => r.serverId === serverId);
      server.stats.reviews = serverReviews.length;
      server.stats.rating = serverReviews.length > 0
        ? serverReviews.reduce((sum, r) => sum + r.rating, 0) / serverReviews.length
        : 0;
    }

    logger.info(`Review deleted: ${review.id}`);

    res.json({ message: 'Review deleted' });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/reviews/:id/helpful
 * Mark a review as helpful
 */
router.post('/:id/helpful', authenticate, [
  param('id').notEmpty()
], validate, (req, res, next) => {
  const review = reviews.get(req.params.id);

  if (!review) {
    return next(ApiError.notFound('Review not found'));
  }

  // Increment helpful count (simplified - in production, track per-user)
  review.helpful++;

  res.json({
    message: 'Marked as helpful',
    helpful: review.helpful
  });
});

/**
 * POST /api/reviews/:id/respond
 * Server author responds to a review
 */
router.post('/:id/respond', authenticate, [
  param('id').notEmpty(),
  body('response').trim().isLength({ min: 10, max: 1000 })
], validate, async (req, res, next) => {
  try {
    const review = reviews.get(req.params.id);

    if (!review) {
      return next(ApiError.notFound('Review not found'));
    }

    const server = servers.get(review.serverId);
    if (!server) {
      return next(ApiError.notFound('Server not found'));
    }

    // Only server author can respond
    if (server.authorId !== req.user.id && req.user.role !== 'admin') {
      return next(ApiError.forbidden('Only the server author can respond to reviews'));
    }

    review.response = {
      content: req.body.response,
      createdAt: new Date().toISOString()
    };

    logger.info(`Response added to review: ${review.id}`);

    res.json({
      message: 'Response added',
      review
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/reviews/user/:username
 * Get reviews by user
 */
router.get('/user/:username', [
  param('username').notEmpty()
], validate, (req, res, next) => {
  const user = Array.from(users.values()).find(u => u.username === req.params.username);

  if (!user) {
    return next(ApiError.notFound('User not found'));
  }

  const userReviews = Array.from(reviews.values())
    .filter(r => r.userId === user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  // Enrich with server info
  const enrichedReviews = userReviews.map(r => {
    const server = servers.get(r.serverId);
    return {
      ...r,
      server: server ? {
        id: server.id,
        name: server.name,
        displayName: server.displayName
      } : null
    };
  });

  res.json({
    reviews: enrichedReviews
  });
});

module.exports = router;
