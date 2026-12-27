import React from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import type { FaqItem, ServicePageConfig } from '../../cms/cmsTypes';
import './SubPage.css';

interface FaqPageProps {
  faqs: FaqItem[];
  services: ServicePageConfig[];
  onNavigatePath: (path: string) => void;
}

export const FaqPage: React.FC<FaqPageProps> = ({ faqs, services, onNavigatePath }) => {
  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigatePath(path);
  };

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
          Everything about working with SPAARK in Pune, Maharashtra — our video editing, motion graphics, content design, and shoot production workflows.
        </p>

        <div className="subpage__grid">
          <section className="subpage__card">
            <h2 className="subpage__h2">Studio &amp; Process Q&amp;A</h2>
            <div className="subpage__faq-list">
              {faqs.map((item) => (
                <details key={item.id} className="subpage__faq-item" open>
                  <summary>{item.question}</summary>
                  <p>{item.answer}</p>
                </details>
              ))}
            </div>
          </section>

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
