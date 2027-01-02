import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight, BriefcaseBusiness } from 'lucide-react';
import { BrandMark } from './BrandMark';
import type { NavSectionId } from './Header';
import type { MediaAltConfig } from '../cms/cmsTypes';
import { useCmsData } from '../cms/cmsStore';
import './ReactiveFooter.css';

interface ReactiveFooterProps {
  onNavigate: (id: NavSectionId) => void;
  onNavigatePath?: (path: string) => void;
  mediaAlts?: MediaAltConfig;
}

interface TokenBody {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  angle: number;
  va: number;
  paletteIdx: number;
  glyph: 'smile' | 'wink' | 'sparkle' | 'grin' | 'play';
}

const TOKEN_PALETTES = [
  { fill: '#c9f227', ring: '#0d4f20', ink: '#0d4f20' },
  { fill: '#1f9e3c', ring: '#0d4f20', ink: '#fffaf0' },
  { fill: '#ffd51f', ring: '#3b1d0a', ink: '#3b1d0a' },
  { fill: '#ff6fb0', ring: '#3b1d0a', ink: '#fffaf0' },
  { fill: '#ff7a1a', ring: '#3b1d0a', ink: '#fffaf0' },
  { fill: '#fffaf0', ring: '#0d4f20', ink: '#0d4f20' },
  { fill: '#ffc6a0', ring: '#3b1d0a', ink: '#3b1d0a' },
];

const GLYPHS: TokenBody['glyph'][] = ['smile', 'wink', 'sparkle', 'grin', 'play'];

const COPYRIGHT_YEAR = 2026;

function drawToken(ctx: CanvasRenderingContext2D, token: TokenBody) {
  const pal = TOKEN_PALETTES[token.paletteIdx % TOKEN_PALETTES.length];
  const r = token.r;

  ctx.save();
  ctx.translate(token.x, token.y);
  ctx.rotate(token.angle);

  // Soft outer stamped ring (echoing the Harvest Hall watercolor stamp edge in SPAARK tones)
  ctx.beginPath();
  ctx.arc(0, 0, r + 1.5, 0, Math.PI * 2);
  ctx.fillStyle = pal.ring;
  ctx.globalAlpha = 0.28;
  ctx.fill();

  // Main badge disc
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.arc(0, 0, r - 1, 0, Math.PI * 2);
  ctx.fillStyle = pal.fill;
  ctx.fill();

  ctx.lineWidth = 1.6;
  ctx.strokeStyle = pal.ring;
  ctx.stroke();

  // Inner emblem / expression
  ctx.strokeStyle = pal.ink;
  ctx.fillStyle = pal.ink;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (token.glyph === 'sparkle') {
    const s = r * 0.48;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.lineTo(s * 0.26, -s * 0.26);
    ctx.lineTo(s, 0);
    ctx.lineTo(s * 0.26, s * 0.26);
    ctx.lineTo(0, s);
    ctx.lineTo(-s * 0.26, s * 0.26);
    ctx.lineTo(-s, 0);
    ctx.lineTo(-s * 0.26, -s * 0.26);
    ctx.closePath();
    ctx.fill();
  } else if (token.glyph === 'play') {
    const s = r * 0.38;
    ctx.beginPath();
    ctx.moveTo(-s * 0.55, -s * 0.85);
    ctx.lineTo(s * 0.95, 0);
    ctx.lineTo(-s * 0.55, s * 0.85);
    ctx.closePath();
    ctx.fill();
  } else {
    // Playful studio face (smile / wink / grin)
    const eyeY = -r * 0.16;
    const eyeX = r * 0.26;
    ctx.lineWidth = Math.max(1.5, r * 0.1);

    // Left eye
    ctx.beginPath();
    ctx.arc(-eyeX, eyeY, r * 0.085, 0, Math.PI * 2);
    ctx.fill();

    // Right eye
    if (token.glyph === 'wink') {
      ctx.beginPath();
      ctx.moveTo(eyeX - r * 0.13, eyeY);
      ctx.lineTo(eyeX + r * 0.13, eyeY);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(eyeX, eyeY, r * 0.085, 0, Math.PI * 2);
      ctx.fill();
    }

    // Mouth
    ctx.beginPath();
    if (token.glyph === 'grin') {
      ctx.arc(0, r * 0.05, r * 0.42, 0.12 * Math.PI, 0.88 * Math.PI);
      ctx.closePath();
      ctx.stroke();
    } else {
      ctx.arc(0, r * 0.04, r * 0.38, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  }

  ctx.restore();
}

export const ReactiveFooter: React.FC<ReactiveFooterProps> = ({
  onNavigate,
  onNavigatePath,
  mediaAlts,
}) => {
  const cms = useCmsData();
  const socialChannels = [
    {
      id: 'discord',
      name: 'Discord',
      icon: '/icons/discord-3d.png',
      url: cms.site.discordUrl,
      hint: cms.site.discordUrl.replace(/^https?:\/\//i, ''),
    },
    {
      id: 'instagram',
      name: 'Instagram',
      icon: '/icons/instagram-3d.png',
      url: cms.site.instagramUrl,
      hint: cms.site.instagramHandle || '@spaark.agcy',
    },
    {
      id: 'linkedin',
      name: 'LinkedIn',
      icon: '/icons/linkedin-3d.png',
      url: cms.site.linkedinUrl || '',
      hint: cms.site.linkedinUrl ? cms.site.linkedinUrl.replace(/^https?:\/\//i, '') : '[SPAARK LinkedIn URL]',
    },
  ];
  const joinUrl =
    cms.site.joinFormUrl ||
    'https://docs.google.com/forms/d/e/1FAIpQLSfqxh9ruuLcfazd7EEQU3vzxmif_waJOnVev25BStW3f2H9Kw/viewform';
  const alts = mediaAlts ?? cms.mediaAlts;
  const firstPublishedService = cms.services.find((s) => s.published !== false);

  const handleSubpageLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (!onNavigatePath) return;
    e.preventDefault();
    onNavigatePath(path);
  };
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeSocialHint, setActiveSocialHint] = useState<string>('');

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = stage.clientWidth;
    let height = stage.clientHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let tokens: TokenBody[] = [];
    let rafId = 0;
    let hasSpawned = false;

    const pointer = {
      x: -9999,
      y: -9999,
      vx: 0,
      vy: 0,
      active: false,
    };

    const configureCanvas = () => {
      width = stage.clientWidth;
      height = stage.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const createTokens = (settledInitially: boolean) => {
      const isNarrow = width < 560;
      const count = isNarrow
        ? Math.max(24, Math.floor(width / 15))
        : Math.min(115, Math.max(40, Math.floor(width / 12.5)));
      const baseR = isNarrow ? 12.5 : 19.5;
      const list: TokenBody[] = [];

      for (let i = 0; i < count; i += 1) {
        const r = baseR + ((i * 7) % (isNarrow ? 4 : 6));
        const colX = ((i + 0.5) / count) * width + (((i % 5) - 2) * 8);
        const rowsFromBottom = Math.floor(i / Math.max(6, Math.floor(width / (baseR * 2.2))));
        list.push({
          x: Math.max(r + 4, Math.min(width - r - 4, colX)),
          y: settledInitially
            ? height - r - 6 - rowsFromBottom * (baseR * 1.45)
            : -24 - (i % 9) * 32 - Math.random() * 60,
          vx: (Math.random() - 0.5) * 1.6,
          vy: settledInitially ? 0 : Math.random() * 1.5,
          r,
          angle: (Math.random() - 0.5) * 0.9,
          va: (Math.random() - 0.5) * 0.04,
          paletteIdx: i % TOKEN_PALETTES.length,
          glyph: GLYPHS[i % GLYPHS.length],
        });
      }
      tokens = list;
    };

    configureCanvas();
    createTokens(prefersReduced);

    const stepPhysics = () => {
      const gravity = 0.44;
      const damp = 0.986;
      const bounce = 0.36;
      const pointerRadius = 112;

      for (let i = 0; i < tokens.length; i += 1) {
        const t = tokens[i];
        t.vy += gravity;

        // Pointer repulsion & momentum transfer
        if (pointer.active) {
          const dx = t.x - pointer.x;
          const dy = t.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < pointerRadius * pointerRadius && distSq > 0.01) {
            const dist = Math.sqrt(distSq);
            const falloff = 1 - dist / pointerRadius;
            const nx = dx / dist;
            const ny = dy / dist;
            t.vx += nx * falloff * 2.8 + pointer.vx * falloff * 0.18;
            t.vy += ny * falloff * 2.8 + pointer.vy * falloff * 0.18 - falloff * 0.8;
            t.va += (Math.random() - 0.5) * 0.03 * falloff;
          }
        }

        t.vx *= damp;
        t.vy *= 0.994;
        t.va *= 0.96;

        t.x += t.vx;
        t.y += t.vy;
        t.angle += t.va;

        // Wall & floor boundaries
        if (t.x - t.r < 2) {
          t.x = t.r + 2;
          t.vx = Math.abs(t.vx) * bounce;
        } else if (t.x + t.r > width - 2) {
          t.x = width - t.r - 2;
          t.vx = -Math.abs(t.vx) * bounce;
        }

        if (t.y + t.r > height - 2) {
          t.y = height - t.r - 2;
          if (Math.abs(t.vy) > 0.8) {
            t.vy = -t.vy * bounce;
          } else {
            t.vy = 0;
          }
          t.vx *= 0.92;
          t.va = t.vx * 0.012;
        }
      }

      // Circle-circle collision solver (2 iterations for natural mound stacking)
      for (let iter = 0; iter < 2; iter += 1) {
        for (let i = 0; i < tokens.length; i += 1) {
          const a = tokens[i];
          for (let j = i + 1; j < tokens.length; j += 1) {
            const b = tokens[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const minDist = a.r + b.r - 0.8;
            const distSq = dx * dx + dy * dy;

            if (distSq < minDist * minDist && distSq > 0.0001) {
              const dist = Math.sqrt(distSq);
              const overlap = (minDist - dist) * 0.5;
              const nx = dx / dist;
              const ny = dy / dist;

              a.x -= nx * overlap;
              a.y -= ny * overlap;
              b.x += nx * overlap;
              b.y += ny * overlap;

              const rvx = b.vx - a.vx;
              const rvy = b.vy - a.vy;
              const velAlongNormal = rvx * nx + rvy * ny;

              if (velAlongNormal < 0) {
                const impulse = -(1 + 0.25) * velAlongNormal * 0.5;
                a.vx -= impulse * nx;
                a.vy -= impulse * ny;
                b.vx += impulse * nx;
                b.vy += impulse * ny;
              }
            }
          }
        }
      }
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < tokens.length; i += 1) {
        drawToken(ctx, tokens[i]);
      }
    };

    const loop = () => {
      if (hasSpawned) {
        stepPhysics();
      }
      render();
      pointer.vx *= 0.82;
      pointer.vy *= 0.82;
      rafId = window.requestAnimationFrame(loop);
    };

    if (prefersReduced) {
      hasSpawned = true;
      for (let k = 0; k < 12; k += 1) stepPhysics();
      render();
    } else {
      rafId = window.requestAnimationFrame(loop);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasSpawned) {
            hasSpawned = true;
            observer.disconnect();
          }
        });
      },
      { threshold: 0.1 }
    );
    observer.observe(stage);

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nextX = e.clientX - rect.left;
      const nextY = e.clientY - rect.top;
      pointer.vx = Math.max(-24, Math.min(24, nextX - pointer.x));
      pointer.vy = Math.max(-24, Math.min(24, nextY - pointer.y));
      pointer.x = nextX;
      pointer.y = nextY;
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    const handleCanvasClick = (e: MouseEvent) => {
      if (prefersReduced) return;
      const rect = canvas.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;

      for (let i = 0; i < tokens.length; i += 1) {
        const t = tokens[i];
        const dx = t.x - cx;
        const dy = t.y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist < 170) {
          const strength = 1 - dist / 170;
          t.vx += (dx / (dist || 1)) * strength * 8.5;
          t.vy -= 5.5 + strength * 7.5;
          t.va += (Math.random() - 0.5) * 0.22;
        }
      }
    };

    const handleResize = () => {
      configureCanvas();
      for (let i = 0; i < tokens.length; i += 1) {
        tokens[i].x = Math.min(width - tokens[i].r - 2, Math.max(tokens[i].r + 2, tokens[i].x));
      }
      if (prefersReduced) render();
    };

    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerleave', handlePointerLeave);
    canvas.addEventListener('click', handleCanvasClick);
    window.addEventListener('resize', handleResize);

    return () => {
      observer.disconnect();
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
      canvas.removeEventListener('click', handleCanvasClick);
      window.removeEventListener('resize', handleResize);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <footer className="reactive-footer" aria-label="SPAARK Footer">
      <div className="container">
        <div className="reactive-footer__grid">
          {/* Left Column — Brand Identity */}
          <div className="reactive-footer__col">
            <div>
              <BrandMark size="lg" />
              <p className="reactive-footer__tagline">
                Frames that{' '}
                <span className="display-rotalic" style={{ color: 'var(--green)' }}>
                  move.
                </span>
              </p>
              <p className="reactive-footer__sub">
                {cms.site.description}
              </p>
            </div>

            <a
              href={`mailto:${cms.site.email}`}
              className="mono-label"
              style={{ color: 'var(--ht-ink)', fontSize: '12px', textDecoration: 'underline' }}
            >
              {cms.site.email}
            </a>
          </div>

          {/* Middle Column — Uploaded 3D Social Icons */}
          <div className="reactive-footer__col">
            <div>
              <div className="reactive-footer__block-label">Join &amp; Follow {cms.site.brandName}</div>
              <div className="reactive-footer__socials">
                {socialChannels.map((social) =>
                  social.url ? (
                    <a
                      key={social.id}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="social-3d-btn"
                      title={social.hint}
                      aria-label={`${social.name}: ${social.hint}`}
                      onMouseEnter={() => setActiveSocialHint(social.hint)}
                    >
                      <img
                        src={social.icon}
                        alt={
                          social.id === 'discord'
                            ? alts.discordIconAlt
                            : social.id === 'instagram'
                              ? alts.instagramIconAlt
                              : alts.linkedinIconAlt
                        }
                        loading="lazy"
                        decoding="async"
                        className="social-3d-btn__icon"
                      />
                      <span>{social.name}</span>
                    </a>
                  ) : (
                    <button
                      key={social.id}
                      type="button"
                      className="social-3d-btn"
                      title={social.hint}
                      aria-label={`${social.name}: ${social.hint}`}
                      onMouseEnter={() => setActiveSocialHint(social.hint)}
                      onClick={() => setActiveSocialHint(`${social.name}: ${social.hint}`)}
                    >
                      <img
                        src={social.icon}
                        alt={
                          social.id === 'discord'
                            ? alts.discordIconAlt
                            : social.id === 'instagram'
                              ? alts.instagramIconAlt
                              : alts.linkedinIconAlt
                        }
                        loading="lazy"
                        decoding="async"
                        className="social-3d-btn__icon"
                      />
                      <span>{social.name}</span>
                    </button>
                  )
                )}

                <a
                  href={joinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-3d-btn social-3d-btn--join"
                  title="Join SPAARK — Collaborator & Project Form"
                  aria-label="Join SPAARK (opens Google Form in new tab)"
                  onMouseEnter={() => setActiveSocialHint('Join SPAARK · Collaborator & Project Form')}
                >
                  <span className="social-3d-btn__badge" aria-hidden="true">
                    <BriefcaseBusiness size={16} />
                  </span>
                  <span>Join {cms.site.brandName}</span>
                </a>
              </div>
              <div className="social-3d-note" aria-live="polite">
                {activeSocialHint || `${cms.site.instagramHandle} · ${cms.site.discordUrl.replace(/^https?:\/\//i, '')}`}
              </div>
            </div>

            <p className="reactive-footer__legal">
              {cms.site.footerNote ||
                `${cms.site.city}, ${cms.site.region} · ${cms.site.country} — Video editing, motion design, content strategy, and creative shoots.`}
            </p>
          </div>

          {/* Right Column — Navigation & Studio Rights */}
          <div className="reactive-footer__col">
            <div>
              <div className="reactive-footer__block-label">Navigate</div>
              <ul className="reactive-footer__links">
                {(['home', 'services', 'work', 'about', 'contact'] as NavSectionId[]).map((id) => (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      className="reactive-footer__link"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(id);
                      }}
                    >
                      <span style={{ textTransform: 'capitalize' }}>{id}</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>

              <div
                style={{
                  marginTop: '14px',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '10px',
                  fontSize: '12px',
                  fontWeight: 700,
                }}
              >
                {firstPublishedService && (
                  <a
                    href={firstPublishedService.path}
                    onClick={(e) => handleSubpageLink(e, firstPublishedService.path)}
                    style={{ textDecoration: 'underline' }}
                  >
                    Services
                  </a>
                )}
                <a
                  href="/blog"
                  onClick={(e) => handleSubpageLink(e, '/blog')}
                  style={{ textDecoration: 'underline' }}
                >
                  Blog
                </a>
                <a
                  href="/faq"
                  onClick={(e) => handleSubpageLink(e, '/faq')}
                  style={{ textDecoration: 'underline' }}
                >
                  FAQ
                </a>
              </div>
            </div>

            <p className="reactive-footer__legal">
              © {COPYRIGHT_YEAR} {cms.site.brandName} Studio. {cms.site.tagline}.
            </p>
          </div>
        </div>
      </div>

      {/* Harvest Hall-Inspired Interactive Physics Token Pile in SPAARK Theme Colors */}
      <div ref={stageRef} className="reactive-footer__stage">
        <div className="reactive-footer__stage-meta">
          <span className="reactive-footer__hint">Move or click to scatter</span>
          <button
            type="button"
            className="reactive-footer__top-btn"
            onClick={() => onNavigate('home')}
          >
            <span>Top</span>
            <ArrowUp size={13} aria-hidden="true" />
          </button>
        </div>

        <canvas
          ref={canvasRef}
          className="reactive-footer__canvas"
          aria-label="Interactive SPAARK studio badges — move or click to scatter"
        />
      </div>
    </footer>
  );
};
