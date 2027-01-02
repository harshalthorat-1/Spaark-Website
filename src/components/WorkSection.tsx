import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Play,
  Plus,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useCmsData } from '../cms/cmsStore';
import type { PortfolioProject } from '../data/projects';
import { ResolvedVideo } from './common/ResolvedMedia';
import { ensureGsapPlugins, prefersReducedMotion } from './motion/gsapSetup';
import './WorkSection.css';

interface WorkSectionProps {
  onSelectProject: (project: PortfolioProject) => void;
}

type FormatFilter = 'all' | 'vertical' | 'horizontal';

const CLIP_TINTS: { bg: string; tagBg: string; tagInk: string }[] = [
  { bg: '#F8E7DA', tagBg: '#FFE3D6', tagInk: '#9A3412' },
  { bg: '#DCEFE5', tagBg: '#C6EADA', tagInk: '#0D4F20' },
  { bg: '#E3DFFF', tagBg: '#D9D2FF', tagInk: '#3B288F' },
  { bg: '#FFF0C7', tagBg: '#FFE48F', tagInk: '#6B4208' },
  { bg: '#DCE9FF', tagBg: '#CFE3FF', tagInk: '#1B3A8A' },
];

const DURATION_SECONDS: Record<string, number> = {
  'beep-video-1': 35,
  'beep-video-2': 32,
  'mateya-intro': 22,
  'pizza-v4': 28,
  'saas-animation': 42,
};

function formatDurationShort(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function formatSmpte(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const mins = Math.floor(clamped / 60);
  const secs = Math.floor(clamped % 60);
  const frames = Math.floor((clamped % 1) * 30);
  return `00:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}:${String(
    frames
  ).padStart(2, '0')}`;
}

function shortClientCredit(clientType: string): string {
  const clean = clientType.split('—')[0].split('(')[0].trim();
  return `for ${clean}`;
}

export const WorkSection: React.FC<WorkSectionProps> = ({ onSelectProject }) => {
  const cms = useCmsData();
  const allProjects = cms.projects;

  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const hoveredIdRef = useRef<string | null>(null);
  const stRef = useRef<{ scroll: (y?: number) => number; end?: number } | null>(null);

  const [formatFilter, setFormatFilter] = useState<FormatFilter>('all');
  const [isPinnedMode, setIsPinnedMode] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [activeAudioId, setActiveAudioId] = useState<string | null>(null);
  const [blockedAudioId, setBlockedAudioId] = useState<string | null>(null);

  const visibleProjects = useMemo(() => {
    if (formatFilter === 'all') return allProjects;
    return allProjects.filter((p) => p.orientation === formatFilter);
  }, [allProjects, formatFilter]);

  const verticalCount = useMemo(
    () => allProjects.filter((p) => p.orientation === 'vertical').length,
    [allProjects]
  );
  const horizontalCount = useMemo(
    () => allProjects.filter((p) => p.orientation === 'horizontal').length,
    [allProjects]
  );

  // Cumulative start timecode marks per visible clip
  const clipStartSeconds = useMemo(() => {
    const starts: number[] = [];
    let acc = 0;
    visibleProjects.forEach((p) => {
      starts.push(acc);
      acc += DURATION_SECONDS[p.id] ?? 30;
    });
    starts.push(acc); // Final "Your footage here" slot start
    return { starts, totalSeconds: acc };
  }, [visibleProjects]);

  const muteAllVideos = useCallback((exceptVideo?: HTMLVideoElement | null) => {
    document.querySelectorAll('video').forEach((v) => {
      if (v !== exceptVideo) {
        v.muted = true;
      }
    });
    setActiveAudioId(null);
    setBlockedAudioId(null);
  }, []);

  const requestHoverAudio = useCallback(
    async (id: string, video: HTMLVideoElement | null) => {
      hoveredIdRef.current = id;
      muteAllVideos(video);
      if (!video) return;

      try {
        video.muted = false;
        await video.play();
        if (hoveredIdRef.current !== id) {
          video.muted = true;
          return;
        }
        setActiveAudioId(id);
        setBlockedAudioId(null);
      } catch {
        video.muted = true;
        await video.play().catch(() => {});
        if (hoveredIdRef.current !== id) return;
        setActiveAudioId(null);
        setBlockedAudioId(id);
      }
    },
    [muteAllVideos]
  );

  const releaseHoverAudio = useCallback((id: string, video: HTMLVideoElement | null) => {
    if (hoveredIdRef.current === id) hoveredIdRef.current = null;
    if (video) video.muted = true;
    setActiveAudioId((prev) => (prev === id ? null : prev));
    setBlockedAudioId((prev) => (prev === id ? null : prev));
  }, []);

  const toggleAudioClick = useCallback(
    async (id: string, video: HTMLVideoElement | null) => {
      if (!video) return;
      if (activeAudioId === id && !video.muted) {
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
    [activeAudioId, muteAllVideos]
  );

  // Sync active clip index based on whichever card center sits nearest to the playhead (50% of viewport)
  const syncActiveClipToPlayhead = useCallback(() => {
    const vp = viewportRef.current;
    const track = trackRef.current;
    if (!vp || !track) return;
    const vpRect = vp.getBoundingClientRect();
    const playheadX = vpRect.left + vpRect.width * 0.5;

    const cards = Array.from(track.querySelectorAll<HTMLElement>('[data-clip-index]'));
    let bestIdx = 0;
    let bestDist = Infinity;

    cards.forEach((card) => {
      const r = card.getBoundingClientRect();
      const center = r.left + r.width * 0.5;
      const dist = Math.abs(center - playheadX);
      if (dist < bestDist) {
        bestDist = dist;
        const parsed = Number(card.dataset.clipIndex ?? '0');
        if (!Number.isNaN(parsed)) bestIdx = parsed;
      }
    });

    setActiveIndex(bestIdx);
  }, []);

  // Desktop GSAP pinned vertical-to-horizontal scroll scrub; clean unpinned swipe strip below 900px
  useEffect(() => {
    const pinEl = pinRef.current;
    const vpEl = viewportRef.current;
    const trackEl = trackRef.current;
    if (!pinEl || !vpEl || !trackEl) return;

    const reduced = prefersReducedMotion();
    const { gsap } = ensureGsapPlugins();

    if (reduced) {
      const raf = requestAnimationFrame(() => setIsPinnedMode(false));
      gsap.set(trackEl, { clearProps: 'transform' });
      return () => cancelAnimationFrame(raf);
    }

    const mm = gsap.matchMedia();

    mm.add('(min-width: 900px)', () => {
      setIsPinnedMode(true);
      gsap.set(trackEl, { x: 0 });

      const getMaxShift = () => {
        return Math.max(0, trackEl.scrollWidth - vpEl.clientWidth);
      };

      const tween = gsap.to(trackEl, {
        x: () => -getMaxShift(),
        ease: 'none',
        scrollTrigger: {
          trigger: pinEl,
          pin: pinEl,
          scrub: 0.45,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          end: () => `+=${Math.max(900, getMaxShift() * 0.85)}`,
          onUpdate: (self) => {
            setProgress(self.progress);
            syncActiveClipToPlayhead();
          },
          onEnter: () => syncActiveClipToPlayhead(),
          onEnterBack: () => syncActiveClipToPlayhead(),
        },
      });

      stRef.current = tween.scrollTrigger as unknown as {
        scroll: (y?: number) => number;
        end?: number;
      };

      const raf = requestAnimationFrame(() => syncActiveClipToPlayhead());

      return () => {
        cancelAnimationFrame(raf);
        stRef.current = null;
        gsap.set(trackEl, { clearProps: 'transform' });
      };
    });

    mm.add('(max-width: 899px)', () => {
      setIsPinnedMode(false);
      gsap.set(trackEl, { clearProps: 'transform' });
      vpEl.scrollTo({ left: 0 });
      const raf = requestAnimationFrame(() => syncActiveClipToPlayhead());
      return () => cancelAnimationFrame(raf);
    });

    return () => {
      mm.revert();
    };
  }, [visibleProjects, syncActiveClipToPlayhead]);

  const handleSelectFilter = (next: FormatFilter) => {
    muteAllVideos();
    setActiveIndex(0);
    setProgress(0);
    setFormatFilter(next);
  };

  // Keep muted preview playing on active / adjacent clips cleanly
  useEffect(() => {
    visibleProjects.forEach((p, idx) => {
      const vid = videoRefs.current[p.id];
      if (!vid) return;
      if (idx === activeIndex) {
        vid.play().catch(() => {});
      } else if (!vid.paused && hoveredIdRef.current !== p.id) {
        vid.pause();
        vid.muted = true;
      }
    });
  }, [activeIndex, visibleProjects]);

  // Mobile native horizontal scroll listener for playhead sync + progress bar
  const handleMobileViewportScroll = () => {
    if (isPinnedMode) return;
    const vp = viewportRef.current;
    if (!vp) return;
    const maxScroll = Math.max(1, vp.scrollWidth - vp.clientWidth);
    setProgress(Math.min(1, Math.max(0, vp.scrollLeft / maxScroll)));
    syncActiveClipToPlayhead();
  };

  // Step button navigation (scrolls page proportionally when pinned, or horizontal viewport when unpinned)
  const stepToClip = (delta: number) => {
    const totalSlots = visibleProjects.length + 1;
    const nextIdx = Math.max(0, Math.min(totalSlots - 1, activeIndex + delta));

    if (isPinnedMode && stRef.current) {
      const st = stRef.current as { start?: number; end?: number; scroll: (y?: number) => number };
      if (typeof st.start === 'number' && typeof st.end === 'number') {
        const targetProgress = nextIdx / Math.max(1, totalSlots - 1);
        const y = st.start + (st.end - st.start) * targetProgress;
        window.scrollTo({ top: y, behavior: 'smooth' });
        return;
      }
    }

    const vp = viewportRef.current;
    const track = trackRef.current;
    if (!vp || !track) return;
    const targetCard = track.querySelector<HTMLElement>(`[data-clip-index="${nextIdx}"]`);
    if (targetCard) {
      const targetLeft =
        targetCard.offsetLeft - vp.clientWidth * 0.5 + targetCard.offsetWidth * 0.5;
      vp.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }
  };

  const handleSkipNext = () => {
    const nextSection = document.getElementById('process');
    if (nextSection) {
      window.scrollTo({
        top: Math.max(0, Math.round(nextSection.getBoundingClientRect().top + window.scrollY)),
        behavior: 'smooth',
      });
    }
  };

  const handleJumpContact = () => {
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      window.scrollTo({
        top: Math.max(0, Math.round(contactEl.getBoundingClientRect().top + window.scrollY)),
        behavior: 'smooth',
      });
    }
  };

  const currentTc = formatSmpte(progress * clipStartSeconds.totalSeconds);
  const clampedDisplayCount = Math.min(activeIndex + 1, visibleProjects.length);

  return (
    <section
      ref={sectionRef}
      id="work"
      className={`work ${isPinnedMode ? 'is-pinned' : ''}`}
      aria-labelledby="work-heading"
    >
      <div ref={pinRef} className="work__pin">
        {/* Section Top Header */}
        <div className="container work__head">
          <div>
            <div className="work-eyebrow">
              <span className="work-eyebrow__num">01</span>
              <span className="work-eyebrow__label">{cms.homeContent?.workEyebrow?.replace(/^01\s*/, '') || 'WORK'}</span>
            </div>
            <h2 id="work-heading" className="work__heading">
              {cms.homeContent?.workHeadingLine1 || 'Selected'}{' '}
              <em className="work__heading-italic">{cms.homeContent?.workHeadingItalic || 'cuts'}</em>
            </h2>
          </div>

          <div className="work__intro-col">
            <p className="work__intro">
              {isPinnedMode
                ? 'Recent edits, laid out like a sequence. Scroll to scrub the timeline — hover for sound or tap any clip to watch full screen.'
                : 'Recent edits, laid out like a sequence. Swipe through — tap any clip to watch it with sound.'}
            </p>

            <div className="work__filters" role="group" aria-label="Filter cuts by video format">
              <button
                type="button"
                className={`work__filter-btn ${formatFilter === 'all' ? 'is-active' : ''}`}
                onClick={() => handleSelectFilter('all')}
              >
                All Cuts ({allProjects.length})
              </button>
              <button
                type="button"
                className={`work__filter-btn ${formatFilter === 'vertical' ? 'is-active' : ''}`}
                onClick={() => handleSelectFilter('vertical')}
              >
                9:16 Reels ({verticalCount})
              </button>
              <button
                type="button"
                className={`work__filter-btn ${formatFilter === 'horizontal' ? 'is-active' : ''}`}
                onClick={() => handleSelectFilter('horizontal')}
              >
                16:9 Films ({horizontalCount})
              </button>
            </div>
          </div>
        </div>

        {/* NLE Timeline Stage: Ruler + Playhead + Moving Sequence Track */}
        <div className="work__stage">
          <div className="work__ruler" aria-hidden="true" />

          {/* Centered Orange NLE Playhead */}
          <div className="work__playhead" aria-hidden="true">
            <span className="work__tc mono-label">{currentTc}</span>
          </div>

          <div
            ref={viewportRef}
            className="work__viewport"
            onScroll={handleMobileViewportScroll}
          >
            <div ref={trackRef} className="work__track">
              {visibleProjects.map((project, idx) => {
                const tint = CLIP_TINTS[idx % CLIP_TINTS.length];
                const isActive = activeIndex === idx;
                const isAudioOn = activeAudioId === project.id;
                const isBlocked = blockedAudioId === project.id;
                const isWide = project.orientation === 'horizontal';
                const durSec = DURATION_SECONDS[project.id] ?? 30;
                const startSec = clipStartSeconds.starts[idx] ?? 0;

                return (
                  <article
                    key={project.id}
                    data-clip-index={idx}
                    className={`clip ${isWide ? 'clip--wide' : ''} ${
                      isActive ? 'is-active' : ''
                    }`}
                  >
                    {/* Track Timecode Label Aligned on the Ruler Above This Clip */}
                    <span className="clip__ruler-label mono-label" aria-hidden="true">
                      {String(idx + 1).padStart(2, '0')} {formatSmpte(startSec)}
                    </span>

                    {/* Video Thumbnail Frame */}
                    <div
                      className="clip__media"
                      style={{ backgroundColor: tint.bg }}
                      data-cursor="PLAY"
                      onPointerEnter={(e) => {
                        if (e.pointerType !== 'touch') {
                          requestHoverAudio(project.id, videoRefs.current[project.id] ?? null);
                        }
                      }}
                      onPointerLeave={(e) => {
                        if (e.pointerType !== 'touch') {
                          releaseHoverAudio(project.id, videoRefs.current[project.id] ?? null);
                        }
                      }}
                      onClick={() => {
                        releaseHoverAudio(project.id, videoRefs.current[project.id] ?? null);
                        onSelectProject(project);
                      }}
                    >
                      <ResolvedVideo
                        ref={(el) => {
                          videoRefs.current[project.id] = el;
                        }}
                        src={`${project.videoSrc}#t=${project.previewTimeSec ?? 0.5}`}
                        poster={project.posterSrc}
                        muted={!isAudioOn}
                        loop
                        playsInline
                        preload="metadata"
                        aria-label={project.posterAlt}
                      />

                      <div className="clip__meta-tl">
                        <span className="clip__badge mono-label">
                          {isWide ? '16:9' : '9:16'} · {formatDurationShort(durSec)}
                        </span>
                        <span className="clip__lang-pill mono-label">{project.category}</span>
                      </div>

                      <button
                        type="button"
                        className={`clip__sound-btn mono-label ${isAudioOn ? 'is-unmuted' : ''}`}
                        aria-label={
                          isAudioOn
                            ? `Mute audio for ${project.title}`
                            : `Unmute audio for ${project.title}`
                        }
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleAudioClick(project.id, videoRefs.current[project.id] ?? null);
                        }}
                      >
                        {isAudioOn ? (
                          <>
                            <Volume2 size={12} aria-hidden="true" />
                            <span>ON</span>
                          </>
                        ) : isBlocked ? (
                          <>
                            <Play size={11} aria-hidden="true" />
                            <span>TAP</span>
                          </>
                        ) : (
                          <>
                            <VolumeX size={12} aria-hidden="true" />
                            <span>MUTE</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        className="clip__play-icon"
                        aria-label={`Open ${project.title} full showcase`}
                        onClick={(e) => {
                          e.stopPropagation();
                          releaseHoverAudio(project.id, videoRefs.current[project.id] ?? null);
                          onSelectProject(project);
                        }}
                      >
                        <Play size={18} fill="currentColor" style={{ marginLeft: '2px' }} />
                      </button>
                    </div>

                    {/* Side / Bottom Clip Info */}
                    <div className="clip__info">
                      <div className="clip__kicker mono-label">
                        <span className="clip__idx">{String(idx + 1).padStart(2, '0')}</span>
                        <span>· {project.category.toUpperCase()}</span>
                      </div>

                      <h3 className="clip__title">
                        <button
                          type="button"
                          className="clip__title-btn"
                          onClick={() => onSelectProject(project)}
                        >
                          {project.title}
                        </button>
                      </h3>

                      <p className="clip__client">{shortClientCredit(project.clientType)}</p>

                      <div className="clip__tags" aria-label="Deliverables">
                        {project.deliverables.map((tag) => (
                          <span
                            key={tag}
                            className="clip__tag mono-label"
                            style={{ backgroundColor: tint.tagBg, color: tint.tagInk }}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </article>
                );
              })}

              {/* Final Timeline Slot: Your Footage Here */}
              <article
                data-clip-index={visibleProjects.length}
                className={`clip clip--empty ${
                  activeIndex === visibleProjects.length ? 'is-active' : ''
                }`}
              >
                <span className="clip__ruler-label mono-label" aria-hidden="true">
                  {String(visibleProjects.length + 1).padStart(2, '0')}{' '}
                  {formatSmpte(clipStartSeconds.totalSeconds)}
                </span>

                <button
                  type="button"
                  className="clip__empty-box"
                  onClick={handleJumpContact}
                >
                  <span className="clip__empty-plus" aria-hidden="true">
                    <Plus size={26} />
                  </span>
                  <strong className="clip__empty-title">Your footage here</strong>
                  <span className="clip__empty-sub mono-label">NEXT ON THE TIMELINE →</span>
                </button>
              </article>
            </div>
          </div>
        </div>

        {/* Bottom Progress Rail + Counter + Step/Skip Controls */}
        <div className="container work__foot">
          <div className="work__progress-wrap">
            <div className="work__progress" aria-hidden="true">
              <span style={{ transform: `scaleX(${Math.max(0.05, progress)})` }} />
            </div>
            <span className="work__counter mono-label">
              {String(clampedDisplayCount).padStart(2, '0')} /{' '}
              {String(visibleProjects.length).padStart(2, '0')} CUTS
            </span>
          </div>

          <div className="work__foot-actions">
            <div className="work__arrows">
              <button
                type="button"
                className="work__round-btn"
                aria-label="Previous clip"
                disabled={activeIndex === 0}
                onClick={() => stepToClip(-1)}
              >
                <ChevronLeft size={17} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="work__round-btn"
                aria-label="Next clip"
                disabled={activeIndex >= visibleProjects.length}
                onClick={() => stepToClip(1)}
              >
                <ChevronRight size={17} aria-hidden="true" />
              </button>
            </div>

            <button type="button" className="work__skip-btn" onClick={handleSkipNext}>
              <span>Skip to next section</span>
              <span className="work__skip-dot" aria-hidden="true">
                <ArrowDown size={13} />
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
