import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Plus } from 'lucide-react';
import type { FaqItem, ServicePageConfig } from '../../cms/cmsTypes';
import './SubPage.css';

interface FaqPageProps {
  faqs: FaqItem[];
  services: ServicePageConfig[];
  onNavigatePath: (path: string) => void;
}

const CATEGORY_ORDER = [
  'General Questions',
  'Services & Projects',
  'Pricing & Payments',
  'Process & Delivery',
  'Collaboration',
];

export const FaqPage: React.FC<FaqPageProps> = ({ faqs, services, onNavigatePath }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeId, setActiveId] = useState<string | null>(null);

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigatePath(path);
  };

  // Deduplicate by normalized question string just in case custom entries are added
  const uniqueFaqs = useMemo(() => {
    const seen = new Set<string>();
    return faqs.filter((item) => {
      const key = item.question.trim().toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [faqs]);

  const categories = useMemo(() => {
    const present = new Set(uniqueFaqs.map((f) => f.category || 'General Questions'));
    const ordered = CATEGORY_ORDER.filter((c) => present.has(c));
    present.forEach((c) => {
      if (!ordered.includes(c)) ordered.push(c);
    });
    return ordered;
  }, [uniqueFaqs]);

  const visibleGroups = useMemo(() => {
    const list =
      selectedCategory === 'All'
        ? categories
        : categories.filter((c) => c === selectedCategory);
    return list.map((category) => ({
      category,
      items: uniqueFaqs.filter((item) => (item.category || 'General Questions') === category),
    }));
  }, [categories, selectedCategory, uniqueFaqs]);

  return (
    <article className="subpage subpage--paper" aria-labelledby="faq-page-title">
      <div className="container">
        <nav className="subpage__crumb" aria-label="Breadcrumb">
          <a href="/" onClick={(e) => handleNav(e, '/')}>
            Home
          </a>
          <span aria-hidden="true">/</span>
          <span>FAQ</span>
        </nav>

        <h1 id="faq-page-title" className="subpage__title">
          Frequently Asked Questions
        </h1>
        <p className="subpage__lead">
          All {uniqueFaqs.length} questions answered across general workflow, services, pricing, delivery, and collaborations. Hover or select any question to reveal its answer.
        </p>

        {/* Category Filter Tabs */}
        <div className="subpage__faq-tabs" role="tablist" aria-label="FAQ Categories">
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'All'}
            className={`subpage__faq-tab ${selectedCategory === 'All' ? 'is-active' : ''}`}
            onClick={() => {
              setSelectedCategory('All');
              setActiveId(null);
            }}
          >
            All ({uniqueFaqs.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat}
              className={`subpage__faq-tab ${selectedCategory === cat ? 'is-active' : ''}`}
              onClick={() => {
                setSelectedCategory(cat);
                setActiveId(null);
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="subpage__grid">
          <div
            style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
            onMouseLeave={() => setActiveId(null)}
          >
            {visibleGroups.map((group, groupIdx) => (
              <section key={group.category} className="subpage__card">
                <h2 className="subpage__h2">
                  {groupIdx + 1}. {group.category}
                </h2>
                <div className="subpage__faq-list">
                  {group.items.map((item) => {
                    const isOpen = activeId === item.id;
                    return (
                      <div
                        key={item.id}
                        className={`subpage__faq-item ${isOpen ? 'is-open' : ''}`}
                        onPointerEnter={(e) => {
                          if (e.pointerType !== 'touch') setActiveId(item.id);
                        }}
                        onMouseEnter={() => setActiveId(item.id)}
                      >
                        <button
                          type="button"
                          className="subpage__faq-trigger"
                          aria-expanded={isOpen}
                          aria-controls={`faq-panel-${item.id}`}
                          onClick={() => setActiveId((prev) => (prev === item.id ? null : item.id))}
                        >
                          <span>{item.question}</span>
                          <span className="subpage__faq-plus" aria-hidden="true">
                            <Plus size={15} />
                          </span>
                        </button>
                        <div
                          id={`faq-panel-${item.id}`}
                          className="subpage__faq-body-wrap"
                          aria-hidden={!isOpen}
                        >
                          <div className="subpage__faq-body">
                            <p>{item.answer}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>

          <aside style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <section className="subpage__card">
              <h2 className="subpage__h2">Service Guides</h2>
              <div className="subpage__related-links">
                {services.map((s) => (
                  <a
                    key={s.slug}
                    href={s.path}
                    className="subpage__pill-link"
                    onClick={(e) => handleNav(e, s.path)}
                  >
                    <span>{s.title}</span>
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                ))}
                <a
                  href="/blog"
                  className="subpage__pill-link"
                  onClick={(e) => handleNav(e, '/blog')}
                >
                  <span>SPAARK Journal</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </div>
            </section>

            <section className="subpage__card">
              <h2 className="subpage__h2">Ready to Start?</h2>
              <p style={{ margin: '0 0 16px', lineHeight: 1.55 }}>
                Send your project brief directly to our team in Pune via WhatsApp or email.
              </p>
              <a
                href="/#contact"
                className="btn-pill btn-pill--primary"
                onClick={(e) => handleNav(e, '/#contact')}
              >
                <span>Open Project Brief</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </section>
          </aside>
        </div>

        <div style={{ marginTop: '32px' }}>
          <a
            href="/"
            className="btn-pill btn-pill--ghost"
            onClick={(e) => handleNav(e, '/')}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to SPAARK Home</span>
          </a>
        </div>
      </div>
    </article>
  );
};
