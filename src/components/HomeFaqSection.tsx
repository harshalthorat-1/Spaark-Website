import React from 'react';
import { ArrowUpRight, HelpCircle, Plus } from 'lucide-react';
import type { FaqItem } from '../cms/cmsTypes';
import { ScrollReveal } from './motion/ScrollReveal';
import { MagneticButton } from './motion/MagneticButton';
import './HomeFaqSection.css';

interface HomeFaqSectionProps {
  faqs: FaqItem[];
  onContactClick: () => void;
  onOpenFullFaq: () => void;
}

export const HomeFaqSection: React.FC<HomeFaqSectionProps> = ({
  faqs,
  onContactClick,
  onOpenFullFaq,
}) => {
  const visibleFaqs = faqs.slice(0, 5);

  return (
    <section id="faq" className="home-faq" aria-labelledby="home-faq-heading">
      <div className="container home-faq__grid">
        <div className="home-faq__intro">
          <ScrollReveal>
            <span className="section-eyebrow">
              <HelpCircle size={13} aria-hidden="true" />
              Quick Answers
            </span>
          </ScrollReveal>

          <ScrollReveal delayMs={60}>
            <h2 id="home-faq-heading" className="home-faq__heading">
              Got Questions?
              <br />
              We Kept It <span className="home-faq__accent">Clear.</span>
            </h2>
          </ScrollReveal>

          <ScrollReveal delayMs={120}>
            <p className="home-faq__desc">
              Straight answers on turnaround times, how raw footage works, revision rounds, and working with our Pune team remotely or in person.
            </p>
          </ScrollReveal>

          <ScrollReveal delayMs={180}>
            <div className="home-faq__actions">
              <MagneticButton
                className="btn-pill btn-pill--primary"
                onClick={onContactClick}
                data-cursor="ASK"
              >
                <span>Ask Us Directly</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </MagneticButton>

              <a
                href="/faq"
                className="btn-pill btn-pill--ghost"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenFullFaq();
                }}
              >
                <span>View All FAQs</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </ScrollReveal>
        </div>

        <div className="home-faq__list" role="region" aria-label="Frequently Asked Questions">
          {visibleFaqs.map((item, idx) => (
            <details key={item.id} className="home-faq__item" open={idx === 0}>
              <summary className="home-faq__question">
                <span>{item.question}</span>
                <span className="home-faq__icon" aria-hidden="true">
                  <Plus size={16} />
                </span>
              </summary>
              <div className="home-faq__answer">
                <p>{item.answer}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
};
