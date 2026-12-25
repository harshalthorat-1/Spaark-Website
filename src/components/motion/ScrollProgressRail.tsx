import React, { useEffect, useRef } from 'react';
import { ensureGsapPlugins, prefersReducedMotion } from './gsapSetup';

/**
 * Subtle scroll-triggered progress bar along the top viewport edge.
 */
export const ScrollProgressRail: React.FC = () => {
  const fillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fill = fillRef.current;
    if (!fill) return;

    if (prefersReducedMotion()) {
      fill.style.transform = 'scaleX(0)';
      return;
    }

    const { gsap, ScrollTrigger } = ensureGsapPlugins();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        fill,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.25,
          },
        }
      );
    });

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, []);

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 95,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          height: '3px',
          width: '100%',
          backgroundColor: 'rgba(16, 26, 20, 0.08)',
        }}
      >
        <div
          ref={fillRef}
          style={{
            height: '100%',
            width: '100%',
            transformOrigin: 'left center',
            transform: 'scaleX(0)',
            background: 'linear-gradient(90deg, var(--green) 0%, var(--lime) 100%)',
            willChange: 'transform',
          }}
        />
      </div>
    </div>
  );
};
