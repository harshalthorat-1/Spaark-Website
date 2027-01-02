import React, { useState } from 'react';
import { ArrowUpRight, HelpCircle, Plus } from 'lucide-react';
import type { FaqItem } from '../cms/cmsTypes';
import { ScrollReveal } from './motion/ScrollReveal';
import { MagneticButton } from './motion/MagneticButton';
import { useCmsData } from '../cms/cmsStore';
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
  const cms = useCmsData();
  const hc = cms.homeContent;
  const featured = faqs.filter((item) => item.featuredOnHome);
  const visibleFaqs = (featured.length > 0 ? featured : faqs).slice(0, 5);
  const [activeId, setActiveId] = useState<string | null>(null);

  return (
    <section id="faq" className="home-faq" aria-labelledby="home-faq-heading">
      <div className="container home-faq__grid">
        <div className="home-faq__intro">
          <ScrollReveal>
            <span className="section-eyebrow">
              <HelpCircle size={13} aria-hidden="true" />
              Frequently Asked Questions
            </span>
          </ScrollReveal>

          <ScrollReveal delayMs={60}>
            <h2 id="home-faq-heading" className="home-faq__heading">
              {hc?.faqHeadingLine1 || 'Got Questions?'}
              <br />
              We Kept It <span className="home-faq__accent">{hc?.faqHeadingHighlight || 'Clear.'}</span>
            </h2>
          </ScrollReveal>

          <ScrollReveal delayMs={120}>
            <p className="home-faq__desc">
              {hc?.faqIntro ||
                'Hover over any question to reveal its answer immediately — or browse our complete categorized FAQ directory.'}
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

        <div
          className="home-faq__list"
          role="region"
          aria-label="Frequently Asked Questions"
          onMouseLeave={() => setActiveId(null)}
        >
          {visibleFaqs.map((item, idx) => {
            const isOpen = activeId === item.id;
            return (
              <div
                key={item.id}
                className={`home-faq__item ${isOpen ? 'is-open' : ''}`}
                onPointerEnter={(e) => {
                  if (e.pointerType !== 'touch') setActiveId(item.id);
                }}
                onMouseEnter={() => setActiveId(item.id)}
              >
                <button
                  type="button"
                  className="home-faq__question"
                  aria-expanded={isOpen}
                  aria-controls={`home-faq-panel-${item.id}`}
                  onClick={() => setActiveId((prev) => (prev === item.id ? null : item.id))}
                >
                  <span className="home-faq__question-text">
                    <span className="home-faq__num">{idx + 1}.</span> {item.question}
                  </span>
                  <span className="home-faq__icon" aria-hidden="true">
                    <Plus size={16} />
                  </span>
                </button>

                <div
                  id={`home-faq-panel-${item.id}`}
                  className="home-faq__answer-wrap"
                  aria-hidden={!isOpen}
                >
                  <div className="home-faq__answer">
                    <p>{item.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
