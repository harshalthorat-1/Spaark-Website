import React, { useEffect, useId, useMemo, useRef } from 'react';
import { ensureGsapPlugins, prefersReducedMotion } from './motion/gsapSetup';

export type TapeKind = 'clear' | 'masking' | 'print' | 'washi' | 'pink';

function scallop(r: number, bump: number, n: number) {
  const f = (a: number, rr: number) =>
    (60 + rr * Math.cos(a)).toFixed(2) + ' ' + (60 + rr * Math.sin(a)).toFixed(2);
  let d = 'M' + f(0, r);
  for (let i = 0; i < n; i += 1) {
    const a0 = (i / n) * Math.PI * 2;
    const a1 = ((i + 1) / n) * Math.PI * 2;
    d += ' Q' + f((a0 + a1) / 2, r + bump * 2) + ' ' + f(a1, r);
  }
  return d + 'Z';
}

const BADGE_OUT = scallop(51, 4.2, 14);
const BADGE_IN = scallop(46, 3.6, 14);

export const SpaarkScallopBadge: React.FC<{
  size?: number;
  className?: string;
  sub?: string;
}> = ({ size, className = '', sub = 'STUDIO' }) => (
  <svg
    className={`ht-badge ${className}`}
    width={size}
    height={size}
    viewBox="0 0 120 120"
    aria-hidden="true"
    style={{ display: 'block', width: size ? `${size}px` : '100%', height: 'auto' }}
  >
    <path d={BADGE_OUT} fill="#fffaf0" />
    <path d={BADGE_IN} fill="#0d4f20" />
    <circle
      cx="60"
      cy="60"
      r="37"
      fill="none"
      stroke="#c9f227"
      strokeWidth="1.6"
      strokeDasharray="2.5 3.5"
    />
    <text
      x="60"
      y="64"
      textAnchor="middle"
      fill="#c9f227"
      fontSize="21"
      className="display-regular"
    >
      SPAARK
    </text>
    <text
      x="60"
      y="80"
      textAnchor="middle"
      fill="#fffaf0"
      fontSize="8.5"
      letterSpacing="2"
      className="mono-label"
    >
      {sub}
    </text>
    <path d="M44 40 l3 -6 l3 6 l-3 6z M70 40 l3 -6 l3 6 l-3 6z" fill="#ffd51f" />
    <ellipse cx="42" cy="30" rx="16" ry="6" fill="#fff" opacity="0.18" transform="rotate(-28 42 30)" />
  </svg>
);

/**
 * Interactive torn piece of tape. When `peel` is true, users can grab & peel it off.
 */
export const TornTape: React.FC<{
  kind: TapeKind;
  x: string;
  y: string;
  w: string;
  r: number;
  peel?: boolean;
}> = ({ kind, x, y, w, r, peel = false }) => {
  const tapeRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!peel) return;
    const tp = tapeRef.current;
    if (!tp) return;
    const bit = tp.querySelector('.ht-tp-in') as HTMLElement | null;
    if (!bit) return;

    const { gsap } = ensureGsapPlugins();
    let sx = 0;
    let sy = 0;
    let held = false;

    const doPeel = (dx: number, dy: number) => {
      tp.classList.add('ht-peeled');
      tp.setAttribute('aria-hidden', 'true');
      tp.tabIndex = -1;
      const side = dx >= 0 ? 1 : -1;

      if (prefersReducedMotion()) {
        gsap.to(bit, { opacity: 0, duration: 0.25 });
      } else {
        gsap.to(bit, {
          x: dx * 2.8,
          y: dy * 2.8 + 240,
          rotation: side * 130,
          opacity: 0,
          duration: 0.85,
          ease: 'power2.in',
        });
        const item = tp.closest('[data-drop]');
        if (item && !item.querySelector('.ht-peel:not(.ht-peeled)')) {
          gsap.to(item, {
            y: '+=24',
            rotation: `+=${side * 4}`,
            duration: 0.9,
            ease: 'bounce.out',
          });
        }
      }
    };

    const onDown = (e: PointerEvent) => {
      held = true;
      sx = e.clientX;
      sy = e.clientY;
      tp.setPointerCapture(e.pointerId);
      tp.classList.add('ht-lifting');
    };

    const onMove = (e: PointerEvent) => {
      if (!held) return;
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      gsap.set(bit, { x: dx * 0.35, y: dy * 0.35, rotation: dx * 0.06, scale: 1.05 });
    };

    const onUp = (e: PointerEvent) => {
      if (!held) return;
      held = false;
      tp.classList.remove('ht-lifting');
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      if (Math.hypot(dx, dy) > 42) {
        doPeel(dx, dy);
      } else {
        gsap.to(bit, {
          x: 0,
          y: 0,
          rotation: 0,
          scale: 1,
          duration: 0.55,
          ease: 'elastic.out(1, 0.4)',
        });
      }
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      doPeel(24, 12);
    };

    tp.addEventListener('pointerdown', onDown);
    tp.addEventListener('pointermove', onMove);
    tp.addEventListener('pointerup', onUp);
    tp.addEventListener('pointercancel', onUp);
    tp.addEventListener('keydown', onKey);

    return () => {
      tp.removeEventListener('pointerdown', onDown);
      tp.removeEventListener('pointermove', onMove);
      tp.removeEventListener('pointerup', onUp);
      tp.removeEventListener('pointercancel', onUp);
      tp.removeEventListener('keydown', onKey);
    };
  }, [peel]);

  const pos = {
    left: x,
    top: y,
    width: w,
    '--r': `${r}deg`,
  } as React.CSSProperties;

  if (peel) {
    return (
      <i
        ref={tapeRef}
        className={`ht-tp ht-tp-${kind} ht-peel`}
        style={pos}
        role="button"
        tabIndex={0}
        aria-label="Drag or press Enter to peel off this piece of tape"
      >
        <b className="ht-tp-in" />
      </i>
    );
  }

  return (
    <i className={`ht-tp ht-tp-${kind}`} style={pos} aria-hidden="true">
      <b className="ht-tp-in" />
    </i>
  );
};

/**
 * Huggo-inspired wavy lime tape ribbon bridging Hero (#home) and Services (#services),
 * rippling and accelerating smoothly with scroll velocity.
 */
const RIBBON_PHRASES = [
  'VIDEO EDITING',
  'MOTION GRAPHICS',
  'CONTENT DESIGN',
  'SHOOT & PRODUCTION',
];
const REPEAT = 5;

export const WavyRibbonBanner: React.FC = () => {
  const bannerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const glyphLayerRef = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');

  const items = useMemo(() => {
    const cycle: string[] = [];
    for (const phrase of RIBBON_PHRASES) {
      for (const ch of phrase) cycle.push(ch);
      cycle.push(' ', '@', ' ');
    }
    const out: string[] = [];
    for (let r = 0; r < REPEAT; r += 1) out.push(...cycle);
    return out;
  }, []);

  useEffect(() => {
    const banner = bannerRef.current;
    const bsvg = svgRef.current;
    const glyphLayer = glyphLayerRef.current;
    if (!banner || !bsvg || !glyphLayer) return;

    const glyphs = Array.from(glyphLayer.querySelectorAll('.ht-mq-i')) as HTMLElement[];
    const perCycle = glyphs.length / REPEAT;
    const { gsap, ScrollTrigger } = ensureGsapPlugins();

    const bn = {
      W: 0,
      H: 0,
      A: 0,
      A0: 0,
      k: 0,
      mid: 0,
      T: 0,
      ph: 0.9,
      X: [0],
      Y: [0],
      S: [0],
      w: [0],
      h: [0],
      cum: [0],
      cyc: 1,
      off: 0,
      boost: 0,
    };

    const buildWave = (A: number) => {
      const { W, H, T, mid, k, ph } = bn;
      const X: number[] = [];
      const Y: number[] = [];
      const S: number[] = [];
      let s = 0;
      for (let x = -240; x <= W + 240; x += 6) {
        const y = mid + A * Math.sin(k * x + ph);
        if (X.length) s += Math.hypot(x - X[X.length - 1], y - Y[Y.length - 1]);
        X.push(x);
        Y.push(y);
        S.push(s);
      }
      Object.assign(bn, { A, X, Y, S });

      let d = '';
      for (let i = 0; i < X.length; i += 2) {
        d += (i ? ' L' : 'M') + X[i].toFixed(1) + ' ' + Y[i].toFixed(1);
      }
      for (const p of Array.from(bsvg.querySelectorAll('.ht-bn-line'))) {
        p.setAttribute('d', d);
        const f = Number(p.getAttribute('data-w'));
        p.setAttribute('stroke-width', (T * f).toFixed(1));
      }
      const sheen = bsvg.querySelector('.ht-bn-sheen');
      if (sheen) sheen.setAttribute('transform', `translate(0 ${(-T * 0.24).toFixed(1)})`);
      const fill = bsvg.querySelector('.ht-bn-fill');
      if (fill) {
        fill.setAttribute('d', `${d} L${W + 240} ${H + 0.5} L-240 ${H + 0.5}Z`);
      }
    };

    const measure = () => {
      const W = banner.clientWidth;
      const H = banner.clientHeight;
      const T = H * 0.36;
      Object.assign(bn, {
        W,
        H,
        T,
        A0: H * 0.11,
        mid: H * 0.5,
        k: (2 * Math.PI) / Math.max(620, W * 0.7),
      });
      bsvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      buildWave(bn.A0);
      glyphLayer.style.setProperty('--fs', `${(T * 0.54).toFixed(1)}px`);
      bn.w = glyphs.map((g) => g.offsetWidth);
      bn.h = glyphs.map((g) => g.offsetHeight);
      bn.cum = [];
      let c = 0;
      for (const w of bn.w) {
        bn.cum.push(c);
        c += w;
      }
      bn.cyc = Math.max(1, perCycle ? (bn.cum[perCycle] ?? c) : c);
    };

    const draw = () => {
      if (!bn.W) return;
      const { X, Y, S, A, k, W } = bn;
      const base = -(((bn.off % bn.cyc) + bn.cyc) % bn.cyc);
      const last = S[S.length - 1];
      let j = 0;
      for (let i = 0; i < glyphs.length; i += 1) {
        const el = glyphs[i];
        const s = base + bn.cum[i] + bn.w[i] / 2 + 60;
        if (s < 0 || s > last) {
          el.style.visibility = 'hidden';
          continue;
        }
        while (j < S.length - 2 && S[j + 1] < s) j += 1;
        const t = (s - S[j]) / Math.max(0.001, S[j + 1] - S[j]);
        const x = X[j] + (X[j + 1] - X[j]) * t;
        const y = Y[j] + (Y[j + 1] - Y[j]) * t;
        const ang = Math.atan(A * k * Math.cos(k * x + bn.ph));
        el.style.visibility = x > W + 60 ? 'hidden' : 'visible';
        el.style.transform = `translate(${(x - bn.w[i] / 2).toFixed(1)}px, ${(
          y -
          bn.h[i] / 2
        ).toFixed(1)}px) rotate(${ang.toFixed(4)}rad)`;
      }
    };

    measure();
    draw();

    const reduced = prefersReducedMotion();
    const tick = (_t: number, dt: number) => {
      if (reduced) return;
      bn.off += (dt / 1000) * (64 + bn.boost);
      if (bn.boost > 2) {
        bn.ph += (dt / 1000) * bn.boost * 0.004;
        buildWave(bn.A0 * (1 + Math.min(0.45, bn.boost / 900)));
      } else if (bn.A !== bn.A0) {
        buildWave(bn.A0);
      }
      bn.boost *= 0.93;
      draw();
    };

    const st = ScrollTrigger.create({
      trigger: banner,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (self) => {
        if (reduced) return;
        if (self.isActive) gsap.ticker.add(tick);
        else gsap.ticker.remove(tick);
      },
      onUpdate: (self) => {
        if (reduced) return;
        bn.boost = Math.min(620, Math.max(bn.boost, Math.abs(self.getVelocity()) * 0.32));
      },
    });

    const ro = new ResizeObserver(() => {
      measure();
      draw();
    });
    ro.observe(banner);

    return () => {
      st.kill();
      gsap.ticker.remove(tick);
      ro.disconnect();
    };
  }, [items.length]);

  return (
    <div
      ref={bannerRef}
      className="ht-banner"
      aria-label="SPAARK core services marquee"
      style={{
        position: 'relative',
        zIndex: 6,
        height: 'clamp(112px, min(14vw, 18.5svh), 204px)',
        marginTop: 'calc(clamp(112px, min(14vw, 18.5svh), 204px) * -0.45)',
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      <svg
        ref={svgRef}
        className="ht-bn-svg"
        preserveAspectRatio="none"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}
      >
        <path className="ht-bn-fill" fill="#1f9e3c" />
        <g style={{ filter: 'drop-shadow(0 10px 10px rgba(8,57,26,0.25))' }}>
          <path
            className="ht-bn-line"
            data-w="1.06"
            fill="none"
            stroke="rgba(10,60,20,.28)"
            transform="translate(0 7)"
          />
          <path className="ht-bn-line" data-w="1" fill="none" stroke="#c9f227" />
          <path className="ht-bn-line" data-w="0.9" fill="none" stroke="#dcff5c" />
          <g className="ht-bn-sheen">
            <path className="ht-bn-line" data-w="0.2" fill="none" stroke="rgba(255,255,255,.38)" />
          </g>
        </g>
      </svg>

      <div ref={glyphLayerRef} className="ht-bn-glyphs" style={{ position: 'absolute', inset: 0 }}>
        {items.map((ch, i) =>
          ch === '@' ? (
            <span
              key={i}
              className="ht-mq-i"
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: '1.15em',
                height: '1.15em',
                fontSize: 'var(--fs, 34px)',
                lineHeight: 1,
              }}
            >
              <SpaarkScallopBadge sub="MOTION" />
            </span>
          ) : (
            <span
              key={`${uid}-${i}`}
              className="ht-mq-i display-regular"
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                fontSize: 'var(--fs, 34px)',
                lineHeight: 1,
                whiteSpace: 'pre',
                color: '#0d4f20',
                willChange: 'transform',
              }}
            >
              {ch}
            </span>
          )
        )}
      </div>
    </div>
  );
};
