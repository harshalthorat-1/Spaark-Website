import React, { useEffect, useRef, useState } from 'react';
import { Heart, Pause, Play, Sparkles, Star } from 'lucide-react';
import { ScrollReveal } from './motion/ScrollReveal';
import { ensureGsapPlugins, prefersReducedMotion } from './motion/gsapSetup';
import './TestimonialsSection.css';

interface TestimonialEntry {
  id: string;
  initials: string;
  avatarBg: string;
  avatarInk: string;
  service: string;
  quote: string;
  author: string;
  role: string;
  rating: string;
  stagger: 'up' | 'mid' | 'down';
}

const TESTIMONIAL_ENTRIES: TestimonialEntry[] = [
  {
    id: 'fb-buzzscript',
    initials: 'BS',
    avatarBg: '#c9f227',
    avatarInk: '#0d4f20',
    service: 'Multi-Brand Video Editing',
    quote:
      '“Working with SPAARK makes managing multiple brands seamless. Across Mateya, TidyBlueprints, and Butterscotch, they nail each brand’s tone and deliver crisp edits every time.”',
    author: 'BUZZSCRIPT',
    role: 'Social Media Manager · Multi-Brand',
    rating: '(5)',
    stagger: 'mid',
  },
  {
    id: 'fb-techsummit',
    initials: 'TS',
    avatarBg: '#ffd51f',
    avatarInk: '#3b1d0a',
    service: 'Content Ideas & Editing',
    quote:
      '“SPAARK helped us shape our content ideas from scratch and turn engineering concepts into clear, engaging videos that our Pune students genuinely enjoy watching.”',
    author: 'TECHSUMMIT TRAINERS',
    role: 'Engineering Coaching · Pune',
    rating: '(5)',
    stagger: 'up',
  },
  {
    id: 'fb-beep',
    initials: 'BC',
    avatarBg: '#1f9e3c',
    avatarInk: '#fffaf0',
    service: 'Social Page Reels & Edits',
    quote:
      '“Every video SPAARK edits for our page keeps learners hooked from the opening second. Clean pacing, sharp captions, and super smooth turnaround.”',
    author: 'BEEP CAREER',
    role: 'Skills & Certification Platform',
    rating: '(5)',
    stagger: 'down',
  },
  {
    id: 'fb-neha',
    initials: 'NH',
    avatarBg: '#ff9ccb',
    avatarInk: '#3b1d0a',
    service: 'Event Video Editing',
    quote:
      '“They turned our event footage into vibrant, fast-paced highlight edits that captured the exact energy, crowd moments, and vibe of the day.”',
    author: 'NEHA HEBALKAR',
    role: 'Events & Live Highlights',
    rating: '(5)',
    stagger: 'mid',
  },
  {
    id: 'fb-roshni',
    initials: 'RK',
    avatarBg: '#ffc6a0',
    avatarInk: '#3b1d0a',
    service: 'Instagram Reels Editing',
    quote:
      '“SPAARK understands timing and screen presence. Their edits keep my Instagram reels polished, expressive, and ready for a massive audience.”',
    author: 'ROSHNI KAPOOR',
    role: 'Actor · 5M+ Followers on Instagram',
    rating: '(5)',
    stagger: 'up',
  },
  {
    id: 'fb-shivoham',
    initials: 'SH',
    avatarBg: '#ff7a1a',
    avatarInk: '#fffaf0',
    service: 'AI Stories & Visual Editing',
    quote:
      '“They blended AI visuals with thoughtful storytelling and calm pacing so every spiritual story on our page feels deeply cinematic and memorable.”',
    author: 'SHIVOHAM',
    role: 'Spiritual Storytelling Page',
    rating: '(5)',
    stagger: 'down',
  },
  {
    id: 'fb-amogh',
    initials: 'AK',
    avatarBg: '#c9f227',
    avatarInk: '#0d4f20',
    service: 'Creator Video Editing',
    quote:
      '“Chess content lives or dies by pacing and clarity. SPAARK’s edits keep every breakdown sharp, engaging, and easy to follow.”',
    author: 'AMOGH K',
    role: 'Chess Content Creator',
    rating: '(5)',
    stagger: 'mid',
  },
];

export const TestimonialsSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [paused, setPaused] = useState(false);

  // GSAP ScrollTrigger horizontal drift on background word + spring sticker entrance
  useEffect(() => {
    const root = sectionRef.current;
    if (!root || prefersReducedMotion()) return;

    const { gsap } = ensureGsapPlugins();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.testimonials__bg-word',
        { xPercent: -3.5 },
        {
          xPercent: 3.5,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.75,
          },
        }
      );

      gsap.from('.testimonials__burst', {
        scale: 0.65,
        rotation: -18,
        opacity: 0,
        duration: 0.85,
        ease: 'elastic.out(1, 0.5)',
        scrollTrigger: {
          trigger: root,
          start: 'top 76%',
          once: true,
        },
      });

      gsap.from('.testimonials__heart-bubble', {
        scale: 0.5,
        y: 16,
        opacity: 0,
        duration: 0.75,
        delay: 0.12,
        ease: 'back.out(1.7)',
        scrollTrigger: {
          trigger: root,
          start: 'top 76%',
          once: true,
        },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="feedback"
      className="testimonials"
      aria-labelledby="testimonials-heading"
    >
      <div className="container testimonials__header">
        <ScrollReveal>
          <span className="section-eyebrow">
            <Sparkles size={13} aria-hidden="true" />
            05 — Client Feedback
          </span>
        </ScrollReveal>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <span className="mono-label" style={{ color: 'var(--ink-soft)' }}>
            Creators, educators &amp; brands we&apos;ve edited for
          </span>
          <button
            type="button"
            className="testimonials__pause-btn"
            aria-pressed={paused}
            aria-label={paused ? 'Resume testimonial marquee' : 'Pause testimonial marquee'}
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? <Play size={11} /> : <Pause size={11} />}
            <span>{paused ? 'Play' : 'Pause'}</span>
          </button>
        </div>
      </div>

      <div className="testimonials__stage">
        <h2 id="testimonials-heading" className="testimonials__bg-word" aria-label="Client Testimonials">
          Testimonial
        </h2>

        {/* Spiky Sticker Badge ("What Clients Say") */}
        <div className="testimonials__burst" aria-hidden="true">
          <svg
            viewBox="0 0 180 94"
            fill="none"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
          >
            <path
              d="M90 2L101 13L116 4L123 18L140 11L142 27L160 24L157 40L176 42L167 56L178 69L161 74L165 89L146 84L142 93L126 83L116 92L104 80L90 91L76 80L64 92L54 83L38 93L34 84L15 89L19 74L2 69L13 56L4 42L23 40L20 24L38 27L40 11L57 18L64 4L79 13L90 2Z"
              fill="#ff7a1a"
              stroke="#3b1d0a"
              strokeWidth="2.5"
            />
          </svg>
          <span className="testimonials__burst-text">
            What
            <br />
            Clients Say
          </span>
        </div>

        {/* Speech Bubble Heart Sticker */}
        <div className="testimonials__heart-bubble" aria-hidden="true">
          <Heart size={22} fill="#fffaf0" color="#3b1d0a" strokeWidth={2} />
        </div>

        {/* Bold SPAARK Asterisk / Sparkle Badge */}
        <svg
          className="testimonials__asterisk"
          width="84"
          height="84"
          viewBox="0 0 84 84"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M35 6H49V28L64.5 12.5L74.5 22.5L59 38H78V52H59L74.5 67.5L64.5 77.5L49 62V80H35V62L19.5 77.5L9.5 67.5L25 52H6V38H25L9.5 22.5L19.5 12.5L35 28V6Z"
            fill="#c9f227"
            stroke="#0d4f20"
            strokeWidth="2.5"
          />
        </svg>

        {/* Continuous Leftward Moving Cards */}
        <div
          className={`testimonials__marquee ${paused ? 'is-paused' : ''}`}
          data-cursor="VIEW"
        >
          <div className="testimonials__track">
            {[...TESTIMONIAL_ENTRIES, ...TESTIMONIAL_ENTRIES].map((item, idx) => (
              <article
                key={`${item.id}-${idx}`}
                className={`feedback-card feedback-card--${item.stagger}`}
              >
                <div
                  className="feedback-card__avatar"
                  style={{ backgroundColor: item.avatarBg, color: item.avatarInk }}
                  aria-hidden="true"
                >
                  {item.initials}
                </div>

                <div>
                  <span className="feedback-card__service">{item.service}</span>
                  <p className="feedback-card__quote">{item.quote}</p>
                  <div className="feedback-card__meta">
                    <div>
                      <div className="feedback-card__author">{item.author}</div>
                      <div className="feedback-card__role">{item.role}</div>
                    </div>
                    <span className="feedback-card__rating">
                      <Star size={12} fill="#0d4f20" color="#0d4f20" aria-hidden="true" />
                      <span>{item.rating}</span>
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
