import React from 'react';
import { ArrowLeft, ArrowUpRight, BookOpen } from 'lucide-react';
import type { BlogPostConfig, ServicePageConfig } from '../../cms/cmsTypes';
import './SubPage.css';

interface BlogListPageProps {
  blogs: BlogPostConfig[];
  services: ServicePageConfig[];
  onNavigatePath: (path: string) => void;
}

export const BlogListPage: React.FC<BlogListPageProps> = ({
  blogs,
  services,
  onNavigatePath,
}) => {
  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigatePath(path);
  };

  return (
    <article className="subpage subpage--paper" aria-labelledby="blog-index-title">
      <div className="container">
        <nav className="subpage__crumb" aria-label="Breadcrumb">
          <a href="/" onClick={(e) => handleNav(e, '/')}>
            Home
          </a>
          <span aria-hidden="true">/</span>
          <span>Blog</span>
        </nav>

        <h1 id="blog-index-title" className="subpage__title">
          SPAARK Journal
        </h1>
        <p className="subpage__lead">
          Field notes from our Pune studio on video retention editing, 2D SaaS motion explainers, content systems, and creative production.
        </p>

        <div className="subpage__grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {blogs.map((post) => (
              <section key={post.id} className="subpage__card">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '10px',
                    marginBottom: '12px',
                  }}
                >
                  <span className="section-eyebrow">
                    <BookOpen size={12} aria-hidden="true" />
                    {post.category}
                  </span>
                  <span className="mono-label" style={{ fontSize: '11px', color: 'var(--ink-soft)' }}>
                    {post.publishedAt} · {post.readTime} · By {post.authorName}
                  </span>
                </div>

                <h2 className="subpage__h2" style={{ fontSize: 'clamp(24px, 2.8vw, 36px)' }}>
                  <a
                    href={post.path}
                    onClick={(e) => handleNav(e, post.path)}
                    style={{ textDecoration: 'underline', textUnderlineOffset: '4px' }}
                  >
                    {post.title}
                  </a>
                </h2>

                <p style={{ margin: '10px 0 18px', lineHeight: 1.6, fontSize: '16px' }}>
                  {post.excerpt}
                </p>

                <a
                  href={post.path}
                  className="btn-pill btn-pill--primary"
                  onClick={(e) => handleNav(e, post.path)}
                >
                  <span>Read Article</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </section>
            ))}
          </div>

          <aside style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <section className="subpage__card">
              <h2 className="subpage__h2">Studio Services</h2>
              <div className="subpage__related-links">
                {services.map((svc) => (
                  <a
                    key={svc.id}
                    href={svc.path}
                    className="subpage__pill-link"
                    onClick={(e) => handleNav(e, svc.path)}
                  >
                    <span>{svc.title}</span>
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                ))}
              </div>
            </section>

            <section className="subpage__card">
              <h2 className="subpage__h2">Studio FAQs</h2>
              <p style={{ margin: '0 0 14px', lineHeight: 1.55 }}>
                Explore turnaround times, video formats, and shoot logistics in Pune &amp; remotely.
              </p>
              <a
                href="/faq"
                className="btn-pill btn-pill--ghost"
                onClick={(e) => handleNav(e, '/faq')}
              >
                <span>Read FAQs</span>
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
