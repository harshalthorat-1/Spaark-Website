import React, { useEffect, useImperativeHandle, useRef } from 'react';
import { prefersReducedMotion } from './motion/gsapSetup';

interface RibbonTileData {
  title: string;
  tag: string;
  bg: string;
  fg: string;
  accent: string;
  metric: string;
}

const LEFT_TILES: RibbonTileData[] = [
  { title: 'BEEP REEL 01', tag: '9:16 EDIT', bg: '#16161A', fg: '#FFFFFF', accent: '#34D1A4', metric: '00:35 · HOOK' },
  { title: 'BUZZSCRIPT', tag: 'MULTI-BRAND', bg: '#F4F5F8', fg: '#1E1F28', accent: '#16CAFD', metric: 'REELS SUITE' },
  { title: 'MATEYA INTRO', tag: '2D MOTION', bg: '#0D4F20', fg: '#EFEFED', accent: '#C9F227', metric: 'BRAND OPENER' },
  { title: 'PIZZA SPOT', tag: 'COMMERCIAL', bg: '#231815', fg: '#FFF6E8', accent: '#FFD51F', metric: '16:9 FILM' },
  { title: 'SHIVOHAM', tag: 'AI VISUALS', bg: '#1B1D29', fg: '#F1F2F8', accent: '#A78BFA', metric: 'STORY CUT' },
];

const RIGHT_TILES: RibbonTileData[] = [
  { title: 'SAAS EXPLAINER', tag: 'UI MOTION', bg: '#121318', fg: '#FFFFFF', accent: '#16CAFD', metric: '45S PRODUCT' },
  { title: 'TECHSUMMIT', tag: 'EDTECH', bg: '#F5F5F2', fg: '#1E1F28', accent: '#22C55E', metric: 'PUNE STUDIO' },
  { title: 'ROSHNI KAPOOR', tag: 'CREATOR REELS', bg: '#271722', fg: '#FFF2F7', accent: '#FF6FB0', metric: '5M+ AUDIENCE' },
  { title: 'BEEP REEL 02', tag: 'PACING CUT', bg: '#18241C', fg: '#EFEFED', accent: '#C9F227', metric: 'RETENTION' },
  { title: 'AMOGH K', tag: 'CHESS STORIES', bg: '#F0F2F7', fg: '#1E1F28', accent: '#3B82F6', metric: 'LONG + SHORT' },
];

function createTileAtlas(tiles: RibbonTileData[]): HTMLCanvasElement {
  const tileW = 420;
  const tileH = 290;
  const gap = 18;
  const totalH = tiles.length * (tileH + gap);

  const canvas = document.createElement('canvas');
  canvas.width = tileW;
  canvas.height = totalH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  tiles.forEach((tile, i) => {
    const y = i * (tileH + gap);
    const r = 24;

    // Rounded card background
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(r, y);
    ctx.lineTo(tileW - r, y);
    ctx.quadraticCurveTo(tileW, y, tileW, y + r);
    ctx.lineTo(tileW, y + tileH - r);
    ctx.quadraticCurveTo(tileW, y + tileH, tileW - r, y + tileH);
    ctx.lineTo(r, y + tileH);
    ctx.quadraticCurveTo(0, y + tileH, 0, y + tileH - r);
    ctx.lineTo(0, y + r);
    ctx.quadraticCurveTo(0, y, r, y);
    ctx.closePath();
    ctx.clip();

    ctx.fillStyle = tile.bg;
    ctx.fillRect(0, y, tileW, tileH);

    // Subtle soft glow orb
    const grad = ctx.createRadialGradient(tileW * 0.8, y + 40, 10, tileW * 0.8, y + 40, 190);
    grad.addColorStop(0, `${tile.accent}33`);
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.fillRect(0, y, tileW, tileH);

    // Card inner border
    ctx.strokeStyle = 'rgba(120, 124, 145, 0.28)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, y + 1, tileW - 2, tileH - 2);

    // Decorative wireframe timeline bar inside card
    ctx.fillStyle = `${tile.accent}24`;
    ctx.fillRect(28, y + tileH - 70, tileW - 56, 38);
    ctx.fillStyle = tile.accent;
    ctx.fillRect(28, y + tileH - 70, (tileW - 56) * (0.45 + ((i * 0.19) % 0.4)), 6);

    // Tag pill
    ctx.fillStyle = tile.accent;
    ctx.beginPath();
    ctx.roundRect?.(28, y + 28, 124, 28, 999);
    ctx.fill();

    ctx.fillStyle = '#121318';
    ctx.font = '700 13px "DM Mono", monospace';
    ctx.fillText(tile.tag, 42, y + 47);

    // Metric monospace right
    ctx.fillStyle = `${tile.fg}AA`;
    ctx.font = '500 12px "DM Mono", monospace';
    ctx.fillText(tile.metric, tileW - 140, y + 46);

    // Main title
    ctx.fillStyle = tile.fg;
    ctx.font = '700 34px "DM Sans", sans-serif';
    ctx.fillText(tile.title, 28, y + 148);

    // Play / Frame icon hint
    ctx.fillStyle = `${tile.fg}88`;
    ctx.font = '400 16px "DM Sans", sans-serif';
    ctx.fillText('SPAARK STUDIO · PUNE', 28, y + 182);

    ctx.restore();
  });

  return canvas;
}

export interface HeroRibbonsHandle {
  replay: () => void;
}

interface HeroRibbonsCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
}

export const HeroRibbonsCanvas = React.forwardRef<HeroRibbonsHandle, HeroRibbonsCanvasProps>(
  ({ scrollProgressRef }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const entranceStartRef = useRef<number>(0);

    useImperativeHandle(ref, () => ({
      replay: () => {
        entranceStartRef.current = performance.now();
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const leftAtlas = createTileAtlas(LEFT_TILES);
      const rightAtlas = createTileAtlas(RIGHT_TILES);

      let rafId = 0;
      entranceStartRef.current = performance.now();
      const reduced = prefersReducedMotion();

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = canvas.clientWidth || window.innerWidth;
        const h = canvas.clientHeight || window.innerHeight;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      resize();
      window.addEventListener('resize', resize);

      const drawCurvedColumn = (
        atlas: HTMLCanvasElement,
        baseX: number,
        tiltRad: number,
        curveOffset: number,
        scrollOffset: number,
        colW: number,
        w: number,
        h: number,
        alpha: number
      ) => {
        if (alpha <= 0.01) return;
        const slices = 14;
        const cardSpacing = Math.round(colW * 0.72);
        const atlasH = atlas.height;
        const numTiles = LEFT_TILES.length;
        const perTileAtlasH = atlasH / numTiles;
        const visibleCount = Math.ceil(h / cardSpacing) + 4;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(baseX, h / 2);
        ctx.rotate(tiltRad);

        for (let i = -Math.ceil(visibleCount / 2); i <= Math.ceil(visibleCount / 2); i++) {
          const tileIdx = ((i % numTiles) + numTiles) % numTiles;
          const sy = tileIdx * perTileAtlasH;

          const loopY =
            ((i * cardSpacing + scrollOffset) % (numTiles * cardSpacing) +
              numTiles * cardSpacing) %
              (numTiles * cardSpacing) -
            (numTiles * cardSpacing) / 2;

          // Parabolic cylindrical 3D curve X deflection & subtle foreshortening scale
          const normY = Math.max(-1.4, Math.min(1.4, loopY / (h * 0.52)));
          const arcX = normY * normY * curveOffset;
          const depthScale = Math.max(0.76, 1 - Math.abs(normY) * 0.12);
          const drawW = colW * depthScale;
          const drawH = cardSpacing * 0.92 * depthScale;

          if (Math.abs(loopY) > h * 0.72) continue;

          // Perspective slice draw
          for (let s = 0; s < slices; s++) {
            const t0 = s / slices;
            const t1 = (s + 1) / slices;
            const sliceSy = sy + t0 * (perTileAtlasH - 18);
            const sliceSh = (t1 - t0) * (perTileAtlasH - 18);
            const sliceDy = loopY - drawH / 2 + t0 * drawH;
            const sliceDh = (t1 - t0) * drawH + 0.6;
            const localYNorm = (sliceDy / (h * 0.52));
            const localArc = localYNorm * localYNorm * curveOffset - arcX;
            const dx = -drawW / 2 + arcX + localArc * 0.35;

            ctx.drawImage(atlas, 0, sliceSy, atlas.width, sliceSh, dx, sliceDy, drawW, sliceDh);
          }
        }

        // Edge vignette blend into #EFEFED center channel
        ctx.restore();
        void w;
      };

      const render = (now: number) => {
        const w = canvas.clientWidth || window.innerWidth;
        const h = canvas.clientHeight || window.innerHeight;
        ctx.clearRect(0, 0, w, h);

        const elapsed = (now - entranceStartRef.current) / 1000;
        const enterT = reduced ? 1 : Math.min(1, Math.max(0, elapsed / 1.15));
        const easeOut = 1 - Math.pow(1 - enterT, 3);

        const sp = Math.max(0, Math.min(1, scrollProgressRef.current));
        // On scroll: outward horizontal fly + zoom fade cleanly like marquee-designer-portfolio
        const outward = sp * Math.min(w * 0.36, 460);
        const fadeOut = sp < 0.56 ? 1 : Math.max(0, 1 - (sp - 0.56) / 0.24);
        const entranceSpread = (1 - easeOut) * Math.min(w * 0.22, 260);
        const globalAlpha = fadeOut * easeOut;

        const isMobile = w < 720;
        const colW = isMobile ? Math.min(136, w * 0.33) : Math.min(280, Math.max(200, w * 0.2));
        const margin = isMobile ? -colW * 0.42 : w * 0.085;

        const timeMarquee = reduced ? 0 : now * 0.036;
        const leftY = timeMarquee + sp * 280;
        const rightY = -timeMarquee - sp * 280;

        const curveStrength = isMobile ? 36 : Math.min(115, w * 0.08) * (1 + sp * 0.65);

        // Dual Outer Lanes + Inner Lanes
        drawCurvedColumn(
          leftAtlas,
          margin - outward - entranceSpread + colW * 0.5,
          -0.06 - sp * 0.05,
          -curveStrength,
          leftY,
          colW,
          w,
          h,
          globalAlpha
        );
        if (!isMobile) {
          drawCurvedColumn(
            rightAtlas,
            margin + colW * 0.72 - outward * 0.85 - entranceSpread * 0.8 + colW * 0.42,
            0.03,
            -curveStrength * 0.75,
            rightY * 0.85,
            colW * 0.82,
            w,
            h,
            globalAlpha * 0.86
          );
          drawCurvedColumn(
            leftAtlas,
            w - margin - colW * 0.72 + outward * 0.85 + entranceSpread * 0.8 - colW * 0.42,
            -0.03,
            curveStrength * 0.75,
            leftY * 0.85,
            colW * 0.82,
            w,
            h,
            globalAlpha * 0.86
          );
        }
        drawCurvedColumn(
          rightAtlas,
          w - margin + outward + entranceSpread - colW * 0.5,
          0.06 + sp * 0.05,
          curveStrength,
          rightY,
          colW,
          w,
          h,
          globalAlpha
        );

        rafId = window.requestAnimationFrame(render);
      };

      rafId = window.requestAnimationFrame(render);
      return () => {
        window.cancelAnimationFrame(rafId);
        window.removeEventListener('resize', resize);
      };
    }, [scrollProgressRef]);

    return (
      <canvas
        ref={canvasRef}
        className="hero-ribbons"
        aria-hidden="true"
      />
    );
  }
);

HeroRibbonsCanvas.displayName = 'HeroRibbonsCanvas';
