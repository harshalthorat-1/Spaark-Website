import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Film,
  Pause,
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
  'Hover any video to listen — sound stays on 1 video at a time.',
  'Vertical reels & widescreen brand films.',
  'Every cut earns its second.',
];

interface AudioCoordinator {
  activeAudioId: string | null;
  blockedAudioId: string | null;
  requestHoverAudio: (id: string, video: HTMLVideoElement | null) => Promise<void>;
  releaseHoverAudio: (id: string, video: HTMLVideoElement | null) => void;
  toggleAudioClick: (id: string, video: HTMLVideoElement | null) => Promise<void>;
  muteAll: () => void;
}

/* --------------------------------------------------------------------------
   Horizontal 16:9 Film Row (Two-Column: Large Video Left + Details Right)
   Zero title/description overlays inside the video itself.
   -------------------------------------------------------------------------- */
const HorizontalFilmRow: React.FC<{
  project: PortfolioProject;
  onSelect: (project: PortfolioProject) => void;
  delayMs: number;
  audio: AudioCoordinator;
}> = ({ project, onSelect, delayMs, audio }) => {
  const mediaRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [pinnedPlay, setPinnedPlay] = useState(false);

  const isAudioOn = audio.activeAudioId === project.id;
  const isBlocked = audio.blockedAudioId === project.id;

  useEffect(() => {
    const el = mediaRef.current;
    if (!el || prefersReducedMotion()) return;
    if (!window.matchMedia('(pointer: fine) and (hover: hover)').matches) return;

    const { gsap } = ensureGsapPlugins();
    gsap.set(el, { transformPerspective: 1000 });
    const rxTo = gsap.quickTo(el, 'rotateX', { duration: 0.35, ease: 'power2.out' });
    const ryTo = gsap.quickTo(el, 'rotateY', { duration: 0.35, ease: 'power2.out' });

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      rxTo(-ny * 3.5);
      ryTo(nx * 3.5);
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

  const handlePointerEnter = async (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const vid = videoRef.current;
    if (!vid) return;
    await audio.requestHoverAudio(project.id, vid);
    setIsPlaying(!vid.paused);
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const vid = videoRef.current;
    if (!vid) return;
    audio.releaseHoverAudio(project.id, vid);
    if (!pinnedPlay) {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const handleTogglePlayPause = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      setPinnedPlay(true);
      try {
        await vid.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      setPinnedPlay(false);
      vid.pause();
      vid.muted = true;
      audio.releaseHoverAudio(project.id, vid);
      setIsPlaying(false);
    }
  };

  const handleToggleSound = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const vid = videoRef.current;
    if (!vid) return;
    await audio.toggleAudioClick(project.id, vid);
    setIsPlaying(!vid.paused);
  };

  const openModal = () => {
    const vid = videoRef.current;
    if (vid) {
      vid.pause();
      vid.muted = true;
    }
    setPinnedPlay(false);
    setIsPlaying(false);
    audio.muteAll();
    onSelect(project);
  };

  return (
    <ScrollReveal delayMs={delayMs}>
      <article className="horizontal-film">
        {/* Left: Large 16:9 Rounded Video Frame (no title/desc overlays) */}
        <div
          ref={mediaRef}
          className={`horizontal-film__media-wrap ${isPlaying ? 'is-playing' : ''}`}
          onPointerEnter={(e) => {
            void handlePointerEnter(e);
          }}
          onPointerLeave={handlePointerLeave}
        >
          <div className="horizontal-film__controls-bar">
            <button
              type="button"
              className="reel-card__play-toggle"
              aria-label={isPlaying ? `Pause ${project.title}` : `Play ${project.title}`}
              onClick={handleTogglePlayPause}
            >
              {isPlaying ? <Pause size={12} /> : <Play size={12} fill="currentColor" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>

            <button
              type="button"
              className={`reel-card__sound-btn ${isAudioOn ? 'is-unmuted' : ''} ${
                isBlocked ? 'is-blocked' : ''
              }`}
              aria-label={
                isAudioOn
                  ? `Mute ${project.title}`
                  : isBlocked
                    ? `Click to unmute ${project.title}`
                    : `Unmute ${project.title}`
              }
              onClick={handleToggleSound}
            >
              {isAudioOn ? (
                <>
                  <SoundEqBars />
                  <span>Sound On</span>
                </>
              ) : isBlocked ? (
                <>
                  <Volume2 size={12} />
                  <span>Click to Unmute</span>
                </>
              ) : (
                <>
                  <VolumeX size={12} />
                  <span>Muted</span>
                </>
              )}
            </button>
          </div>

          <div
            className="horizontal-film__video-hit"
            role="button"
            tabIndex={0}
            data-cursor="VIEW PROJECT"
            aria-label={`Open ${project.title} details`}
            onClick={openModal}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openModal();
              }
            }}
          >
            <video
              ref={videoRef}
              className="horizontal-film__video"
              src={`${project.videoSrc}#t=${project.previewTimeSec ?? 0.1}`}
              poster={project.posterSrc}
              muted={!isAudioOn}
              loop
              playsInline
              preload="metadata"
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
            />

            <div className="reel-card__center-play" aria-hidden="true">
              <Play size={24} fill="currentColor" style={{ marginLeft: '2px' }} />
            </div>
          </div>
        </div>

        {/* Right: Separate Editorial Details Column */}
        <div className="horizontal-film__content">
          <div className="horizontal-film__meta">
            <span className="horizontal-film__category">{project.category}</span>
            <span className="mono-label" style={{ fontSize: '11px', color: 'var(--ink-soft)' }}>
              {project.format}
            </span>
          </div>

          <h4 className="horizontal-film__title">{project.title}</h4>

          <p className="horizontal-film__desc">{project.summary}</p>

          <ul className="horizontal-film__deliverables" aria-label="Deliverables">
            {project.deliverables.map((item) => (
              <li key={item} className="horizontal-film__tag">
                {item}
              </li>
            ))}
          </ul>

          <div className="horizontal-film__actions">
            <button
              type="button"
              className="btn-pill btn-pill--primary"
              data-cursor="VIEW PROJECT"
              onClick={openModal}
            >
              <span>View Project</span>
              <ArrowUpRight size={17} aria-hidden="true" />
            </button>
          </div>
        </div>
      </article>
    </ScrollReveal>
  );
};

/* --------------------------------------------------------------------------
   Vertical 9:16 Reels Coverflow Frame Carousel
   (Drag/Scroll moves reels; active reel plays muted by default;
    hover plays audio and cursor leave returns to muted playback)
   -------------------------------------------------------------------------- */
const VerticalReelsCarousel: React.FC<{
  projects: PortfolioProject[];
  onSelectProject: (project: PortfolioProject) => void;
  audio: AudioCoordinator;
}> = ({ projects, onSelectProject, audio }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [manuallyPausedId, setManuallyPausedId] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const dragStartRef = useRef<{ x: number; moved: boolean; pointerId: number } | null>(null);
  const suppressClickRef = useRef(false);
  const wheelLockRef = useRef<number>(0);

  const activeProject = projects[activeIndex];
  const total = projects.length;

  const stepReel = (delta: number) => {
    const prevVid = videoRefs.current[activeProject.id];
    audio.releaseHoverAudio(activeProject.id, prevVid);
    setManuallyPausedId(null);
    setActiveIndex((prev) => (prev + delta + total) % total);
  };

  // Enforce: ONLY the active front reel plays muted by default; side reels stay paused & muted
  useEffect(() => {
    let cancelled = false;

    projects.forEach((p, idx) => {
      const vid = videoRefs.current[p.id];
      if (!vid) return;

      if (idx === activeIndex) {
        if (manuallyPausedId === p.id) {
          vid.pause();
          vid.muted = true;
          return;
        }
        // Only keep unmuted if this exact reel currently owns hover/click audio
        vid.muted = audio.activeAudioId !== p.id;
        void vid
          .play()
          .then(() => {
            if (!cancelled) setPlayingId(p.id);
          })
          .catch(() => {
            vid.muted = true;
            void vid
              .play()
              .then(() => {
                if (!cancelled) setPlayingId(p.id);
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
  }, [activeIndex, projects, manuallyPausedId, audio.activeAudioId]);

  const handleReelPointerEnter = async (
    e: React.PointerEvent<HTMLElement>,
    projectId: string,
    isCenter: boolean
  ) => {
    if (!isCenter || e.pointerType === 'touch') return;
    if (manuallyPausedId === projectId) return;
    const vid = videoRefs.current[projectId] ?? null;
    await audio.requestHoverAudio(projectId, vid);
    if (vid && !vid.paused) setPlayingId(projectId);
  };

  const handleReelPointerLeave = (
    e: React.PointerEvent<HTMLElement>,
    projectId: string
  ) => {
    if (e.pointerType === 'touch') return;
    const vid = videoRefs.current[projectId] ?? null;
    audio.releaseHoverAudio(projectId, vid);
  };

  const handleTogglePlayPause = async (
    e: React.MouseEvent<HTMLButtonElement>,
    projectId: string
  ) => {
    e.stopPropagation();
    const vid = videoRefs.current[projectId];
    if (!vid) return;

    if (vid.paused) {
      setManuallyPausedId(null);
      await vid.play().catch(() => {});
      setPlayingId(projectId);
    } else {
      setManuallyPausedId(projectId);
      vid.pause();
      vid.muted = true;
      audio.releaseHoverAudio(projectId, vid);
      setPlayingId(null);
    }
  };

  const handleToggleSound = async (
    e: React.MouseEvent<HTMLButtonElement>,
    projectId: string
  ) => {
    e.stopPropagation();
    const vid = videoRefs.current[projectId] ?? null;
    setManuallyPausedId(null);
    await audio.toggleAudioClick(projectId, vid);
    if (vid && !vid.paused) setPlayingId(projectId);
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

  // Native non-passive wheel listener for horizontal trackpad/mouse swipe
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const onNativeWheel = (e: WheelEvent) => {
      const horizontalIntent = Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
      if (!horizontalIntent) return;

      const amount = Math.abs(e.deltaX) > 0 ? e.deltaX : e.deltaY;
      if (Math.abs(amount) < 12) return;

      e.preventDefault();
      const now = Date.now();
      if (now - wheelLockRef.current < 360) return;
      wheelLockRef.current = now;

      setManuallyPausedId(null);
      audio.muteAll();
      setActiveIndex((prev) => (prev + (amount > 0 ? 1 : -1) + total) % total);
    };

    stage.addEventListener('wheel', onNativeWheel, { passive: false });
    return () => stage.removeEventListener('wheel', onNativeWheel);
  }, [total, audio]);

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
          const isPlaying = isCenter && playingId === project.id && manuallyPausedId !== project.id;
          const isAudioOn = isCenter && audio.activeAudioId === project.id;
          const isBlocked = isCenter && audio.blockedAudioId === project.id;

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
                onPointerEnter={(e) => {
                  void handleReelPointerEnter(e, project.id, isCenter);
                }}
                onPointerLeave={(e) => {
                  handleReelPointerLeave(e, project.id);
                }}
              >
                <div className="reel-card__top">
                  <span className="reel-card__badge">
                    {isCenter && <span className="reel-card__active-prefix">ACTIVE · </span>}
                    {project.category}
                  </span>

                  {isCenter && (
                    <div className="reel-card__top-controls">
                      <button
                        type="button"
                        className="reel-card__play-toggle"
                        aria-label={isPlaying ? `Pause ${project.title}` : `Play ${project.title}`}
                        onClick={(e) => {
                          void handleTogglePlayPause(e, project.id);
                        }}
                      >
                        {isPlaying ? <Pause size={11} /> : <Play size={11} fill="currentColor" />}
                      </button>

                      <button
                        type="button"
                        className={`reel-card__sound-btn ${isAudioOn ? 'is-unmuted' : ''} ${
                          isBlocked ? 'is-blocked' : ''
                        }`}
                        aria-label={
                          isAudioOn
                            ? 'Mute active reel'
                            : isBlocked
                              ? 'Click to unmute active reel'
                              : 'Unmute active reel'
                        }
                        onClick={(e) => {
                          void handleToggleSound(e, project.id);
                        }}
                      >
                        {isAudioOn ? (
                          <>
                            <SoundEqBars />
                            <span>Sound</span>
                          </>
                        ) : isBlocked ? (
                          <>
                            <Volume2 size={12} />
                            <span>Unmute</span>
                          </>
                        ) : (
                          <>
                            <VolumeX size={12} />
                            <span>Muted</span>
                          </>
                        )}
                      </button>
                    </div>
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
                      audio.muteAll();
                      setManuallyPausedId(null);
                      setActiveIndex(idx);
                      return;
                    }
                    const vid = videoRefs.current[project.id];
                    if (vid) {
                      vid.pause();
                      vid.muted = true;
                    }
                    audio.muteAll();
                    onSelectProject(project);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (!isCenter) {
                        audio.muteAll();
                        setActiveIndex(idx);
                      } else {
                        audio.muteAll();
                        onSelectProject(project);
                      }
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
                    muted={!isAudioOn}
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
              onClick={() => {
                audio.muteAll();
                setManuallyPausedId(null);
                setActiveIndex(idx);
              }}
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
  const sectionRef = useRef<HTMLElement>(null);
  const [formatFilter, setFormatFilter] = useState<FormatFilter>('all');
  const [activeAudioId, setActiveAudioId] = useState<string | null>(null);
  const [blockedAudioId, setBlockedAudioId] = useState<string | null>(null);
  const hoveredIdRef = useRef<string | null>(null);

  const verticalProjects = useMemo(
    () => PORTFOLIO_PROJECTS.filter((p) => p.orientation === 'vertical'),
    []
  );
  const horizontalProjects = useMemo(
    () => PORTFOLIO_PROJECTS.filter((p) => p.orientation === 'horizontal'),
    []
  );

  // Immediately mute every video in #work (optionally sparing a single active element)
  const muteAllVideos = useCallback((exceptEl?: HTMLVideoElement | null) => {
    const root = sectionRef.current;
    if (!root) return;
    root.querySelectorAll('video').forEach((v) => {
      if (v !== exceptEl) {
        v.muted = true;
      }
    });
  }, []);

  const audioCoordinator = useMemo<AudioCoordinator>(
    () => ({
      activeAudioId,
      blockedAudioId,
      muteAll: () => {
        hoveredIdRef.current = null;
        muteAllVideos(null);
        setActiveAudioId(null);
        setBlockedAudioId(null);
      },
      requestHoverAudio: async (id: string, video: HTMLVideoElement | null) => {
        hoveredIdRef.current = id;
        muteAllVideos(video);
        if (!video) return;

        try {
          video.muted = false;
          await video.play();
          // Guard against fast cursor movement leaving before play() resolved
          if (hoveredIdRef.current !== id) {
            video.muted = true;
            return;
          }
          setActiveAudioId(id);
          setBlockedAudioId(null);
        } catch {
          // Browser autoplay policy blocked unmuted playback before user activation
          video.muted = true;
          await video.play().catch(() => {});
          if (hoveredIdRef.current !== id) return;
          setActiveAudioId(null);
          setBlockedAudioId(id);
        }
      },
      releaseHoverAudio: (id: string, video: HTMLVideoElement | null) => {
        if (hoveredIdRef.current === id) {
          hoveredIdRef.current = null;
        }
        if (video) {
          video.muted = true;
        }
        setActiveAudioId((prev) => (prev === id ? null : prev));
        setBlockedAudioId((prev) => (prev === id ? null : prev));
      },
      toggleAudioClick: async (id: string, video: HTMLVideoElement | null) => {
        if (!video) return;
        const currentlyAudible = activeAudioId === id && !video.muted;
        if (currentlyAudible) {
          video.muted = true;
          setActiveAudioId(null);
          setBlockedAudioId(null);
          return;
        }
        muteAllVideos(video);
        hoveredIdRef.current = id;
        try {
          video.muted = false;
          await video.play();
          setActiveAudioId(id);
          setBlockedAudioId(null);
        } catch {
          video.muted = true;
          setActiveAudioId(null);
          setBlockedAudioId(id);
        }
      },
    }),
    [activeAudioId, blockedAudioId, muteAllVideos]
  );

  // Ensure changing format filter immediately stops lingering background audio
  const handleSelectFilter = (next: FormatFilter) => {
    audioCoordinator.muteAll();
    setFormatFilter(next);
  };

  return (
    <section ref={sectionRef} id="work" className="work" aria-labelledby="work-heading">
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
              Hover any reel or film for sound — leaving returns cleanly to muted playback so only one plays audio at a time.
            </p>
          </ScrollReveal>
        </div>

        {/* Format Filter Pills */}
        <div className="work__filters" role="group" aria-label="Filter projects by video format">
          <button
            type="button"
            className={`work__filter-btn ${formatFilter === 'all' ? 'is-active' : ''}`}
            onClick={() => handleSelectFilter('all')}
          >
            All Work ({PORTFOLIO_PROJECTS.length})
          </button>
          <button
            type="button"
            className={`work__filter-btn ${formatFilter === 'vertical' ? 'is-active' : ''}`}
            onClick={() => handleSelectFilter('vertical')}
          >
            Vertical Reels ({verticalProjects.length})
          </button>
          <button
            type="button"
            className={`work__filter-btn ${formatFilter === 'horizontal' ? 'is-active' : ''}`}
            onClick={() => handleSelectFilter('horizontal')}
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
                9:16 · HOVER FOR SOUND · DRAG OR SCROLL LEFT / RIGHT
              </span>
            </div>

            <VerticalReelsCarousel
              projects={verticalProjects}
              onSelectProject={onSelectProject}
              audio={audioCoordinator}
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
                16:9 · WIDESCREEN FILMS — HOVER TO PLAY &amp; LISTEN
              </span>
            </div>

            <div className="work__list--horizontal">
              {horizontalProjects.map((project, idx) => (
                <HorizontalFilmRow
                  key={project.id}
                  project={project}
                  onSelect={onSelectProject}
                  delayMs={idx * 90}
                  audio={audioCoordinator}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
