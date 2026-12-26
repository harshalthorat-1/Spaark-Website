import React, { useEffect, useRef } from 'react';
import { ensureGsapPlugins, prefersReducedMotion } from './gsapSetup';

interface MagneticButtonProps {
  children: React.ReactNode;
  strength?: number;
  href?: string;
  className?: string;
  style?: React.CSSProperties;
  type?: 'button' | 'submit' | 'reset';
  onClick?: React.MouseEventHandler<HTMLElement>;
  'data-cursor'?: string;
  'aria-label'?: string;
  disabled?: boolean;
}

/**
 * GSAP quickTo magnetic pull CTA (renders <a href> when href is provided,
 * otherwise <button>; fine pointers only, respects prefers-reduced-motion).
 */
export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  strength = 0.26,
  href,
  className = '',
  style,
  type = 'button',
  onClick,
  ...rest
}) => {
  const elRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = elRef.current;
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

  if (href) {
    return (
      <a
        ref={elRef as React.RefObject<HTMLAnchorElement>}
        href={href}
        className={className}
        style={{ ...style, willChange: 'transform' }}
        onClick={onClick}
        {...rest}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      ref={elRef as React.RefObject<HTMLButtonElement>}
      type={type}
      className={className}
      style={{ ...style, willChange: 'transform' }}
      onClick={onClick}
      {...rest}
    >
      {children}
    </button>
  );
};
