import { Link } from 'react-router-dom';
import { Github, Twitter, MessageCircle } from 'lucide-react';

type FooterLink = { name: string; href: string; external?: boolean };

const footerLinks: Record<string, FooterLink[]> = {
  Product: [
    { name: 'Browse Servers', href: '/browse' },
    { name: 'Submit Server', href: '/submit' },
    { name: 'Pricing', href: '/pricing' },
    { name: 'Changelog', href: '/changelog' },
  ],
  Resources: [
    { name: 'Documentation', href: '/docs' },
    { name: 'API Reference', href: '/api' },
    { name: 'MCP Spec', href: 'https://modelcontextprotocol.io', external: true },
    { name: 'Blog', href: '/blog' },
  ],
  Company: [
    { name: 'About', href: '/about' },
    { name: 'Contact', href: '/contact' },
    { name: 'Privacy', href: '/privacy' },
    { name: 'Terms', href: '/terms' },
  ],
};

const socialLinks = [
  { name: 'GitHub', href: 'https://github.com/mcphub', icon: Github },
  { name: 'Twitter', href: 'https://twitter.com/mcphub', icon: Twitter },
  { name: 'Discord', href: 'https://discord.gg/mcphub', icon: MessageCircle },
];

export default function Footer() {
  return (
    <footer style={{ borderTop: '1px solid var(--border-primary)', marginTop: 'auto' }}>
      <div className="container" style={{ paddingTop: 'var(--space-16)', paddingBottom: 'var(--space-16)' }}>
        {/* Main footer content */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-12)' }}>
          {/* Brand column */}
          <div style={{ gridColumn: 'span 1' }}>
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-4)' }}>
              <div style={{ 
                width: '32px', 
                height: '32px', 
                background: 'linear-gradient(135deg, rgb(var(--color-primary-500)), rgb(var(--color-accent-500)))',
                borderRadius: 'var(--radius-lg)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                </svg>
              </div>
              <span style={{ fontSize: 'var(--text-lg)', fontWeight: 700 }}>MCPHub</span>
            </Link>
            <p className="body-sm" style={{ maxWidth: '280px', marginBottom: 'var(--space-6)' }}>
              The definitive registry for Model Context Protocol servers. Discover, share, and integrate MCP servers into your AI workflows.
            </p>
            {/* Social links */}
            <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
              {socialLinks.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost btn-icon btn-sm"
                  aria-label={item.name}
                >
                  <item.icon size={18} />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h4 style={{ 
                fontSize: 'var(--text-sm)', 
                fontWeight: 600, 
                color: 'var(--text-primary)',
                marginBottom: 'var(--space-4)'
              }}>
                {category}
              </h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                {links.map((link) => (
                  <li key={link.name}>
                    {link.external ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="body-sm"
                        style={{ transition: 'color var(--duration-fast)' }}
                        onMouseEnter={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
                        onMouseLeave={(e) => e.currentTarget.style.color = ''}
                      >
                        {link.name} ↗
                      </a>
                    ) : (
                      <Link
                        to={link.href}
                        className="body-sm"
                        style={{ transition: 'color var(--duration-fast)' }}
                        onMouseEnter={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
                        onMouseLeave={(e) => e.currentTarget.style.color = ''}
                      >
                        {link.name}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div style={{ 
          marginTop: 'var(--space-12)', 
          paddingTop: 'var(--space-6)', 
          borderTop: '1px solid var(--border-primary)',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 'var(--space-4)'
        }}>
          <p className="caption">
            © {new Date().getFullYear()} MCPHub. All rights reserved.
          </p>
          <p className="caption">
            Built with ♥ for the MCP community
          </p>
        </div>
      </div>
    </footer>
  );
}
