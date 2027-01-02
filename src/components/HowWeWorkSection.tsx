import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Clapperboard,
  ScanSearch,
  SmilePlus,
  UploadCloud,
  Wand2,
} from 'lucide-react';
import { ScrollReveal } from './motion/ScrollReveal';
import { MagneticButton } from './motion/MagneticButton';
import { useCmsData } from '../cms/cmsStore';
import './HowWeWorkSection.css';

interface HowWeWorkSectionProps {
  onContactClick: () => void;
}

const STEP_ICONS = [
  <UploadCloud key="01" size={22} aria-hidden="true" />,
  <ScanSearch key="02" size={22} aria-hidden="true" />,
  <Wand2 key="03" size={22} aria-hidden="true" />,
  <SmilePlus key="04" size={22} aria-hidden="true" />,
];

const DEFAULT_STEPS = [
  {
    num: '01',
    shortLabel: 'Raw Data',
    title: 'Client Sends Raw Footage',
    description:
      'You drop your unedited clips, product shots, reference links, or a quick voice note via Google Drive, Frame.io, or WhatsApp.',
    tag: 'Raw clips · Brief',
    accentBg: 'var(--ht-paper)',
  },
  {
    num: '02',
    shortLabel: 'Analyze',
    title: 'We Watch, Analyze & Cut Hooks',
    description:
      'We review every frame, pick the strongest moments, structure the opening 3 seconds, and lock tight pacing before polishing.',
    tag: 'Storyline · Hook cut',
    accentBg: 'var(--ht-yellow)',
  },
  {
    num: '03',
    shortLabel: 'Edit & Make Nice',
    title: 'Edit, Motion & Sound Polish',
    description:
      'Our Pune crew layers seamless cuts, custom 2D motion graphics, crisp captions, rich color grading, and punchy SFX.',
    tag: 'Motion · Color · SFX',
    accentBg: 'var(--ht-blush)',
  },
  {
    num: '04',
    shortLabel: 'Share & Happy',
    title: 'Share Cut & Client Happy',
    description:
      'We send a clean review link, dial in any tweaks fast, and deliver crisp 9:16 Reels or 16:9 exports ready to publish.',
    tag: 'Fast review · Final master',
    accentBg: 'var(--ht-sky)',
  },
];

export const HowWeWorkSection: React.FC<HowWeWorkSectionProps> = ({ onContactClick }) => {
  const cms = useCmsData();
  const [activeStep, setActiveStep] = useState(0);

  const hc = cms.homeContent;
  const workflowSteps = (cms.processSteps && cms.processSteps.length > 0 ? cms.processSteps : DEFAULT_STEPS).map(
    (step, idx) => ({
      ...step,
      icon: STEP_ICONS[idx % STEP_ICONS.length],
    })
  );

  return (
    <section
      id="process"
      className="process-section"
      aria-labelledby="process-heading"
    >
      <div className="container">
        <div className="process-section__top">
          <div>
            <ScrollReveal>
              <span className="section-eyebrow">
                <Clapperboard size={13} aria-hidden="true" />
                {hc?.processEyebrow || 'How We Work'}
              </span>
            </ScrollReveal>

            <ScrollReveal delayMs={70}>
              <h2 id="process-heading" className="process-section__heading">
                {hc?.processHeadingLine1 || 'How Work'}{' '}
                <span className="process-section__heading-cream">
                  {hc?.processHeadingHighlight || 'Gets Done.'}
                </span>
              </h2>
            </ScrollReveal>
          </div>

          <ScrollReveal delayMs={130}>
            <p className="process-section__lead">
              {hc?.processLead ||
                'Simple, zero-headache workflow from messy raw clips to scroll-stopping finished edits — without chasing updates.'}
            </p>
          </ScrollReveal>
        </div>

        {/* Interactive pipeline strip */}
        <div className="process-pipeline" aria-label="Workflow summary steps">
          {workflowSteps.map((step, index) => (
            <React.Fragment key={step.num}>
              <button
                type="button"
                className={`process-pipeline__pill ${activeStep === index ? 'is-active' : ''}`}
                onClick={() => setActiveStep(index)}
                onMouseEnter={() => setActiveStep(index)}
              >
                <span className="mono-label process-pipeline__num">{step.num}</span>
                <span>{step.shortLabel}</span>
              </button>
              {index < workflowSteps.length - 1 && (
                <ArrowRight size={16} className="process-pipeline__arrow" aria-hidden="true" />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* 4 Step Cards */}
        <ol className="process-grid">
          {workflowSteps.map((step, index) => {
            const isHighlighted = activeStep === index;
            return (
              <li
                key={step.num}
                className={`process-card ${isHighlighted ? 'is-active' : ''}`}
                style={{ '--card-accent': step.accentBg } as React.CSSProperties}
                onMouseEnter={() => setActiveStep(index)}
                onClick={() => setActiveStep(index)}
              >
                <div className="process-card__head">
                  <span className="process-card__badge">Step {step.num}</span>
                  <span className="process-card__icon-box">{step.icon}</span>
                </div>

                <h3 className="process-card__title">{step.title}</h3>
                <p className="process-card__desc">{step.description}</p>

                <div className="process-card__foot">
                  <span className="mono-label process-card__tag">{step.tag}</span>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="process-cta-bar">
          <div className="process-cta-bar__text">
            <strong>Got raw footage waiting in Drive?</strong>
            <span>Drop your clips and we handle analysis, editing, motion, and final polish.</span>
          </div>
          <MagneticButton
            className="btn-pill btn-pill--primary"
            onClick={onContactClick}
            data-cursor="START"
          >
            <span>Send Footage &amp; Brief</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </MagneticButton>
        </div>
      </div>
    </section>
  );
};
