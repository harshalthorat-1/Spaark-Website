import React, { useState } from 'react';
import { ArrowUpRight, Check, ChevronDown, Film, Layers, Palette, Video } from 'lucide-react';
import type { ServicePageConfig } from '../cms/cmsTypes';
import { DottedGlobeCanvas } from './DottedGlobeCanvas';
import './StudioIdeasSection.css';

interface StudioIdeasSectionProps {
  services: ServicePageConfig[];
  onOpenServicePath: (path: string) => void;
}

const SERVICE_ICONS: Record<string, React.ReactNode> = {
  'video-editing': <Film size={16} aria-hidden="true" />,
  'motion-graphics': <Layers size={16} aria-hidden="true" />,
  'content-design': <Palette size={16} aria-hidden="true" />,
  'shoot-and-production': <Video size={16} aria-hidden="true" />,
};

export const StudioIdeasSection: React.FC<StudioIdeasSectionProps> = ({
  services,
  onOpenServicePath,
}) => {
  const [selectedSlug, setSelectedSlug] = useState(services[0]?.slug || 'video-editing');
  const [menuOpen, setMenuOpen] = useState(false);

  const activeService =
    services.find((s) => s.slug === selectedSlug) || services[0];

  return (
    <section id="services" className="ideas-section wrap" aria-labelledby="ideas-heading">
      <div className="ideas-section__head">
        <span className="mono-label">Capabilities &amp; Reach</span>
        <h2 id="ideas-heading" className="ideas-section__title">
          The craft and systems{' '}
          <span className="ideas-section__muted">that shape every frame we ship</span>
        </h2>
      </div>

      <div className="ideas-grid">
        {/* Left Card: Service Switcher Dropdown + Step Cards */}
        <div className="ideas-card">
          <div className="ideas-card__top">
            <div className="ideas-dropdown-wrap">
              <button
                type="button"
                className="ideas-dropdown-trigger"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((v) => !v)}
              >
                <span>{activeService?.title}</span>
                <ChevronDown size={15} aria-hidden="true" />
              </button>

              {menuOpen && (
                <div className="ideas-dropdown-menu" role="menu">
                  {services.map((svc) => (
                    <button
                      key={svc.slug}
                      type="button"
                      role="menuitemradio"
                      aria-checked={svc.slug === selectedSlug}
                      className={`ideas-dropdown-item ${
                        svc.slug === selectedSlug ? 'is-selected' : ''
                      }`}
                      onClick={() => {
                        setSelectedSlug(svc.slug);
                        setMenuOpen(false);
                      }}
                    >
                      <span>{svc.title}</span>
                      {svc.slug === selectedSlug && <Check size={14} aria-hidden="true" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {activeService && (
              <div className="ideas-step-preview">
                <div className="ideas-step-icon">
                  {SERVICE_ICONS[activeService.slug] || <Film size={16} aria-hidden="true" />}
                </div>
                <div className="ideas-step-copy">
                  <span className="mono-label">DELIVERABLES · {activeService.deliverables.length}</span>
                  <strong>{activeService.process[0]?.detail || activeService.heroSummary}</strong>
                </div>
              </div>
            )}

            {activeService && (
              <div className="ideas-deliverables">
                {activeService.deliverables.slice(0, 3).map((d) => (
                  <span key={d} className="ideas-deliv-chip">
                    {d}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="ideas-card__foot">
            <p className="ideas-card__caption">
              <strong>Every project starts with rhythm.</strong>{' '}
              <span>{activeService?.tagline}</span>
            </p>
            {activeService && (
              <a
                href={activeService.path}
                className="ideas-link-arrow"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenServicePath(activeService.path);
                }}
              >
                <span>Open service page</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        {/* Right Card: Dotted Studio Globe */}
        <div className="ideas-card">
          <div className="ideas-globe-wrap">
            <DottedGlobeCanvas />
          </div>

          <div className="ideas-card__foot">
            <p className="ideas-card__caption">
              <strong>Pune crew, global delivery.</strong>{' '}
              <span>
                Shooting locally in Maharashtra while editing for creators &amp; teams remotely everywhere.
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
