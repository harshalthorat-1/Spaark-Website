import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Play, Volume2, VolumeX } from 'lucide-react';
import { PORTFOLIO_PROJECTS, type PortfolioProject } from '../data/projects';
import { useHoverVideoAudio } from '../hooks/useHoverVideoAudio';
import './WorkShowcase.css';

interface WorkShowcaseProps {
  onSelectProject: (project: PortfolioProject) => void;
}

type WorkFilter = 'all' | 'vertical' | 'horizontal';

export const WorkShowcase: React.FC<WorkShowcaseProps> = ({ onSelectProject }) => {
  const [filter, setFilter] = useState<WorkFilter>('all');
  const [showAll, setShowAll] = useState(false);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const audio = useHoverVideoAudio();

  const filtered =
    filter === 'all'
      ? PORTFOLIO_PROJECTS
      : PORTFOLIO_PROJECTS.filter((p) => p.orientation === filter);

  const visibleProjects = showAll ? filtered : filtered.slice(0, 4);

  useEffect(() => {
    Object.entries(videoRefs.current).forEach(([id, vid]) => {
      if (!vid) return;
      if (vid.paused) {
        vid.muted = true;
        vid.play().catch(() => {});
      }
      if (audio.activeAudioId !== id) {
        vid.muted = true;
      }
    });
  }, [filter, showAll, audio.activeAudioId]);

  const handleCardEnter = async (e: React.PointerEvent<HTMLElement>, id: string) => {
    if (e.pointerType === 'touch') return;
    const vid = videoRefs.current[id] ?? null;
    if (vid && vid.paused) {
      await vid.play().catch(() => {});
    }
    await audio.requestHoverAudio(id, vid);
    setPlayingId(id);
  };

  const handleCardLeave = (e: React.PointerEvent<HTMLElement>, id: string) => {
    if (e.pointerType === 'touch') return;
    const vid = videoRefs.current[id] ?? null;
    audio.releaseHoverAudio(id, vid);
  };

  const handleSoundToggle = async (e: React.MouseEvent<HTMLButtonElement>, id: string) => {
    e.stopPropagation();
    const vid = videoRefs.current[id] ?? null;
    if (vid && vid.paused) {
      await vid.play().catch(() => {});
    }
    await audio.toggleAudioClick(id, vid);
    setPlayingId(id);
  };

  return (
    <section id="work" className="work-showcase wrap" aria-labelledby="work-showcase-heading">
      <div className="work-showcase__head">
        <div>
          <span className="mono-label">Selected projects</span>
          <h2 id="work-showcase-heading" className="work-showcase__title">
            Case studies <span className="work-showcase__muted">made to move</span>
          </h2>
        </div>

        <div className="work-showcase__filters" role="tablist" aria-label="Filter projects">
          {(
            [
              ['all', `All (${PORTFOLIO_PROJECTS.length})`],
              ['vertical', '9:16 Reels'],
              ['horizontal', '16:9 Films'],
            ] as [WorkFilter, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={filter === key}
              className={`work-filter-pill ${filter === key ? 'is-active' : ''}`}
              onClick={() => setFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="work-grid">
        {visibleProjects.map((project) => {
          const isUnmuted = audio.activeAudioId === project.id;
          const isNeedsTap = audio.blockedAudioId === project.id;
          return (
            <article
              key={project.id}
              className={`work-card ${
                project.orientation === 'horizontal' ? 'is-wide' : 'is-vertical'
              }`}
              onPointerEnter={(e) => handleCardEnter(e, project.id)}
              onPointerLeave={(e) => handleCardLeave(e, project.id)}
              onClick={() => onSelectProject(project)}
            >
              <div className="work-card__media">
                <video
                  ref={(el) => {
                    videoRefs.current[project.id] = el;
                  }}
                  src={`${project.videoSrc}#t=${project.previewTimeSec ?? 0.5}`}
                  muted={!isUnmuted}
                  loop
                  playsInline
                  autoPlay
                  preload="metadata"
                  aria-label={project.posterAlt}
                />
                <div className="work-card__scrim" aria-hidden="true" />
              </div>

              <div className="work-card__top">
                <span className="work-card__format mono-label">{project.format}</span>
                <button
                  type="button"
                  className={`work-card__sound ${isUnmuted ? 'is-on' : ''}`}
                  aria-label={isUnmuted ? `Mute ${project.title}` : `Unmute ${project.title}`}
                  onClick={(e) => handleSoundToggle(e, project.id)}
                >
                  {isUnmuted ? (
                    <>
                      <Volume2 size={13} aria-hidden="true" />
                      <span>Sound on</span>
                    </>
                  ) : isNeedsTap ? (
                    <>
                      <Play size={12} aria-hidden="true" />
                      <span>Tap audio</span>
                    </>
                  ) : (
                    <>
                      <VolumeX size={13} aria-hidden="true" />
                      <span>Muted</span>
                    </>
                  )}
                </button>
              </div>

              <div className="work-card__bottom">
                <div>
                  <h3 className="work-card__name">{project.title}</h3>
                  <p className="work-card__summary">{project.summary}</p>
                </div>

                <div className="work-card__tags">
                  <span className="work-tag">{project.category}</span>
                  <span className="work-tag work-tag--action">
                    Open <ArrowUpRight size={12} aria-hidden="true" />
                  </span>
                </div>
              </div>

              {playingId === project.id && <span className="sr-only">Preview active</span>}
            </article>
          );
        })}
      </div>

      {filtered.length > 4 && (
        <div className="work-showcase__more">
          <button
            type="button"
            className="btn-pill btn-pill--ghost"
            onClick={() => setShowAll((s) => !s)}
          >
            {showAll ? 'Show less' : `Show more (${filtered.length - 4})`}
          </button>
        </div>
      )}
    </section>
  );
};
