import { Link } from 'react-router-dom';
import { Star, Download, Verified } from 'lucide-react';
import { motion } from 'framer-motion';

export interface Server {
  id: string;
  name: string;
  description: string;
  author: string;
  authorAvatar?: string;
  category: string;
  tags: string[];
  stars: number;
  downloads: number;
  verified: boolean;
  featured?: boolean;
  logoUrl?: string;
  version?: string;
}

interface ServerCardProps {
  server: Server;
  featured?: boolean;
}

export default function ServerCard({ server, featured = false }: ServerCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Link 
        to={`/server/${server.id}`}
        className={`card card-hover ${featured ? 'card-glow gradient-border' : ''}`}
        style={{ 
          display: 'block',
          height: '100%',
          textDecoration: 'none'
        }}
      >
        <div className="card-body" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-4)', marginBottom: 'var(--space-4)' }}>
            {/* Logo */}
            <div style={{ 
              width: '48px', 
              height: '48px', 
              borderRadius: 'var(--radius-xl)',
              background: server.logoUrl ? 'transparent' : 'linear-gradient(135deg, rgb(var(--color-primary-600)), rgb(var(--color-accent-600)))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              overflow: 'hidden'
            }}>
              {server.logoUrl ? (
                <img src={server.logoUrl} alt={server.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <span style={{ color: 'white', fontWeight: 700, fontSize: 'var(--text-lg)' }}>
                  {server.name.charAt(0).toUpperCase()}
                </span>
              )}
            </div>

            {/* Title & Author */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-1)' }}>
                <h3 style={{ 
                  fontSize: 'var(--text-base)', 
                  fontWeight: 600, 
                  color: 'var(--text-primary)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}>
                  {server.name}
                </h3>
                {server.verified && (
                  <Verified size={16} style={{ color: 'rgb(var(--color-primary-400))', flexShrink: 0 }} />
                )}
              </div>
              <p className="caption" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
                by {server.author}
              </p>
            </div>
          </div>

          {/* Description */}
          <p className="body-sm" style={{ 
            marginBottom: 'var(--space-4)',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            flex: 1
          }}>
            {server.description}
          </p>

          {/* Tags */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', marginBottom: 'var(--space-4)' }}>
            <span className="badge badge-primary">{server.category}</span>
            {server.tags.slice(0, 2).map((tag) => (
              <span key={tag} className="badge badge-outline">{tag}</span>
            ))}
            {server.tags.length > 2 && (
              <span className="badge badge-default">+{server.tags.length - 2}</span>
            )}
          </div>

          {/* Stats */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 'var(--space-4)',
            paddingTop: 'var(--space-4)',
            borderTop: '1px solid var(--border-primary)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
              <Star size={14} style={{ color: 'rgb(var(--color-warning-400))' }} />
              <span className="caption" style={{ fontWeight: 500 }}>{server.stars.toLocaleString()}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
              <Download size={14} style={{ color: 'var(--text-tertiary)' }} />
              <span className="caption" style={{ fontWeight: 500 }}>{formatDownloads(server.downloads)}</span>
            </div>
            {server.version && (
              <span className="caption mono" style={{ marginLeft: 'auto' }}>v{server.version}</span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

function formatDownloads(num: number): string {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
}
