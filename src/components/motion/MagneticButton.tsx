import React, { useEffect, useRef } from 'react';
import { ensureGsapPlugins, prefersReducedMotion } from './gsapSetup';

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  strength?: number;
}

/**
 * GSAP quickTo magnetic pull button for focal CTAs (fine pointers only,
 * automatically disabled for prefers-reduced-motion and coarse touch screens).
 */
export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  strength = 0.26,
  className = '',
  style,
  type = 'button',
  ...rest
}) => {
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = btnRef.current;
    if (!el) return;
    if (prefersReducedMotion()) return;
    if (!window.matchMedia('(pointer: fine) and (hover: hover)').matches) return;

    const { gsap } = ensureGsapPlugins();
    const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' });

    const onPointerMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
      xTo(Math.max(-14, Math.min(14, dx)));
      yTo(Math.max(-10, Math.min(10, dy)));
    };

    const onPointerLeave = () => {
      gsap.to(el, {
        x: 0,
        y: 0,
        duration: 0.55,
        ease: 'elastic.out(1, 0.45)',
      });
    };

    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerleave', onPointerLeave);

    return () => {
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerleave', onPointerLeave);
      gsap.killTweensOf(el);
    };
  }, [strength]);

  return (
    <button
      ref={btnRef}
      type={type}
      className={className}
      style={{ ...style, willChange: 'transform' }}
      {...rest}
    >
      {children}
    </button>
  );
};
