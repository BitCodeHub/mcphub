const express = require('express');
const bcrypt = require('bcryptjs');
const { body } = require('express-validator');
const { users, generateId } = require('../data/store');
const { generateToken, authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

const router = express.Router();

/**
 * POST /api/auth/signup
 * Register a new user
 */
router.post('/signup', [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('username').trim().isLength({ min: 3, max: 30 }).matches(/^[a-zA-Z0-9_-]+$/)
    .withMessage('Username must be 3-30 characters, alphanumeric with _ or -'),
  body('name').trim().notEmpty().withMessage('Name is required')
], validate, async (req, res, next) => {
  try {
    const { email, password, username, name } = req.body;

    // Check if email exists
    const existingEmail = Array.from(users.values()).find(u => u.email === email);
    if (existingEmail) {
      throw ApiError.conflict('Email already registered');
    }

    // Check if username exists
    const existingUsername = Array.from(users.values()).find(u => u.username === username);
    if (existingUsername) {
      throw ApiError.conflict('Username already taken');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user
    const userId = generateId('user');
    const user = {
      id: userId,
      email,
      passwordHash,
      username,
      name,
      bio: null,
      avatarUrl: null,
      githubUsername: null,
      role: 'user',
      plan: 'free',
      isVerified: false,
      stripeCustomerId: null,
      stripeSubscriptionId: null,
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
      stats: {
        serversPublished: 0,
        totalDownloads: 0,
        totalReviews: 0
      }
    };
    users.set(userId, user);

    // Generate token
    const token = generateToken(user);

    logger.info(`New user registered: ${email} (@${username})`);

    res.status(201).json({
      message: 'Account created successfully',
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        name: user.name,
        role: user.role,
        plan: user.plan,
        isVerified: user.isVerified
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/auth/login
 * Authenticate user
 */
router.post('/login', [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password is required')
], validate, async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = Array.from(users.values()).find(u => u.email === email);
    if (!user) {
      throw ApiError.unauthorized('Invalid credentials');
    }

    // Verify password
    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      throw ApiError.unauthorized('Invalid credentials');
    }

    // Update last login
    user.lastLoginAt = new Date().toISOString();

    // Generate token
    const token = generateToken(user);

    logger.info(`User logged in: ${email}`);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        name: user.name,
        role: user.role,
        plan: user.plan,
        isVerified: user.isVerified
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/auth/me
 * Get current user
 */
router.get('/me', authenticate, (req, res) => {
  const user = users.get(req.user.id);

  res.json({
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      name: user.name,
      bio: user.bio,
      avatarUrl: user.avatarUrl,
      githubUsername: user.githubUsername,
      role: user.role,
      plan: user.plan,
      isVerified: user.isVerified,
      stats: user.stats,
      createdAt: user.createdAt,
      lastLoginAt: user.lastLoginAt
    }
  });
});

/**
 * PATCH /api/auth/me
 * Update current user profile
 */
router.patch('/me', authenticate, [
  body('name').optional().trim().notEmpty(),
  body('bio').optional().trim().isLength({ max: 500 }),
  body('githubUsername').optional().trim().matches(/^[a-zA-Z0-9-]+$/)
], validate, async (req, res, next) => {
  try {
    const user = users.get(req.user.id);
    const { name, bio, githubUsername } = req.body;

    if (name) user.name = name;
    if (bio !== undefined) user.bio = bio;
    if (githubUsername !== undefined) user.githubUsername = githubUsername;

    logger.info(`User profile updated: ${user.email}`);

    res.json({
      message: 'Profile updated',
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        name: user.name,
        bio: user.bio,
        githubUsername: user.githubUsername,
        role: user.role,
        plan: user.plan,
        isVerified: user.isVerified
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/auth/refresh
 * Refresh JWT token
 */
router.post('/refresh', authenticate, (req, res) => {
  const user = users.get(req.user.id);
  const token = generateToken(user);

  res.json({ token });
});

/**
 * POST /api/auth/logout
 * Logout (client-side token removal)
 */
router.post('/logout', authenticate, (req, res) => {
  logger.info(`User logged out: ${req.user.email}`);
  res.json({ message: 'Logged out successfully' });
});

/**
 * POST /api/auth/change-password
 * Change user password
 */
router.post('/change-password', authenticate, [
  body('currentPassword').notEmpty().withMessage('Current password required'),
  body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters')
], validate, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = users.get(req.user.id);

    // Verify current password
    const isValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isValid) {
      throw ApiError.unauthorized('Current password is incorrect');
    }

    // Hash new password
    user.passwordHash = await bcrypt.hash(newPassword, 10);

    logger.info(`Password changed for user: ${user.email}`);

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
