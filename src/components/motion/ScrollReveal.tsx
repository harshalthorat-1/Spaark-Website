import React, { useEffect, useRef, useState } from 'react';

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  y?: number;
  bidirectional?: boolean;
  style?: React.CSSProperties;
}

/**
 * Crawler & SSR-safe scroll-triggered entrance.
 * Renders visibly by default without JS (`html.has-js` gates initial hidden offset).
 */
export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  className = '',
  delayMs = 0,
  y = 32,
  bidirectional = true,
  style,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setInView(true);
            if (!bidirectional) observer.unobserve(el);
          } else if (bidirectional) {
            setInView(false);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -5% 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [bidirectional]);

  return (
    <div
      ref={ref}
      className={`scroll-reveal ${inView ? 'is-in' : ''} ${className}`.trim()}
      style={
        {
          ...style,
          '--sr-delay': `${delayMs}ms`,
          '--sr-y': `${y}px`,
        } as React.CSSProperties
      }
    >
      {children}
    </div>
  );
};
