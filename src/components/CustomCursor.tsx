import React, { useEffect, useRef, useState } from 'react';

interface CursorState {
  active: boolean;
  label: string;
  scale: number;
  variant: 'default' | 'label' | 'action';
}

export const CustomCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  const pointer = useRef({ x: -100, y: -100 });
  const dotPos = useRef({ x: -100, y: -100 });
  const ringPos = useRef({ x: -100, y: -100 });
  const cursorState = useRef<CursorState>({
    active: false,
    label: '',
    scale: 1,
    variant: 'default',
  });

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine) and (hover: hover)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const check = () => {
      const ok = finePointer.matches && !reducedMotion.matches;
      setEnabled(ok);
      document.body.classList.toggle('has-custom-cursor', ok);
    };

    check();
    finePointer.addEventListener('change', check);
    reducedMotion.addEventListener('change', check);

    return () => {
      document.body.classList.remove('has-custom-cursor');
      finePointer.removeEventListener('change', check);
      reducedMotion.removeEventListener('change', check);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    let rafId = 0;

    const handleMove = (e: MouseEvent) => {
      pointer.current.x = e.clientX;
      pointer.current.y = e.clientY;
      cursorState.current.active = true;

      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        '[data-cursor], a, button, [role="button"], input, select, textarea'
      );

      if (!target) {
        cursorState.current.label = '';
        cursorState.current.scale = 1;
        cursorState.current.variant = 'default';
      } else {
        const customLabel = target.getAttribute('data-cursor') || '';
        if (customLabel) {
          cursorState.current.label = customLabel;
          cursorState.current.scale = 1;
          cursorState.current.variant = 'label';
        } else {
          cursorState.current.label = '';
          cursorState.current.scale = 1.55;
          cursorState.current.variant = 'action';
        }
      }
    };

    const handleLeave = () => {
      cursorState.current.active = false;
    };

    const lerp = (start: number, end: number, factor: number) => start + (end - start) * factor;

    const tick = () => {
      dotPos.current.x = lerp(dotPos.current.x, pointer.current.x, 0.55);
      dotPos.current.y = lerp(dotPos.current.y, pointer.current.y, 0.55);
      ringPos.current.x = lerp(ringPos.current.x, pointer.current.x, 0.16);
      ringPos.current.y = lerp(ringPos.current.y, pointer.current.y, 0.16);

      const dot = dotRef.current;
      const ring = ringRef.current;
      const labelEl = labelRef.current;
      const { active, label, scale, variant } = cursorState.current;

      if (dot) {
        dot.style.opacity = active && variant !== 'label' ? '1' : '0';
        dot.style.transform = `translate3d(${dotPos.current.x}px, ${dotPos.current.y}px, 0) translate(-50%, -50%)`;
      }

      if (ring) {
        ring.style.opacity = active ? '1' : '0';
        ring.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0) translate(-50%, -50%) scale(${scale})`;
        ring.dataset.variant = variant;
      }

      if (labelEl) {
        if (labelEl.textContent !== label) {
          labelEl.textContent = label;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        data-variant="default"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          zIndex: 9999,
          pointerEvents: 'none',
          opacity: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '999px',
          transition:
            'width 260ms cubic-bezier(0.16, 1, 0.3, 1), height 260ms cubic-bezier(0.16, 1, 0.3, 1), background-color 220ms ease, border-color 220ms ease, opacity 200ms ease',
          willChange: 'transform, width, height',
        }}
        className="spaark-cursor-ring"
      >
        <span
          ref={labelRef}
          className="mono-label"
          style={{
            fontSize: '10px',
            fontWeight: 600,
            letterSpacing: '0.1em',
            whiteSpace: 'nowrap',
            paddingInline: '12px',
          }}
        />
      </div>
      <div
        ref={dotRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '7px',
          height: '7px',
          borderRadius: '999px',
          backgroundColor: 'var(--green)',
          zIndex: 10000,
          pointerEvents: 'none',
          opacity: 0,
          transition: 'opacity 180ms ease',
          willChange: 'transform',
        }}
      />
      <style>{`
        .spaark-cursor-ring[data-variant="default"] {
          width: 34px;
          height: 34px;
          border: 2px solid rgba(13, 79, 32, 0.65);
          background-color: transparent;
          color: transparent;
        }
        .spaark-cursor-ring[data-variant="action"] {
          width: 38px;
          height: 38px;
          border: 2px solid #0d4f20;
          background-color: rgba(255, 213, 31, 0.32);
          color: transparent;
        }
        .spaark-cursor-ring[data-variant="label"] {
          width: auto;
          min-width: 88px;
          height: 34px;
          border: 2px solid #0d4f20;
          background-color: #ffd51f;
          color: #3b1d0a;
          box-shadow: 0 4px 0 #0d4f20;
        }
      `}</style>
    </>
  );
};
