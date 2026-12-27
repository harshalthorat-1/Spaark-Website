import React, { useState } from 'react';
import { ArrowUpRight, Clock, Coins, HelpCircle, MessageCircle, Plus, Sparkles, X } from 'lucide-react';
import type { FaqItem } from '../cms/cmsTypes';
import './HomeFaqSection.css';

interface HomeFaqSectionProps {
  faqs: FaqItem[];
  onContactClick: () => void;
  onOpenFullFaq: () => void;
}

const FAQ_ICON_COMPONENTS = [Sparkles, HelpCircle, Coins, Clock, MessageCircle];

export const HomeFaqSection: React.FC<HomeFaqSectionProps> = ({
  faqs,
  onContactClick,
  onOpenFullFaq,
}) => {
  const featured = faqs.filter((item) => item.featuredOnHome);
  const visibleFaqs = (featured.length > 0 ? featured : faqs).slice(0, 5);
  const [activeId, setActiveId] = useState<string | null>(null);

  return (
    <section id="faq" className="home-faq-clean wrap" aria-labelledby="home-faq-heading">
      <div className="home-faq-clean__head">
        <h2 id="home-faq-heading" className="home-faq-clean__heading">
          Before we start. <span className="home-faq-clean__muted">FAQ</span>
        </h2>
        <p className="home-faq-clean__sub">
          Hover over any question to preview the answer immediately, or open our full FAQ directory.
        </p>
      </div>

      <div
        className="home-faq-clean__list"
        role="region"
        aria-label="Frequently Asked Questions"
        onMouseLeave={() => setActiveId(null)}
      >
        {visibleFaqs.map((item, idx) => {
          const isOpen = activeId === item.id;
          const IconComp = FAQ_ICON_COMPONENTS[idx % FAQ_ICON_COMPONENTS.length];
          return (
            <div
              key={item.id}
              className={`faq-clean-row ${isOpen ? 'is-open' : ''}`}
              onPointerEnter={(e) => {
                if (e.pointerType !== 'touch') setActiveId(item.id);
              }}
              onMouseEnter={() => setActiveId(item.id)}
            >
              <button
                type="button"
                className="faq-clean-trigger"
                aria-expanded={isOpen}
                aria-controls={`home-faq-panel-${item.id}`}
                onClick={() => setActiveId((prev) => (prev === item.id ? null : item.id))}
              >
                <span className="faq-clean-left">
                  <span className="faq-clean-icon" aria-hidden="true">
                    <IconComp size={16} aria-hidden="true" />
                  </span>
                  <span>
                    {idx + 1}. {item.question}
                  </span>
                </span>
                <span className="faq-clean-plus" aria-hidden="true">
                  {isOpen ? <X size={16} /> : <Plus size={16} />}
                </span>
              </button>

              <div
                id={`home-faq-panel-${item.id}`}
                className="faq-clean-body-wrap"
                aria-hidden={!isOpen}
              >
                <div className="faq-clean-body">
                  <p>{item.answer}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="home-faq-clean__foot">
        <a
          href="/faq"
          className="btn-pill btn-pill--ghost"
          onClick={(e) => {
            e.preventDefault();
            onOpenFullFaq();
          }}
        >
          <span>View All FAQs (20)</span>
          <ArrowUpRight size={15} aria-hidden="true" />
        </a>

        <button
          type="button"
          className="btn-pill btn-pill--dark"
          onClick={onContactClick}
        >
          <span>Ask directly</span>
          <ArrowUpRight size={15} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
};
