import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, BriefcaseBusiness, Mail, RotateCcw, Sparkles, Video } from 'lucide-react';
import { HeroRibbonsCanvas, type HeroRibbonsHandle } from './HeroRibbonsCanvas';
import './ShowcaseIntro.css';

interface ShowcaseIntroProps {
  onStartProject: () => void;
  onExploreWork: () => void;
}

const WORD_TITLE_LINE_1 = ['Video', 'creative'];
const WORD_TITLE_LINE_2 = ['&', 'motion', 'agency.'];

export const ShowcaseIntro: React.FC<ShowcaseIntroProps> = ({
  onStartProject,
  onExploreWork,
}) => {
  const introWrapRef = useRef<HTMLDivElement>(null);
  const ribbonsRef = useRef<HeroRibbonsHandle>(null);
  const scrollProgressRef = useRef<number>(0);

  const [replayEpoch, setReplayEpoch] = useState(0);
  const [aboutVisible, setAboutVisible] = useState(false);

  useEffect(() => {
    const updateScroll = () => {
      const wrap = introWrapRef.current;
      if (!wrap) return;
      const rect = wrap.getBoundingClientRect();
      const maxTravel = Math.max(1, wrap.offsetHeight - window.innerHeight);
      const traveled = Math.max(0, -rect.top);
      const p = Math.min(1, Math.max(0, traveled / maxTravel));
      scrollProgressRef.current = p;

      wrap.style.setProperty('--intro-p', p.toFixed(4));
      if (p > 0.36) {
        setAboutVisible(true);
      }
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll);
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  const handleReplay = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    ribbonsRef.current?.replay();
    setReplayEpoch((n) => n + 1);
  };

  return (
    <div ref={introWrapRef} id="home" className="intro-pin">
      {/* Sticky Pinned Track with 3D Ribbons + Center Editorial Hero */}
      <div className="intro-pin-track">
        <section className="intro-stage" aria-label="SPAARK Creative & Motion Studio">
        <HeroRibbonsCanvas ref={ribbonsRef} scrollProgressRef={scrollProgressRef} />

        {/* Soft center gradient mask to guarantee crisp contrast */}
        <div className="intro-center-fog" aria-hidden="true" />

        <div key={replayEpoch} className="intro-center">
          {/* Circular Studio Mark */}
          <div className="intro-avatar" aria-hidden="true">
            <Sparkles size={26} />
          </div>

          {/* Availability & Studio Brand Pill */}
          <div className="intro-status">
            <span className="intro-brand">spaark.studio</span>
            <span className="intro-badge">
              <span className="intro-lamp" aria-hidden="true" />
              Available for projects
            </span>
          </div>

          {/* Oversized Blur-In Heading matching reference rhythm */}
          <h1 className="intro-h1">
            <span className="intro-h1-row">
              {WORD_TITLE_LINE_1.map((word, idx) => (
                <span
                  key={word}
                  className={`intro-word ${word === 'creative' ? 'is-italic-accent' : ''}`}
                  style={{ '--wi': idx } as React.CSSProperties}
                >
                  {word}
                </span>
              ))}
            </span>
            <span className="intro-h1-row">
              {WORD_TITLE_LINE_2.map((word, idx) => (
                <span
                  key={word}
                  className="intro-word"
                  style={{ '--wi': idx + WORD_TITLE_LINE_1.length } as React.CSSProperties}
                >
                  {word}
                </span>
              ))}
            </span>
          </h1>

          {/* Action Pills */}
          <div className="intro-ctas">
            <button
              type="button"
              className="btn-pill btn-pill--dark intro-cta-book"
              onClick={onStartProject}
            >
              <span className="intro-cam-icon" aria-hidden="true">
                <Video size={14} />
              </span>
              <span>Book a project</span>
            </button>

            <button
              type="button"
              className="btn-pill btn-pill--ghost intro-cta-explore"
              onClick={onExploreWork}
            >
              <span>Explore work</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>

          {/* Mono caption + Requested Animation Replay Trigger */}
          <div className="intro-meta-row">
            <span className="mono-label intro-since">Pune · Video Editing, Motion &amp; Shoots</span>
            <button
              type="button"
              className="intro-replay-btn"
              onClick={handleReplay}
              title="Replay entrance animation"
              aria-label="Replay entrance animation"
            >
              <RotateCcw size={12} aria-hidden="true" />
              <span>Replay animation</span>
            </button>
          </div>
        </div>
      </section>
      </div>

      {/* Editorial Statement Rising Below the Ribbons (#about) */}
      <section
        id="about"
        className={`about-editorial wrap ${aboutVisible ? 'is-revealed' : ''}`}
        aria-labelledby="about-editorial-heading"
      >
        <div className="about-editorial__inner">
          <h2 id="about-editorial-heading" className="about-editorial__copy">
            We&apos;re an independent Pune studio crafting{' '}
            <span className="doodle-wrap doodle-wrap--oval">
              video editing
              <svg className="doodle-svg doodle-svg--oval" viewBox="0 0 210 56" fill="none" aria-hidden="true">
                <path
                  d="M 14 29 C 12 10, 195 6, 198 28 C 201 49, 18 51, 14 31"
                  stroke="var(--color-doodle-cyan)"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            , bold 2D motion graphics, and commercial films for creators &amp; brands. Fast pacing, clean story cuts, and custom visuals built to move audiences.{' '}
            <a
              href="#inquiry"
              className="doodle-wrap doodle-wrap--underline"
              onClick={(e) => {
                e.preventDefault();
                onStartProject();
              }}
            >
              Let&apos;s connect.
              <svg className="doodle-svg doodle-svg--underline" viewBox="0 0 180 18" fill="none" aria-hidden="true">
                <path
                  d="M 4 11 Q 88 4, 174 9"
                  stroke="var(--color-mint)"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </svg>
            </a>
          </h2>

          {/* Compact White Social + Work-With-Us Floating Pill Dock */}
          <div className="social-pill-dock" aria-label="Join and follow SPAARK">
            <a
              href="https://www.instagram.com/spaark.agcy/"
              target="_blank"
              rel="noopener noreferrer"
              className="social-sq-btn"
              title="Instagram @spaark.agcy"
              aria-label="SPAARK Instagram (@spaark.agcy)"
            >
              <img src="/icons/instagram-3d.png" alt="SPAARK Instagram icon" loading="lazy" />
            </a>
            <a
              href="https://discord.gg/bXrQeCGx4"
              target="_blank"
              rel="noopener noreferrer"
              className="social-sq-btn"
              title="Discord Community"
              aria-label="SPAARK Discord Community"
            >
              <img src="/icons/discord-3d.png" alt="SPAARK Discord icon" loading="lazy" />
            </a>
            <a
              href="mailto:sparkagency.in@gmail.com"
              className="social-sq-btn"
              title="sparkagency.in@gmail.com"
              aria-label="Email SPAARK"
            >
              <Mail size={19} aria-hidden="true" />
            </a>
            <a
              href="https://docs.google.com/forms/d/e/1FAIpQLSfqxh9ruuLcfazd7EEQU3vzxmif_waJOnVev25BStW3f2H9Kw/viewform"
              target="_blank"
              rel="noopener noreferrer"
              className="social-work-btn"
              title="Work with us — Google Form"
            >
              <BriefcaseBusiness size={15} aria-hidden="true" />
              <span>Work with us</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
