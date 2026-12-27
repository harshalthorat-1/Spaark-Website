import React, { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import './TestimonialsShowcase.css';

interface ClientStory {
  id: string;
  author: string;
  role: string;
  service: string;
  quote: string;
  initials: string;
  accent: string;
  previewHeadline: string;
  previewSub: string;
}

const CLIENT_STORIES: ClientStory[] = [
  {
    id: 'buzzscript',
    author: 'Buzzscript',
    role: 'Social Media Manager · Multi-Brand',
    service: 'Multi-Brand Video Editing',
    quote:
      '“Working with SPAARK makes managing Mateya, TidyBlueprints, and Butterscotch effortless — they adapt cleanly to every brand’s pacing and visual voice.”',
    initials: 'BS',
    accent: '#22C55E',
    previewHeadline: 'Multi-brand reels delivered weekly',
    previewSub: 'Mateya · TidyBlueprints · Butterscotch',
  },
  {
    id: 'techsummit',
    author: 'TechSummit Trainers',
    role: 'Engineering Coaching · Pune',
    service: 'Content Ideas & Editing',
    quote:
      '“SPAARK helped shape our content ideas from scratch and turn engineering concepts into clear, engaging edits that Pune students genuinely watch end to end.”',
    initials: 'TS',
    accent: '#3B82F6',
    previewHeadline: 'Concept-to-cut educational content',
    previewSub: 'Scripting + Motion + Reels',
  },
  {
    id: 'beep',
    author: 'Beep Career',
    role: 'Skills & Certification Platform',
    service: 'Social Page Reels & Edits',
    quote:
      '“Every reel SPAARK edits for our page holds attention from frame one — crisp captions, sharp audio rhythm, and reliable 48–72h turnaround.”',
    initials: 'BC',
    accent: '#16CAFD',
    previewHeadline: 'High-retention vertical editing',
    previewSub: '9:16 Reels · Hook Optimization',
  },
  {
    id: 'roshni',
    author: 'Roshni Kapoor',
    role: 'Actor & Creator · 5M+ Instagram',
    service: 'Instagram Reels Editing',
    quote:
      '“SPAARK understands timing and screen presence. Their edits keep my Instagram reels expressive, clean, and ready for millions of views.”',
    initials: 'RK',
    accent: '#FF2E93',
    previewHeadline: 'Expressive creator post-production',
    previewSub: '5M+ Instagram Creator Scale',
  },
  {
    id: 'shivoham',
    author: 'Shivoham',
    role: 'Spiritual Storytelling Page',
    service: 'AI-Assisted Story Editing',
    quote:
      '“They pair calm atmospheric AI visuals with seamless narrative cutting that brings every spiritual story vividly to life.”',
    initials: 'SH',
    accent: '#A855F7',
    previewHeadline: 'Atmospheric AI visual storytelling',
    previewSub: 'Soundscapes · Visual Synthesis',
  },
];

export const TestimonialsShowcase: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % CLIENT_STORIES.length);
      setTick((t) => t + 1);
    }, 6800);
    return () => window.clearInterval(timer);
  }, []);

  const current = CLIENT_STORIES[activeIdx];
  const words = current.quote.split(' ');

  return (
    <section
      id="feedback"
      className="testi-showcase"
      aria-labelledby="testimonials-heading"
    >
      <div className="testi-showcase__dots" aria-hidden="true" />

      <div className="wrap testi-showcase__wrap">
        <div className="testi-showcase__head">
          <span className="mono-label">Client stories</span>
          <h2 id="testimonials-heading" className="testi-showcase__heading">
            What our clients say
          </h2>
        </div>

        <div className="testi-card">
          {/* Left Preview Card (click to cycle next story) */}
          <button
            type="button"
            className="testi-preview"
            onClick={() => {
              setActiveIdx((prev) => (prev + 1) % CLIENT_STORIES.length);
              setTick((t) => t + 1);
            }}
            aria-label={`Next client recommendation (currently ${current.author})`}
          >
            <span
              className="testi-preview__badge mono-label"
              style={{ borderColor: current.accent }}
            >
              {current.service}
            </span>
            <h3 className="testi-preview__title">{current.previewHeadline}</h3>
            <p className="testi-preview__sub">{current.previewSub}</p>
            <span className="testi-preview__next">
              <span>Next story</span>
              <ChevronRight size={14} aria-hidden="true" />
            </span>
          </button>

          {/* Right Blur-to-Sharp Quote Reveal */}
          <div className="testi-quote-col">
            <blockquote key={`${current.id}-${tick}`} className="testi-quote">
              {words.map((word, idx) => (
                <span
                  key={`${current.id}-${idx}`}
                  className="testi-word"
                  style={{ '--wi': idx } as React.CSSProperties}
                >
                  {word}{' '}
                </span>
              ))}
            </blockquote>

            <div className="testi-author">
              <span
                className="testi-avatar"
                style={{ backgroundColor: current.accent }}
                aria-hidden="true"
              >
                {current.initials}
              </span>
              <div>
                <div className="testi-author__name">{current.author}</div>
                <div className="testi-author__role">{current.role}</div>
              </div>
            </div>
          </div>
        </div>

        {/* 5-Segment Horizontal Progress Tablist matching reference */}
        <div
          className="testi-tabs"
          role="tablist"
          aria-label="Choose a client recommendation"
        >
          {CLIENT_STORIES.map((story, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={`${story.id}-${active ? tick : 'idle'}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={story.author}
                className={`testi-tab ${active ? 'is-active' : ''}`}
                onClick={() => {
                  setActiveIdx(idx);
                  setTick((t) => t + 1);
                }}
              >
                <span className="testi-tab__fill" />
                <span className="testi-tab__label">{story.author}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
