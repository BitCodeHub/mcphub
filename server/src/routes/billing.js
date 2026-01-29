const express = require('express');
const { body, param } = require('express-validator');
const { users, servers, subscriptions } = require('../data/store');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

const router = express.Router();

// Initialize Stripe (only if key is available)
let stripe = null;
if (process.env.STRIPE_SECRET_KEY) {
  stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
}

// Plan definitions
const PLANS = {
  free: {
    id: 'free',
    name: 'Free',
    price: 0,
    features: {
      maxServers: 3,
      featured: false,
      prioritySupport: false,
      analytics: false,
      customBadge: false,
      verifiedBadge: false
    }
  },
  featured: {
    id: 'featured',
    name: 'Featured Listing',
    priceMonthly: 29,
    priceYearly: 290,
    features: {
      maxServers: 10,
      featured: true,
      prioritySupport: true,
      analytics: true,
      customBadge: false,
      verifiedBadge: false
    }
  },
  premium: {
    id: 'premium',
    name: 'Premium Publisher',
    priceMonthly: 79,
    priceYearly: 790,
    features: {
      maxServers: -1, // unlimited
      featured: true,
      prioritySupport: true,
      analytics: true,
      customBadge: true,
      verifiedBadge: true
    }
  }
};

// All billing routes require authentication
router.use(authenticate);

/**
 * GET /api/billing/plans
 * Get available plans
 */
router.get('/plans', (req, res) => {
  res.json({
    plans: [
      {
        ...PLANS.free
      },
      {
        ...PLANS.featured,
        stripePriceIdMonthly: process.env.STRIPE_PRICE_FEATURED_MONTHLY,
        stripePriceIdYearly: process.env.STRIPE_PRICE_FEATURED_YEARLY
      },
      {
        ...PLANS.premium,
        stripePriceIdMonthly: process.env.STRIPE_PRICE_PREMIUM_MONTHLY,
        stripePriceIdYearly: process.env.STRIPE_PRICE_PREMIUM_YEARLY
      }
    ]
  });
});

/**
 * GET /api/billing/subscription
 * Get current subscription
 */
router.get('/subscription', (req, res) => {
  const user = users.get(req.user.id);
  const subscription = user.stripeSubscriptionId 
    ? subscriptions.get(user.stripeSubscriptionId) 
    : null;

  res.json({
    plan: user.plan,
    subscription: subscription ? {
      id: subscription.id,
      status: subscription.status,
      currentPeriodEnd: subscription.currentPeriodEnd,
      cancelAtPeriodEnd: subscription.cancelAtPeriodEnd
    } : null,
    features: PLANS[user.plan]?.features || PLANS.free.features
  });
});

/**
 * POST /api/billing/checkout
 * Create Stripe checkout session
 */
router.post('/checkout', [
  body('plan').isIn(['featured', 'premium']).withMessage('Invalid plan'),
  body('interval').isIn(['monthly', 'yearly']).withMessage('Invalid interval'),
  body('successUrl').isURL(),
  body('cancelUrl').isURL()
], validate, async (req, res, next) => {
  try {
    if (!stripe) {
      return next(ApiError.internal('Billing not configured'));
    }

    const { plan, interval, successUrl, cancelUrl } = req.body;
    const user = users.get(req.user.id);

    // Determine price ID
    const priceId = interval === 'yearly'
      ? process.env[`STRIPE_PRICE_${plan.toUpperCase()}_YEARLY`]
      : process.env[`STRIPE_PRICE_${plan.toUpperCase()}_MONTHLY`];

    if (!priceId) {
      return next(ApiError.internal('Price not configured'));
    }

    // Create or get Stripe customer
    let customerId = user.stripeCustomerId;
    
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name,
        metadata: {
          userId: user.id,
          username: user.username
        }
      });
      customerId = customer.id;
      user.stripeCustomerId = customerId;
    }

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [{
        price: priceId,
        quantity: 1
      }],
      mode: 'subscription',
      success_url: `${successUrl}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl,
      metadata: {
        userId: user.id,
        plan
      }
    });

    logger.info(`Checkout session created for user ${user.username}, plan: ${plan}`);

    res.json({
      sessionId: session.id,
      url: session.url
    });
  } catch (error) {
    logger.error('Checkout error:', error);
    next(ApiError.internal('Failed to create checkout session'));
  }
});

/**
 * POST /api/billing/portal
 * Create Stripe customer portal session
 */
router.post('/portal', [
  body('returnUrl').isURL()
], validate, async (req, res, next) => {
  try {
    if (!stripe) {
      return next(ApiError.internal('Billing not configured'));
    }

    const user = users.get(req.user.id);

    if (!user.stripeCustomerId) {
      return next(ApiError.badRequest('No billing account found'));
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: user.stripeCustomerId,
      return_url: req.body.returnUrl
    });

    res.json({ url: session.url });
  } catch (error) {
    logger.error('Portal error:', error);
    next(ApiError.internal('Failed to create portal session'));
  }
});

/**
 * POST /api/billing/cancel
 * Cancel subscription
 */
router.post('/cancel', async (req, res, next) => {
  try {
    if (!stripe) {
      return next(ApiError.internal('Billing not configured'));
    }

    const user = users.get(req.user.id);

    if (!user.stripeSubscriptionId) {
      return next(ApiError.badRequest('No active subscription'));
    }

    // Cancel at period end
    await stripe.subscriptions.update(user.stripeSubscriptionId, {
      cancel_at_period_end: true
    });

    // Update local subscription
    const subscription = subscriptions.get(user.stripeSubscriptionId);
    if (subscription) {
      subscription.cancelAtPeriodEnd = true;
    }

    logger.info(`Subscription cancelled for user ${user.username}`);

    res.json({ message: 'Subscription will be cancelled at the end of the billing period' });
  } catch (error) {
    logger.error('Cancel error:', error);
    next(ApiError.internal('Failed to cancel subscription'));
  }
});

/**
 * POST /api/billing/resume
 * Resume cancelled subscription
 */
router.post('/resume', async (req, res, next) => {
  try {
    if (!stripe) {
      return next(ApiError.internal('Billing not configured'));
    }

    const user = users.get(req.user.id);

    if (!user.stripeSubscriptionId) {
      return next(ApiError.badRequest('No subscription to resume'));
    }

    await stripe.subscriptions.update(user.stripeSubscriptionId, {
      cancel_at_period_end: false
    });

    // Update local subscription
    const subscription = subscriptions.get(user.stripeSubscriptionId);
    if (subscription) {
      subscription.cancelAtPeriodEnd = false;
    }

    logger.info(`Subscription resumed for user ${user.username}`);

    res.json({ message: 'Subscription resumed' });
  } catch (error) {
    logger.error('Resume error:', error);
    next(ApiError.internal('Failed to resume subscription'));
  }
});

/**
 * POST /api/billing/feature-server/:serverId
 * Feature a specific server (requires Featured or Premium plan)
 */
router.post('/feature-server/:serverId', [
  param('serverId').notEmpty()
], validate, async (req, res, next) => {
  try {
    const user = users.get(req.user.id);
    const server = servers.get(req.params.serverId);

    if (!server) {
      return next(ApiError.notFound('Server not found'));
    }

    if (server.authorId !== req.user.id) {
      return next(ApiError.forbidden('You can only feature your own servers'));
    }

    // Check plan
    const planFeatures = PLANS[user.plan]?.features || PLANS.free.features;
    if (!planFeatures.featured) {
      return next(ApiError.forbidden('Featured listings require a Featured or Premium plan'));
    }

    server.isFeatured = true;
    server.featuredAt = new Date().toISOString();
    server.updatedAt = new Date().toISOString();

    logger.info(`Server featured: ${server.name} by ${user.username}`);

    res.json({
      message: 'Server is now featured',
      server: {
        id: server.id,
        name: server.name,
        isFeatured: server.isFeatured,
        featuredAt: server.featuredAt
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/billing/feature-server/:serverId
 * Unfeature a server
 */
router.delete('/feature-server/:serverId', [
  param('serverId').notEmpty()
], validate, async (req, res, next) => {
  try {
    const server = servers.get(req.params.serverId);

    if (!server) {
      return next(ApiError.notFound('Server not found'));
    }

    if (server.authorId !== req.user.id && req.user.role !== 'admin') {
      return next(ApiError.forbidden('You can only unfeature your own servers'));
    }

    server.isFeatured = false;
    server.featuredAt = null;
    server.updatedAt = new Date().toISOString();

    res.json({
      message: 'Server unfeatured',
      server: {
        id: server.id,
        name: server.name,
        isFeatured: server.isFeatured
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/billing/invoices
 * Get invoice history
 */
router.get('/invoices', async (req, res, next) => {
  try {
    if (!stripe) {
      return res.json({ invoices: [] });
    }

    const user = users.get(req.user.id);

    if (!user.stripeCustomerId) {
      return res.json({ invoices: [] });
    }

    const invoices = await stripe.invoices.list({
      customer: user.stripeCustomerId,
      limit: 12
    });

    res.json({
      invoices: invoices.data.map(inv => ({
        id: inv.id,
        number: inv.number,
        amount: inv.amount_paid / 100,
        currency: inv.currency,
        status: inv.status,
        date: new Date(inv.created * 1000).toISOString(),
        pdfUrl: inv.invoice_pdf
      }))
    });
  } catch (error) {
    logger.error('Invoices error:', error);
    next(ApiError.internal('Failed to fetch invoices'));
  }
});

/**
 * GET /api/billing/usage
 * Get usage statistics
 */
router.get('/usage', (req, res) => {
  const user = users.get(req.user.id);
  const planFeatures = PLANS[user.plan]?.features || PLANS.free.features;

  // Count user's servers
  const userServers = Array.from(servers.values())
    .filter(s => s.authorId === req.user.id);
  
  const featuredCount = userServers.filter(s => s.isFeatured).length;

  res.json({
    plan: user.plan,
    usage: {
      serversPublished: userServers.length,
      maxServers: planFeatures.maxServers,
      featuredServers: featuredCount
    },
    limits: planFeatures
  });
});

module.exports = router;
