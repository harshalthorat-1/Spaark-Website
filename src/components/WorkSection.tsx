import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Film,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PORTFOLIO_PROJECTS, type PortfolioProject } from '../data/projects';
import { MaskedReveal, TypingStatement } from './motion/TextReveal';
import { ScrollReveal } from './motion/ScrollReveal';
import { ensureGsapPlugins, prefersReducedMotion } from './motion/gsapSetup';
import './WorkSection.css';

const SoundEqBars: React.FC = () => (
  <span className="sound-eq" aria-hidden="true">
    <span />
    <span />
    <span />
  </span>
);

interface WorkSectionProps {
  onSelectProject: (project: PortfolioProject) => void;
}

type FormatFilter = 'all' | 'vertical' | 'horizontal';

const CREATIVE_STATEMENTS = [
  'Drag or swipe the 9:16 reel frame.',
  'Only the active front reel plays.',
  'Vertical reels & widescreen brand films.',
  'Every cut earns its second.',
];

/* --------------------------------------------------------------------------
   Horizontal 16:9 Video Card (Hover Scale + Play + Unmute)
   -------------------------------------------------------------------------- */
const HorizontalVideoTile: React.FC<{
  project: PortfolioProject;
  onSelect: (project: PortfolioProject) => void;
  delayMs: number;
}> = ({ project, onSelect, delayMs }) => {
  const cardRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    const el = cardRef.current;
    if (!el || prefersReducedMotion()) return;
    if (!window.matchMedia('(pointer: fine) and (hover: hover)').matches) return;

    const { gsap } = ensureGsapPlugins();
    gsap.set(el, { transformPerspective: 900 });
    const rxTo = gsap.quickTo(el, 'rotateX', { duration: 0.35, ease: 'power2.out' });
    const ryTo = gsap.quickTo(el, 'rotateY', { duration: 0.35, ease: 'power2.out' });

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      rxTo(-ny * 5);
      ryTo(nx * 5);
    };

    const onLeave = () => {
      rxTo(0);
      ryTo(0);
    };

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  const playWithHoverUnmute = async () => {
    const vid = videoRef.current;
    if (!vid) return;
    try {
      vid.muted = false;
      await vid.play();
      setIsMuted(false);
      setIsPlaying(true);
    } catch {
      try {
        vid.muted = true;
        await vid.play();
        setIsMuted(true);
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  };

  const pauseOnLeave = () => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.pause();
    vid.muted = true;
    setIsMuted(true);
    setIsPlaying(false);
  };

  const handleToggleSound = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const vid = videoRef.current;
    if (!vid) return;
    const nextMuted = !vid.muted;
    vid.muted = nextMuted;
    setIsMuted(nextMuted);
    if (vid.paused) {
      await vid.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  return (
    <ScrollReveal delayMs={delayMs}>
      <article
        ref={cardRef}
        className={`reel-card reel-card--horizontal ${isPlaying ? 'is-playing' : ''}`}
        onMouseEnter={() => {
          void playWithHoverUnmute();
        }}
        onMouseLeave={pauseOnLeave}
      >
        <div className="reel-card__top">
          <span className="reel-card__badge">{project.category}</span>
          <button
            type="button"
            className={`reel-card__sound-btn ${!isMuted && isPlaying ? 'is-unmuted' : ''}`}
            aria-label={isMuted ? `Unmute ${project.title}` : `Mute ${project.title}`}
            onClick={handleToggleSound}
          >
            {isMuted ? <VolumeX size={12} /> : isPlaying ? <SoundEqBars /> : <Volume2 size={12} />}
            <span>{isMuted ? 'Muted' : 'Sound On'}</span>
          </button>
        </div>

        <div
          className="reel-card__media"
          role="button"
          tabIndex={0}
          data-cursor="VIEW PROJECT"
          aria-label={`Open ${project.title} (${project.format})`}
          onClick={() => {
            pauseOnLeave();
            onSelect(project);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              pauseOnLeave();
              onSelect(project);
            }
          }}
        >
          <video
            ref={videoRef}
            className="reel-card__video"
            src={`${project.videoSrc}#t=${project.previewTimeSec ?? 0.1}`}
            poster={project.posterSrc}
            muted={isMuted}
            loop
            playsInline
            preload="metadata"
          />

          <div className="reel-card__scrim" aria-hidden="true" />

          <div className="reel-card__center-play" aria-hidden="true">
            <Play size={22} fill="currentColor" style={{ marginLeft: '2px' }} />
          </div>

          <div className="reel-card__bottom">
            <div style={{ minWidth: 0 }}>
              <h4 className="reel-card__title">{project.title}</h4>
              <p className="reel-card__desc">{project.summary}</p>
            </div>
            <span className="reel-card__expand" aria-hidden="true">
              <ArrowUpRight size={17} />
            </span>
          </div>
        </div>
      </article>
    </ScrollReveal>
  );
};

/* --------------------------------------------------------------------------
   Vertical 9:16 Reels Coverflow Frame Carousel
   (Drag or Horizontal Scroll moves reels; ONLY 1 active center reel plays)
   -------------------------------------------------------------------------- */
const VerticalReelsCarousel: React.FC<{
  projects: PortfolioProject[];
  onSelectProject: (project: PortfolioProject) => void;
}> = ({ projects, onSelectProject }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const dragStartRef = useRef<{ x: number; moved: boolean; pointerId: number } | null>(null);
  const suppressClickRef = useRef(false);
  const wheelLockRef = useRef<number>(0);

  const activeProject = projects[activeIndex];
  const total = projects.length;

  const stepReel = (delta: number) => {
    setActiveIndex((prev) => (prev + delta + total) % total);
  };

  // Enforce: ONLY the active front reel plays; all side reels stay paused & muted
  useEffect(() => {
    let cancelled = false;

    projects.forEach((p, idx) => {
      const vid = videoRefs.current[p.id];
      if (!vid) return;

      if (idx === activeIndex) {
        vid.muted = !soundEnabled;
        void vid
          .play()
          .then(() => {
            if (!cancelled) setPlayingId(p.id);
          })
          .catch(() => {
            // If browser blocks unmuted autoplay prior to user interaction, play muted smoothly
            vid.muted = true;
            void vid
              .play()
              .then(() => {
                if (!cancelled) {
                  setSoundEnabled(false);
                  setPlayingId(p.id);
                }
              })
              .catch(() => {
                if (!cancelled) setPlayingId(null);
              });
          });
      } else {
        vid.pause();
        vid.muted = true;
      }
    });

    return () => {
      cancelled = true;
    };
  }, [activeIndex, projects, soundEnabled]);

  // Unlock sound cleanly on hover over the active front reel once user activation exists
  const handleCenterHover = async () => {
    const vid = videoRefs.current[activeProject.id];
    if (!vid) return;
    const canUnmute =
      typeof navigator !== 'undefined' &&
      'userActivation' in navigator &&
      (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation
        ?.hasBeenActive;

    if (!canUnmute) {
      if (vid.paused) {
        vid.muted = true;
        await vid.play().catch(() => {});
        setPlayingId(activeProject.id);
      }
      return;
    }

    try {
      vid.muted = false;
      await vid.play();
      setSoundEnabled(true);
      setPlayingId(activeProject.id);
    } catch {
      vid.muted = true;
      await vid.play().catch(() => {});
      setPlayingId(activeProject.id);
    }
  };

  const handleToggleSound = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const vid = videoRefs.current[activeProject.id];
    if (!vid) return;
    const nextSound = !soundEnabled;
    vid.muted = !nextSound;
    if (vid.paused) {
      await vid.play().catch(() => {});
    }
    setSoundEnabled(nextSound);
    setPlayingId(activeProject.id);
  };

  // Drag left / right handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    suppressClickRef.current = false;
    dragStartRef.current = { x: e.clientX, moved: false, pointerId: e.pointerId };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = dragStartRef.current;
    if (!start) return;
    const delta = e.clientX - start.x;
    if (!start.moved && Math.abs(delta) > 8) {
      start.moved = true;
      suppressClickRef.current = true;
      setIsDragging(true);
      try {
        e.currentTarget.setPointerCapture(start.pointerId);
      } catch {
        // Ignore if capture is unavailable
      }
    }
    if (start.moved) {
      setDragX(Math.max(-160, Math.min(160, delta)));
    }
  };

  const handlePointerUp = () => {
    const start = dragStartRef.current;
    dragStartRef.current = null;
    setIsDragging(false);

    if (start?.moved && Math.abs(dragX) > 48) {
      stepReel(dragX < 0 ? 1 : -1);
    }
    setDragX(0);
    window.setTimeout(() => {
      suppressClickRef.current = false;
    }, 60);
  };

  // Native non-passive wheel listener for horizontal trackpad/mouse swipe inside the reel frame
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const onNativeWheel = (e: WheelEvent) => {
      const horizontalIntent =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
      if (!horizontalIntent) return;

      const amount = Math.abs(e.deltaX) > 0 ? e.deltaX : e.deltaY;
      if (Math.abs(amount) < 12) return;

      e.preventDefault();
      const now = Date.now();
      if (now - wheelLockRef.current < 360) return;
      wheelLockRef.current = now;

      setActiveIndex((prev) => (prev + (amount > 0 ? 1 : -1) + total) % total);
    };

    stage.addEventListener('wheel', onNativeWheel, { passive: false });
    return () => stage.removeEventListener('wheel', onNativeWheel);
  }, [total]);

  // Compute circular relative offset (-1 left, 0 center, +1 right)
  const getRelativeOffset = (idx: number) => {
    let diff = idx - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  return (
    <div className="reels-carousel">
      <div
        ref={stageRef}
        className={`reels-carousel__stage ${isDragging ? 'is-dragging' : ''}`}
        data-cursor="DRAG"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        role="region"
        aria-roledescription="carousel"
        aria-label="Vertical 9:16 Reels Showcase"
      >
        {projects.map((project, idx) => {
          const offset = getRelativeOffset(idx);
          const isCenter = offset === 0;
          const isPlaying = isCenter && playingId === project.id;

          const baseTranslateX = offset * 88;
          const translateY = isCenter ? 0 : 18;
          const translateZ = isCenter ? 0 : -130;
          const scale = isCenter ? 1 : 0.82;
          const rotateY = offset === 0 ? dragX * 0.04 : offset * -14;
          const dragShift = isCenter ? dragX : dragX * 0.48;

          return (
            <div
              key={project.id}
              className="reels-carousel__slot"
              style={{
                zIndex: isCenter ? 10 : 4,
                opacity: isCenter ? 1 : 0.72,
                filter: isCenter ? 'none' : 'brightness(0.84)',
                transform: `translate3d(calc(${baseTranslateX}% + ${dragShift}px), ${translateY}px, ${translateZ}px) scale(${scale}) rotateY(${rotateY}deg)`,
              }}
            >
              <article
                className={`reel-card ${isCenter ? 'reel-card--center' : ''} ${
                  isPlaying ? 'is-playing' : ''
                }`}
                onMouseEnter={() => {
                  if (isCenter) void handleCenterHover();
                }}
              >
                <div className="reel-card__top">
                  <span className="reel-card__badge">
                    {isCenter ? `ACTIVE · ${project.category}` : project.category}
                  </span>

                  {isCenter && (
                    <button
                      type="button"
                      className={`reel-card__sound-btn ${soundEnabled ? 'is-unmuted' : ''}`}
                      aria-label={soundEnabled ? 'Mute active reel' : 'Unmute active reel'}
                      onClick={handleToggleSound}
                    >
                      {soundEnabled ? <SoundEqBars /> : <VolumeX size={12} />}
                      <span>{soundEnabled ? 'Sound On' : 'Muted'}</span>
                    </button>
                  )}
                </div>

                <div
                  className="reel-card__media"
                  role="button"
                  tabIndex={0}
                  data-cursor={isCenter ? 'VIEW PROJECT' : 'BRING FRONT'}
                  aria-label={
                    isCenter
                      ? `Open ${project.title} modal`
                      : `Bring ${project.title} to front`
                  }
                  onClick={() => {
                    if (suppressClickRef.current) return;
                    if (!isCenter) {
                      setActiveIndex(idx);
                      return;
                    }
                    const vid = videoRefs.current[project.id];
                    if (vid) {
                      vid.pause();
                      vid.muted = true;
                    }
                    onSelectProject(project);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (!isCenter) setActiveIndex(idx);
                      else onSelectProject(project);
                    }
                  }}
                >
                  <video
                    ref={(el) => {
                      videoRefs.current[project.id] = el;
                    }}
                    className="reel-card__video"
                    src={`${project.videoSrc}#t=${project.previewTimeSec ?? 0.1}`}
                    poster={project.posterSrc}
                    muted={!isCenter || !soundEnabled}
                    loop
                    playsInline
                    preload="metadata"
                  />

                  <div className="reel-card__scrim" aria-hidden="true" />

                  <div className="reel-card__center-play" aria-hidden="true">
                    <Play size={22} fill="currentColor" style={{ marginLeft: '2px' }} />
                  </div>

                  <div className="reel-card__bottom">
                    <div style={{ minWidth: 0 }}>
                      <h4 className="reel-card__title">{project.title}</h4>
                      <p className="reel-card__desc">{project.summary}</p>
                    </div>
                    <span className="reel-card__expand" aria-hidden="true">
                      <ArrowUpRight size={17} />
                    </span>
                  </div>
                </div>
              </article>
            </div>
          );
        })}
      </div>

      <div className="reels-carousel__controls">
        <button
          type="button"
          className="reels-carousel__nav-btn"
          aria-label="Previous vertical reel"
          onClick={() => stepReel(-1)}
        >
          <ArrowLeft size={17} aria-hidden="true" />
        </button>

        <div className="reels-carousel__dots" role="tablist" aria-label="Select vertical reel">
          {projects.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              aria-label={`Show ${p.title}`}
              className={`reels-carousel__dot ${idx === activeIndex ? 'is-active' : ''}`}
              onClick={() => setActiveIndex(idx)}
            />
          ))}
        </div>

        <span className="mono-label" style={{ fontSize: '11px', color: 'var(--ink-soft)' }}>
          0{activeIndex + 1} / 0{total} · 9:16
        </span>

        <button
          type="button"
          className="reels-carousel__nav-btn"
          aria-label="Next vertical reel"
          onClick={() => stepReel(1)}
        >
          <ArrowRight size={17} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

export const WorkSection: React.FC<WorkSectionProps> = ({ onSelectProject }) => {
  const [formatFilter, setFormatFilter] = useState<FormatFilter>('all');

  const verticalProjects = useMemo(
    () => PORTFOLIO_PROJECTS.filter((p) => p.orientation === 'vertical'),
    []
  );
  const horizontalProjects = useMemo(
    () => PORTFOLIO_PROJECTS.filter((p) => p.orientation === 'horizontal'),
    []
  );

  return (
    <section id="work" className="work" aria-labelledby="work-heading">
      <div className="container">
        <div className="work__top">
          <div>
            <ScrollReveal>
              <span className="section-eyebrow">
                <Film size={13} aria-hidden="true" />
                03 — Selected Work
              </span>
            </ScrollReveal>
            <MaskedReveal delayMs={80}>
              <h2 id="work-heading" className="work__heading">
                Made to move.
                <br />
                Made to{' '}
                <span className="display-rotalic" style={{ color: 'var(--ht-ink)' }}>
                  remember.
                </span>
              </h2>
            </MaskedReveal>
          </div>

          <ScrollReveal delayMs={140} className="work__subcol">
            <div className="work__typing-pill">
              <span
                aria-hidden="true"
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '999px',
                  backgroundColor: 'var(--green)',
                }}
              />
              <TypingStatement phrases={CREATIVE_STATEMENTS} />
            </div>
            <p style={{ margin: 0, fontSize: '15.5px', color: 'var(--ink-muted)', lineHeight: 1.6 }}>
              Drag or swipe left/right to cycle vertical 9:16 reels into focus — only the front reel plays.
            </p>
          </ScrollReveal>
        </div>

        {/* Format Filter Pills */}
        <div className="work__filters" role="group" aria-label="Filter projects by video format">
          <button
            type="button"
            className={`work__filter-btn ${formatFilter === 'all' ? 'is-active' : ''}`}
            onClick={() => setFormatFilter('all')}
          >
            All Work ({PORTFOLIO_PROJECTS.length})
          </button>
          <button
            type="button"
            className={`work__filter-btn ${formatFilter === 'vertical' ? 'is-active' : ''}`}
            onClick={() => setFormatFilter('vertical')}
          >
            Vertical Reels ({verticalProjects.length})
          </button>
          <button
            type="button"
            className={`work__filter-btn ${formatFilter === 'horizontal' ? 'is-active' : ''}`}
            onClick={() => setFormatFilter('horizontal')}
          >
            Horizontal Films ({horizontalProjects.length})
          </button>
        </div>

        {(formatFilter === 'all' || formatFilter === 'vertical') && (
          <div className="work__group">
            <div className="work__group-head">
              <h3 className="work__group-title">
                Vertical{' '}
                <span className="display-rotalic" style={{ color: 'var(--ht-ink)' }}>
                  Reels
                </span>
              </h3>
              <span className="mono-label" style={{ color: 'var(--ink-soft)' }}>
                9:16 · DRAG OR SCROLL LEFT / RIGHT — 1 ACTIVE REEL PLAYS
              </span>
            </div>

            <VerticalReelsCarousel
              projects={verticalProjects}
              onSelectProject={onSelectProject}
            />
          </div>
        )}

        {(formatFilter === 'all' || formatFilter === 'horizontal') && (
          <div className="work__group">
            <div className="work__group-head">
              <h3 className="work__group-title">
                Horizontal{' '}
                <span className="display-rotalic" style={{ color: 'var(--ht-ink)' }}>
                  Films
                </span>
              </h3>
              <span className="mono-label" style={{ color: 'var(--ink-soft)' }}>
                16:9 · HOVER TO SCALE, PLAY &amp; UNMUTE
              </span>
            </div>

            <div className="work__grid--horizontal">
              {horizontalProjects.map((project, idx) => (
                <HorizontalVideoTile
                  key={project.id}
                  project={project}
                  onSelect={onSelectProject}
                  delayMs={idx * 90}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
