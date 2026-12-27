import React, { useEffect, useState } from 'react';
import { Menu, Sparkles, Video, X } from 'lucide-react';
import type { NavSectionId } from './Header';
import './BottomDock.css';

interface BottomDockProps {
  activeSection: NavSectionId;
  onNavigateSection: (id: NavSectionId) => void;
  onOpenBlog: () => void;
}

export const BottomDock: React.FC<BottomDockProps> = ({
  activeSection,
  onNavigateSection,
  onOpenBlog,
}) => {
  const [visible, setVisible] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 180);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, id: NavSectionId) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    onNavigateSection(id);
  };

  return (
    <div className={`bottom-dock-wrap ${visible ? 'is-visible' : ''}`}>
      {mobileMenuOpen && (
        <div className="bottom-dock-sheet" role="dialog" aria-label="Mobile Navigation">
          <a href="/#work" onClick={(e) => handleLink(e, 'work')}>
            Work
          </a>
          <a href="/#process" onClick={(e) => handleLink(e, 'process')}>
            Process
          </a>
          <a href="/#services" onClick={(e) => handleLink(e, 'services')}>
            Services
          </a>
          <a
            href="/blog"
            onClick={(e) => {
              e.preventDefault();
              setMobileMenuOpen(false);
              onOpenBlog();
            }}
          >
            Blog
          </a>
        </div>
      )}

      <nav className="bottom-dock" aria-label="Floating Studio Navigation">
        <a
          href="/#home"
          className="dock-pod dock-brand"
          aria-label="Back to SPAARK top"
          onClick={(e) => handleLink(e, 'home')}
        >
          <Sparkles size={16} aria-hidden="true" />
        </a>

        <div className="dock-pod dock-links">
          <a
            href="/#work"
            className={`dock-link ${activeSection === 'work' ? 'is-active' : ''}`}
            onClick={(e) => handleLink(e, 'work')}
          >
            Work
          </a>
          <a
            href="/#process"
            className={`dock-link ${activeSection === 'process' ? 'is-active' : ''}`}
            onClick={(e) => handleLink(e, 'process')}
          >
            Process
          </a>
          <a
            href="/#services"
            className={`dock-link ${activeSection === 'services' ? 'is-active' : ''}`}
            onClick={(e) => handleLink(e, 'services')}
          >
            Services
          </a>
          <a
            href="/blog"
            className="dock-link"
            onClick={(e) => {
              e.preventDefault();
              onOpenBlog();
            }}
          >
            Blog
          </a>
        </div>

        <a
          href="/#contact"
          className="dock-pod dock-cta"
          onClick={(e) => handleLink(e, 'contact')}
        >
          <Video size={14} className="dock-cta-icon" aria-hidden="true" />
          <span>Book a project</span>
        </a>

        <button
          type="button"
          className="dock-pod dock-burger"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((v) => !v)}
        >
          {mobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
        </button>
      </nav>
    </div>
  );
};
