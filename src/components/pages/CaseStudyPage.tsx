import React from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import type { ProjectCaseConfig, SpaarkCmsData } from '../../cms/cmsTypes';
import { ResolvedVideo } from '../common/ResolvedMedia';
import './SubPage.css';

interface CaseStudyPageProps {
  caseStudy: ProjectCaseConfig;
  cms: SpaarkCmsData;
  onNavigatePath: (path: string) => void;
}

export const CaseStudyPage: React.FC<CaseStudyPageProps> = ({
  caseStudy,
  cms,
  onNavigatePath,
}) => {
  const isVertical = caseStudy.orientation === 'vertical';
  const relatedService = cms.services.find((s) => s.slug === caseStudy.relatedServiceSlug);
  const otherCases = cms.projects.filter((c) => c.slug !== caseStudy.slug);

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigatePath(path);
  };

  return (
    <article className="subpage subpage--blush" aria-labelledby="case-study-title">
      <div className="container">
        <nav className="subpage__crumb" aria-label="Breadcrumb">
          <a href="/" onClick={(e) => handleNav(e, '/')}>
            Home
          </a>
          <span aria-hidden="true">/</span>
          <a href="/#work" onClick={(e) => handleNav(e, '/#work')}>
            Work
          </a>
          <span aria-hidden="true">/</span>
          <span>{caseStudy.title}</span>
        </nav>

        <h1 id="case-study-title" className="subpage__title">
          {caseStudy.title}
        </h1>
        <p className="subpage__lead">
          {caseStudy.summary} · {caseStudy.format}
        </p>

        <div className="subpage__grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <div
              className="subpage__card"
              style={{
                background: '#16100a',
                display: 'flex',
                justifyContent: 'center',
                padding: isVertical ? '20px' : '0',
                overflow: 'hidden',
              }}
            >
              <ResolvedVideo
                src={caseStudy.videoSrc}
                poster={caseStudy.posterSrc}
                aria-label={caseStudy.posterAlt}
                controls
                playsInline
                preload="metadata"
                style={{
                  width: isVertical ? 'auto' : '100%',
                  maxWidth: '100%',
                  maxHeight: isVertical ? '560px' : '480px',
                  aspectRatio: isVertical ? '9 / 16' : '16 / 9',
                  borderRadius: isVertical ? '14px' : '0',
                  objectFit: 'contain',
                }}
              />
            </div>

            <section className="subpage__card">
              <h2 className="subpage__h2">Case Study Breakdown</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <h3 className="subpage__h3">Creative Context</h3>
                  <p style={{ margin: 0, lineHeight: 1.6 }}>{caseStudy.clientType}</p>
                </div>
                <div>
                  <h3 className="subpage__h3">What Was the Challenge?</h3>
                  <p style={{ margin: 0, lineHeight: 1.6 }}>{caseStudy.challenge}</p>
                </div>
                <div>
                  <h3 className="subpage__h3">How Did SPAARK Approach It?</h3>
                  <p style={{ margin: 0, lineHeight: 1.6 }}>{caseStudy.approach}</p>
                </div>
                <div>
                  <h3 className="subpage__h3">What Was the Outcome?</h3>
                  <p style={{ margin: 0, lineHeight: 1.6 }}>{caseStudy.outcome}</p>
                </div>
              </div>
            </section>
          </div>

          <aside style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <section className="subpage__card">
              <h2 className="subpage__h2">Project Specs</h2>
              <ul className="subpage__list">
                <li>Discipline: {caseStudy.category}</li>
                <li>Format: {caseStudy.format}</li>
                <li>Published: {caseStudy.uploadDate}</li>
                {caseStudy.deliverables.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>

              <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <a
                  href="/#contact"
                  className="btn-pill btn-pill--primary"
                  onClick={(e) => handleNav(e, '/#contact')}
                >
                  <span>Build Something Similar</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
                {relatedService && (
                  <a
                    href={relatedService.path}
                    className="btn-pill btn-pill--ghost"
                    onClick={(e) => handleNav(e, relatedService.path)}
                  >
                    <span>Explore {relatedService.title}</span>
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                )}
              </div>
            </section>

            <section className="subpage__card">
              <h2 className="subpage__h2">More Showcase Work</h2>
              <div className="subpage__related-links">
                {otherCases.map((c) => (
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
          </aside>
        </div>

        <div style={{ marginTop: '32px' }}>
          <a
            href="/#work"
            className="btn-pill btn-pill--ghost"
            onClick={(e) => handleNav(e, '/#work')}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to All Work</span>
          </a>
        </div>
      </div>
    </article>
  );
};
