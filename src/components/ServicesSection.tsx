import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Camera,
  Heart,
  Play,
  Sparkles,
  Tv,
  Wand2,
} from 'lucide-react';
import { ScrollReveal } from './motion/ScrollReveal';
import { ensureGsapPlugins, prefersReducedMotion } from './motion/gsapSetup';
import { TornTape } from './HuggoElements';
import './ServicesSection.css';

interface ServiceItem {
  num: string;
  id: 'editing' | 'motion' | 'content' | 'production';
  title: string;
  description: string;
  pillColor: string;
  handNote: string;
  deliverables: string[];
}

const SERVICES: ServiceItem[] = [
  {
    num: '01',
    id: 'editing',
    title: 'Video Editing',
    description:
      'Short-form reels, long-form videos, ads, brand films and storytelling.',
    pillColor: '#ff9ccb',
    handNote: 'fast cuts & great hooks!',
    deliverables: ['Instagram Reels', 'YouTube Videos', 'Brand Films', 'Video Ads'],
  },
  {
    num: '02',
    id: 'motion',
    title: 'Motion Graphics',
    description:
      '2D animation, typography animation, transitions and visual effects.',
    pillColor: '#ffd51f',
    handNote: 'words & shapes come alive!',
    deliverables: ['2D Animation', 'Title Animation', 'Smooth Transitions', 'Visual Effects'],
  },
  {
    num: '03',
    id: 'content',
    title: 'Content Design',
    description:
      'Creative concepts, social media content, visual storytelling and content direction.',
    pillColor: '#ffc6a0',
    handNote: 'made to stop the scroll!',
    deliverables: ['Post Concepts', 'Social Campaigns', 'Story Direction', 'Visual Ideas'],
  },
  {
    num: '04',
    id: 'production',
    title: 'Shoot & Production',
    description:
      'Creative shoots, video production and visual execution.',
    pillColor: '#c9f227',
    handNote: 'lights, camera & finish!',
    deliverables: ['Brand Shoots', 'On-Set Direction', 'Lighting & Filming', 'Color Finish'],
  },
];

export const ServicesSection: React.FC<{ onInquireService?: (serviceTitle: string) => void }> = ({
  onInquireService,
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const mockupRef = useRef<HTMLDivElement>(null);
  const tagsRef = useRef<HTMLDivElement>(null);
  const active = SERVICES[activeIdx];

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const { gsap } = ensureGsapPlugins();

    const ctx = gsap.context(() => {
      if (mockupRef.current) {
        gsap.fromTo(
          mockupRef.current,
          { opacity: 0.25, y: 12, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 0.42, ease: 'back.out(1.4)' }
        );
      }
      if (tagsRef.current) {
        gsap.fromTo(
          tagsRef.current.children,
          { opacity: 0, y: 8, scale: 0.9 },
          { opacity: 1, y: 0, scale: 1, duration: 0.34, stagger: 0.04, ease: 'back.out(1.5)' }
        );
      }
    });

    return () => ctx.revert();
  }, [activeIdx]);

  return (
    <section id="services" className="services" aria-labelledby="services-heading">
      <div className="container">
        <div className="services__header">
          <div>
            <ScrollReveal>
              <span className="section-eyebrow">
                <Sparkles size={13} aria-hidden="true" />
                02 — What We Make
              </span>
            </ScrollReveal>
            <h2 id="services-heading" className="services__heading">
              Built for screens
              <br />
              that move people.
            </h2>
            <p className="services__hand-hint">psst, peel the tape or pick a screen →</p>
          </div>

          <ScrollReveal delayMs={120}>
            <p className="services__intro">
              Tap any service on the left to see the exact kind of screen and story we build for your brand.
            </p>
          </ScrollReveal>
        </div>

        <div className="services__layout">
          {/* Interactive Tactile Service Cards */}
          <div className="services__list" role="tablist" aria-label="SPAARK Services">
            {SERVICES.map((svc, idx) => {
              const isActive = idx === activeIdx;
              return (
                <div key={svc.id} data-drop style={{ position: 'relative' }}>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`service-card ${isActive ? 'is-active' : ''}`}
                    data-cursor="VIEW"
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={() => setActiveIdx(idx)}
                  >
                    <span className="service-card__num">{svc.num}</span>
                    <div>
                      <h3 className="service-card__title">{svc.title}</h3>
                      <p className="service-card__desc">{svc.description}</p>
                    </div>
                    <span className="service-card__arrow" aria-hidden="true">
                      <ArrowUpRight size={18} />
                    </span>
                  </button>
                  {idx % 2 === 0 && <TornTape kind="masking" x="90%" y="4%" w="92px" r={28} peel />}
                </div>
              );
            })}
          </div>

          {/* Right-Hand Easy-to-Understand Screen Preview Board */}
          <div className="services__stage-wrap">
            <div className="screen-board" data-drop role="tabpanel" aria-label={active.title}>
              <TornTape kind="washi" x="14%" y="0%" w="110px" r={-14} peel />
              <TornTape kind="print" x="86%" y="99%" w="104px" r={16} peel />

              <div className="screen-board__top">
                <span
                  className="screen-board__pill"
                  style={{ backgroundColor: active.pillColor, color: '#3b1d0a' }}
                >
                  {active.num} · {active.title}
                </span>
                <span className="screen-board__note">{active.handNote}</span>
              </div>

              <div ref={mockupRef} className="screen-board__mockup">
                {active.id === 'editing' && (
                  <div className="ez-screens-pair">
                    <div className="ez-phone" aria-hidden="true">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="mono-label" style={{ fontSize: '9px' }}>REEL</span>
                        <Heart size={12} fill="#0d4f20" color="#0d4f20" />
                      </div>
                      <div style={{ textAlign: 'center' }}>
                        <div
                          style={{
                            width: '34px',
                            height: '34px',
                            margin: '0 auto',
                            borderRadius: '999px',
                            background: '#fffaf0',
                            border: '2px solid #3b1d0a',
                            display: 'grid',
                            placeItems: 'center',
                          }}
                        >
                          <Play size={13} fill="#3b1d0a" />
                        </div>
                        <div
                          className="display-rotalic"
                          style={{
                            marginTop: '6px',
                            fontSize: '15px',
                          }}
                        >
                          9:16 Vertical
                        </div>
                      </div>
                      <div style={{ height: '6px', borderRadius: '99px', background: '#fffaf0', overflow: 'hidden' }}>
                        <div style={{ width: '68%', height: '100%', background: '#0d4f20' }} />
                      </div>
                    </div>

                    <div className="ez-wide" aria-hidden="true">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="mono-label" style={{ fontSize: '9.5px' }}>WIDESCREEN FILM</span>
                        <Tv size={14} />
                      </div>
                      <div className="display-regular" style={{ fontSize: '26px', lineHeight: 0.9 }}>
                        Stories That Stick
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Play size={12} fill="#0d4f20" />
                        <div style={{ flex: 1, height: '6px', borderRadius: '99px', background: '#fffaf0' }}>
                          <div style={{ width: '52%', height: '100%', borderRadius: '99px', background: '#0d4f20' }} />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {active.id === 'motion' && (
                  <div className="ez-motion-stage" aria-hidden="true">
                    <div>
                      <div className="mono-label" style={{ fontSize: '10px', opacity: 0.75 }}>
                        2D ANIMATION &amp; TYPE
                      </div>
                      <div className="display-regular" style={{ fontSize: '36px', lineHeight: 0.88, marginTop: '6px' }}>
                        Words
                        <br />
                        That Bounce
                      </div>
                      <div className="display-rotalic" style={{ fontSize: '20px', marginTop: '6px' }}>
                        logos, titles &amp; explainers
                      </div>
                    </div>
                    <div className="ez-motion-ball">
                      <Wand2 size={28} color="#3b1d0a" />
                    </div>
                  </div>
                )}

                {active.id === 'content' && (
                  <div className="ez-feed-grid" aria-hidden="true">
                    {[
                      { tag: 'SLIDE 01', title: 'Big Hook', bg: '#ffd51f' },
                      { tag: 'SLIDE 02', title: 'Clear Idea', bg: '#ff9ccb' },
                      { tag: 'SLIDE 03', title: 'Share It!', bg: '#c9f227' },
                    ].map((slide) => (
                      <div key={slide.tag} className="ez-feed-card" style={{ backgroundColor: slide.bg }}>
                        <span className="mono-label" style={{ fontSize: '9px' }}>{slide.tag}</span>
                        <div className="display-regular" style={{ fontSize: '18px', lineHeight: 0.95 }}>
                          {slide.title}
                        </div>
                        <Heart size={13} fill="#3b1d0a" color="#3b1d0a" />
                      </div>
                    ))}
                  </div>
                )}

                {active.id === 'production' && (
                  <div className="ez-set-frame" aria-hidden="true">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="mono-label" style={{ color: '#c9f227', fontSize: '10px' }}>
                        ● ON-SET SHOOT
                      </span>
                      <Camera size={18} color="#ffd51f" />
                    </div>
                    <div className="display-regular" style={{ fontSize: '30px', lineHeight: 0.92, color: '#fffaf0' }}>
                      Lights. Camera.
                      <br />
                      Final Cut.
                    </div>
                    <div className="display-rotalic" style={{ fontSize: '21px', color: '#ffc6a0' }}>
                      planned, filmed &amp; color graded for you
                    </div>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div ref={tagsRef} className="screen-board__tags">
                  {active.deliverables.map((d) => (
                    <span key={d} className="screen-board__tag">
                      {d}
                    </span>
                  ))}
                </div>

                {onInquireService && (
                  <button
                    type="button"
                    className="btn-pill btn-pill--primary"
                    data-cursor="TALK"
                    onClick={() => onInquireService(active.title)}
                    style={{ alignSelf: 'flex-start', padding: '10px 18px', fontSize: '13px' }}
                  >
                    <span>Discuss {active.title}</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
