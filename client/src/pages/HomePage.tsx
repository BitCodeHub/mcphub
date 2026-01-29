import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, ArrowRight, Zap, Shield, Globe, Code, Database, Brain, Star, TrendingUp, Clock } from 'lucide-react';
import ServerCard, { type Server } from '../components/ServerCard';

// Mock featured servers
const featuredServers: Server[] = [
  {
    id: 'filesystem',
    name: 'Filesystem',
    description: 'Secure file operations with configurable access controls. Read, write, and manage files and directories.',
    author: 'Anthropic',
    category: 'Files',
    tags: ['official', 'files', 'io'],
    stars: 4523,
    downloads: 285000,
    verified: true,
    featured: true,
    version: '1.2.0'
  },
  {
    id: 'github',
    name: 'GitHub',
    description: 'Complete GitHub integration - repositories, issues, PRs, actions, and more. Perfect for development workflows.',
    author: 'Anthropic',
    category: 'Developer',
    tags: ['official', 'git', 'api'],
    stars: 3892,
    downloads: 198000,
    verified: true,
    featured: true,
    version: '2.0.1'
  },
  {
    id: 'postgres',
    name: 'PostgreSQL',
    description: 'Query and manage PostgreSQL databases with full SQL support. Includes schema introspection and migrations.',
    author: 'Anthropic',
    category: 'Database',
    tags: ['official', 'sql', 'database'],
    stars: 2876,
    downloads: 156000,
    verified: true,
    featured: true,
    version: '1.1.0'
  },
  {
    id: 'puppeteer',
    name: 'Puppeteer',
    description: 'Browser automation and web scraping with Puppeteer. Navigate, interact, and extract data from websites.',
    author: 'Anthropic',
    category: 'Web',
    tags: ['official', 'browser', 'automation'],
    stars: 2654,
    downloads: 134000,
    verified: true,
    featured: true,
    version: '1.3.2'
  },
  {
    id: 'slack',
    name: 'Slack',
    description: 'Send messages, manage channels, and integrate with Slack workspaces. Full Slack API coverage.',
    author: 'Anthropic',
    category: 'Communication',
    tags: ['official', 'chat', 'messaging'],
    stars: 2341,
    downloads: 98000,
    verified: true,
    featured: true,
    version: '1.0.5'
  },
  {
    id: 'memory',
    name: 'Memory',
    description: 'Persistent memory and knowledge graph for AI assistants. Store and retrieve context across conversations.',
    author: 'Anthropic',
    category: 'AI',
    tags: ['official', 'memory', 'knowledge'],
    stars: 3123,
    downloads: 176000,
    verified: true,
    featured: true,
    version: '1.4.0'
  },
];

const categories = [
  { name: 'Database', icon: Database, count: 47, color: 'var(--color-primary-500)' },
  { name: 'Developer', icon: Code, count: 89, color: 'var(--color-accent-500)' },
  { name: 'AI & ML', icon: Brain, count: 34, color: 'var(--color-success-500)' },
  { name: 'Communication', icon: Globe, count: 28, color: 'var(--color-warning-500)' },
];

const stats = [
  { label: 'MCP Servers', value: '500+' },
  { label: 'Downloads', value: '2.5M+' },
  { label: 'Developers', value: '15K+' },
  { label: 'Integrations', value: '100+' },
];

export default function HomePage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="gradient-bg" style={{ position: 'relative', overflow: 'hidden' }}>
        {/* Background pattern */}
        <div className="grid-pattern" style={{ 
          position: 'absolute', 
          inset: 0, 
          opacity: 0.3,
          maskImage: 'radial-gradient(ellipse 80% 50% at 50% 50%, black, transparent)'
        }} />
        
        <div className="container" style={{ position: 'relative', paddingTop: 'var(--space-24)', paddingBottom: 'var(--space-24)', textAlign: 'center' }}>
          {/* Announcement badge */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ marginBottom: 'var(--space-6)' }}
          >
            <Link 
              to="/blog/launch" 
              className="badge"
              style={{ 
                padding: 'var(--space-2) var(--space-4)',
                background: 'var(--accent-muted)',
                border: '1px solid rgb(var(--color-primary-500) / 0.3)',
                fontSize: 'var(--text-sm)'
              }}
            >
              <span style={{ color: 'rgb(var(--color-primary-400))' }}>✨ MCPHub is now live</span>
              <ArrowRight size={14} style={{ marginLeft: 'var(--space-2)' }} />
            </Link>
          </motion.div>

          {/* Main headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="heading-hero"
            style={{ maxWidth: '900px', margin: '0 auto var(--space-6)' }}
          >
            The registry for{' '}
            <span className="gradient-text">MCP servers</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="body-lg"
            style={{ maxWidth: '640px', margin: '0 auto var(--space-8)' }}
          >
            Discover, share, and integrate Model Context Protocol servers. 
            The central hub for AI-powered tool integrations.
          </motion.p>

          {/* Search bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            style={{ maxWidth: '600px', margin: '0 auto var(--space-8)' }}
          >
            <div style={{ position: 'relative' }}>
              <Search 
                size={20} 
                style={{ 
                  position: 'absolute', 
                  left: 'var(--space-5)', 
                  top: '50%', 
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)'
                }} 
              />
              <input
                type="text"
                placeholder="Search 500+ MCP servers..."
                className="input input-lg"
                style={{ 
                  paddingLeft: 'var(--space-12)',
                  paddingRight: 'var(--space-5)',
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-secondary)'
                }}
              />
              <div style={{ 
                position: 'absolute', 
                right: 'var(--space-2)', 
                top: '50%', 
                transform: 'translateY(-50%)',
                display: 'flex',
                gap: 'var(--space-1)'
              }}>
                <kbd style={{ 
                  padding: 'var(--space-1) var(--space-2)', 
                  background: 'var(--bg-tertiary)',
                  borderRadius: 'var(--radius-md)',
                  fontSize: 'var(--text-xs)',
                  color: 'var(--text-tertiary)',
                  border: '1px solid var(--border-primary)'
                }}>⌘K</kbd>
              </div>
            </div>
          </motion.div>

          {/* CTA buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-4)', flexWrap: 'wrap' }}
          >
            <Link to="/browse" className="btn btn-primary btn-lg">
              Browse Servers
              <ArrowRight size={18} />
            </Link>
            <Link to="/submit" className="btn btn-secondary btn-lg">
              Submit Your Server
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            style={{ 
              display: 'flex', 
              justifyContent: 'center', 
              gap: 'var(--space-12)',
              marginTop: 'var(--space-16)',
              flexWrap: 'wrap'
            }}
          >
            {stats.map((stat) => (
              <div key={stat.label} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 'var(--text-3xl)', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {stat.value}
                </div>
                <div className="caption">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Featured Servers */}
      <section style={{ paddingTop: 'var(--space-24)', paddingBottom: 'var(--space-16)' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-8)' }}>
            <div>
              <span className="overline" style={{ display: 'block', marginBottom: 'var(--space-2)', color: 'rgb(var(--color-primary-400))' }}>
                Featured
              </span>
              <h2 className="heading-2">Popular Servers</h2>
            </div>
            <Link to="/browse" className="btn btn-ghost">
              View All
              <ArrowRight size={16} />
            </Link>
          </div>

          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', 
            gap: 'var(--space-6)' 
          }}>
            {featuredServers.map((server, index) => (
              <motion.div
                key={server.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <ServerCard server={server} featured />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section style={{ paddingTop: 'var(--space-16)', paddingBottom: 'var(--space-24)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 'var(--space-12)' }}>
            <h2 className="heading-2" style={{ marginBottom: 'var(--space-4)' }}>Browse by Category</h2>
            <p className="body-base" style={{ maxWidth: '500px', margin: '0 auto' }}>
              Find the perfect MCP server for your use case
            </p>
          </div>

          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', 
            gap: 'var(--space-4)' 
          }}>
            {categories.map((category, index) => (
              <motion.div
                key={category.name}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link
                  to={`/browse?category=${category.name.toLowerCase()}`}
                  className="card card-hover"
                  style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', padding: 'var(--space-5)' }}
                >
                  <div style={{ 
                    width: '48px', 
                    height: '48px', 
                    borderRadius: 'var(--radius-xl)',
                    background: `rgb(${category.color} / 0.2)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <category.icon size={24} style={{ color: `rgb(${category.color})` }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600, marginBottom: 'var(--space-1)' }}>
                      {category.name}
                    </h3>
                    <p className="caption">{category.count} servers</p>
                  </div>
                  <ArrowRight size={18} style={{ color: 'var(--text-muted)' }} />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ paddingTop: 'var(--space-16)', paddingBottom: 'var(--space-24)', background: 'var(--bg-secondary)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 'var(--space-12)' }}>
            <h2 className="heading-2" style={{ marginBottom: 'var(--space-4)' }}>Why MCPHub?</h2>
            <p className="body-base" style={{ maxWidth: '500px', margin: '0 auto' }}>
              The central platform for the MCP ecosystem
            </p>
          </div>

          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
            gap: 'var(--space-8)' 
          }}>
            {[
              {
                icon: Zap,
                title: 'One-Click Install',
                description: 'Install any MCP server directly into Claude Desktop or your preferred client with a single click.'
              },
              {
                icon: Shield,
                title: 'Verified & Secure',
                description: 'All servers are reviewed for security and best practices. Official servers are verified by Anthropic.'
              },
              {
                icon: TrendingUp,
                title: 'Analytics & Insights',
                description: 'Track downloads, stars, and usage metrics for your published servers.'
              },
              {
                icon: Code,
                title: 'Developer Friendly',
                description: 'Comprehensive documentation, API access, and CLI tools for seamless integration.'
              },
              {
                icon: Star,
                title: 'Community Driven',
                description: 'Reviews, ratings, and discussions from the MCP developer community.'
              },
              {
                icon: Clock,
                title: 'Always Up-to-Date',
                description: 'Automatic version tracking and update notifications for all your installed servers.'
              },
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                style={{ padding: 'var(--space-6)' }}
              >
                <div style={{ 
                  width: '48px', 
                  height: '48px', 
                  borderRadius: 'var(--radius-xl)',
                  background: 'var(--accent-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 'var(--space-4)'
                }}>
                  <feature.icon size={24} style={{ color: 'rgb(var(--color-primary-400))' }} />
                </div>
                <h3 className="heading-4" style={{ marginBottom: 'var(--space-2)' }}>{feature.title}</h3>
                <p className="body-sm">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{ paddingTop: 'var(--space-24)', paddingBottom: 'var(--space-24)' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card gradient-border glow"
            style={{ 
              maxWidth: '800px', 
              margin: '0 auto',
              padding: 'var(--space-16)'
            }}
          >
            <h2 className="heading-2" style={{ marginBottom: 'var(--space-4)' }}>
              Ready to publish your MCP server?
            </h2>
            <p className="body-lg" style={{ maxWidth: '500px', margin: '0 auto var(--space-8)' }}>
              Join hundreds of developers sharing their MCP servers with the community.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
              <Link to="/submit" className="btn btn-primary btn-lg">
                Submit Your Server
              </Link>
              <a href="https://modelcontextprotocol.io" target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-lg">
                Learn about MCP
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
