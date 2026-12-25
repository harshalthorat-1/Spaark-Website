import React from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { SERVICES_SEO } from '../../seo/siteConfig';
import './SubPage.css';

interface NotFoundPageProps {
  onNavigatePath: (path: string) => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ onNavigatePath }) => {
  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigatePath(path);
  };

  return (
    <section className="subpage subpage--peach" aria-labelledby="not-found-title">
      <div className="container">
        <div className="subpage__card" style={{ maxWidth: '720px' }}>
          <span className="section-eyebrow">HTTP 404 · Frame Missing</span>
          <h1 id="not-found-title" className="subpage__title" style={{ marginTop: '16px' }}>
            Page Not Found
          </h1>
          <p className="subpage__lead">
            That reel or URL cut doesn&apos;t exist — jump back to the studio homepage or explore one of our core services below.
          </p>

          <div className="subpage__related-links" style={{ marginTop: '24px' }}>
            <a
              href="/"
              className="btn-pill btn-pill--primary"
              onClick={(e) => handleNav(e, '/')}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Return Home</span>
            </a>
            {SERVICES_SEO.map((s) => (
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
          </div>
        </div>
      </div>
    </section>
  );
};
