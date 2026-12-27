import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { SpaarkScallopBadge } from './HuggoElements';
import { MagneticButton } from './motion/MagneticButton';
import './Header.css';

export type NavSectionId = 'home' | 'services' | 'work' | 'process' | 'about' | 'contact';

interface HeaderProps {
  activeSection: NavSectionId;
  onNavigate: (id: NavSectionId) => void;
}

const NAV_ITEMS: { id: NavSectionId; label: string; num: string }[] = [
  { id: 'home', label: 'Home', num: '01' },
  { id: 'services', label: 'Services', num: '02' },
  { id: 'work', label: 'Work', num: '03' },
  { id: 'about', label: 'About', num: '04' },
];

export const Header: React.FC<HeaderProps> = ({ activeSection, onNavigate }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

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
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`site-header__link ${isActive ? 'is-active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => handleLinkClick(e, item.id)}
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
              <span>Let&apos;s Talk</span>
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
          {NAV_ITEMS.map((item, idx) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className={`mobile-nav__link ${activeSection === item.id ? 'is-active' : ''}`}
                style={{ transitionDelay: mobileOpen ? `${90 + idx * 50}ms` : '0ms' }}
                onClick={(e) => handleLinkClick(e, item.id)}
              >
                <span>{item.label}</span>
                <span className="mono-label" style={{ opacity: 0.72 }}>
                  {item.num}
                </span>
              </a>
            </li>
          ))}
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
            <span>Let&apos;s Talk</span>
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
            <span>sparkagency.in@gmail.com</span>
            <span>@spaark.agcy</span>
          </div>
        </div>
      </div>
    </>
  );
};
