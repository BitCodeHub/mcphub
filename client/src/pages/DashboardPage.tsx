import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Plus, Download, Star, Eye, TrendingUp, Settings, 
  ExternalLink, Edit, Trash2, BarChart2,
  Bell, User, Key, CreditCard, Shield, LogOut
} from 'lucide-react';

// Mock user data
const user = {
  name: 'John Developer',
  email: 'john@example.com',
  avatar: null,
  plan: 'Pro',
  joinedAt: '2023-10-01',
};

// Mock servers
const myServers = [
  {
    id: 'my-api-server',
    name: 'REST API Client',
    description: 'Make HTTP requests to any REST API with authentication support',
    status: 'published',
    stars: 234,
    downloads: 12500,
    views: 45000,
    version: '1.0.3',
    lastUpdated: '2024-01-10',
  },
  {
    id: 'notion-sync',
    name: 'Notion Sync',
    description: 'Two-way sync between local files and Notion pages',
    status: 'pending',
    stars: 0,
    downloads: 0,
    views: 0,
    version: '0.9.0',
    lastUpdated: '2024-01-18',
  },
];

// Mock stats
const stats = [
  { label: 'Total Downloads', value: '12.5K', change: '+23%', icon: Download },
  { label: 'Total Stars', value: '234', change: '+12%', icon: Star },
  { label: 'Page Views', value: '45K', change: '+45%', icon: Eye },
  { label: 'Active Installs', value: '3.2K', change: '+18%', icon: TrendingUp },
];

const menuItems = [
  { id: 'overview', label: 'Overview', icon: BarChart2 },
  { id: 'servers', label: 'My Servers', icon: Star },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [settingsTab, setSettingsTab] = useState('profile');

  return (
    <div style={{ minHeight: '100vh', display: 'flex' }}>
      {/* Sidebar */}
      <aside style={{ 
        width: '260px', 
        background: 'var(--bg-secondary)', 
        borderRight: '1px solid var(--border-primary)',
        padding: 'var(--space-6)',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* User info */}
        <div style={{ marginBottom: 'var(--space-8)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-4)' }}>
            <div className="avatar avatar-lg">
              {user.avatar ? (
                <img src={user.avatar} alt={user.name} />
              ) : user.name.charAt(0)}
            </div>
            <div>
              <p className="label">{user.name}</p>
              <p className="caption">{user.email}</p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <span className="badge badge-primary">{user.plan}</span>
            <Link to="/pricing" className="caption" style={{ marginLeft: 'auto' }}>Upgrade</Link>
          </div>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1 }}>
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-3)',
                width: '100%',
                padding: 'var(--space-3) var(--space-4)',
                marginBottom: 'var(--space-1)',
                fontSize: 'var(--text-sm)',
                fontWeight: activeTab === item.id ? 600 : 400,
                color: activeTab === item.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                background: activeTab === item.id ? 'var(--bg-tertiary)' : 'transparent',
                border: 'none',
                borderRadius: 'var(--radius-lg)',
                cursor: 'pointer',
                transition: 'all var(--duration-fast)'
              }}
            >
              <item.icon size={18} />
              {item.label}
            </button>
          ))}
        </nav>

        {/* Bottom actions */}
        <div style={{ borderTop: '1px solid var(--border-primary)', paddingTop: 'var(--space-4)' }}>
          <Link to="/submit" className="btn btn-primary" style={{ width: '100%', marginBottom: 'var(--space-3)' }}>
            <Plus size={18} /> Submit Server
          </Link>
          <button className="btn btn-ghost" style={{ width: '100%', justifyContent: 'flex-start' }}>
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, padding: 'var(--space-8)', overflow: 'auto' }}>
        {activeTab === 'overview' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h1 className="heading-1" style={{ marginBottom: 'var(--space-8)' }}>Dashboard</h1>

            {/* Stats Grid */}
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', 
              gap: 'var(--space-6)',
              marginBottom: 'var(--space-12)'
            }}>
              {stats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="card"
                  style={{ padding: 'var(--space-5)' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-4)' }}>
                    <div style={{ 
                      width: '40px', 
                      height: '40px', 
                      borderRadius: 'var(--radius-lg)',
                      background: 'var(--accent-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <stat.icon size={20} style={{ color: 'rgb(var(--color-primary-400))' }} />
                    </div>
                    <span className="badge badge-success">{stat.change}</span>
                  </div>
                  <p style={{ fontSize: 'var(--text-3xl)', fontWeight: 700, marginBottom: 'var(--space-1)' }}>
                    {stat.value}
                  </p>
                  <p className="caption">{stat.label}</p>
                </motion.div>
              ))}
            </div>

            {/* Chart placeholder */}
            <div className="card" style={{ padding: 'var(--space-6)', marginBottom: 'var(--space-8)' }}>
              <h3 className="heading-4" style={{ marginBottom: 'var(--space-4)' }}>Downloads Over Time</h3>
              <div style={{ 
                height: '200px', 
                background: 'var(--bg-tertiary)', 
                borderRadius: 'var(--radius-lg)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-muted)'
              }}>
                <BarChart2 size={48} />
              </div>
            </div>

            {/* Recent Activity */}
            <div className="card">
              <div className="card-header">
                <h3 className="heading-4">Recent Activity</h3>
              </div>
              <div className="card-body" style={{ padding: 0 }}>
                {[
                  { text: 'REST API Client received 50 new downloads', time: '2 hours ago' },
                  { text: 'New review on REST API Client', time: '5 hours ago' },
                  { text: 'Notion Sync submitted for review', time: '1 day ago' },
                  { text: 'REST API Client v1.0.3 published', time: '3 days ago' },
                ].map((activity, i) => (
                  <div 
                    key={i} 
                    style={{ 
                      padding: 'var(--space-4) var(--space-5)',
                      borderBottom: i < 3 ? '1px solid var(--border-primary)' : 'none',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <span className="body-sm" style={{ color: 'var(--text-primary)' }}>{activity.text}</span>
                    <span className="caption">{activity.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'servers' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-8)' }}>
              <h1 className="heading-1">My Servers</h1>
              <Link to="/submit" className="btn btn-primary">
                <Plus size={18} /> Submit Server
              </Link>
            </div>

            {myServers.length === 0 ? (
              <div className="card" style={{ padding: 'var(--space-16)', textAlign: 'center' }}>
                <p className="heading-3" style={{ marginBottom: 'var(--space-4)' }}>No servers yet</p>
                <p className="body-base" style={{ marginBottom: 'var(--space-6)' }}>
                  Submit your first MCP server to get started
                </p>
                <Link to="/submit" className="btn btn-primary btn-lg">
                  Submit Your First Server
                </Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                {myServers.map((server) => (
                  <motion.div
                    key={server.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="card"
                    style={{ padding: 'var(--space-5)' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-2)' }}>
                          <h3 className="heading-4">{server.name}</h3>
                          <span className={`badge ${server.status === 'published' ? 'badge-success' : 'badge-warning'}`}>
                            {server.status}
                          </span>
                          <span className="caption mono">v{server.version}</span>
                        </div>
                        <p className="body-sm" style={{ marginBottom: 'var(--space-4)' }}>{server.description}</p>
                        
                        <div style={{ display: 'flex', gap: 'var(--space-6)' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
                            <Download size={14} style={{ color: 'var(--text-muted)' }} />
                            <span className="caption">{server.downloads.toLocaleString()}</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
                            <Star size={14} style={{ color: 'rgb(var(--color-warning-400))' }} />
                            <span className="caption">{server.stars}</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
                            <Eye size={14} style={{ color: 'var(--text-muted)' }} />
                            <span className="caption">{server.views.toLocaleString()}</span>
                          </div>
                          <span className="caption">Updated {server.lastUpdated}</span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                        <Link to={`/server/${server.id}`} className="btn btn-ghost btn-sm btn-icon">
                          <ExternalLink size={16} />
                        </Link>
                        <button className="btn btn-ghost btn-sm btn-icon">
                          <Edit size={16} />
                        </button>
                        <button className="btn btn-ghost btn-sm btn-icon" style={{ color: 'var(--text-error)' }}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'settings' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h1 className="heading-1" style={{ marginBottom: 'var(--space-8)' }}>Settings</h1>

            <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 'var(--space-8)' }}>
              {/* Settings nav */}
              <nav>
                {[
                  { id: 'profile', label: 'Profile', icon: User },
                  { id: 'notifications', label: 'Notifications', icon: Bell },
                  { id: 'api', label: 'API Keys', icon: Key },
                  { id: 'billing', label: 'Billing', icon: CreditCard },
                  { id: 'security', label: 'Security', icon: Shield },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setSettingsTab(item.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 'var(--space-2)',
                      width: '100%',
                      padding: 'var(--space-2) var(--space-3)',
                      marginBottom: 'var(--space-1)',
                      fontSize: 'var(--text-sm)',
                      fontWeight: settingsTab === item.id ? 500 : 400,
                      color: settingsTab === item.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                      background: settingsTab === item.id ? 'var(--bg-tertiary)' : 'transparent',
                      border: 'none',
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      transition: 'all var(--duration-fast)'
                    }}
                  >
                    <item.icon size={16} />
                    {item.label}
                  </button>
                ))}
              </nav>

              {/* Settings content */}
              <div className="card" style={{ padding: 'var(--space-6)' }}>
                {settingsTab === 'profile' && (
                  <div>
                    <h2 className="heading-3" style={{ marginBottom: 'var(--space-6)' }}>Profile Settings</h2>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
                      <div>
                        <label className="label" style={{ display: 'block', marginBottom: 'var(--space-2)' }}>
                          Display Name
                        </label>
                        <input type="text" defaultValue={user.name} className="input" />
                      </div>
                      
                      <div>
                        <label className="label" style={{ display: 'block', marginBottom: 'var(--space-2)' }}>
                          Email
                        </label>
                        <input type="email" defaultValue={user.email} className="input" />
                      </div>

                      <div>
                        <label className="label" style={{ display: 'block', marginBottom: 'var(--space-2)' }}>
                          Bio
                        </label>
                        <textarea className="input textarea" placeholder="Tell us about yourself..." />
                      </div>

                      <div>
                        <label className="label" style={{ display: 'block', marginBottom: 'var(--space-2)' }}>
                          Website
                        </label>
                        <input type="url" className="input" placeholder="https://yourwebsite.com" />
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button className="btn btn-primary">Save Changes</button>
                      </div>
                    </div>
                  </div>
                )}

                {settingsTab !== 'profile' && (
                  <div style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--text-muted)' }}>
                    <Settings size={48} style={{ marginBottom: 'var(--space-4)' }} />
                    <p className="body-base">{settingsTab.charAt(0).toUpperCase() + settingsTab.slice(1)} settings coming soon</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}
