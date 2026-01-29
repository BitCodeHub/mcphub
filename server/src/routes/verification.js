const express = require('express');
const { body, param, query } = require('express-validator');
const { servers, users, verifications, generateId } = require('../data/store');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

const router = express.Router();

/**
 * POST /api/verification/server/:serverId
 * Request server verification
 */
router.post('/server/:serverId', authenticate, [
  param('serverId').notEmpty(),
  body('githubUrl').isURL().withMessage('Valid GitHub URL required'),
  body('description').trim().isLength({ min: 50, max: 2000 })
    .withMessage('Description must be 50-2000 characters'),
  body('documentation').optional().isURL(),
  body('contactEmail').isEmail()
], validate, async (req, res, next) => {
  try {
    const { serverId } = req.params;
    const { githubUrl, description, documentation, contactEmail } = req.body;

    const server = servers.get(serverId);
    if (!server) {
      return next(ApiError.notFound('Server not found'));
    }

    // Only owner can request verification
    if (server.authorId !== req.user.id) {
      return next(ApiError.forbidden('Only the server owner can request verification'));
    }

    // Check if already verified
    if (server.isVerified) {
      return next(ApiError.badRequest('Server is already verified'));
    }

    // Check for pending verification
    const pendingVerification = Array.from(verifications.values())
      .find(v => v.serverId === serverId && v.status === 'pending');
    
    if (pendingVerification) {
      return next(ApiError.conflict('A verification request is already pending'));
    }

    const verificationId = generateId('ver');
    const verification = {
      id: verificationId,
      type: 'server',
      serverId,
      serverName: server.name,
      userId: req.user.id,
      username: req.user.username,
      githubUrl,
      description,
      documentation: documentation || null,
      contactEmail,
      status: 'pending',
      submittedAt: new Date().toISOString(),
      reviewedAt: null,
      reviewedBy: null,
      reviewNotes: null
    };

    verifications.set(verificationId, verification);

    logger.info(`Verification requested for server: ${server.name}`);

    res.status(201).json({
      message: 'Verification request submitted',
      verification: {
        id: verification.id,
        status: verification.status,
        submittedAt: verification.submittedAt
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/verification/publisher
 * Request publisher verification
 */
router.post('/publisher', authenticate, [
  body('githubUsername').trim().matches(/^[a-zA-Z0-9-]+$/)
    .withMessage('Valid GitHub username required'),
  body('description').trim().isLength({ min: 50, max: 2000 }),
  body('website').optional().isURL(),
  body('contactEmail').isEmail()
], validate, async (req, res, next) => {
  try {
    const { githubUsername, description, website, contactEmail } = req.body;

    const user = users.get(req.user.id);

    // Check if already verified
    if (user.isVerified) {
      return next(ApiError.badRequest('You are already a verified publisher'));
    }

    // Check for pending verification
    const pendingVerification = Array.from(verifications.values())
      .find(v => v.type === 'publisher' && v.userId === req.user.id && v.status === 'pending');
    
    if (pendingVerification) {
      return next(ApiError.conflict('A verification request is already pending'));
    }

    const verificationId = generateId('ver');
    const verification = {
      id: verificationId,
      type: 'publisher',
      serverId: null,
      serverName: null,
      userId: req.user.id,
      username: user.username,
      githubUsername,
      description,
      website: website || null,
      contactEmail,
      status: 'pending',
      submittedAt: new Date().toISOString(),
      reviewedAt: null,
      reviewedBy: null,
      reviewNotes: null
    };

    verifications.set(verificationId, verification);

    logger.info(`Publisher verification requested by: ${user.username}`);

    res.status(201).json({
      message: 'Publisher verification request submitted',
      verification: {
        id: verification.id,
        status: verification.status,
        submittedAt: verification.submittedAt
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/verification/my-requests
 * Get user's verification requests
 */
router.get('/my-requests', authenticate, (req, res) => {
  const userVerifications = Array.from(verifications.values())
    .filter(v => v.userId === req.user.id)
    .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));

  res.json({
    verifications: userVerifications.map(v => ({
      id: v.id,
      type: v.type,
      serverName: v.serverName,
      status: v.status,
      submittedAt: v.submittedAt,
      reviewedAt: v.reviewedAt,
      reviewNotes: v.status !== 'pending' ? v.reviewNotes : null
    }))
  });
});

/**
 * GET /api/verification/pending
 * Get all pending verifications (admin only)
 */
router.get('/pending', authenticate, authorize('admin'), [
  query('type').optional().isIn(['server', 'publisher'])
], validate, (req, res) => {
  let pendingVerifications = Array.from(verifications.values())
    .filter(v => v.status === 'pending');

  if (req.query.type) {
    pendingVerifications = pendingVerifications.filter(v => v.type === req.query.type);
  }

  pendingVerifications.sort((a, b) => new Date(a.submittedAt) - new Date(b.submittedAt));

  res.json({
    verifications: pendingVerifications
  });
});

/**
 * POST /api/verification/:id/approve
 * Approve a verification request (admin only)
 */
router.post('/:id/approve', authenticate, authorize('admin'), [
  param('id').notEmpty(),
  body('notes').optional().trim().isLength({ max: 500 })
], validate, async (req, res, next) => {
  try {
    const verification = verifications.get(req.params.id);

    if (!verification) {
      return next(ApiError.notFound('Verification request not found'));
    }

    if (verification.status !== 'pending') {
      return next(ApiError.badRequest('This request has already been processed'));
    }

    verification.status = 'approved';
    verification.reviewedAt = new Date().toISOString();
    verification.reviewedBy = req.user.id;
    verification.reviewNotes = req.body.notes || null;

    // Apply verification
    if (verification.type === 'server') {
      const server = servers.get(verification.serverId);
      if (server) {
        server.isVerified = true;
        server.updatedAt = new Date().toISOString();
        logger.info(`Server verified: ${server.name}`);
      }
    } else if (verification.type === 'publisher') {
      const user = users.get(verification.userId);
      if (user) {
        user.isVerified = true;
        user.githubUsername = verification.githubUsername;
        logger.info(`Publisher verified: ${user.username}`);
      }
    }

    res.json({
      message: 'Verification approved',
      verification: {
        id: verification.id,
        type: verification.type,
        status: verification.status,
        reviewedAt: verification.reviewedAt
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/verification/:id/reject
 * Reject a verification request (admin only)
 */
router.post('/:id/reject', authenticate, authorize('admin'), [
  param('id').notEmpty(),
  body('notes').trim().isLength({ min: 10, max: 500 })
    .withMessage('Please provide a reason for rejection (10-500 characters)')
], validate, async (req, res, next) => {
  try {
    const verification = verifications.get(req.params.id);

    if (!verification) {
      return next(ApiError.notFound('Verification request not found'));
    }

    if (verification.status !== 'pending') {
      return next(ApiError.badRequest('This request has already been processed'));
    }

    verification.status = 'rejected';
    verification.reviewedAt = new Date().toISOString();
    verification.reviewedBy = req.user.id;
    verification.reviewNotes = req.body.notes;

    logger.info(`Verification rejected: ${verification.id}`);

    res.json({
      message: 'Verification rejected',
      verification: {
        id: verification.id,
        type: verification.type,
        status: verification.status,
        reviewedAt: verification.reviewedAt,
        reviewNotes: verification.reviewNotes
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/verification/stats
 * Get verification statistics (admin only)
 */
router.get('/stats', authenticate, authorize('admin'), (req, res) => {
  const allVerifications = Array.from(verifications.values());
  
  const stats = {
    total: allVerifications.length,
    pending: allVerifications.filter(v => v.status === 'pending').length,
    approved: allVerifications.filter(v => v.status === 'approved').length,
    rejected: allVerifications.filter(v => v.status === 'rejected').length,
    byType: {
      server: allVerifications.filter(v => v.type === 'server').length,
      publisher: allVerifications.filter(v => v.type === 'publisher').length
    }
  };

  res.json({ stats });
});

module.exports = router;
