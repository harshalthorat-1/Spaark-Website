import React from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import {
  BUSINESS_INFO,
  CASE_STUDIES_SEO,
  SERVICES_SEO,
  type ServicePageConfig,
} from '../../seo/siteConfig';
import './SubPage.css';

interface ServiceDetailPageProps {
  service: ServicePageConfig;
  onNavigatePath: (path: string) => void;
}

export const ServiceDetailPage: React.FC<ServiceDetailPageProps> = ({
  service,
  onNavigatePath,
}) => {
  const relatedCases = CASE_STUDIES_SEO.filter((c) =>
    service.relatedCaseSlugs.includes(c.slug)
  );
  const otherServices = SERVICES_SEO.filter((s) => s.slug !== service.slug);

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigatePath(path);
  };

  return (
    <article className="subpage" aria-labelledby="service-page-title">
      <div className="container">
        <nav className="subpage__crumb" aria-label="Breadcrumb">
          <a href="/" onClick={(e) => handleNav(e, '/')}>
            Home
          </a>
          <span aria-hidden="true">/</span>
          <a href="/#services" onClick={(e) => handleNav(e, '/#services')}>
            Services
          </a>
          <span aria-hidden="true">/</span>
          <span>{service.title}</span>
        </nav>

        <h1 id="service-page-title" className="subpage__title">
          {service.title}
        </h1>
        <p className="subpage__lead">{service.heroSummary}</p>

        <div className="subpage__grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <section className="subpage__card">
              <h2 className="subpage__h2">How SPAARK Approaches {service.title}</h2>
              {service.detailedOverview.map((para, idx) => (
                <p key={idx} style={{ margin: idx === 0 ? 0 : '12px 0 0', lineHeight: 1.65 }}>
                  {para}
                </p>
              ))}
            </section>

            <section className="subpage__card">
              <h2 className="subpage__h2">Workflow &amp; Craft</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {service.process.map((item) => (
                  <div
                    key={item.step}
                    style={{
                      padding: '14px 16px',
                      borderRadius: '14px',
                      border: '2px solid var(--ht-cocoa)',
                      background: '#fffdf4',
                    }}
                  >
                    <h3 className="subpage__h3">{item.step}</h3>
                    <p style={{ margin: 0, lineHeight: 1.55 }}>{item.detail}</p>
                  </div>
                ))}
              </div>
            </section>

            {service.faqs.length > 0 && (
              <section className="subpage__card">
                <h2 className="subpage__h2">{service.title} FAQs</h2>
                <div className="subpage__faq-list">
                  {service.faqs.map((faq) => (
                    <details key={faq.id} className="subpage__faq-item" open>
                      <summary>{faq.question}</summary>
                      <p>{faq.answer}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <section className="subpage__card">
              <h2 className="subpage__h2">Deliverables</h2>
              <ul className="subpage__list">
                {service.deliverables.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
              <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <a
                  href="/#contact"
                  className="btn-pill btn-pill--primary"
                  onClick={(e) => handleNav(e, '/#contact')}
                >
                  <span>Start a {service.title} Brief</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
                <a
                  href={`${BUSINESS_INFO.whatsappUrl}?text=${encodeURIComponent(
                    `Hi SPAARK, I want to inquire about ${service.title}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-pill btn-pill--ghost"
                >
                  <span>WhatsApp {BUSINESS_INFO.whatsapp}</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </div>
            </section>

            {relatedCases.length > 0 && (
              <section className="subpage__card">
                <h2 className="subpage__h2">Related Case Studies</h2>
                <div className="subpage__related-links">
                  {relatedCases.map((c) => (
                    <a
                      key={c.slug}
                      href={c.path}
                      className="subpage__pill-link"
                      onClick={(e) => handleNav(e, c.path)}
                    >
                      <span>{c.title}</span>
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </section>
            )}

            <section className="subpage__card">
              <h2 className="subpage__h2">Explore All Services</h2>
              <div className="subpage__related-links">
                {otherServices.map((s) => (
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
                  href="/faq"
                  className="subpage__pill-link"
                  onClick={(e) => handleNav(e, '/faq')}
                >
                  <span>Studio FAQs</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </div>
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
