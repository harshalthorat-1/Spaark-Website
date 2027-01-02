import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Film, Volume2, VolumeX } from 'lucide-react';
import { MagneticButton } from './motion/MagneticButton';
import { ensureGsapPlugins, prefersReducedMotion } from './motion/gsapSetup';
import { SpaarkScallopBadge, WavyRibbonBanner } from './HuggoElements';
import { useCmsData } from '../cms/cmsStore';
import { ResolvedVideo } from './common/ResolvedMedia';
import './Hero.css';

interface HeroProps {
  onExploreWork: () => void;
  onExploreServices?: () => void;
}

const LINE_VIDEO = 'VIDEO';
const LINE_CREATIVE = 'CREATIVE';
const LINE_MOTION = '& MOTION';

function formatIsoDuration(iso: string): string {
  const m = iso.match(/PT(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return '0:30';
  const mins = Number(m[1] || 0);
  const secs = Number(m[2] || 0);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function shortClientLabel(clientType: string, fallbackTitle: string): string {
  const head = clientType.split(/[—–-]/)[0]?.trim();
  return head && head.length <= 18 ? head : fallbackTitle;
}

function renderAnimatedChars(text: string) {
  return Array.from(text).map((ch, idx) =>
    ch === ' ' ? (
      <span key={idx} className="hero__space" />
    ) : (
      <span key={idx} className="hero__char">
        {ch}
      </span>
    )
  );
}

export const Hero: React.FC<HeroProps> = ({ onExploreWork }) => {
  const cms = useCmsData();
  const heroRef = useRef<HTMLElement>(null);
  const preRef = useRef<HTMLDivElement>(null);
  const doodlesRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  const heroReels = useMemo(
    () => cms.projects.filter((project) => project.orientation === 'vertical').slice(0, 3),
    [cms.projects]
  );

  const exploreLabel = cms.homeContent?.heroExploreLabel || 'Explore Our Work';

  const [activeReel, setActiveReel] = useState(0);
  const [soundOn, setSoundOn] = useState(false);

  // Sync active reel playback & mute state
  useEffect(() => {
    videoRefs.current.forEach((vid, idx) => {
      if (!vid) return;
      if (idx === activeReel) {
        vid.muted = !soundOn;
        if (vid.readyState >= 1) {
          vid.play().catch(() => {
            if (!vid.muted) {
              vid.muted = true;
              setSoundOn(false);
              vid.play().catch(() => {});
            }
          });
        } else {
          vid.play().catch(() => {});
        }
      } else {
        vid.pause();
        vid.muted = true;
        if (vid.readyState >= 1 && vid.currentTime === 0) {
          vid.currentTime = 0.2;
        }
      }
    });
  }, [activeReel, soundOn]);

  // Automatically mute Hero reel audio when scrolled out of the Hero section
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            setSoundOn(false);
          }
        });
      },
      { threshold: 0.2 }
    );
    obs.observe(hero);
    return () => obs.disconnect();
  }, []);

  const handleToggleSound = () => {
    const activeVideo = videoRefs.current[activeReel];
    if (!activeVideo) {
      setSoundOn((prev) => !prev);
      return;
    }

    if (soundOn) {
      activeVideo.muted = true;
      setSoundOn(false);
      return;
    }

    activeVideo.muted = false;
    activeVideo
      .play()
      .then(() => setSoundOn(true))
      .catch(() => {
        activeVideo.muted = true;
        setSoundOn(false);
      });
  };

  // Preloader curtains + two-column staggered reveal + SVG orbit draw + pointer drag-to-tape
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const { gsap } = ensureGsapPlugins();
    const reduced = prefersReducedMotion();
    const cleanups: (() => void)[] = [];

    const ctx = gsap.context(() => {
      const pre = preRef.current;
      const letters = Array.from(hero.querySelectorAll('.hero__char')) as HTMLElement[];
      const orbitPath = hero.querySelector('.hero__orbit-path') as SVGPathElement | null;

      if (!reduced) {
        gsap.set(letters, { opacity: 0, transformOrigin: '50% 100%' });
        gsap.set('.hero__motion-box', { opacity: 0, scale: 0.92, y: 18 });
        gsap.set(['.hero__kw', '.hero__kicker-rule'], { opacity: 0, y: 12 });
        gsap.set('.hero__kicker-badge', { scale: 0, rotation: -140 });
        gsap.set(['.hero__halftone', '.hero__checks', '.hero__sparks'], {
          opacity: 0,
          scale: 0.8,
        });
        gsap.set('.hero__star', { opacity: 0, scale: 0.4, rotation: -35 });
        gsap.set('.hero__divider', { scaleY: 0, transformOrigin: '50% 50%' });
        gsap.set(['.hero__reel-stack', '.hero__actions', '.hero__sticker-note', '.hero__cue'], {
          opacity: 0,
          y: 16,
        });

        if (orbitPath) {
          const len = orbitPath.getTotalLength();
          gsap.set(orbitPath, { strokeDasharray: len, strokeDashoffset: len });
        }

        const tl = gsap.timeline();
        let t0 = 0;

        if (pre) {
          gsap.set(pre, { autoAlpha: 1 });
          const bands = pre.querySelectorAll('.ht-pre-band');
          const numEl = pre.querySelector('.ht-pre-num');
          const counter = { v: 0 };

          gsap.to(counter, {
            v: 100,
            duration: 0.72,
            ease: 'power2.out',
            onUpdate: () => {
              if (numEl) numEl.textContent = `${Math.round(counter.v)}%`;
            },
          });

          tl.to(
            pre.querySelector('.ht-pre-label'),
            { opacity: 0, y: -26, duration: 0.3, ease: 'power2.in' },
            0.12
          )
            .fromTo(
              bands,
              { yPercent: 64 },
              { yPercent: -42, duration: 1.0, ease: 'power3.inOut', stagger: 0.1 },
              0
            )
            .set(pre, { autoAlpha: 0 }, 0.1 * (bands.length - 1) + 0.95);

          t0 = 0.1 * (bands.length - 1) + 0.65;
        }

        // 1. Kicker & Badge entrance
        tl.to(['.hero__kw', '.hero__kicker-rule'], { opacity: 1, y: 0, duration: 0.42, ease: 'power2.out', stagger: 0.06 }, t0)
          .to(
            '.hero__kicker-badge',
            { scale: 1, rotation: -8, duration: 0.68, ease: 'back.out(2.2)' },
            t0 + 0.08
          );

        // 2. Left 3-line display stack staggered squash-and-stretch entrance
        tl.to(
          '.hero__motion-box',
          { opacity: 1, scale: 1, y: 0, duration: 0.48, ease: 'back.out(1.6)' },
          t0 + 0.28
        );

        const order = gsap.utils.shuffle(letters.slice());
        order.forEach((el, i) => {
          const at = t0 + 0.16 + i * 0.032;
          tl.fromTo(
            el,
            { opacity: 0, scaleX: 1.42, scaleY: 0.18, y: 38 },
            { opacity: 1, scaleX: 0.84, scaleY: 1.22, y: -24, duration: 0.17, ease: 'power2.out' },
            at
          )
            .to(el, { scaleX: 1.15, scaleY: 0.86, y: 0, duration: 0.11, ease: 'power2.in' }, at + 0.17)
            .to(el, { scaleX: 1, scaleY: 1, duration: 0.56, ease: 'elastic.out(1, 0.36)' }, at + 0.28);
        });

        // 3. Orbit draw, halftone dots, pink star, checkerboard & divider
        if (orbitPath) {
          tl.to(
            orbitPath,
            { strokeDashoffset: 0, duration: 0.88, ease: 'power2.inOut' },
            t0 + 0.38
          );
        }

        tl.to(
          ['.hero__halftone', '.hero__checks', '.hero__sparks'],
          { opacity: 1, scale: 1, duration: 0.55, stagger: 0.08, ease: 'back.out(1.5)' },
          t0 + 0.44
        )
          .to(
            '.hero__star',
            { opacity: 1, scale: 1, rotation: 0, duration: 0.65, ease: 'elastic.out(1, 0.5)' },
            t0 + 0.56
          )
          .to('.hero__divider', { scaleY: 1, duration: 0.6, ease: 'power3.out' }, t0 + 0.45);

        // 4. Left compact CTA + Right 3-reel fanned showcase + corner accents
        tl.to('.hero__actions', { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, t0 + 0.54)
          .to(
            '.hero__reel-stack',
            { opacity: 1, y: 0, duration: 0.62, ease: 'power3.out' },
            t0 + 0.6
          )
          .to(
            ['.hero__sticker-note', '.hero__cue'],
            { opacity: 1, y: 0, duration: 0.5, stagger: 0.07, ease: 'power2.out' },
            t0 + 0.78
          );

        // Gentle continuous float on the pink 4-point star
        gsap.to('.hero__star', {
          y: -7,
          rotation: 8,
          duration: 2.6,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          delay: t0 + 1.2,
        });

        // Elastic letter jiggle on pointer hover
        if (window.matchMedia('(pointer: fine)').matches) {
          const onOver = (e: Event) => {
            const ch = (e.target as HTMLElement).closest('.hero__char');
            if (!ch || tl.isActive()) return;
            gsap.fromTo(
              ch,
              { scaleX: 1.22, scaleY: 0.76 },
              { scaleX: 1, scaleY: 1, duration: 0.72, ease: 'elastic.out(1, 0.3)', overwrite: 'auto' }
            );
          };
          hero.addEventListener('pointerover', onOver);
          cleanups.push(() => hero.removeEventListener('pointerover', onOver));
        }
      } else if (pre) {
        gsap.set(pre, { display: 'none' });
      }

      // Interactive drag-to-tape across the Hero canvas (fine pointers)
      const doodles = doodlesRef.current;
      if (doodles && window.matchMedia('(pointer: fine)').matches) {
        let cur: HTMLElement | null = null;
        let ox = 0;
        let oy = 0;

        const at = (e: PointerEvent) => {
          const r = hero.getBoundingClientRect();
          return [e.clientX - r.left, e.clientY - r.top];
        };

        const onDown = (e: PointerEvent) => {
          if (e.button !== 0 || (e.target as HTMLElement).closest('button, a, input')) return;
          [ox, oy] = at(e);
          cur = document.createElement('i');
          cur.className = 'hero__doodle-tape';
          cur.textContent = 'SPAARK FILM ✦ '.repeat(18);
          cur.style.left = `${ox}px`;
          cur.style.top = `${oy}px`;
          doodles.appendChild(cur);
          hero.setPointerCapture(e.pointerId);
        };

        const onMove = (e: PointerEvent) => {
          if (!cur) return;
          const [x, y] = at(e);
          cur.style.width = `${Math.hypot(x - ox, y - oy).toFixed(1)}px`;
          cur.style.transform = `rotate(${Math.atan2(y - oy, x - ox).toFixed(4)}rad)`;
        };

        const onUp = () => {
          const el = cur;
          cur = null;
          if (!el) return;
          if (el.offsetWidth < 28) {
            el.remove();
            return;
          }
          if (!reduced) {
            gsap.fromTo(
              el,
              { scaleY: 1.5, opacity: 0.6 },
              { scaleY: 1, opacity: 1, duration: 0.35, ease: 'back.out(2.5)' }
            );
          }
          while (doodles.children.length > 7) {
            doodles.firstElementChild?.remove();
          }
        };

        hero.addEventListener('pointerdown', onDown);
        hero.addEventListener('pointermove', onMove);
        hero.addEventListener('pointerup', onUp);
        hero.addEventListener('pointercancel', onUp);
        cleanups.push(() => {
          hero.removeEventListener('pointerdown', onDown);
          hero.removeEventListener('pointermove', onMove);
          hero.removeEventListener('pointerup', onUp);
          hero.removeEventListener('pointercancel', onUp);
          doodles.replaceChildren();
        });
      }
    }, hero);

    return () => {
      ctx.revert();
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return (
    <>
      <div ref={preRef} className="ht-pre" aria-hidden="true">
        <div className="ht-pre-label">
          <span className="ht-pre-word">Unrolling SPAARK</span>
          <span className="ht-pre-num">0%</span>
        </div>
        {['#ffd51f', '#56c6ff', '#ff6fb0', '#1f9e3c', '#c9f227'].map((c) => (
          <i key={c} className="ht-pre-band" style={{ background: c }} />
        ))}
      </div>

      <section ref={heroRef} id="home" className="hero" aria-label="SPAARK Studio Introduction">
        <svg
          className="hero__hill"
          viewBox="0 0 1600 300"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 150 Q800 -10 1600 150 L1600 300 L0 300Z" fill="#26ad46" />
          <path d="M0 176 Q800 16 1600 176 L1600 300 L0 300Z" fill="#1f9e3c" />
        </svg>

        <div ref={doodlesRef} className="hero__doodles" aria-hidden="true" />

        <div className="container hero__split">
          {/* LEFT COLUMN (55%): Oversized Typography + Editorial Studio Illustrations */}
          <div className="hero__left">
            <p className="hero__kicker">
              <span className="hero__kicker-rule" aria-hidden="true" />
              <span className="hero__kw">We&apos;re</span>
              <span className="hero__kicker-badge">
                <SpaarkScallopBadge sub="STUDIO" />
              </span>
              <span className="hero__kw">here for</span>
              <span className="hero__kicker-rule" aria-hidden="true" />
            </p>

            <div className="hero__artboard">
              {/* Halftone dot cluster top-left */}
              <svg
                className="hero__halftone hero__halftone--tl"
                viewBox="0 0 120 120"
                aria-hidden="true"
              >
                <defs>
                  <pattern id="ht-dots-tl" width="12" height="12" patternUnits="userSpaceOnUse">
                    <circle cx="4" cy="4" r="2.2" fill="#0d4f20" fillOpacity="0.16" />
                  </pattern>
                </defs>
                <circle cx="60" cy="60" r="56" fill="url(#ht-dots-tl)" />
              </svg>

              {/* Halftone dot cluster bottom-right */}
              <svg
                className="hero__halftone hero__halftone--br"
                viewBox="0 0 120 120"
                aria-hidden="true"
              >
                <defs>
                  <pattern id="ht-dots-br" width="12" height="12" patternUnits="userSpaceOnUse">
                    <circle cx="4" cy="4" r="2.2" fill="#0d4f20" fillOpacity="0.15" />
                  </pattern>
                </defs>
                <circle cx="60" cy="60" r="56" fill="url(#ht-dots-br)" />
              </svg>

              {/* Hand-drawn curved orbit looping around the typography */}
              <svg
                className="hero__orbit"
                viewBox="0 0 680 390"
                fill="none"
                aria-hidden="true"
              >
                <path
                  className="hero__orbit-path"
                  d="M 88 214 C 12 246, 10 318, 76 332 M 586 84 C 668 92, 676 208, 594 234"
                  stroke="#0d4f20"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </svg>

              {/* Spark accent lines top-left of headline */}
              <svg
                className="hero__sparks hero__sparks--left"
                viewBox="0 0 64 58"
                fill="none"
                aria-hidden="true"
              >
                <path d="M12 40 L26 24" stroke="#0d4f20" strokeWidth="4.5" strokeLinecap="round" />
                <path d="M30 28 L38 10" stroke="#0d4f20" strokeWidth="4.5" strokeLinecap="round" />
                <path d="M44 36 L58 24" stroke="#0d4f20" strokeWidth="4.5" strokeLinecap="round" />
              </svg>

              {/* Pink 4-point star at upper-right orbit junction */}
              <svg
                className="hero__star"
                viewBox="0 0 64 64"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M32 4 L39 25 L60 32 L39 39 L32 60 L25 39 L4 32 L25 25 Z"
                  fill="#ff6fb0"
                  stroke="#0d4f20"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
              </svg>

              {/* Checkerboard graphic near lower-left orbit end */}
              <svg
                className="hero__checks"
                viewBox="0 0 48 24"
                fill="none"
                aria-hidden="true"
              >
                <rect x="0" y="0" width="12" height="12" fill="#0d4f20" />
                <rect x="24" y="0" width="12" height="12" fill="#0d4f20" />
                <rect x="12" y="12" width="12" height="12" fill="#0d4f20" />
                <rect x="36" y="12" width="12" height="12" fill="#0d4f20" />
              </svg>

              {/* 3-line tightly stacked slanted headline */}
              <h1 className="hero__title">
                <span className="sr-only">
                  Video Creative &amp; Motion Agency — SPAARK Studio Pune
                </span>
                <span className="hero__line hero__line--dark" aria-hidden="true">
                  {renderAnimatedChars(LINE_VIDEO)}
                </span>
                <span className="hero__line hero__line--cream" aria-hidden="true">
                  {renderAnimatedChars(LINE_CREATIVE)}
                </span>
                <span className="hero__line hero__motion-box" aria-hidden="true">
                  {renderAnimatedChars(LINE_MOTION)}
                </span>
              </h1>
            </div>

            <div className="hero__actions">
              <MagneticButton
                href="#work"
                className="btn-pill btn-pill--primary hero__cta"
                data-cursor="EXPLORE"
                onClick={(e) => {
                  e.preventDefault();
                  onExploreWork();
                }}
              >
                <span>{exploreLabel}</span>
                <ArrowUpRight size={15} strokeWidth={2.5} className="hero__cta-arrow" aria-hidden="true" />
              </MagneticButton>
            </div>
          </div>

          {/* Subtle Vertical Divider */}
          <div className="hero__divider" aria-hidden="true" />

          {/* RIGHT COLUMN (42%): 3-Reel Fanned Video Showcase */}
          <div className="hero__right">
            <svg
              className="hero__sparks hero__sparks--right"
              viewBox="0 0 64 58"
              fill="none"
              aria-hidden="true"
            >
              <path d="M10 34 L20 14" stroke="#0d4f20" strokeWidth="4.5" strokeLinecap="round" />
              <path d="M26 30 L42 14" stroke="#0d4f20" strokeWidth="4.5" strokeLinecap="round" />
              <path d="M36 42 L54 34" stroke="#0d4f20" strokeWidth="4.5" strokeLinecap="round" />
            </svg>

            {heroReels.length > 0 && (
              <div className="hero__reel-stack" aria-label="Featured Studio Reels">
                <div className="hero__reel-fan">
                  {heroReels.map((reel, idx) => {
                    const count = heroReels.length;
                    const rel = (idx - activeReel + count) % count;
                    const posClass =
                      rel === 0 ? 'is-center' : rel === 1 ? 'is-right' : 'is-left';
                    const isCenter = rel === 0;
                    const brandLabel = shortClientLabel(reel.clientType, reel.title);
                    const durationText = formatIsoDuration(reel.durationIso);

                    return (
                      <button
                        key={reel.id}
                        type="button"
                        className={`hero__reel-card ${posClass}`}
                        data-cursor={isCenter ? (soundOn ? 'MUTE' : 'SOUND') : 'FOCUS'}
                        aria-label={
                          isCenter
                            ? `${reel.title} playing. Click to ${soundOn ? 'mute' : 'unmute'} audio`
                            : `Focus ${reel.title}`
                        }
                        aria-pressed={isCenter}
                        onClick={() => (isCenter ? handleToggleSound() : setActiveReel(idx))}
                      >
                        <ResolvedVideo
                          ref={(el) => {
                            videoRefs.current[idx] = el;
                          }}
                          className="hero__reel-video"
                          src={reel.videoSrc}
                          loop
                          muted={!isCenter || !soundOn}
                          playsInline
                          preload={isCenter ? 'auto' : 'metadata'}
                        />
                        <div className="hero__reel-scrim" aria-hidden="true" />
                        <div className="hero__reel-top" aria-hidden="true">
                          <div className="hero__reel-top-row">
                            <span className="hero__reel-brand">{brandLabel}</span>
                            <span className="hero__reel-time">{durationText}</span>
                          </div>
                          <span className="hero__reel-cat">
                            <Film size={10} strokeWidth={2.4} />
                            <span>{reel.category}</span>
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="hero__reel-bar">
                  <div className="hero__reel-dots" role="tablist" aria-label="Select featured reel">
                    {heroReels.map((reel, idx) => (
                      <button
                        key={reel.id}
                        type="button"
                        role="tab"
                        aria-selected={idx === activeReel}
                        aria-label={`Play ${reel.title}`}
                        className={`hero__reel-dot${idx === activeReel ? ' is-active' : ''}`}
                        onClick={() => setActiveReel(idx)}
                      />
                    ))}
                  </div>

                  <div className="hero__reel-status">
                    <span className="hero__reel-now">NOW PLAYING</span>
                    <strong className="hero__reel-name">
                      {heroReels[activeReel]?.title ?? ''}
                    </strong>
                  </div>

                  <button
                    type="button"
                    className={`hero__sound-btn${soundOn ? ' is-unmuted' : ''}`}
                    onClick={handleToggleSound}
                    aria-pressed={soundOn}
                  >
                    {soundOn ? (
                      <Volume2 size={14} strokeWidth={2.3} aria-hidden="true" />
                    ) : (
                      <VolumeX size={14} strokeWidth={2.3} aria-hidden="true" />
                    )}
                    <span>{soundOn ? 'Sound on' : 'Play with sound'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="hero__sticker-note" aria-hidden="true">
          <b>Reels</b>
          &amp; Motion
        </div>

        <p className="hero__cue">Drag anywhere to tape · Scroll ↓</p>
      </section>

      <WavyRibbonBanner />
    </>
  );
};
