import React, { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import type { PortfolioProject } from '../data/projects';
import { ensureGsapPlugins, prefersReducedMotion } from './motion/gsapSetup';
import { ResolvedVideo } from './common/ResolvedMedia';

interface ProjectModalProps {
  project: PortfolioProject | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onStartSimilar: (category: string) => void;
  onOpenCaseStudy?: (path: string) => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({
  project,
  onClose,
  onPrev,
  onNext,
  onStartSimilar,
  onOpenCaseStudy,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!project) return;
    if (!prefersReducedMotion() && cardRef.current) {
      const { gsap } = ensureGsapPlugins();
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 22, scale: 0.94 },
        { opacity: 1, y: 0, scale: 1, duration: 0.44, ease: 'expo.out' }
      );
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [project, onClose, onPrev, onNext]);

  if (!project) return null;

  const isVertical = project.orientation === 'vertical';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 120,
        backgroundColor: 'rgba(16, 26, 20, 0.82)',
        backdropFilter: 'blur(12px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(14px, 3vw, 28px)',
        overflowY: 'auto',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={cardRef}
        style={{
          width: '100%',
          maxWidth: '900px',
          backgroundColor: 'var(--bg-cream)',
          color: 'var(--ink)',
          borderRadius: '26px',
          border: '1.5px solid #101a14',
          overflow: 'hidden',
          boxShadow: '0 32px 80px rgba(0, 0, 0, 0.42)',
          margin: 'auto',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 22px',
            borderBottom: '1px solid var(--line)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span className="section-eyebrow">{project.category}</span>
            <span className="mono-label" style={{ color: 'var(--ink-soft)' }}>
              {project.format}
            </span>
          </div>

          <button
            type="button"
            aria-label="Close project detail"
            onClick={onClose}
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '999px',
              border: '1.5px solid rgba(16,26,20,0.2)',
              background: 'transparent',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Media Preview Stage (fits both 9:16 vertical reels & 16:9 horizontal films cleanly) */}
        <div
          style={{
            position: 'relative',
            backgroundColor: '#0e1812',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: isVertical ? '18px' : '0',
          }}
        >
          <ResolvedVideo
            key={project.id}
            src={project.videoSrc}
            poster={project.posterSrc}
            controls
            autoPlay
            loop
            playsInline
            style={{
              width: isVertical ? 'auto' : '100%',
              maxWidth: '100%',
              maxHeight: isVertical ? '64vh' : '58vh',
              aspectRatio: isVertical ? '9 / 16' : '16 / 9',
              borderRadius: isVertical ? '14px' : '0',
              objectFit: 'contain',
              backgroundColor: '#000',
            }}
          />
        </div>

        {/* Details & Deliverables */}
        <div
          style={{
            padding: 'clamp(22px, 3vw, 32px)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
            gap: '26px',
          }}
        >
          <div>
            <h3
              id="project-modal-title"
              className="display-regular"
              style={{ margin: 0, fontSize: 'clamp(30px, 3.6vw, 44px)', lineHeight: 0.95 }}
            >
              {project.title}
            </h3>
            <p style={{ marginTop: '12px', fontSize: '15.5px', color: 'var(--ink-muted)', lineHeight: 1.6 }}>
              {project.briefNotes}
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '16px',
              padding: '18px',
              borderRadius: '18px',
              backgroundColor: 'var(--bg-cream-soft)',
              border: '1px solid var(--line)',
            }}
          >
            <div>
              <div className="mono-label" style={{ fontSize: '10.5px', color: 'var(--ink-soft)' }}>
                Scope &amp; Deliverables
              </div>
              <ul
                style={{
                  listStyle: 'none',
                  padding: 0,
                  margin: '10px 0 0',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  fontSize: '14px',
                  fontWeight: 500,
                }}
              >
                {project.deliverables.map((item) => (
                  <li key={item}>✦ {item}</li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              className="btn-pill btn-pill--primary"
              onClick={() => {
                onClose();
                onStartSimilar(project.category);
              }}
              style={{ width: '100%' }}
            >
              <span>Create Something Similar</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </button>
            {onOpenCaseStudy && (
              <a
                href={project.path}
                className="btn-pill btn-pill--ghost"
                style={{ width: '100%', padding: '10px 18px', fontSize: '13px' }}
                onClick={(e) => {
                  e.preventDefault();
                  onOpenCaseStudy(project.path);
                }}
              >
                <span>Read Case Study</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 22px',
            borderTop: '1px solid var(--line)',
            backgroundColor: 'var(--bg-cream-accent)',
          }}
        >
          <button
            type="button"
            className="btn-pill btn-pill--ghost"
            onClick={onPrev}
            style={{ padding: '8px 16px', fontSize: '13px' }}
          >
            <ArrowLeft size={15} />
            <span>Previous</span>
          </button>
          <button
            type="button"
            className="btn-pill btn-pill--ghost"
            onClick={onNext}
            style={{ padding: '8px 16px', fontSize: '13px' }}
          >
            <span>Next</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};
