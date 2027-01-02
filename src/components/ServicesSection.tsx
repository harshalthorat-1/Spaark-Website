import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Film } from 'lucide-react';
import { ScrollReveal } from './motion/ScrollReveal';
import { ensureGsapPlugins, prefersReducedMotion } from './motion/gsapSetup';
import { useCmsData } from '../cms/cmsStore';
import type { BuildServiceConfig } from '../cms/cmsTypes';
import { ResolvedVideo } from './common/ResolvedMedia';
import './ServicesSection.css';

interface BuildServiceItem {
  num: string;
  id: string;
  title: string;
  description: string;
  tags: string[];
  badgeLabel: string;
  videoSrc: string;
  startSec: number;
  inquiryType: string;
}

const BUILD_SERVICES: BuildServiceItem[] = [
  {
    num: '01',
    id: 'reels-shorts',
    title: 'Reels & Shorts',
    description:
      'Hook-first framing, cuts on the beat, captions that carry the story — made for Instagram, YouTube Shorts and ads.',
    tags: ['INSTAGRAM', 'SHORTS', 'ADS'],
    badgeLabel: '9:16 REEL · 0:35',
    videoSrc: '/work/vertical/beep-1.mp4',
    startSec: 1,
    inquiryType: 'Video Editing',
  },
  {
    num: '02',
    id: 'colour-grading',
    title: 'Colour grading',
    description:
      'Custom LUTs and shot-by-shot grading that make food, skin and products look their best on a phone screen.',
    tags: ['CUSTOM LUTS', 'FOOD', 'SKIN TONES'],
    badgeLabel: 'GRADE · STUDIO LUT',
    videoSrc: '/work/horizontal/pizza-v4.mp4',
    startSec: 2,
    inquiryType: 'Shoot & Production',
  },
  {
    num: '03',
    id: 'motion-graphics',
    title: 'Motion graphics',
    description:
      'Kinetic type, data visuals, UI animations and logo reveals that explain fast and look expensive.',
    tags: ['KINETIC TYPE', 'DATA VIZ', 'LOGOS'],
    badgeLabel: '2D MOTION · 60FPS',
    videoSrc: '/work/vertical/mateya-intro.mp4',
    startSec: 0.5,
    inquiryType: 'Motion Graphics',
  },
  {
    num: '04',
    id: 'ads-launch-films',
    title: 'Ads & launch films',
    description:
      'Product ads, teasers and brand films with a hook in second one, a story arc and a clear call to action.',
    tags: ['PRODUCT ADS', 'TEASERS', 'BRAND FILMS'],
    badgeLabel: 'LAUNCH CUT · FILM',
    videoSrc: '/work/horizontal/saas-animation.mp4',
    startSec: 3,
    inquiryType: 'Video Editing',
  },
  {
    num: '05',
    id: 'captions-sound',
    title: 'Captions & sound',
    description:
      'Word-by-word captions in English, हिंदी, मराठी, తెలుగు and বাংলা, sound effects, music sync and a clean final mix.',
    tags: ['SUBTITLES', 'SFX', 'MIX'],
    badgeLabel: 'SFX · BEAT SYNC',
    videoSrc: '/work/vertical/beep-2.mp4',
    startSec: 2.5,
    inquiryType: 'Content Design',
  },
  {
    num: '06',
    id: 'cutdowns-reformats',
    title: 'Cut-downs & reformats',
    description:
      "One edit, every placement: 9:16, 4:5, 1:1 and 16:9 versions with each platform's safe zones respected.",
    tags: ['REFORMATS', 'SAFE ZONES', 'DELIVERY'],
    badgeLabel: '9:16 · 4:5 · 16:9',
    videoSrc: '/work/vertical/beep-1.mp4',
    startSec: 18,
    inquiryType: 'Full Creative Campaign',
  },
];

export const ServicesSection: React.FC<{ onInquireService?: (serviceTitle: string) => void }> = ({
  onInquireService,
}) => {
  const cms = useCmsData();
  const buildServices: BuildServiceConfig[] = useMemo(() => {
    const src =
      cms.buildServices && cms.buildServices.length > 0
        ? cms.buildServices
        : BUILD_SERVICES.map((s) => ({ ...s, published: true }));
    return src.filter((s) => s.published !== false);
  }, [cms.buildServices]);

  const hc = cms.homeContent;
  const eyebrowText = hc?.servicesEyebrow || 'SERVICES';
  const headingPrefix = hc?.servicesHeadingPrefix || 'What we';
  const headingItalic = hc?.servicesHeadingItalic || 'build';
  const introText =
    hc?.servicesIntro ||
    'One studio from raw footage to final export. Pick a single service or hand us the whole pipeline.';

  const listWrapRef = useRef<HTMLDivElement>(null);
  const floatCardRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const seededRef = useRef<Record<number, boolean>>({});
  const quickXRef = useRef<((v: number) => void) | null>(null);
  const quickYRef = useRef<((v: number) => void) | null>(null);
  const quickRotRef = useRef<((v: number) => void) | null>(null);
  const lastXRef = useRef<number>(0);

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [expandedMobileIdx, setExpandedMobileIdx] = useState<number | null>(0);
  const [canHoverPointer, setCanHoverPointer] = useState<boolean>(true);
  const [isCompact, setIsCompact] = useState<boolean>(false);

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => {
      setCanHoverPointer(mq.matches);
      setIsCompact(window.innerWidth <= 900);
    };
    sync();
    mq.addEventListener('change', sync);
    window.addEventListener('resize', sync);
    return () => {
      mq.removeEventListener('change', sync);
      window.removeEventListener('resize', sync);
    };
  }, []);

  // Setup GSAP quickTo trackers for silky cursor-following preview card
  useEffect(() => {
    const card = floatCardRef.current;
    if (!card || !canHoverPointer) return;

    const { gsap } = ensureGsapPlugins();
    const reduced = prefersReducedMotion();
    const dur = reduced ? 0.01 : 0.36;

    quickXRef.current = gsap.quickTo(card, 'x', { duration: dur, ease: 'power3.out' });
    quickYRef.current = gsap.quickTo(card, 'y', { duration: dur, ease: 'power3.out' });
    quickRotRef.current = gsap.quickTo(card, 'rotation', { duration: 0.42, ease: 'power2.out' });

    return () => {
      quickXRef.current = null;
      quickYRef.current = null;
      quickRotRef.current = null;
    };
  }, [canHoverPointer]);

  // Play/pause active floating reel video on hover index change
  useEffect(() => {
    videoRefs.current.forEach((vid, idx) => {
      if (!vid) return;
      if (idx === hoveredIdx) {
        const targetStart = buildServices[idx]?.startSec ?? 0;
        if (!seededRef.current[idx] && targetStart > 0 && vid.readyState >= 1) {
          vid.currentTime = targetStart;
          seededRef.current[idx] = true;
        }
        vid.muted = true;
        vid.play().catch(() => {});
      } else {
        vid.pause();
      }
    });
  }, [hoveredIdx, buildServices]);

  const movePreviewToCursor = (clientX: number, clientY: number) => {
    const wrap = listWrapRef.current;
    const card = floatCardRef.current;
    if (!wrap || !card || !canHoverPointer) return;

    const rect = wrap.getBoundingClientRect();
    const cardW = card.offsetWidth || 198;
    const cardH = card.offsetHeight || 352;

    // Position around pointer while clamping comfortably within the rows area horizontally
    const rawX = clientX - rect.left - cardW * 0.48;
    const minX = Math.max(rect.width * 0.24, 180);
    const maxX = Math.max(minX, rect.width - cardW - 96);
    const clampedX = Math.min(Math.max(rawX, minX), maxX);

    // Center card vertically near pointer with generous breathing room above/below rows
    const rawY = clientY - rect.top - cardH * 0.5;
    const minY = -44;
    const maxY = Math.max(minY, rect.height - cardH + 36);
    const clampedY = Math.min(Math.max(rawY, minY), maxY);

    const dx = clientX - lastXRef.current;
    lastXRef.current = clientX;
    const tilt = Math.max(-5.5, Math.min(5.5, dx * 0.16));

    quickXRef.current?.(clampedX);
    quickYRef.current?.(clampedY);
    quickRotRef.current?.(tilt);
  };

  const centerPreviewOnRow = (rowEl: HTMLElement) => {
    const wrap = listWrapRef.current;
    const card = floatCardRef.current;
    if (!wrap || !card || !canHoverPointer) return;

    const wrapRect = wrap.getBoundingClientRect();
    const rowRect = rowEl.getBoundingClientRect();
    const cardW = card.offsetWidth || 198;
    const cardH = card.offsetHeight || 352;

    const targetX = Math.max(wrapRect.width * 0.46 - cardW * 0.5, 220);
    const targetY = Math.min(
      Math.max(rowRect.top - wrapRect.top + rowRect.height * 0.5 - cardH * 0.5, -36),
      wrapRect.height - cardH + 28
    );

    quickXRef.current?.(targetX);
    quickYRef.current?.(targetY);
    quickRotRef.current?.(0);
  };

  const handleRowClick = (svc: BuildServiceConfig, idx: number) => {
    if (!canHoverPointer || isCompact) {
      setExpandedMobileIdx((prev) => (prev === idx ? null : idx));
      return;
    }
    onInquireService?.(svc.inquiryType);
  };

  const activeHoverService = hoveredIdx !== null ? buildServices[hoveredIdx] : null;

  return (
    <section id="services" className="services" aria-labelledby="services-heading">
      <div className="container services__inner">
        {/* Top Editorial Header matching (02) SERVICES / What we build */}
        <div className="services__header">
          <div className="services__title-col">
            <ScrollReveal>
              <span className="services__eyebrow">
                <span className="services__eyebrow-num">02</span>
                <span>{eyebrowText}</span>
              </span>
            </ScrollReveal>
            <h2 id="services-heading" className="services__heading">
              {headingPrefix} <em>{headingItalic}</em>
            </h2>
          </div>

          <ScrollReveal delayMs={100}>
            <p className="services__intro">
              {introText}
            </p>
          </ScrollReveal>
        </div>

        {/* Interactive Hover-to-Reel Service Rows */}
        <div
          ref={listWrapRef}
          className="services__list-wrap"
          onMouseLeave={() => setHoveredIdx(null)}
        >
          <div className="services__rows" role="list" aria-label="SPAARK Capabilities">
            {buildServices.map((svc, idx) => {
              const isHovered = hoveredIdx === idx;
              const isMobileOpen = expandedMobileIdx === idx;

              return (
                <div
                  key={svc.id}
                  role="listitem"
                  className={`service-row-wrap${isHovered ? ' is-hovered' : ''}${isMobileOpen ? ' is-mobile-open' : ''}`}
                  onMouseEnter={(e) => {
                    if (!canHoverPointer) return;
                    lastXRef.current = e.clientX;
                    setHoveredIdx(idx);
                    movePreviewToCursor(e.clientX, e.clientY);
                  }}
                  onMouseMove={(e) => {
                    if (!canHoverPointer) return;
                    if (hoveredIdx !== idx) setHoveredIdx(idx);
                    movePreviewToCursor(e.clientX, e.clientY);
                  }}
                >
                  <button
                    type="button"
                    className="service-row"
                    data-cursor="PREVIEW"
                    aria-expanded={!canHoverPointer || isCompact ? isMobileOpen : undefined}
                    onFocus={(e) => {
                      if (!canHoverPointer) return;
                      setHoveredIdx(idx);
                      centerPreviewOnRow(e.currentTarget);
                    }}
                    onBlur={() => {
                      if (hoveredIdx === idx) setHoveredIdx(null);
                    }}
                    onClick={() => handleRowClick(svc, idx)}
                  >
                    <span className="service-row__num">{String(idx + 1).padStart(2, '0')}</span>

                    <h3 className="service-row__title">{svc.title}</h3>

                    <p className="service-row__desc">{svc.description}</p>

                    <div className="service-row__tags" aria-label={`${svc.title} formats`}>
                      {svc.tags.map((tag, tagIdx) => (
                        <React.Fragment key={tag}>
                          {tagIdx > 0 && <span className="service-row__dot" aria-hidden="true">·</span>}
                          <span>{tag}</span>
                        </React.Fragment>
                      ))}
                    </div>

                    <span className="service-row__circle" aria-hidden="true">
                      <span className="service-row__arrow-diag">
                        <ArrowUpRight size={17} strokeWidth={2} />
                      </span>
                      <span className="service-row__arrow-hover">
                        <ArrowRight size={17} strokeWidth={2.2} />
                      </span>
                    </span>
                  </button>

                  {/* Inline touch/mobile reel preview accordion */}
                  <div className="service-row__mobile-panel">
                    <div className="service-row__mobile-inner">
                      <div className="service-row__mobile-reel">
                        <ResolvedVideo
                          src={svc.videoSrc}
                          autoPlay={isMobileOpen}
                          loop
                          muted
                          playsInline
                          preload="metadata"
                        />
                        <span className="service-row__mobile-badge">
                          <Film size={10} aria-hidden="true" />
                          <span>{svc.badgeLabel}</span>
                        </span>
                      </div>

                      <div className="service-row__mobile-copy">
                        <p>{svc.description}</p>
                        {onInquireService && (
                          <button
                            type="button"
                            className="service-row__mobile-cta"
                            onClick={() => onInquireService(svc.inquiryType)}
                          >
                            <span>Discuss {svc.title}</span>
                            <ArrowUpRight size={14} aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Cursor-following vertical reel preview floating card (Desktop pointer) */}
          <div
            ref={floatCardRef}
            className={`services__float-reel${hoveredIdx !== null ? ' is-visible' : ''}`}
            aria-hidden="true"
          >
            {buildServices.map((svc, idx) => (
              <ResolvedVideo
                key={svc.id}
                ref={(el) => {
                  videoRefs.current[idx] = el;
                }}
                className={`services__float-video${hoveredIdx === idx ? ' is-active' : ''}`}
                src={svc.videoSrc}
                loop
                muted
                playsInline
                preload="metadata"
                onLoadedMetadata={(e) => {
                  if (svc.startSec > 0 && !seededRef.current[idx]) {
                    const vid = e.currentTarget;
                    if (vid.duration > svc.startSec) {
                      vid.currentTime = svc.startSec;
                      seededRef.current[idx] = true;
                    }
                  }
                }}
              />
            ))}
            <div className="services__float-scrim" />
            {activeHoverService && (
              <div className="services__float-meta">
                <span className="services__float-pill">{activeHoverService.badgeLabel}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
