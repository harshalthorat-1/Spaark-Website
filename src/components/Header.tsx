import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { SpaarkScallopBadge } from './HuggoElements';
import { MagneticButton } from './motion/MagneticButton';
import { useCmsData } from '../cms/cmsStore';
import './Header.css';

export type NavSectionId = 'home' | 'services' | 'work' | 'about' | 'contact';

interface HeaderProps {
  activeSection: NavSectionId;
  onNavigate: (id: NavSectionId) => void;
}

const DEFAULT_NAV_ITEMS = [
  { id: 'home', label: 'Home', target: 'home', kind: 'section' as const, visible: true },
  { id: 'services', label: 'Services', target: 'services', kind: 'section' as const, visible: true },
  { id: 'work', label: 'Work', target: 'work', kind: 'section' as const, visible: true },
  { id: 'about', label: 'About', target: 'about', kind: 'section' as const, visible: true },
];

export const Header: React.FC<HeaderProps> = ({ activeSection, onNavigate }) => {
  const cms = useCmsData();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = (cms.navigation && cms.navigation.length > 0 ? cms.navigation : DEFAULT_NAV_ITEMS).filter(
    (item) => item.visible !== false
  );
  const ctaLabel = cms.site.headerCtaLabel || "Let's Talk";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, id: NavSectionId) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="site-header__inner">
          <a
            href="#home"
            className="site-header__logo"
            aria-label="SPAARK Home"
            onClick={(e) => handleLinkClick(e, 'home')}
          >
            <div className="site-header__logo-badge">
              <SpaarkScallopBadge sub="STUDIO" />
            </div>
          </a>

          <nav className="site-header__nav" aria-label="Primary Navigation">
            {navItems.map((item) => {
              const targetId = item.target as NavSectionId;
              const isActive = item.kind === 'section' && activeSection === targetId;
              const href =
                item.kind === 'section'
                  ? `#${item.target}`
                  : item.target;
              return (
                <a
                  key={item.id}
                  href={href}
                  target={item.kind === 'external' ? '_blank' : undefined}
                  rel={item.kind === 'external' ? 'noopener noreferrer' : undefined}
                  className={`site-header__link ${isActive ? 'is-active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => {
                    if (item.kind === 'section') {
                      handleLinkClick(e, targetId);
                    } else if (item.kind === 'route') {
                      e.preventDefault();
                      setMobileOpen(false);
                      window.history.pushState({}, '', item.target);
                      window.dispatchEvent(new PopStateEvent('popstate'));
                    }
                  }}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="site-header__actions">
            <MagneticButton
              href="#contact"
              className="btn-pill site-header__cta"
              data-cursor="TALK"
              onClick={(e) => {
                e.preventDefault();
                setMobileOpen(false);
                onNavigate('contact');
              }}
            >
              <span>{ctaLabel}</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </MagneticButton>

            <button
              type="button"
              className="site-header__burger"
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <div
        id="mobile-navigation"
        className={`mobile-nav ${mobileOpen ? 'is-open' : ''}`}
        aria-hidden={!mobileOpen}
      >
        <div className="mobile-nav__top">
          <div style={{ width: '54px' }}>
            <SpaarkScallopBadge sub="STUDIO" />
          </div>
          <button
            type="button"
            className="mobile-nav__close"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <ul className="mobile-nav__links">
          {navItems.map((item, idx) => {
            const targetId = item.target as NavSectionId;
            const isActive = item.kind === 'section' && activeSection === targetId;
            return (
              <li key={item.id}>
                <a
                  href={item.kind === 'section' ? `#${item.target}` : item.target}
                  target={item.kind === 'external' ? '_blank' : undefined}
                  rel={item.kind === 'external' ? 'noopener noreferrer' : undefined}
                  className={`mobile-nav__link ${isActive ? 'is-active' : ''}`}
                  style={{ transitionDelay: mobileOpen ? `${90 + idx * 50}ms` : '0ms' }}
                  onClick={(e) => {
                    if (item.kind === 'section') {
                      handleLinkClick(e, targetId);
                    } else if (item.kind === 'route') {
                      e.preventDefault();
                      setMobileOpen(false);
                      window.history.pushState({}, '', item.target);
                      window.dispatchEvent(new PopStateEvent('popstate'));
                    }
                  }}
                >
                  <span>{item.label}</span>
                  <span className="mono-label" style={{ opacity: 0.72 }}>
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>

        <div className="mobile-nav__meta">
          <button
            type="button"
            className="btn-pill btn-pill--primary"
            style={{ width: '100%' }}
            onClick={() => {
              setMobileOpen(false);
              onNavigate('contact');
            }}
          >
            <span>{ctaLabel}</span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </button>
          <div
            className="mono-label"
            style={{
              opacity: 0.85,
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '8px',
            }}
          >
            <span>{cms.site.email}</span>
            <span>@spaark.agcy</span>
          </div>
        </div>
      </div>
    </>
  );
};
