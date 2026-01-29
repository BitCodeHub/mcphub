import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, Search, Github } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const navigation = [
  { name: 'Browse', href: '/browse' },
  { name: 'Pricing', href: '/pricing' },
  { name: 'Docs', href: '/docs' },
];

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="glass" style={{ position: 'sticky', top: 0, zIndex: 50 }}>
      <nav className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '64px' }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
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
          <span className="badge badge-primary" style={{ fontSize: '10px' }}>Beta</span>
        </Link>

        {/* Desktop Navigation */}
        <div style={{ display: 'none', alignItems: 'center', gap: 'var(--space-8)' }} className="desktop-nav">
          {navigation.map((item) => (
            <NavLink
              key={item.name}
              to={item.href}
              className={`nav-link ${isActive(item.href) ? 'nav-link-active' : ''}`}
              style={{ fontSize: 'var(--text-sm)', fontWeight: 500, padding: 'var(--space-2) 0' }}
            >
              {item.name}
            </NavLink>
          ))}
        </div>

        {/* Right side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          {/* Search */}
          <button 
            className="btn btn-ghost btn-icon"
            style={{ display: 'none' }}
            aria-label="Search"
          >
            <Search size={18} />
          </button>

          {/* GitHub */}
          <a 
            href="https://github.com/mcphub" 
            target="_blank" 
            rel="noopener noreferrer"
            className="btn btn-ghost btn-icon"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Github size={18} />
          </a>

          {/* Submit Server */}
          <Link to="/submit" className="btn btn-secondary btn-sm" style={{ display: 'none' }} id="submit-btn">
            Submit Server
          </Link>

          {/* Sign In / Dashboard */}
          <Link to="/dashboard" className="btn btn-primary btn-sm">
            Dashboard
          </Link>

          {/* Mobile menu button */}
          <button
            className="btn btn-ghost btn-icon mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{ marginLeft: 'var(--space-2)' }}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{ 
              borderTop: '1px solid var(--border-primary)',
              background: 'var(--bg-secondary)'
            }}
            className="mobile-menu"
          >
            <div className="container" style={{ padding: 'var(--space-4) var(--space-6)' }}>
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    display: 'block',
                    padding: 'var(--space-3) 0',
                    fontSize: 'var(--text-base)',
                    fontWeight: 500,
                    color: isActive(item.href) ? 'var(--text-primary)' : 'var(--text-secondary)'
                  }}
                >
                  {item.name}
                </Link>
              ))}
              <div style={{ paddingTop: 'var(--space-4)', borderTop: '1px solid var(--border-primary)', marginTop: 'var(--space-4)' }}>
                <Link
                  to="/submit"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                >
                  Submit Server
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @media (min-width: 768px) {
          .desktop-nav { display: flex !important; }
          .mobile-menu-btn { display: none !important; }
          #submit-btn { display: inline-flex !important; }
        }
        .mobile-menu { display: block; }
        @media (min-width: 768px) {
          .mobile-menu { display: none !important; }
        }
      `}</style>
    </header>
  );
}
