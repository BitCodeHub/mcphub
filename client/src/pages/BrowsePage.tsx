import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Grid, List, SlidersHorizontal, X, ChevronDown, Check } from 'lucide-react';
import ServerCard, { type Server } from '../components/ServerCard';

// Mock data
const allServers: Server[] = [
  { id: 'filesystem', name: 'Filesystem', description: 'Secure file operations with configurable access controls. Read, write, and manage files and directories.', author: 'Anthropic', category: 'Files', tags: ['official', 'files', 'io'], stars: 4523, downloads: 285000, verified: true, version: '1.2.0' },
  { id: 'github', name: 'GitHub', description: 'Complete GitHub integration - repositories, issues, PRs, actions, and more.', author: 'Anthropic', category: 'Developer', tags: ['official', 'git', 'api'], stars: 3892, downloads: 198000, verified: true, version: '2.0.1' },
  { id: 'postgres', name: 'PostgreSQL', description: 'Query and manage PostgreSQL databases with full SQL support.', author: 'Anthropic', category: 'Database', tags: ['official', 'sql', 'database'], stars: 2876, downloads: 156000, verified: true, version: '1.1.0' },
  { id: 'puppeteer', name: 'Puppeteer', description: 'Browser automation and web scraping with Puppeteer.', author: 'Anthropic', category: 'Web', tags: ['official', 'browser', 'automation'], stars: 2654, downloads: 134000, verified: true, version: '1.3.2' },
  { id: 'slack', name: 'Slack', description: 'Send messages, manage channels, and integrate with Slack workspaces.', author: 'Anthropic', category: 'Communication', tags: ['official', 'chat', 'messaging'], stars: 2341, downloads: 98000, verified: true, version: '1.0.5' },
  { id: 'memory', name: 'Memory', description: 'Persistent memory and knowledge graph for AI assistants.', author: 'Anthropic', category: 'AI', tags: ['official', 'memory', 'knowledge'], stars: 3123, downloads: 176000, verified: true, version: '1.4.0' },
  { id: 'brave-search', name: 'Brave Search', description: 'Web search powered by Brave. Get real-time search results with privacy focus.', author: 'Brave', category: 'Search', tags: ['search', 'web', 'privacy'], stars: 1892, downloads: 87000, verified: true, version: '1.0.2' },
  { id: 'notion', name: 'Notion', description: 'Full Notion API integration. Read, create, and manage pages, databases, and blocks.', author: 'Community', category: 'Productivity', tags: ['notion', 'workspace', 'docs'], stars: 1654, downloads: 72000, verified: false, version: '0.9.1' },
  { id: 'linear', name: 'Linear', description: 'Linear issue tracking and project management integration.', author: 'Community', category: 'Developer', tags: ['issues', 'project', 'tracking'], stars: 1432, downloads: 54000, verified: false, version: '0.8.5' },
  { id: 'redis', name: 'Redis', description: 'Redis database operations with full command support.', author: 'Community', category: 'Database', tags: ['redis', 'cache', 'nosql'], stars: 1876, downloads: 89000, verified: false, version: '1.0.0' },
  { id: 'mongodb', name: 'MongoDB', description: 'MongoDB database integration with CRUD operations and aggregation support.', author: 'Community', category: 'Database', tags: ['mongodb', 'nosql', 'database'], stars: 2134, downloads: 112000, verified: false, version: '1.1.2' },
  { id: 'aws', name: 'AWS', description: 'Amazon Web Services integration for S3, Lambda, EC2, and more.', author: 'Community', category: 'Cloud', tags: ['aws', 'cloud', 'infrastructure'], stars: 2567, downloads: 145000, verified: true, version: '1.2.0' },
];

const categories = ['All', 'Database', 'Developer', 'AI', 'Web', 'Files', 'Communication', 'Search', 'Productivity', 'Cloud'];
const sortOptions = [
  { value: 'popular', label: 'Most Popular' },
  { value: 'downloads', label: 'Most Downloads' },
  { value: 'stars', label: 'Most Stars' },
  { value: 'newest', label: 'Newest' },
  { value: 'name', label: 'Name A-Z' },
];

export default function BrowsePage() {
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All');
  const [sortBy, setSortBy] = useState('popular');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const filteredServers = useMemo(() => {
    let result = [...allServers];

    // Search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(s => 
        s.name.toLowerCase().includes(query) ||
        s.description.toLowerCase().includes(query) ||
        s.tags.some(t => t.toLowerCase().includes(query))
      );
    }

    // Category
    if (selectedCategory !== 'All') {
      result = result.filter(s => s.category === selectedCategory);
    }

    // Verified
    if (verifiedOnly) {
      result = result.filter(s => s.verified);
    }

    // Sort
    switch (sortBy) {
      case 'downloads':
        result.sort((a, b) => b.downloads - a.downloads);
        break;
      case 'stars':
        result.sort((a, b) => b.stars - a.stars);
        break;
      case 'name':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        result.sort((a, b) => (b.stars + b.downloads) - (a.stars + a.downloads));
    }

    return result;
  }, [searchQuery, selectedCategory, sortBy, verifiedOnly]);

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-primary)' }}>
        <div className="container" style={{ paddingTop: 'var(--space-12)', paddingBottom: 'var(--space-12)' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="heading-1" style={{ marginBottom: 'var(--space-4)' }}>Browse Servers</h1>
            <p className="body-lg" style={{ maxWidth: '600px' }}>
              Discover {allServers.length}+ MCP servers for every use case
            </p>
          </motion.div>
        </div>
      </div>

      {/* Filters Bar */}
      <div style={{ 
        position: 'sticky', 
        top: '64px', 
        zIndex: 40, 
        background: 'var(--bg-primary)', 
        borderBottom: '1px solid var(--border-primary)' 
      }}>
        <div className="container" style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: 'var(--space-4)', 
          paddingTop: 'var(--space-4)', 
          paddingBottom: 'var(--space-4)' 
        }}>
          {/* Search */}
          <div style={{ flex: 1, maxWidth: '400px', position: 'relative' }}>
            <Search 
              size={18} 
              style={{ 
                position: 'absolute', 
                left: 'var(--space-3)', 
                top: '50%', 
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)'
              }} 
            />
            <input
              type="text"
              placeholder="Search servers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input"
              style={{ paddingLeft: 'var(--space-10)' }}
            />
          </div>

          {/* Category Tabs (Desktop) */}
          <div className="desktop-only" style={{ 
            display: 'flex', 
            gap: 'var(--space-1)', 
            background: 'var(--bg-tertiary)', 
            padding: 'var(--space-1)', 
            borderRadius: 'var(--radius-lg)',
            overflow: 'auto'
          }}>
            {categories.slice(0, 5).map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`tab ${selectedCategory === cat ? 'tab-active' : ''}`}
              >
                {cat}
              </button>
            ))}
            <button className="tab" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
              More <ChevronDown size={14} />
            </button>
          </div>

          {/* Sort */}
          <select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
            className="input select"
            style={{ width: 'auto', minWidth: '160px' }}
          >
            {sortOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>

          {/* Filter Toggle */}
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={`btn ${showFilters ? 'btn-primary' : 'btn-secondary'} btn-icon`}
          >
            <SlidersHorizontal size={18} />
          </button>

          {/* View Toggle */}
          <div style={{ display: 'flex', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-1)' }}>
            <button 
              onClick={() => setViewMode('grid')}
              className={`btn btn-icon btn-sm ${viewMode === 'grid' ? 'btn-secondary' : 'btn-ghost'}`}
            >
              <Grid size={16} />
            </button>
            <button 
              onClick={() => setViewMode('list')}
              className={`btn btn-icon btn-sm ${viewMode === 'list' ? 'btn-secondary' : 'btn-ghost'}`}
            >
              <List size={16} />
            </button>
          </div>
        </div>

        {/* Expanded Filters */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              style={{ overflow: 'hidden', borderTop: '1px solid var(--border-primary)' }}
            >
              <div className="container" style={{ paddingTop: 'var(--space-4)', paddingBottom: 'var(--space-4)' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-6)' }}>
                  {/* Category filter (mobile) */}
                  <div className="mobile-only">
                    <label className="label" style={{ display: 'block', marginBottom: 'var(--space-2)' }}>Category</label>
                    <select 
                      value={selectedCategory} 
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="input select"
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  {/* Verified only toggle */}
                  <div>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', cursor: 'pointer' }}>
                      <input 
                        type="checkbox" 
                        checked={verifiedOnly} 
                        onChange={(e) => setVerifiedOnly(e.target.checked)}
                        style={{ display: 'none' }}
                      />
                      <div style={{ 
                        width: '20px', 
                        height: '20px', 
                        borderRadius: 'var(--radius-md)',
                        border: '2px solid var(--border-secondary)',
                        background: verifiedOnly ? 'var(--accent)' : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all var(--duration-fast)'
                      }}>
                        {verifiedOnly && <Check size={14} style={{ color: 'white' }} />}
                      </div>
                      <span className="label">Verified only</span>
                    </label>
                  </div>

                  {/* Active filters */}
                  {(selectedCategory !== 'All' || verifiedOnly) && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                      {selectedCategory !== 'All' && (
                        <span className="badge badge-primary" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
                          {selectedCategory}
                          <button onClick={() => setSelectedCategory('All')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                            <X size={12} />
                          </button>
                        </span>
                      )}
                      {verifiedOnly && (
                        <span className="badge badge-success" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
                          Verified
                          <button onClick={() => setVerifiedOnly(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                            <X size={12} />
                          </button>
                        </span>
                      )}
                      <button 
                        onClick={() => { setSelectedCategory('All'); setVerifiedOnly(false); }}
                        className="btn btn-ghost btn-sm"
                      >
                        Clear all
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Results */}
      <div className="container" style={{ paddingTop: 'var(--space-8)', paddingBottom: 'var(--space-16)' }}>
        {/* Results count */}
        <div style={{ marginBottom: 'var(--space-6)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p className="body-sm">
            Showing <strong>{filteredServers.length}</strong> servers
          </p>
        </div>

        {/* Server Grid/List */}
        {filteredServers.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 'var(--space-16)' }}>
            <p className="heading-3" style={{ marginBottom: 'var(--space-2)' }}>No servers found</p>
            <p className="body-base">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: viewMode === 'grid' 
              ? 'repeat(auto-fill, minmax(340px, 1fr))' 
              : '1fr', 
            gap: 'var(--space-6)' 
          }}>
            {filteredServers.map((server, index) => (
              <motion.div
                key={server.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <ServerCard server={server} />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <style>{`
        @media (max-width: 768px) {
          .desktop-only { display: none !important; }
        }
        @media (min-width: 769px) {
          .mobile-only { display: none !important; }
        }
      `}</style>
    </div>
  );
}
