import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Star, Download, ExternalLink, Verified, Copy, Check, 
  Github, Book, Bug, ChevronRight,
  ThumbsUp, Flag, Terminal, FileCode
} from 'lucide-react';

// Mock server data
const mockServer = {
  id: 'filesystem',
  name: 'Filesystem',
  description: 'Secure file operations with configurable access controls. Read, write, and manage files and directories with fine-grained permissions.',
  longDescription: `The Filesystem MCP server provides comprehensive file system access with security-first design. It enables AI assistants to read, write, create, and manage files and directories while respecting configurable access controls.

## Features

- **Read/Write Operations**: Full support for reading and writing files with various encodings
- **Directory Management**: Create, list, and navigate directory structures
- **Access Controls**: Fine-grained permission configuration to limit access scope
- **Pattern Matching**: Glob patterns for file selection and filtering
- **Metadata Access**: Retrieve file stats, timestamps, and permissions

## Security

This server implements multiple layers of security:
- Sandboxed to configured directories only
- No access outside allowed paths
- Read-only mode available
- Audit logging of all operations`,
  author: 'Anthropic',
  authorAvatar: 'https://avatars.githubusercontent.com/u/76263028',
  category: 'Files',
  tags: ['official', 'files', 'io', 'filesystem', 'security'],
  stars: 4523,
  downloads: 285000,
  verified: true,
  version: '1.2.0',
  license: 'MIT',
  repository: 'https://github.com/modelcontextprotocol/servers/tree/main/src/filesystem',
  documentation: 'https://modelcontextprotocol.io/servers/filesystem',
  npm: '@modelcontextprotocol/server-filesystem',
  lastUpdated: '2024-01-15',
  createdAt: '2023-11-01',
};

const reviews = [
  {
    id: '1',
    author: 'devuser123',
    avatar: null,
    rating: 5,
    comment: 'Essential for any Claude Desktop setup. Works flawlessly with great security controls.',
    date: '2024-01-10',
    helpful: 42,
  },
  {
    id: '2',
    author: 'aibuilder',
    avatar: null,
    rating: 4,
    comment: 'Very well designed. Would love to see support for watching file changes in a future update.',
    date: '2024-01-05',
    helpful: 28,
  },
  {
    id: '3',
    author: 'mcpfan',
    avatar: null,
    rating: 5,
    comment: 'The access control system is exactly what I needed. Feels safe giving Claude access to my filesystem now.',
    date: '2023-12-28',
    helpful: 35,
  },
];

const versions = [
  { version: '1.2.0', date: '2024-01-15', changes: 'Added glob pattern support, improved error messages' },
  { version: '1.1.0', date: '2023-12-10', changes: 'New directory listing options, bug fixes' },
  { version: '1.0.0', date: '2023-11-01', changes: 'Initial release' },
];

export default function ServerDetailPage() {
  useParams();
  const [copied, setCopied] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  
  const server = mockServer; // In real app, fetch by id

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  const installCommand = `npx @anthropic-ai/create-mcp-app add ${server.npm}`;
  const npmInstall = `npm install ${server.npm}`;

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-primary)' }}>
        <div className="container" style={{ paddingTop: 'var(--space-8)', paddingBottom: 'var(--space-8)' }}>
          {/* Breadcrumb */}
          <nav style={{ marginBottom: 'var(--space-6)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <Link to="/browse" className="caption" style={{ transition: 'color var(--duration-fast)' }}>Browse</Link>
            <ChevronRight size={14} style={{ color: 'var(--text-muted)' }} />
            <span className="caption" style={{ color: 'var(--text-primary)' }}>{server.name}</span>
          </nav>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-8)', alignItems: 'flex-start' }}>
            {/* Logo & Info */}
            <div style={{ flex: 1, minWidth: '300px' }}>
              <div style={{ display: 'flex', gap: 'var(--space-5)', alignItems: 'flex-start' }}>
                <div style={{ 
                  width: '80px', 
                  height: '80px', 
                  borderRadius: 'var(--radius-2xl)',
                  background: 'linear-gradient(135deg, rgb(var(--color-primary-600)), rgb(var(--color-accent-600)))',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <FileCode size={40} style={{ color: 'white' }} />
                </div>

                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-2)' }}>
                    <h1 className="heading-1">{server.name}</h1>
                    {server.verified && (
                      <span className="badge badge-primary" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
                        <Verified size={12} /> Verified
                      </span>
                    )}
                  </div>
                  <p className="body-base" style={{ marginBottom: 'var(--space-4)' }}>{server.description}</p>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                      <div className="avatar avatar-sm">
                        {server.authorAvatar ? (
                          <img src={server.authorAvatar} alt={server.author} />
                        ) : server.author.charAt(0)}
                      </div>
                      <span className="body-sm">{server.author}</span>
                    </div>
                    <span className="badge badge-outline">{server.category}</span>
                    <span className="caption mono">v{server.version}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats & Actions */}
            <div style={{ minWidth: '280px' }}>
              <div style={{ display: 'flex', gap: 'var(--space-6)', marginBottom: 'var(--space-6)' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)', color: 'rgb(var(--color-warning-400))' }}>
                    <Star size={18} />
                    <span style={{ fontSize: 'var(--text-xl)', fontWeight: 700 }}>{server.stars.toLocaleString()}</span>
                  </div>
                  <span className="caption">Stars</span>
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)', color: 'var(--text-primary)' }}>
                    <Download size={18} />
                    <span style={{ fontSize: 'var(--text-xl)', fontWeight: 700 }}>{formatNumber(server.downloads)}</span>
                  </div>
                  <span className="caption">Downloads</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                <button className="btn btn-primary" style={{ width: '100%' }}>
                  <Download size={18} /> Install Server
                </button>
                <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                  <a href={server.repository} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ flex: 1 }}>
                    <Github size={16} /> GitHub
                  </a>
                  <a href={server.documentation} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ flex: 1 }}>
                    <Book size={16} /> Docs
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ borderBottom: '1px solid var(--border-primary)', background: 'var(--bg-primary)', position: 'sticky', top: '64px', zIndex: 30 }}>
        <div className="container">
          <div style={{ display: 'flex', gap: 'var(--space-1)' }}>
            {['overview', 'installation', 'reviews', 'versions'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  padding: 'var(--space-4) var(--space-5)',
                  fontSize: 'var(--text-sm)',
                  fontWeight: 500,
                  color: activeTab === tab ? 'var(--text-primary)' : 'var(--text-secondary)',
                  background: 'none',
                  border: 'none',
                  borderBottom: `2px solid ${activeTab === tab ? 'var(--accent)' : 'transparent'}`,
                  cursor: 'pointer',
                  transition: 'all var(--duration-fast)',
                  textTransform: 'capitalize'
                }}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container" style={{ paddingTop: 'var(--space-8)', paddingBottom: 'var(--space-16)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 'var(--space-8)', alignItems: 'start' }}>
          {/* Main Content */}
          <div>
            {activeTab === 'overview' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="card" style={{ padding: 'var(--space-8)' }}>
                  <div style={{ 
                    fontSize: 'var(--text-base)',
                    lineHeight: 1.7,
                    color: 'var(--text-secondary)'
                  }}>
                    {server.longDescription.split('\n').map((paragraph, i) => {
                      if (paragraph.startsWith('## ')) {
                        return <h2 key={i} className="heading-3" style={{ marginTop: 'var(--space-8)', marginBottom: 'var(--space-4)', color: 'var(--text-primary)' }}>{paragraph.replace('## ', '')}</h2>;
                      }
                      if (paragraph.startsWith('- ')) {
                        return <li key={i} style={{ marginLeft: 'var(--space-5)', marginBottom: 'var(--space-2)' }}>{paragraph.replace('- ', '')}</li>;
                      }
                      if (paragraph.trim()) {
                        return <p key={i} style={{ marginBottom: 'var(--space-4)' }}>{paragraph}</p>;
                      }
                      return null;
                    })}
                  </div>
                </div>

                {/* Tags */}
                <div style={{ marginTop: 'var(--space-6)' }}>
                  <h3 className="label" style={{ marginBottom: 'var(--space-3)' }}>Tags</h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                    {server.tags.map((tag) => (
                      <Link key={tag} to={`/browse?tag=${tag}`} className="badge badge-outline" style={{ textDecoration: 'none' }}>
                        {tag}
                      </Link>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'installation' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
                  <div className="card-header">
                    <h3 className="heading-4">Quick Install</h3>
                  </div>
                  <div className="card-body">
                    <p className="body-sm" style={{ marginBottom: 'var(--space-4)' }}>
                      Add this server to your Claude Desktop configuration with a single command:
                    </p>
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: 'var(--space-3)',
                      background: 'var(--bg-tertiary)',
                      border: '1px solid var(--border-primary)',
                      borderRadius: 'var(--radius-lg)',
                      padding: 'var(--space-3) var(--space-4)'
                    }}>
                      <Terminal size={18} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                      <code className="mono" style={{ flex: 1, fontSize: 'var(--text-sm)', color: 'var(--text-primary)' }}>
                        {installCommand}
                      </code>
                      <button 
                        onClick={() => copyToClipboard(installCommand, 'install')}
                        className="btn btn-ghost btn-sm btn-icon"
                      >
                        {copied === 'install' ? <Check size={16} /> : <Copy size={16} />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="card">
                  <div className="card-header">
                    <h3 className="heading-4">Manual Installation</h3>
                  </div>
                  <div className="card-body">
                    <p className="body-sm" style={{ marginBottom: 'var(--space-4)' }}>
                      Install via npm:
                    </p>
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: 'var(--space-3)',
                      background: 'var(--bg-tertiary)',
                      border: '1px solid var(--border-primary)',
                      borderRadius: 'var(--radius-lg)',
                      padding: 'var(--space-3) var(--space-4)',
                      marginBottom: 'var(--space-6)'
                    }}>
                      <code className="mono" style={{ flex: 1, fontSize: 'var(--text-sm)', color: 'var(--text-primary)' }}>
                        {npmInstall}
                      </code>
                      <button 
                        onClick={() => copyToClipboard(npmInstall, 'npm')}
                        className="btn btn-ghost btn-sm btn-icon"
                      >
                        {copied === 'npm' ? <Check size={16} /> : <Copy size={16} />}
                      </button>
                    </div>

                    <p className="body-sm" style={{ marginBottom: 'var(--space-4)' }}>
                      Then add to your <code className="code">claude_desktop_config.json</code>:
                    </p>
                    <div style={{ 
                      background: 'var(--bg-tertiary)',
                      border: '1px solid var(--border-primary)',
                      borderRadius: 'var(--radius-lg)',
                      padding: 'var(--space-4)',
                      overflow: 'auto'
                    }}>
                      <pre className="mono" style={{ fontSize: 'var(--text-sm)', color: 'var(--text-primary)', margin: 0 }}>
{`{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "${server.npm}",
        "/path/to/allowed/directory"
      ]
    }
  }
}`}
                      </pre>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'reviews' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-6)' }}>
                  <h3 className="heading-3">{reviews.length} Reviews</h3>
                  <button className="btn btn-primary">Write a Review</button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                  {reviews.map((review) => (
                    <div key={review.id} className="card" style={{ padding: 'var(--space-5)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-3)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                          <div className="avatar avatar-sm">
                            {review.author.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <span className="label">{review.author}</span>
                            <span className="caption" style={{ display: 'block' }}>{review.date}</span>
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '2px' }}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star 
                              key={star} 
                              size={16} 
                              fill={star <= review.rating ? 'rgb(var(--color-warning-400))' : 'none'}
                              style={{ color: star <= review.rating ? 'rgb(var(--color-warning-400))' : 'var(--text-muted)' }}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="body-sm" style={{ marginBottom: 'var(--space-4)' }}>{review.comment}</p>
                      <div style={{ display: 'flex', gap: 'var(--space-4)' }}>
                        <button className="btn btn-ghost btn-sm" style={{ color: 'var(--text-tertiary)' }}>
                          <ThumbsUp size={14} /> Helpful ({review.helpful})
                        </button>
                        <button className="btn btn-ghost btn-sm" style={{ color: 'var(--text-tertiary)' }}>
                          <Flag size={14} /> Report
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'versions' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <h3 className="heading-3" style={{ marginBottom: 'var(--space-6)' }}>Version History</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                  {versions.map((v, i) => (
                    <div 
                      key={v.version} 
                      className="card" 
                      style={{ 
                        padding: 'var(--space-5)',
                        borderLeft: i === 0 ? '3px solid var(--accent)' : undefined
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2)' }}>
                        <span className="mono" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>v{v.version}</span>
                        {i === 0 && <span className="badge badge-success">Latest</span>}
                      </div>
                      <span className="caption" style={{ display: 'block', marginBottom: 'var(--space-2)' }}>{v.date}</span>
                      <p className="body-sm">{v.changes}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* Sidebar */}
          <div style={{ position: 'sticky', top: '140px' }}>
            <div className="card" style={{ padding: 'var(--space-5)' }}>
              <h4 className="label" style={{ marginBottom: 'var(--space-4)' }}>Details</h4>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span className="caption">License</span>
                  <span className="body-sm" style={{ color: 'var(--text-primary)' }}>{server.license}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span className="caption">Version</span>
                  <span className="body-sm mono" style={{ color: 'var(--text-primary)' }}>{server.version}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span className="caption">Updated</span>
                  <span className="body-sm" style={{ color: 'var(--text-primary)' }}>{server.lastUpdated}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span className="caption">Created</span>
                  <span className="body-sm" style={{ color: 'var(--text-primary)' }}>{server.createdAt}</span>
                </div>
              </div>

              <div className="divider" style={{ margin: 'var(--space-4) 0' }} />

              <h4 className="label" style={{ marginBottom: 'var(--space-4)' }}>Links</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                <a href={server.repository} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm" style={{ justifyContent: 'flex-start' }}>
                  <Github size={16} /> Repository
                  <ExternalLink size={12} style={{ marginLeft: 'auto' }} />
                </a>
                <a href={server.documentation} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm" style={{ justifyContent: 'flex-start' }}>
                  <Book size={16} /> Documentation
                  <ExternalLink size={12} style={{ marginLeft: 'auto' }} />
                </a>
                <a href={`${server.repository}/issues`} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm" style={{ justifyContent: 'flex-start' }}>
                  <Bug size={16} /> Report Issue
                  <ExternalLink size={12} style={{ marginLeft: 'auto' }} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          [style*="grid-template-columns: 1fr 320px"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}

function formatNumber(num: number): string {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
}
