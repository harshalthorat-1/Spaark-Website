import React, { useEffect, useRef, useState } from 'react';

interface BlurInTextProps {
  text: string;
  className?: string;
  delayMs?: number;
  staggerMs?: number;
  durationMs?: number;
  yOffsetPx?: number;
  as?: 'span' | 'div' | 'p';
}

/**
 * Character-by-character Blur In reveal matching specification:
 * Initial blur 12px, opacity 0, scale 1.1 -> blur 0, opacity 1, scale 1
 * Duration 0.8s, character stagger 0.05s. Runs once on mount.
 */
export const BlurInText: React.FC<BlurInTextProps> = ({
  text,
  className = '',
  delayMs = 0,
  staggerMs = 50,
  durationMs = 800,
  yOffsetPx = 0,
  as: Tag = 'span',
}) => {
  const words = text.split(' ');
  let charIndex = 0;

  return (
    <Tag className={className} aria-label={text}>
      {words.map((word, wIdx) => {
        const letters = Array.from(word);
        return (
          <span
            key={`${word}-${wIdx}`}
            aria-hidden="true"
            style={{ display: 'inline-block', whiteSpace: 'nowrap' }}
          >
            {letters.map((char, cIdx) => {
              const currentDelay = delayMs + charIndex * staggerMs;
              charIndex += 1;
              return (
                <span
                  key={`${wIdx}-${cIdx}`}
                  style={
                    {
                      display: 'inline-block',
                      opacity: 0,
                      animation: `spaark-blur-in ${durationMs}ms cubic-bezier(0.16, 1, 0.3, 1) ${currentDelay}ms forwards`,
                      '--blur-y-start': `${yOffsetPx}px`,
                      willChange: 'transform, opacity, filter',
                    } as React.CSSProperties
                  }
                >
                  {char}
                </span>
              );
            })}
            {wIdx < words.length - 1 ? (
              <span style={{ display: 'inline-block', width: '0.28em' }}>&nbsp;</span>
            ) : null}
          </span>
        );
      })}
    </Tag>
  );
};

interface FadeInTextProps {
  text: string;
  className?: string;
  delayMs?: number;
  staggerMs?: number;
  durationMs?: number;
  yOffsetPx?: number;
  by?: 'char' | 'word';
}

/**
 * Fade In reveal matching specification:
 * Opacity 0 -> 1, Duration 0.8s, Character stagger 0.05s (or word mode for longer paragraphs).
 */
export const FadeInText: React.FC<FadeInTextProps> = ({
  text,
  className = '',
  delayMs = 0,
  staggerMs = 50,
  durationMs = 800,
  yOffsetPx = 10,
  by = 'char',
}) => {
  if (by === 'word') {
    const words = text.split(' ');
    return (
      <span className={className} aria-label={text}>
        {words.map((word, idx) => (
          <span
            key={`${word}-${idx}`}
            aria-hidden="true"
            style={
              {
                display: 'inline-block',
                opacity: 0,
                marginRight: idx < words.length - 1 ? '0.27em' : 0,
                animation: `spaark-fade-in ${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1) ${
                  delayMs + idx * staggerMs
                }ms forwards`,
                '--fade-y-start': `${yOffsetPx}px`,
              } as React.CSSProperties
            }
          >
            {word}
          </span>
        ))}
      </span>
    );
  }

  const words = text.split(' ');
  let charIndex = 0;

  return (
    <span className={className} aria-label={text}>
      {words.map((word, wIdx) => (
        <span
          key={`${word}-${wIdx}`}
          aria-hidden="true"
          style={{ display: 'inline-block', whiteSpace: 'nowrap' }}
        >
          {Array.from(word).map((char, cIdx) => {
            const delay = delayMs + charIndex * staggerMs;
            charIndex += 1;
            return (
              <span
                key={`${wIdx}-${cIdx}`}
                style={
                  {
                    display: 'inline-block',
                    opacity: 0,
                    animation: `spaark-fade-in ${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms forwards`,
                    '--fade-y-start': `${yOffsetPx}px`,
                  } as React.CSSProperties
                }
              >
                {char}
              </span>
            );
          })}
          {wIdx < words.length - 1 ? (
            <span style={{ display: 'inline-block', width: '0.27em' }}>&nbsp;</span>
          ) : null}
        </span>
      ))}
    </span>
  );
};

interface MaskedRevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  direction?: 'up' | 'down';
  bidirectional?: boolean;
}

/**
 * OVRA-inspired masked vertical strip reveal.
 * Reveals content cleanly through an overflow-clipped mask, optionally reversing when scrolled back out.
 */
export const MaskedReveal: React.FC<MaskedRevealProps> = ({
  children,
  className = '',
  delayMs = 0,
  direction = 'up',
  bidirectional = true,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            if (!bidirectional) observer.unobserve(el);
          } else if (bidirectional) {
            setVisible(false);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -6% 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [bidirectional]);

  const offset = direction === 'up' ? '105%' : '-105%';

  return (
    <div
      ref={ref}
      className={`masked-reveal ${visible ? 'is-in' : ''} ${className}`.trim()}
      style={{ overflow: 'hidden' }}
    >
      <div
        className="masked-reveal__inner"
        style={
          {
            '--mr-delay': `${delayMs}ms`,
            '--mr-offset': offset,
          } as React.CSSProperties
        }
      >
        {children}
      </div>
    </div>
  );
};

interface TypingStatementProps {
  phrases: string[];
  className?: string;
}

/**
 * SONU-inspired lightweight typing animation for small studio statements.
 */
export const TypingStatement: React.FC<TypingStatementProps> = ({ phrases, className = '' }) => {
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [subIdx, setSubIdx] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? phrases[0]?.length ?? 0
      : 0
  );
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const current = phrases[phraseIdx] || '';
    let timeout: number;

    if (!deleting && subIdx < current.length) {
      timeout = window.setTimeout(() => setSubIdx((v) => v + 1), 42);
    } else if (!deleting && subIdx === current.length) {
      timeout = window.setTimeout(() => setDeleting(true), 2100);
    } else if (deleting && subIdx > 0) {
      timeout = window.setTimeout(() => setSubIdx((v) => v - 1), 22);
    } else {
      timeout = window.setTimeout(() => {
        setDeleting(false);
        setPhraseIdx((v) => (v + 1) % phrases.length);
      }, 280);
    }

    return () => window.clearTimeout(timeout);
  }, [subIdx, deleting, phraseIdx, phrases]);

  const currentPhrase = phrases[phraseIdx] || '';
  const displayed = currentPhrase.slice(0, subIdx);

  return (
    <span className={className} aria-live="off">
      <span>{displayed}</span>
      <span
        aria-hidden="true"
        style={{
          display: 'inline-block',
          width: '2px',
          height: '1em',
          marginLeft: '3px',
          verticalAlign: '-0.12em',
          backgroundColor: 'currentColor',
          opacity: 0.75,
        }}
      />
    </span>
  );
};
