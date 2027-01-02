import React, { useEffect, useRef } from 'react';
import { ArrowUpRight, MapPin, Sparkles } from 'lucide-react';
import { ScrollReveal } from './motion/ScrollReveal';
import { MagneticButton } from './motion/MagneticButton';
import { ensureGsapPlugins, prefersReducedMotion } from './motion/gsapSetup';
import { TornTape } from './HuggoElements';
import { useCmsData } from '../cms/cmsStore';
import { ResolvedImg } from './common/ResolvedMedia';
import './AboutSection.css';

interface AboutSectionProps {
  onContactClick: () => void;
  teamPhotoAlt?: string;
}

export const AboutSection: React.FC<AboutSectionProps> = ({
  onContactClick,
  teamPhotoAlt,
}) => {
  const cms = useCmsData();
  const sectionRef = useRef<HTMLElement>(null);
  const crewMembers = cms.crew;
  const hc = cms.homeContent;
  const aboutLines = (hc?.aboutHeading || 'Small team.\nBig creative\nenergy.').split('\n');
  const aboutDesc =
    hc?.aboutDescription ||
    'SPAARK is an independent creative studio based in Pune, Maharashtra — helping brands and creators communicate through thoughtful visuals, motion and storytelling.';
  const teamImg = hc?.aboutImagePath || '/images/spaark-team.png';
  const resolvedAlt =
    teamPhotoAlt ||
    cms.mediaAlts.teamPhotoAlt ||
    'Cartoon illustration of the three-member SPAARK creative team taking a selfie';

  useEffect(() => {
    const root = sectionRef.current;
    if (!root || prefersReducedMotion()) return;
    if (!window.matchMedia('(pointer: fine) and (hover: hover)').matches) return;

    const { gsap } = ensureGsapPlugins();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.about-seal',
        { y: 18 },
        {
          y: -24,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.7,
          },
        }
      );
      gsap.fromTo(
        '.about-sticky-note',
        { y: -14 },
        {
          y: 22,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.7,
          },
        }
      );
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="about"
      aria-labelledby="about-heading"
    >
      <div className="container about__grid">
        <div>
          <ScrollReveal>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
              <span className="section-eyebrow">
                <Sparkles size={13} aria-hidden="true" />
                04 — About SPAARK
              </span>
              <span
                className="section-eyebrow"
                style={{ backgroundColor: 'var(--ht-paper)', color: 'var(--ht-ink)' }}
              >
                <MapPin size={13} aria-hidden="true" />
                {cms.site.city}, {cms.site.region}
              </span>
            </div>
          </ScrollReveal>

          <h2 id="about-heading" className="about__heading">
            {aboutLines.map((line, i) => (
              <React.Fragment key={i}>
                {i > 0 && <br />}
                {line}
              </React.Fragment>
            ))}
          </h2>

          <ScrollReveal delayMs={120}>
            <p className="about__desc">
              {aboutDesc}
            </p>
          </ScrollReveal>

          <ScrollReveal delayMs={160}>
            <div className="about__crew">
              <span className="mono-label" style={{ color: 'var(--ht-cocoa)' }}>
                Meet the Crew on Instagram
              </span>
              <div className="about__crew-list">
                {crewMembers.map((member) => {
                  const handle = member.instagram
                    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, '@')
                    .replace(/\/+$/, '');
                  return (
                    <a
                      key={member.name}
                      href={member.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="crew-pill"
                      data-cursor="VIEW"
                    >
                      <span className="crew-pill__name">{member.name}</span>
                      <span className="crew-pill__handle">{handle}</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  );
                })}
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={180}>
            <div className="about__pillars">
              <div className="about__pillar">
                <div className="about__pillar-title">Direct Collaboration</div>
                <div className="about__pillar-sub">
                  You work straight with the editors, motion artists, and directors shaping your frames.
                </div>
              </div>
              <div className="about__pillar">
                <div className="about__pillar-title">Craft Over Clutter</div>
                <div className="about__pillar-sub">
                  Every transition, beat, and color grade serves the story instead of distracting from it.
                </div>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={240}>
            <div style={{ marginTop: '28px' }}>
              <MagneticButton
                className="btn-pill btn-pill--primary"
                data-cursor="TALK"
                onClick={onContactClick}
              >
                <span>Work With Us</span>
                <ArrowUpRight size={17} aria-hidden="true" />
              </MagneticButton>
            </div>
          </ScrollReveal>
        </div>

        {/* 3-Member Illustrated Team Collage with Peelable Tape & Sticky Note */}
        <div className="about__collage">
          <div className="about-seal" aria-hidden="true">
            <span>Crew</span>
            <b>{crewMembers.length}</b>
            <span>minds</span>
          </div>

          <div
            data-drop
            style={{ width: '100%', display: 'flex', justifyContent: 'center', position: 'relative', zIndex: 2 }}
          >
            <figure className="team-frame">
              <TornTape kind="masking" x="18%" y="0%" w="110px" r={-16} peel />
              <TornTape kind="masking" x="86%" y="98%" w="98px" r={22} peel />

              <div className="team-frame__img-wrap">
                <ResolvedImg
                  src={teamImg}
                  alt={resolvedAlt}
                  loading="lazy"
                  decoding="async"
                  className="team-frame__img"
                />
              </div>
              <figcaption className="team-frame__caption">
                <span className="display-rotalic" style={{ fontSize: '28px', color: 'var(--ht-brown)' }}>
                  — the SPAARK crew
                </span>
                <span className="mono-label" style={{ fontSize: '10.5px', color: 'var(--ht-ink)' }}>
                  3 CREATIVE MINDS
                </span>
              </figcaption>
            </figure>
          </div>

          <div className="about-sticky-note" data-drop aria-hidden="true">
            <TornTape kind="clear" x="50%" y="0%" w="96px" r={-4} peel />
            <h3>studio list</h3>
            <ul>
              <li className="is-done">find the hook</li>
              <li className="is-done">cut to rhythm</li>
              <li>animate titles</li>
              <li>ship on time</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};
