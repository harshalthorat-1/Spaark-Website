import React, { useEffect, useState } from 'react';
import { Pause, Play, Sparkles, Volume2, VolumeX, X } from 'lucide-react';

interface ShowreelModalProps {
  open: boolean;
  onClose: () => void;
  onBookCall: () => void;
}

const CHAPTERS = [
  { id: '01', title: 'Rhythmic Brand Edits', duration: '00:00 — 00:14', accent: '#c8eb6a' },
  { id: '02', title: 'Kinetic Type & 2D Motion', duration: '00:14 — 00:28', accent: '#d8cff8' },
  { id: '03', title: 'Social Story & Reels', duration: '00:28 — 00:42', accent: '#f2bfa4' },
  { id: '04', title: 'Set Production & Grading', duration: '00:42 — 00:56', accent: '#f3f0d0' },
];

export const ShowreelModal: React.FC<ShowreelModalProps> = ({ open, onClose, onBookCall }) => {
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [activeChapter, setActiveChapter] = useState(0);
  const [progress, setProgress] = useState(14);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === ' ') {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !playing) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        const next = prev >= 100 ? 0 : prev + 0.7;
        setActiveChapter(Math.min(3, Math.floor((next / 100) * 4)));
        return next;
      });
    }, 90);
    return () => window.clearInterval(timer);
  }, [open, playing]);

  if (!open) return null;

  const chapter = CHAPTERS[activeChapter];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="showreel-modal-title"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 120,
        backgroundColor: 'rgba(16, 26, 20, 0.82)',
        backdropFilter: 'blur(12px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(16px, 3vw, 32px)',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '940px',
          backgroundColor: '#132018',
          color: 'var(--bg-cream)',
          borderRadius: '24px',
          border: '1px solid rgba(243, 240, 208, 0.16)',
          overflow: 'hidden',
          boxShadow: '0 32px 90px rgba(0, 0, 0, 0.5)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 22px',
            borderBottom: '1px solid rgba(243, 240, 208, 0.12)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Sparkles size={16} color="#c8eb6a" aria-hidden="true" />
            <span id="showreel-modal-title" className="mono-label">
              SPAARK STUDIO SHOWREEL — REEL CUT PREVIEW
            </span>
          </div>
          <button
            type="button"
            aria-label="Close showreel player"
            onClick={onClose}
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '999px',
              border: '1px solid rgba(243, 240, 208, 0.25)',
              background: 'transparent',
              color: 'var(--bg-cream)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Simulated interactive reel stage — ready to swap with a master showreel <video> */}
        <div
          style={{
            position: 'relative',
            aspectRatio: '16 / 9',
            background:
              'radial-gradient(circle at 20% 25%, rgba(56,118,94,0.45), transparent 55%), #0c1510',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: 'clamp(18px, 3vw, 32px)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              zIndex: 2,
            }}
          >
            <span
              className="mono-label"
              style={{
                padding: '5px 10px',
                borderRadius: '999px',
                backgroundColor: 'rgba(243,240,208,0.1)',
                color: chapter.accent,
              }}
            >
              CH.{chapter.id} · {chapter.duration}
            </span>
            <span className="mono-label" style={{ opacity: 0.72 }}>
              24FPS · MASTER SLOT
            </span>
          </div>

          <div style={{ textAlign: 'center', zIndex: 2 }}>
            <div
              className="display-rotalic"
              style={{
                fontSize: 'clamp(36px, 6vw, 74px)',
                lineHeight: 0.95,
                color: chapter.accent,
                transition: 'color 400ms ease',
              }}
            >
              {chapter.title}
            </div>
            <p
              style={{
                marginTop: '12px',
                fontSize: '14px',
                color: 'rgba(243, 240, 208, 0.74)',
                maxWidth: '460px',
                marginInline: 'auto',
              }}
            >
              Interactive studio reel preview slot. Drop in your master{' '}
              <code style={{ color: '#c8eb6a' }}>showreel.mp4</code> asset when ready.
            </p>
          </div>

          {/* Animated kinetic frame corners */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: '16px',
              border: '1px dashed rgba(243, 240, 208, 0.16)',
              borderRadius: '14px',
              pointerEvents: 'none',
            }}
          />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', zIndex: 2 }}>
            {/* Interactive Scrub Bar */}
            <div
              role="slider"
              aria-label="Showreel playback timeline"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress)}
              tabIndex={0}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const pct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
                setProgress(pct);
                setActiveChapter(Math.min(3, Math.floor((pct / 100) * 4)));
              }}
              style={{
                height: '8px',
                borderRadius: '999px',
                backgroundColor: 'rgba(243, 240, 208, 0.16)',
                cursor: 'pointer',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${progress}%`,
                  height: '100%',
                  backgroundColor: chapter.accent,
                  transition: 'width 90ms linear, background-color 300ms ease',
                }}
              />
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="btn-pill"
                  style={{
                    padding: '8px 16px',
                    fontSize: '13px',
                    backgroundColor: 'var(--bg-cream)',
                    color: 'var(--ink)',
                  }}
                >
                  {playing ? <Pause size={14} /> : <Play size={14} />}
                  <span>{playing ? 'Pause' : 'Play'}</span>
                </button>
                <button
                  type="button"
                  aria-label={muted ? 'Unmute preview' : 'Mute preview'}
                  onClick={() => setMuted((m) => !m)}
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '999px',
                    border: '1px solid rgba(243,240,208,0.28)',
                    background: 'transparent',
                    color: 'var(--bg-cream)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBookCall();
                }}
                className="btn-pill"
                style={{
                  padding: '8px 18px',
                  fontSize: '13px',
                  backgroundColor: '#c8eb6a',
                  color: '#101a14',
                }}
              >
                Start a Project Like This
              </button>
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
            gap: '8px',
            padding: '14px 20px',
            backgroundColor: '#0f1a14',
          }}
        >
          {CHAPTERS.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setActiveChapter(idx);
                setProgress(idx * 25 + 4);
              }}
              style={{
                textAlign: 'left',
                padding: '10px 12px',
                borderRadius: '12px',
                border:
                  idx === activeChapter
                    ? `1px solid ${c.accent}`
                    : '1px solid rgba(243,240,208,0.1)',
                backgroundColor:
                  idx === activeChapter ? 'rgba(243,240,208,0.08)' : 'transparent',
                color: 'var(--bg-cream)',
                cursor: 'pointer',
              }}
            >
              <div className="mono-label" style={{ fontSize: '10px', color: c.accent }}>
                {c.id} · {c.duration}
              </div>
              <div style={{ fontSize: '13px', fontWeight: 600, marginTop: '3px' }}>
                {c.title}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
