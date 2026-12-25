import React, { useEffect, useRef } from 'react';
import { ArrowUpRight, Play } from 'lucide-react';
import { MagneticButton } from './motion/MagneticButton';
import { ensureGsapPlugins, prefersReducedMotion } from './motion/gsapSetup';
import { SpaarkScallopBadge, WavyRibbonBanner } from './HuggoElements';
import './Hero.css';

interface HeroProps {
  onExploreWork: () => void;
  onWatchShowreel: () => void;
}

const HEADLINE_LINES = [
  { text: 'VIDEO', accent: false },
  { text: 'CREATIVE', accent: true },
  { text: '& MOTION', accent: false },
];

export const Hero: React.FC<HeroProps> = ({ onExploreWork, onWatchShowreel }) => {
  const heroRef = useRef<HTMLElement>(null);
  const preRef = useRef<HTMLDivElement>(null);
  const doodlesRef = useRef<HTMLDivElement>(null);

  // Huggo-inspired preloader arcs + squash-and-stretch letter entrance + pointer jiggle + drag-to-tape
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const { gsap } = ensureGsapPlugins();
    const reduced = prefersReducedMotion();
    const cleanups: (() => void)[] = [];

    const ctx = gsap.context(() => {
      const pre = preRef.current;
      const letters = Array.from(hero.querySelectorAll('.hero__char')) as HTMLElement[];

      if (!reduced) {
        gsap.set(letters, { opacity: 0, transformOrigin: '50% 100%' });
        gsap.set('.hero__kw', { opacity: 0, y: 14 });
        gsap.set('.hero__kicker-badge', { scale: 0, rotation: -140 });
        gsap.set(['.hero__lead', '.hero__actions', '.hero__sticker-note', '.hero__cue'], {
          opacity: 0,
          y: 14,
        });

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

        tl.to('.hero__kw', { opacity: 1, y: 0, duration: 0.45, ease: 'back.out(2)', stagger: 0.1 }, t0)
          .to(
            '.hero__kicker-badge',
            { scale: 1, rotation: -8, duration: 0.7, ease: 'back.out(2.2)' },
            t0 + 0.08
          );

        const order = gsap.utils.shuffle(letters.slice());
        order.forEach((el, i) => {
          const at = t0 + 0.18 + i * 0.036;
          tl.fromTo(
            el,
            { opacity: 0, scaleX: 1.45, scaleY: 0.16, y: 42 },
            { opacity: 1, scaleX: 0.82, scaleY: 1.24, y: -32, duration: 0.18, ease: 'power2.out' },
            at
          )
            .to(el, { scaleX: 1.18, scaleY: 0.84, y: 0, duration: 0.12, ease: 'power2.in' }, at + 0.18)
            .to(el, { scaleX: 1, scaleY: 1, duration: 0.6, ease: 'elastic.out(1, 0.34)' }, at + 0.3);
        });

        tl.to(
          ['.hero__lead', '.hero__actions', '.hero__sticker-note', '.hero__cue'],
          { opacity: 1, y: 0, duration: 0.55, stagger: 0.08, ease: 'power2.out' },
          t0 + 0.72
        );

        // Elastic letter jiggle on pointer hover
        if (window.matchMedia('(pointer: fine)').matches) {
          const onOver = (e: Event) => {
            const ch = (e.target as HTMLElement).closest('.hero__char');
            if (!ch || tl.isActive()) return;
            gsap.fromTo(
              ch,
              { scaleX: 1.24, scaleY: 0.74 },
              { scaleX: 1, scaleY: 1, duration: 0.75, ease: 'elastic.out(1, 0.3)', overwrite: 'auto' }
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

        <div className="container hero__center">
          <p className="hero__kicker">
            <span className="hero__kw">We&apos;re</span>
            <span className="hero__kicker-badge">
              <SpaarkScallopBadge sub="STUDIO" />
            </span>
            <span className="hero__kw">here for</span>
          </p>

          <h1 className="hero__title">
            <span className="sr-only">
              Video Creative &amp; Motion Agency — SPAARK Studio Pune
            </span>
            {HEADLINE_LINES.map((line) => (
              <span
                key={line.text}
                className={`hero__line ${line.accent ? 'hero__line--accent' : ''}`}
                aria-hidden="true"
              >
                {Array.from(line.text).map((ch, idx) =>
                  ch === ' ' ? (
                    <span key={idx} className="hero__space" />
                  ) : (
                    <span key={idx} className="hero__char">
                      {ch}
                    </span>
                  )
                )}
              </span>
            ))}
          </h1>

          <p className="hero__lead">
            We turn ideas into visual experiences through thoughtful editing, bold motion, and stories people love watching.
          </p>

          <div className="hero__actions">
            <MagneticButton
              className="btn-pill btn-pill--primary"
              data-cursor="EXPLORE"
              onClick={onExploreWork}
            >
              <span>Explore Our Work</span>
              <ArrowUpRight size={17} aria-hidden="true" />
            </MagneticButton>

            <MagneticButton
              className="btn-pill btn-pill--ghost"
              data-cursor="PLAY"
              onClick={onWatchShowreel}
            >
              <span className="hero__play-badge" aria-hidden="true">
                <Play size={11} fill="currentColor" style={{ marginLeft: '1px' }} />
              </span>
              <span>Watch Showreel</span>
            </MagneticButton>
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
