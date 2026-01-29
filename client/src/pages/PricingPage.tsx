import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, X, Zap, Building2, Rocket, HelpCircle, ArrowRight } from 'lucide-react';

const plans = [
  {
    id: 'free',
    name: 'Free',
    description: 'For hobbyists and open source projects',
    price: 0,
    priceYearly: 0,
    icon: Rocket,
    popular: false,
    features: [
      { text: 'Submit unlimited public servers', included: true },
      { text: 'Basic analytics', included: true },
      { text: 'Community support', included: true },
      { text: 'Standard review queue', included: true },
      { text: 'Private servers', included: false },
      { text: 'Priority review', included: false },
      { text: 'Custom branding', included: false },
      { text: 'API access', included: false },
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    description: 'For professional developers and small teams',
    price: 19,
    priceYearly: 190,
    icon: Zap,
    popular: true,
    features: [
      { text: 'Everything in Free', included: true },
      { text: 'Advanced analytics', included: true },
      { text: 'Priority email support', included: true },
      { text: 'Priority review queue', included: true },
      { text: '5 private servers', included: true },
      { text: 'Verified badge', included: true },
      { text: 'Webhook notifications', included: true },
      { text: 'API access (10K req/mo)', included: true },
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    description: 'For organizations with advanced needs',
    price: 99,
    priceYearly: 990,
    icon: Building2,
    popular: false,
    features: [
      { text: 'Everything in Pro', included: true },
      { text: 'Unlimited private servers', included: true },
      { text: 'Dedicated support', included: true },
      { text: 'SLA guarantee', included: true },
      { text: 'Custom branding', included: true },
      { text: 'SSO/SAML integration', included: true },
      { text: 'Audit logs', included: true },
      { text: 'Unlimited API access', included: true },
    ],
  },
];

const faqs = [
  {
    question: 'What counts as a private server?',
    answer: 'Private servers are only visible to you and team members you explicitly invite. They don\'t appear in public search or browse results.',
  },
  {
    question: 'Can I upgrade or downgrade anytime?',
    answer: 'Yes! You can change your plan at any time. When upgrading, you\'ll be charged a prorated amount. When downgrading, you\'ll receive credit towards future bills.',
  },
  {
    question: 'What payment methods do you accept?',
    answer: 'We accept all major credit cards (Visa, Mastercard, American Express) and PayPal. Enterprise customers can also pay via invoice.',
  },
  {
    question: 'Is there a free trial for Pro?',
    answer: 'Yes! Start a 14-day free trial of Pro with no credit card required. Cancel anytime during the trial.',
  },
  {
    question: 'What happens to my servers if I downgrade?',
    answer: 'Your existing servers will remain published. Private servers will become inaccessible until you upgrade again or make them public.',
  },
];

export default function PricingPage() {
  const [annual, setAnnual] = useState(true);

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Header */}
      <section className="gradient-bg" style={{ position: 'relative', overflow: 'hidden' }}>
        <div className="grid-pattern" style={{ 
          position: 'absolute', 
          inset: 0, 
          opacity: 0.3,
          maskImage: 'radial-gradient(ellipse 80% 50% at 50% 50%, black, transparent)'
        }} />
        
        <div className="container" style={{ position: 'relative', paddingTop: 'var(--space-20)', paddingBottom: 'var(--space-16)', textAlign: 'center' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span className="overline" style={{ color: 'rgb(var(--color-primary-400))', marginBottom: 'var(--space-4)', display: 'block' }}>
              Pricing
            </span>
            <h1 className="heading-hero" style={{ marginBottom: 'var(--space-4)' }}>
              Simple, transparent pricing
            </h1>
            <p className="body-lg" style={{ maxWidth: '500px', margin: '0 auto' }}>
              Choose the plan that's right for you. Start free, upgrade anytime.
            </p>
          </motion.div>

          {/* Billing toggle */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            style={{ marginTop: 'var(--space-8)' }}
          >
            <div style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: 'var(--space-4)',
              background: 'var(--bg-tertiary)',
              padding: 'var(--space-2)',
              borderRadius: 'var(--radius-xl)'
            }}>
              <button
                onClick={() => setAnnual(false)}
                className={`tab ${!annual ? 'tab-active' : ''}`}
                style={{ padding: 'var(--space-2) var(--space-5)' }}
              >
                Monthly
              </button>
              <button
                onClick={() => setAnnual(true)}
                className={`tab ${annual ? 'tab-active' : ''}`}
                style={{ padding: 'var(--space-2) var(--space-5)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}
              >
                Annual
                <span className="badge badge-success" style={{ fontSize: '10px' }}>Save 17%</span>
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section style={{ marginTop: '-var(--space-8)', paddingBottom: 'var(--space-24)' }}>
        <div className="container">
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
            gap: 'var(--space-6)',
            maxWidth: '1100px',
            margin: '0 auto'
          }}>
            {plans.map((plan, index) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`card ${plan.popular ? 'gradient-border glow' : ''}`}
                style={{ 
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column'
                }}
              >
                {plan.popular && (
                  <div style={{ 
                    position: 'absolute', 
                    top: '-12px', 
                    left: '50%', 
                    transform: 'translateX(-50%)',
                    background: 'linear-gradient(135deg, rgb(var(--color-primary-500)), rgb(var(--color-accent-500)))',
                    padding: 'var(--space-1) var(--space-4)',
                    borderRadius: 'var(--radius-full)',
                    fontSize: 'var(--text-xs)',
                    fontWeight: 600,
                    color: 'white'
                  }}>
                    Most Popular
                  </div>
                )}

                <div className="card-body" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  {/* Header */}
                  <div style={{ marginBottom: 'var(--space-6)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-3)' }}>
                      <div style={{ 
                        width: '40px', 
                        height: '40px', 
                        borderRadius: 'var(--radius-lg)',
                        background: plan.popular ? 'var(--accent-muted)' : 'var(--bg-tertiary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <plan.icon size={20} style={{ color: plan.popular ? 'rgb(var(--color-primary-400))' : 'var(--text-secondary)' }} />
                      </div>
                      <h3 className="heading-3">{plan.name}</h3>
                    </div>
                    <p className="body-sm">{plan.description}</p>
                  </div>

                  {/* Price */}
                  <div style={{ marginBottom: 'var(--space-6)' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--space-1)' }}>
                      <span style={{ fontSize: 'var(--text-5xl)', fontWeight: 700 }}>
                        ${annual ? Math.floor(plan.priceYearly / 12) : plan.price}
                      </span>
                      {plan.price > 0 && (
                        <span className="body-sm">/month</span>
                      )}
                    </div>
                    {plan.price > 0 && annual && (
                      <p className="caption">
                        ${plan.priceYearly} billed annually
                      </p>
                    )}
                    {plan.price === 0 && (
                      <p className="caption">Free forever</p>
                    )}
                  </div>

                  {/* CTA */}
                  <Link
                    to={plan.id === 'free' ? '/signup' : '/signup?plan=' + plan.id}
                    className={`btn ${plan.popular ? 'btn-primary' : 'btn-secondary'} btn-lg`}
                    style={{ width: '100%', marginBottom: 'var(--space-6)' }}
                  >
                    {plan.price === 0 ? 'Get Started' : 'Start Free Trial'}
                  </Link>

                  {/* Features */}
                  <div style={{ flex: 1 }}>
                    <p className="label" style={{ marginBottom: 'var(--space-4)' }}>Features</p>
                    <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                      {plan.features.map((feature, i) => (
                        <li 
                          key={i} 
                          style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: 'var(--space-2)',
                            color: feature.included ? 'var(--text-secondary)' : 'var(--text-muted)'
                          }}
                        >
                          {feature.included ? (
                            <Check size={16} style={{ color: 'rgb(var(--color-success-400))', flexShrink: 0 }} />
                          ) : (
                            <X size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                          )}
                          <span className="body-sm">{feature.text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Enterprise CTA */}
      <section style={{ paddingBottom: 'var(--space-24)' }}>
        <div className="container">
          <div 
            className="card"
            style={{ 
              maxWidth: '900px', 
              margin: '0 auto',
              padding: 'var(--space-12)',
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-8)',
              flexWrap: 'wrap'
            }}
          >
            <div style={{ flex: 1, minWidth: '280px' }}>
              <h2 className="heading-2" style={{ marginBottom: 'var(--space-3)' }}>Need a custom plan?</h2>
              <p className="body-base">
                We offer custom solutions for large organizations with specific requirements. 
                Contact our sales team to discuss your needs.
              </p>
            </div>
            <a href="mailto:sales@mcphub.io" className="btn btn-primary btn-lg">
              Contact Sales <ArrowRight size={18} />
            </a>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section style={{ paddingTop: 'var(--space-16)', paddingBottom: 'var(--space-24)', background: 'var(--bg-secondary)' }}>
        <div className="container" style={{ maxWidth: '800px' }}>
          <h2 className="heading-2" style={{ textAlign: 'center', marginBottom: 'var(--space-12)' }}>
            Frequently Asked Questions
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {faqs.map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="card"
                style={{ padding: 'var(--space-5)' }}
              >
                <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'flex-start' }}>
                  <HelpCircle size={20} style={{ color: 'rgb(var(--color-primary-400))', flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <h4 className="label" style={{ marginBottom: 'var(--space-2)' }}>{faq.question}</h4>
                    <p className="body-sm">{faq.answer}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* More questions */}
          <div style={{ textAlign: 'center', marginTop: 'var(--space-12)' }}>
            <p className="body-base" style={{ marginBottom: 'var(--space-4)' }}>
              Still have questions?
            </p>
            <a href="mailto:support@mcphub.io" className="btn btn-secondary">
              Contact Support
            </a>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ paddingTop: 'var(--space-24)', paddingBottom: 'var(--space-24)' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h2 className="heading-2" style={{ marginBottom: 'var(--space-4)' }}>
              Ready to get started?
            </h2>
            <p className="body-lg" style={{ maxWidth: '500px', margin: '0 auto var(--space-8)' }}>
              Join thousands of developers building with MCP servers.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
              <Link to="/signup" className="btn btn-primary btn-lg">
                Start for Free
              </Link>
              <Link to="/browse" className="btn btn-secondary btn-lg">
                Browse Servers
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
