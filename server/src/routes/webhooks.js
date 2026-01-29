const express = require('express');
const { users, subscriptions, generateId } = require('../data/store');
const logger = require('../utils/logger');

const router = express.Router();

// Initialize Stripe
let stripe = null;
if (process.env.STRIPE_SECRET_KEY) {
  stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
}

const WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET;

/**
 * POST /api/webhooks/stripe
 * Handle Stripe webhook events
 */
router.post('/stripe', async (req, res) => {
  if (!stripe || !WEBHOOK_SECRET) {
    logger.warn('Stripe webhook received but not configured');
    return res.status(400).json({ error: 'Webhook not configured' });
  }

  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, WEBHOOK_SECRET);
  } catch (err) {
    logger.error(`Webhook signature verification failed: ${err.message}`);
    return res.status(400).json({ error: `Webhook Error: ${err.message}` });
  }

  logger.info(`Stripe webhook received: ${event.type}`);

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutCompleted(event.data.object);
        break;

      case 'customer.subscription.created':
        await handleSubscriptionCreated(event.data.object);
        break;

      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event.data.object);
        break;

      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object);
        break;

      case 'invoice.paid':
        await handleInvoicePaid(event.data.object);
        break;

      case 'invoice.payment_failed':
        await handlePaymentFailed(event.data.object);
        break;

      default:
        logger.info(`Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    logger.error(`Webhook handler error: ${error.message}`);
    res.status(500).json({ error: 'Webhook handler failed' });
  }
});

/**
 * Handle successful checkout
 */
async function handleCheckoutCompleted(session) {
  const userId = session.metadata?.userId;
  const plan = session.metadata?.plan;

  if (!userId || !plan) {
    logger.warn('Checkout session missing metadata');
    return;
  }

  const user = users.get(userId);
  if (!user) {
    logger.error(`User not found: ${userId}`);
    return;
  }

  logger.info(`Checkout completed for user ${user.username}, plan: ${plan}`);
}

/**
 * Handle subscription created
 */
async function handleSubscriptionCreated(subscription) {
  const customerId = subscription.customer;
  const user = Array.from(users.values()).find(u => u.stripeCustomerId === customerId);

  if (!user) {
    logger.error(`User not found for customer: ${customerId}`);
    return;
  }

  // Determine plan from price
  let plan = 'featured';
  const priceId = subscription.items.data[0]?.price?.id;
  
  if (priceId === process.env.STRIPE_PRICE_PREMIUM_MONTHLY || 
      priceId === process.env.STRIPE_PRICE_PREMIUM_YEARLY) {
    plan = 'premium';
  }

  // Update user
  user.plan = plan;
  user.stripeSubscriptionId = subscription.id;

  // Store subscription
  subscriptions.set(subscription.id, {
    id: subscription.id,
    userId: user.id,
    plan,
    status: subscription.status,
    currentPeriodStart: new Date(subscription.current_period_start * 1000).toISOString(),
    currentPeriodEnd: new Date(subscription.current_period_end * 1000).toISOString(),
    cancelAtPeriodEnd: subscription.cancel_at_period_end,
    createdAt: new Date().toISOString()
  });

  logger.info(`Subscription created for ${user.username}: ${plan}`);
}

/**
 * Handle subscription updated
 */
async function handleSubscriptionUpdated(subscription) {
  const sub = subscriptions.get(subscription.id);
  
  if (!sub) {
    // New subscription we haven't seen
    return handleSubscriptionCreated(subscription);
  }

  // Update subscription
  sub.status = subscription.status;
  sub.currentPeriodStart = new Date(subscription.current_period_start * 1000).toISOString();
  sub.currentPeriodEnd = new Date(subscription.current_period_end * 1000).toISOString();
  sub.cancelAtPeriodEnd = subscription.cancel_at_period_end;

  // Update user plan if status changed
  const user = users.get(sub.userId);
  if (user) {
    if (subscription.status === 'active') {
      user.plan = sub.plan;
    } else if (subscription.status === 'past_due' || subscription.status === 'unpaid') {
      // Keep plan for grace period
      logger.warn(`Subscription ${subscription.id} is ${subscription.status}`);
    }
  }

  logger.info(`Subscription updated: ${subscription.id}, status: ${subscription.status}`);
}

/**
 * Handle subscription deleted/cancelled
 */
async function handleSubscriptionDeleted(subscription) {
  const sub = subscriptions.get(subscription.id);

  if (!sub) {
    logger.warn(`Unknown subscription deleted: ${subscription.id}`);
    return;
  }

  const user = users.get(sub.userId);
  if (user) {
    user.plan = 'free';
    user.stripeSubscriptionId = null;
  }

  subscriptions.delete(subscription.id);

  logger.info(`Subscription deleted: ${subscription.id}`);
}

/**
 * Handle successful invoice payment
 */
async function handleInvoicePaid(invoice) {
  const customerId = invoice.customer;
  const user = Array.from(users.values()).find(u => u.stripeCustomerId === customerId);

  if (user) {
    logger.info(`Invoice paid for ${user.username}: $${invoice.amount_paid / 100}`);
  }
}

/**
 * Handle failed payment
 */
async function handlePaymentFailed(invoice) {
  const customerId = invoice.customer;
  const user = Array.from(users.values()).find(u => u.stripeCustomerId === customerId);

  if (user) {
    logger.warn(`Payment failed for ${user.username}: ${invoice.id}`);
    // TODO: Send notification email
  }
}

module.exports = router;
