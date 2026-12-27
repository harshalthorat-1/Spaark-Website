import React, { useEffect, useRef } from 'react';
import { prefersReducedMotion } from './motion/gsapSetup';

export const DottedGlobeCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = prefersReducedMotion();
    let rafId = 0;

    // Generate evenly spaced Fibonacci sphere points
    const pts: { lat: number; lon: number; isLand: boolean }[] = [];
    const total = 1100;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < total; i++) {
      const y = 1 - (i / (total - 1)) * 2;
      const lat = Math.asin(y);
      const lon = goldenAngle * i;
      // Pseudo-continent clustering so dotted globe reads unmistakably like a world map
      const mask =
        Math.sin(lon * 2.1 + 0.6) * Math.cos(lat * 2.4) +
        0.5 * Math.cos(lon * 3.8 - lat * 1.7);
      pts.push({ lat, lon, isLand: mask > 0.14 });
    }

    const cities = [
      { label: 'Pune, IN (HQ)', lat: 0.32, lon: 1.29, color: '#22C55E', primary: true },
      { label: 'Mumbai', lat: 0.33, lon: 1.26, color: '#16CAFD', primary: false },
      { label: 'Dubai', lat: 0.44, lon: 0.96, color: '#FFD51F', primary: false },
      { label: 'London', lat: 0.89, lon: -0.01, color: '#FF2E93', primary: false },
    ];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 320;
      const h = canvas.clientHeight || 320;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    let rot = -0.9;
    const render = () => {
      const w = canvas.clientWidth || 320;
      const h = canvas.clientHeight || 320;
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      const R = Math.min(w, h) * 0.41;

      // Soft sphere rim backdrop
      const rim = ctx.createRadialGradient(cx - R * 0.25, cy - R * 0.25, R * 0.2, cx, cy, R);
      rim.addColorStop(0, '#FFFFFF');
      rim.addColorStop(1, '#E9EBEF');
      ctx.fillStyle = rim;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(76, 77, 97, 0.14)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Dotted land points
      for (const pt of pts) {
        if (!pt.isLand) continue;
        const l = pt.lon + rot;
        const cosLat = Math.cos(pt.lat);
        const z = cosLat * Math.cos(l);
        if (z < -0.05) continue;
        const x = cx + R * cosLat * Math.sin(l);
        const y = cy - R * Math.sin(pt.lat);
        const alpha = Math.max(0.1, Math.min(0.62, (z + 0.15) * 0.55));
        ctx.fillStyle = `rgba(76, 77, 97, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(x, y, 1.35, 0, Math.PI * 2);
        ctx.fill();
      }

      // City tags
      for (const c of cities) {
        const l = c.lon + rot;
        const cosLat = Math.cos(c.lat);
        const z = cosLat * Math.cos(l);
        if (z < 0.08) continue;
        const x = cx + R * cosLat * Math.sin(l);
        const y = cy - R * Math.sin(c.lat);

        ctx.save();
        ctx.fillStyle = c.color;
        ctx.beginPath();
        ctx.arc(x, y, c.primary ? 5.5 : 4, 0, Math.PI * 2);
        ctx.fill();

        if (c.primary || z > 0.45) {
          ctx.font = '500 10.5px "DM Mono", monospace';
          const tw = ctx.measureText(c.label).width;
          ctx.fillStyle = '#16161A';
          ctx.beginPath();
          ctx.roundRect?.(x + 9, y - 11, tw + 14, 21, 999);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(c.label, x + 16, y + 3);
        }
        ctx.restore();
      }

      if (!reduced) {
        rot += 0.0045;
      }
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="studio-globe-canvas" aria-hidden="true" />;
};
