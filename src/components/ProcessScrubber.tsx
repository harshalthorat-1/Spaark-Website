import React, { useEffect, useRef, useState } from 'react';
import './ProcessScrubber.css';

interface StepSpec {
  num: number;
  shortTitle: string;
  headline: string;
  detail: string;
}

const PROCESS_STEPS: StepSpec[] = [
  {
    num: 1,
    shortTitle: 'Raw footage & brief',
    headline: 'Client sends raw footage',
    detail:
      'You share your unedited clips, product shots, reference links, or a quick voice brief via Drive, Frame.io, or WhatsApp.',
  },
  {
    num: 2,
    shortTitle: 'Analyze & hook cut',
    headline: 'Watch every take & spot hooks',
    detail:
      'We analyze all footage, isolate the strongest opening 3 seconds, and structure a crisp story pacing map.',
  },
  {
    num: 3,
    shortTitle: 'Edit & 2D motion',
    headline: 'Tight cut, motion & clean graphics',
    detail:
      'We lock the timeline cut and craft custom 2D motion graphics, kinetic typography, and seamless visual transitions.',
  },
  {
    num: 4,
    shortTitle: 'Color & sound mix',
    headline: 'Color grade & tactile audio',
    detail:
      'Clean brand color grading paired with balanced voice clarity, risers, whooshes, and music synced to the beat.',
  },
  {
    num: 5,
    shortTitle: 'Share & client happy',
    headline: 'Review link, fast polish & launch',
    detail:
      'We share the cut for quick feedback, wrap final tweaks smoothly, and deliver 9:16 Reels & 16:9 masters you love.',
  },
];

export const ProcessScrubber: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [manualLock, setManualLock] = useState(false);

  // Sync step progression gently on vertical scroll unless manually pinned
  useEffect(() => {
    const onScroll = () => {
      if (manualLock) return;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const viewCenter = window.innerHeight * 0.5;
      if (rect.top > viewCenter || rect.bottom < viewCenter) return;
      const norm = Math.max(0, Math.min(0.999, (viewCenter - rect.top) / rect.height));
      const idx = Math.min(PROCESS_STEPS.length - 1, Math.floor(norm * PROCESS_STEPS.length));
      setActiveIdx(idx);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [manualLock]);

  const current = PROCESS_STEPS[activeIdx];

  return (
    <section
      ref={sectionRef}
      id="process"
      className="proc-section wrap"
      aria-labelledby="process-heading"
    >
      <div className="proc-section__head">
        <h2 id="process-heading" className="proc-section__title">
          <strong>5 steps</strong>{' '}
          <span className="proc-section__muted">from raw clips to happy launch</span>
        </h2>
      </div>

      {/* Ruler Timeline Scrubber Bar matching the reference */}
      <div className="proc-ruler-wrap">
        <div className="proc-ruler" role="tablist" aria-label="Production workflow steps">
          {PROCESS_STEPS.map((step, idx) => {
            const active = idx === activeIdx;
            return (
              <React.Fragment key={step.num}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`proc-step-pill ${active ? 'is-active' : ''}`}
                  onClick={() => {
                    setManualLock(true);
                    setActiveIdx(idx);
                  }}
                >
                  <span className="proc-step-num">{step.num}</span>
                  {active && <span className="proc-step-label">{step.shortTitle}</span>}
                </button>
                {idx < PROCESS_STEPS.length - 1 && (
                  <div className="proc-ticks" aria-hidden="true">
                    {Array.from({ length: 8 }).map((_, tIdx) => (
                      <i
                        key={tIdx}
                        className={`proc-tick ${idx < activeIdx ? 'is-passed' : ''}`}
                      />
                    ))}
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Split Card: Step copy left + Wireframe SVG Blueprint right */}
      <div className="proc-card">
        <div className="proc-card__left">
          <span className="proc-card__badge">{current.num}</span>
          <div className="proc-card__text">
            <h3 className="proc-card__headline">{current.headline}</h3>
            <p className="proc-card__detail">{current.detail}</p>
          </div>
        </div>

        <div className="proc-card__right" aria-hidden="true">
          <svg key={current.num} className="proc-wireframe" viewBox="0 0 540 310" fill="none">
            {/* Wireframe 3D Studio Planes echoing the reference wireframe blueprint */}
            <rect
              className="wf-draw"
              x="36"
              y="52"
              width="210"
              height="184"
              rx="18"
              stroke="#4C4D61"
              strokeWidth="1.6"
              fill="#F8F9FB"
            />
            <rect
              className="wf-draw"
              x="54"
              y="70"
              width="174"
              height="112"
              rx="10"
              stroke="#70728F"
              strokeWidth="1.2"
              fill="#FFFFFF"
            />
            {/* Timeline tracks */}
            <rect x="54" y="194" width="84" height="10" rx="5" stroke="#4C4D61" strokeWidth="1.3" />
            <rect x="144" y="194" width="52" height="10" rx="5" fill="#16CAFD" fillOpacity="0.35" stroke="#4C4D61" strokeWidth="1.3" />
            <rect x="54" y="212" width="128" height="10" rx="5" fill="#34D1A4" fillOpacity="0.35" stroke="#4C4D61" strokeWidth="1.3" />

            {/* Perspective exploded UI layers */}
            <path
              className="wf-draw"
              d="M276 62 L386 44 L386 248 L276 232 Z"
              stroke="#4C4D61"
              strokeWidth="1.6"
              fill="#FFFFFF"
            />
            <path
              className="wf-draw"
              d="M352 54 L468 38 L468 258 L352 242 Z"
              stroke="#4C4D61"
              strokeWidth="1.6"
              fill="#F4F5F8"
            />
            <ellipse
              className="wf-draw"
              cx="412"
              cy="148"
              rx="34"
              ry="42"
              stroke="#1E1F28"
              strokeWidth="2.2"
              fill="#FFFFFF"
            />
            <polygon
              points="404,132 428,148 404,164"
              fill={current.num === 5 ? '#22C55E' : '#4C4D61'}
            />

            {/* Dotted projection lines */}
            <path
              d="M246 52 L352 54 M246 236 L352 242 M468 38 L508 66 M468 258 L508 228"
              stroke="#8788A1"
              strokeWidth="1.2"
              strokeDasharray="3 4"
            />

            {/* Step pill overlay */}
            <rect
              x="76"
              y="108"
              width="130"
              height="34"
              rx="17"
              fill="#16161A"
            />
            <text
              x="141"
              y="129"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="11.5"
              fontFamily="DM Mono, monospace"
            >
              STEP 0{current.num} / 05
            </text>
          </svg>
        </div>
      </div>
    </section>
  );
};
