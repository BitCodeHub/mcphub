/**
 * In-memory data store for MCPHub
 * Replace with database (PostgreSQL, MongoDB, etc.) in production
 */

const { v4: uuidv4 } = require('uuid');

// Users store
const users = new Map();

// MCP Servers store
const servers = new Map();

// Reviews store
const reviews = new Map();

// Verification requests store
const verifications = new Map();

// Subscriptions store (for premium listings)
const subscriptions = new Map();

// Categories
const categories = [
  { id: 'ai-ml', name: 'AI & Machine Learning', icon: '🤖', description: 'AI models, embeddings, and ML tools' },
  { id: 'data', name: 'Data & Analytics', icon: '📊', description: 'Databases, data processing, and analytics' },
  { id: 'dev-tools', name: 'Developer Tools', icon: '🛠️', description: 'IDEs, debugging, and development utilities' },
  { id: 'productivity', name: 'Productivity', icon: '⚡', description: 'Automation, workflows, and task management' },
  { id: 'communication', name: 'Communication', icon: '💬', description: 'Messaging, email, and collaboration' },
  { id: 'security', name: 'Security', icon: '🔒', description: 'Authentication, encryption, and security tools' },
  { id: 'cloud', name: 'Cloud Services', icon: '☁️', description: 'Cloud infrastructure and deployment' },
  { id: 'media', name: 'Media & Files', icon: '🎬', description: 'Image, video, and file processing' },
  { id: 'finance', name: 'Finance', icon: '💰', description: 'Payments, banking, and financial data' },
  { id: 'other', name: 'Other', icon: '📦', description: 'Miscellaneous servers' }
];

// Generate unique ID with optional prefix
const generateId = (prefix = '') => prefix ? `${prefix}_${uuidv4()}` : uuidv4();

// Initialize with demo data
const initDemoData = () => {
  // Demo user
  const demoUserId = generateId('user');
  users.set(demoUserId, {
    id: demoUserId,
    email: 'demo@mcphub.io',
    // Password: "demo123" - hashed with bcrypt
    passwordHash: '$2a$10$XpWtVZ2CQHfRiRrHE7sKIOG//P0Z5dlL4G1OVN6Vil1IrDt3aNOyC',
    username: 'mcphub',
    name: 'MCPHub Team',
    bio: 'Official MCPHub team account',
    avatarUrl: null,
    githubUsername: 'mcphub',
    role: 'admin',
    plan: 'premium',
    isVerified: true,
    createdAt: new Date().toISOString(),
    lastLoginAt: null,
    stats: {
      serversPublished: 5,
      totalDownloads: 15000,
      totalReviews: 120
    }
  });

  // Demo MCP Servers
  const demoServers = [
    {
      id: generateId('srv'),
      name: 'filesystem',
      displayName: 'Filesystem Server',
      description: 'Secure file operations with configurable access controls. Read, write, and manage files with sandboxed permissions.',
      shortDescription: 'Secure file operations for MCP',
      authorId: demoUserId,
      authorUsername: 'mcphub',
      githubUrl: 'https://github.com/modelcontextprotocol/servers/tree/main/src/filesystem',
      npmPackage: '@modelcontextprotocol/server-filesystem',
      category: 'dev-tools',
      tags: ['files', 'filesystem', 'official', 'core'],
      installCommand: 'npx -y @modelcontextprotocol/server-filesystem /path/to/allowed/files',
      configExample: JSON.stringify({
        mcpServers: {
          filesystem: {
            command: 'npx',
            args: ['-y', '@modelcontextprotocol/server-filesystem', '/path/to/allowed/files']
          }
        }
      }, null, 2),
      capabilities: ['tools', 'resources'],
      isVerified: true,
      isOfficial: true,
      isFeatured: true,
      status: 'published',
      version: '0.6.2',
      license: 'MIT',
      stats: {
        downloads: 5000,
        stars: 1200,
        reviews: 45,
        rating: 4.8
      },
      createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: generateId('srv'),
      name: 'github',
      displayName: 'GitHub Server',
      description: 'GitHub API integration for repository management, file operations, and GitHub features. Supports creating repos, managing issues, PRs, and more.',
      shortDescription: 'GitHub API integration for MCP',
      authorId: demoUserId,
      authorUsername: 'mcphub',
      githubUrl: 'https://github.com/modelcontextprotocol/servers/tree/main/src/github',
      npmPackage: '@modelcontextprotocol/server-github',
      category: 'dev-tools',
      tags: ['github', 'git', 'official', 'api'],
      installCommand: 'npx -y @modelcontextprotocol/server-github',
      configExample: JSON.stringify({
        mcpServers: {
          github: {
            command: 'npx',
            args: ['-y', '@modelcontextprotocol/server-github'],
            env: { GITHUB_PERSONAL_ACCESS_TOKEN: '<YOUR_TOKEN>' }
          }
        }
      }, null, 2),
      capabilities: ['tools'],
      isVerified: true,
      isOfficial: true,
      isFeatured: true,
      status: 'published',
      version: '0.6.2',
      license: 'MIT',
      stats: {
        downloads: 8000,
        stars: 2500,
        reviews: 78,
        rating: 4.9
      },
      createdAt: new Date(Date.now() - 85 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: generateId('srv'),
      name: 'postgres',
      displayName: 'PostgreSQL Server',
      description: 'PostgreSQL database integration with read-only access by default. Execute queries, inspect schemas, and analyze database structure safely.',
      shortDescription: 'PostgreSQL database integration',
      authorId: demoUserId,
      authorUsername: 'mcphub',
      githubUrl: 'https://github.com/modelcontextprotocol/servers/tree/main/src/postgres',
      npmPackage: '@modelcontextprotocol/server-postgres',
      category: 'data',
      tags: ['postgres', 'database', 'sql', 'official'],
      installCommand: 'npx -y @modelcontextprotocol/server-postgres postgresql://localhost/mydb',
      configExample: JSON.stringify({
        mcpServers: {
          postgres: {
            command: 'npx',
            args: ['-y', '@modelcontextprotocol/server-postgres', 'postgresql://localhost/mydb']
          }
        }
      }, null, 2),
      capabilities: ['tools', 'resources'],
      isVerified: true,
      isOfficial: true,
      isFeatured: false,
      status: 'published',
      version: '0.6.2',
      license: 'MIT',
      stats: {
        downloads: 3500,
        stars: 890,
        reviews: 32,
        rating: 4.7
      },
      createdAt: new Date(Date.now() - 80 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: generateId('srv'),
      name: 'brave-search',
      displayName: 'Brave Search Server',
      description: 'Web search capabilities using Brave Search API. Perform web searches with privacy-focused results and local search support.',
      shortDescription: 'Privacy-focused web search',
      authorId: demoUserId,
      authorUsername: 'mcphub',
      githubUrl: 'https://github.com/modelcontextprotocol/servers/tree/main/src/brave-search',
      npmPackage: '@modelcontextprotocol/server-brave-search',
      category: 'productivity',
      tags: ['search', 'web', 'brave', 'official'],
      installCommand: 'npx -y @modelcontextprotocol/server-brave-search',
      configExample: JSON.stringify({
        mcpServers: {
          'brave-search': {
            command: 'npx',
            args: ['-y', '@modelcontextprotocol/server-brave-search'],
            env: { BRAVE_API_KEY: '<YOUR_API_KEY>' }
          }
        }
      }, null, 2),
      capabilities: ['tools'],
      isVerified: true,
      isOfficial: true,
      isFeatured: false,
      status: 'published',
      version: '0.6.2',
      license: 'MIT',
      stats: {
        downloads: 2800,
        stars: 650,
        reviews: 28,
        rating: 4.6
      },
      createdAt: new Date(Date.now() - 75 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: generateId('srv'),
      name: 'slack',
      displayName: 'Slack Server',
      description: 'Slack workspace integration for messaging, channel management, and team collaboration. Send messages, manage channels, and interact with Slack APIs.',
      shortDescription: 'Slack workspace integration',
      authorId: demoUserId,
      authorUsername: 'mcphub',
      githubUrl: 'https://github.com/modelcontextprotocol/servers/tree/main/src/slack',
      npmPackage: '@modelcontextprotocol/server-slack',
      category: 'communication',
      tags: ['slack', 'messaging', 'collaboration', 'official'],
      installCommand: 'npx -y @modelcontextprotocol/server-slack',
      configExample: JSON.stringify({
        mcpServers: {
          slack: {
            command: 'npx',
            args: ['-y', '@modelcontextprotocol/server-slack'],
            env: {
              SLACK_BOT_TOKEN: '<YOUR_BOT_TOKEN>',
              SLACK_TEAM_ID: '<YOUR_TEAM_ID>'
            }
          }
        }
      }, null, 2),
      capabilities: ['tools'],
      isVerified: true,
      isOfficial: true,
      isFeatured: false,
      status: 'published',
      version: '0.6.2',
      license: 'MIT',
      stats: {
        downloads: 2200,
        stars: 520,
        reviews: 19,
        rating: 4.5
      },
      createdAt: new Date(Date.now() - 70 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];

  demoServers.forEach(server => servers.set(server.id, server));

  // Add some demo reviews
  const demoReviews = [
    {
      id: generateId('rev'),
      serverId: demoServers[0].id,
      userId: demoUserId,
      username: 'mcphub',
      rating: 5,
      title: 'Essential for any MCP setup',
      content: 'The filesystem server is rock solid and the sandboxing features give peace of mind.',
      helpful: 12,
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: generateId('rev'),
      serverId: demoServers[1].id,
      userId: demoUserId,
      username: 'mcphub',
      rating: 5,
      title: 'GitHub integration done right',
      content: 'Comprehensive GitHub API coverage. Great for automating repository management.',
      helpful: 8,
      createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  demoReviews.forEach(review => reviews.set(review.id, review));
};

// Initialize demo data
initDemoData();

module.exports = {
  users,
  servers,
  reviews,
  verifications,
  subscriptions,
  categories,
  generateId
};
