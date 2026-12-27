import React, { useState } from 'react';
import { ArrowUpRight, Plus, X } from 'lucide-react';
import './CrewExperienceSection.css';

interface CrewRow {
  id: string;
  name: string;
  role: string;
  handle: string;
  instagram: string;
  color: string;
  points: string[];
  tags: string[];
}

const CREW_ROWS: CrewRow[] = [
  {
    id: 'harshal',
    name: 'Harshal',
    role: 'Creative & Video Editing',
    handle: '@harshalt_11',
    instagram: 'https://www.instagram.com/harshalt_11/',
    color: '#16161A',
    points: [
      'Leads opening 3-second retention hooks, rhythmic editing, and client creative pacing.',
      'Manages recurring reels pipelines for creators, edtech brands, and multi-brand retainers.',
    ],
    tags: ['Reels Editing', 'Retention Pacing', 'Creative Direction'],
  },
  {
    id: 'shubham',
    name: 'Shubham',
    role: 'Motion & Visual Storytelling',
    handle: '@_shubham_3738',
    instagram: 'https://www.instagram.com/_shubham_3738/',
    color: '#3B82F6',
    points: [
      'Builds bespoke 2D UI explainers, kinetic title systems, and animated brand openers.',
      'Transforms technical SaaS flows and complex briefs into clean visual stories.',
    ],
    tags: ['2D Motion', 'After Effects', 'Kinetic Type'],
  },
  {
    id: 'tejas',
    name: 'Tejas',
    role: 'Production & Direction',
    handle: '@k_tejas_dabhade',
    instagram: 'https://www.instagram.com/k_tejas_dabhade/',
    color: '#22C55E',
    points: [
      'Directs on-set commercial framing, lighting setups in Pune, and multi-ratio aspect captures.',
      'Oversees finishing pipelines across color grading, sound design, and platform delivery.',
    ],
    tags: ['Brand Shoots', 'Cinematography', 'Color Finish'],
  },
];

const FANNED_CARDS = [
  { label: 'BEEP 01', sub: 'Reels Cut', bg: '#16161A', fg: '#FFFFFF', rot: '-8deg' },
  { label: 'MATEYA', sub: 'Motion', bg: '#203B2A', fg: '#C9F227', rot: '-4deg' },
  { label: 'CREW', sub: 'Pune HQ', img: '/images/spaark-team.png', rot: '-1deg' },
  { label: 'PIZZA', sub: 'Commercial', bg: '#2B1B17', fg: '#FFD51F', rot: '2.5deg' },
  { label: 'SAAS UI', sub: 'Explainer', bg: '#FFFFFF', fg: '#1E1F28', rot: '5.5deg' },
  { label: 'SHIVOHAM', sub: 'AI Story', bg: '#1F1B2E', fg: '#FF9CCB', rot: '9deg' },
];

const SKILLS_PILLS = [
  'Retention Editing',
  '2D Motion Graphics',
  'SaaS Explainers',
  'Sound Design',
  'Color Grading',
  'Creative Strategy',
  'Brand Shoots',
];

const TOOL_PILLS = [
  'Premiere Pro',
  'After Effects',
  'DaVinci Resolve',
  'Blender',
  'Illustrator',
  'Photoshop',
  'Frame.io',
];

interface CrewExperienceSectionProps {
  teamPhotoAlt?: string;
}

export const CrewExperienceSection: React.FC<CrewExperienceSectionProps> = ({
  teamPhotoAlt = 'Illustration of the three-person SPAARK creative crew in Pune',
}) => {
  const [openId, setOpenId] = useState<string | null>('harshal');

  return (
    <div className="crew-band">
      <section className="exp-section wrap" aria-labelledby="crew-exp-heading">
        {/* Fanned Polaroid Mini Visual Deck */}
        <div className="fanned-deck" aria-label="SPAARK studio visual snapshots">
          {FANNED_CARDS.map((card) => (
            <div
              key={card.label}
              className="fanned-card"
              style={
                {
                  '--rot': card.rot,
                  backgroundColor: card.bg || '#FFFFFF',
                  color: card.fg || '#1E1F28',
                } as React.CSSProperties
              }
            >
              {card.img ? (
                <img src={card.img} alt={teamPhotoAlt} loading="lazy" decoding="async" />
              ) : (
                <div className="fanned-card__typo">
                  <span className="mono-label">{card.sub}</span>
                  <strong>{card.label}</strong>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="exp-head">
          <h2 id="crew-exp-heading" className="exp-title">
            Crew, in practice.{' '}
            <span className="exp-title__muted">
              Small Pune team combining editing, 2D motion, and direction
            </span>
          </h2>
        </div>

        <div className="exp-list">
          {CREW_ROWS.map((row) => {
            const isOpen = openId === row.id;
            return (
              <div key={row.id} className={`exp-row ${isOpen ? 'is-open' : ''}`}>
                <button
                  type="button"
                  className="exp-row__trigger"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? null : row.id)}
                >
                  <div className="exp-row__left">
                    <span
                      className="exp-row__circle"
                      style={{ backgroundColor: row.color }}
                      aria-hidden="true"
                    >
                      {row.name[0]}
                    </span>
                    <div>
                      <div className="exp-row__title">
                        <strong>{row.name}</strong>{' '}
                        <span className="exp-row__role">{row.role}</span>
                      </div>
                      <div className="exp-row__sub">Pune, Maharashtra · {row.handle}</div>
                    </div>
                  </div>

                  <div className="exp-row__right">
                    <span className="mono-label exp-row__meta">SPAARK Core</span>
                    <span className="exp-row__plus" aria-hidden="true">
                      {isOpen ? <X size={15} /> : <Plus size={15} />}
                    </span>
                  </div>
                </button>

                <div className="exp-row__panel-wrap" aria-hidden={!isOpen}>
                  <div className="exp-row__panel">
                    <ul>
                      {row.points.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                    <div className="exp-row__foot">
                      <span className="mono-label">{row.tags.join(' · ')}</span>
                      <a
                        href={row.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="exp-row__ig"
                      >
                        <span>{row.handle}</span>
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Skills & Tools Pill Rows */}
        <div className="skills-block">
          <p className="mono-label skills-label">Skills and tools we work with</p>
          <div className="skills-pills">
            {SKILLS_PILLS.map((skill) => (
              <span key={skill} className="skill-pill">
                {skill}
              </span>
            ))}
          </div>
          <div className="skills-pills skills-pills--tools">
            {TOOL_PILLS.map((tool) => (
              <span key={tool} className="skill-pill skill-pill--tool">
                {tool}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
