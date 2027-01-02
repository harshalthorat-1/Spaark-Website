import React from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import type { BlogPostConfig, ServicePageConfig } from '../../cms/cmsTypes';
import { ResolvedImg } from '../common/ResolvedMedia';
import './SubPage.css';

interface BlogPostPageProps {
  post: BlogPostConfig;
  allPosts: BlogPostConfig[];
  services: ServicePageConfig[];
  onNavigatePath: (path: string) => void;
}

export const BlogPostPage: React.FC<BlogPostPageProps> = ({
  post,
  allPosts,
  services,
  onNavigatePath,
}) => {
  const relatedService = services.find((s) => s.slug === post.relatedServiceSlug);
  const otherPosts = allPosts.filter((p) => p.slug !== post.slug);

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigatePath(path);
  };

  return (
    <article className="subpage subpage--paper" aria-labelledby="blog-post-title">
      <div className="container">
        <nav className="subpage__crumb" aria-label="Breadcrumb">
          <a href="/" onClick={(e) => handleNav(e, '/')}>
            Home
          </a>
          <span aria-hidden="true">/</span>
          <a href="/blog" onClick={(e) => handleNav(e, '/blog')}>
            Blog
          </a>
          <span aria-hidden="true">/</span>
          <span>{post.category}</span>
        </nav>

        <h1 id="blog-post-title" className="subpage__title" style={{ fontSize: 'clamp(34px, 5vw, 68px)' }}>
          {post.title}
        </h1>
        <p className="subpage__lead">
          {post.excerpt}
        </p>
        <p className="mono-label" style={{ marginTop: '14px', fontSize: '11.5px', color: 'var(--ink-soft)' }}>
          Written by {post.authorName} · Published {post.publishedAt} · Updated {post.updatedAt} · {post.readTime}
        </p>

        <div className="subpage__grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            {post.coverImage && (
              <figure className="subpage__card" style={{ padding: '14px', margin: 0 }}>
                <ResolvedImg
                  src={post.coverImage}
                  alt={post.coverAlt}
                  loading="lazy"
                  decoding="async"
                  style={{
                    width: '100%',
                    maxHeight: '380px',
                    objectFit: 'cover',
                    borderRadius: '14px',
                    border: '2px solid var(--ht-cocoa)',
                  }}
                />
              </figure>
            )}

            {post.sections.map((section, idx) => (
              <section key={idx} className="subpage__card">
                <h2 className="subpage__h2">{section.questionHeading}</h2>
                {section.paragraphs.map((p, pIdx) => (
                  <p key={pIdx} style={{ margin: pIdx === 0 ? 0 : '12px 0 0', lineHeight: 1.65 }}>
                    {p}
                  </p>
                ))}
                {section.bullets && section.bullets.length > 0 && (
                  <ul className="subpage__list" style={{ marginTop: '14px' }}>
                    {section.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          <aside style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {relatedService && (
              <section className="subpage__card">
                <h2 className="subpage__h2">Need Help With {relatedService.title}?</h2>
                <p style={{ margin: '0 0 16px', lineHeight: 1.55 }}>{relatedService.tagline}</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <a
                    href={relatedService.path}
                    className="btn-pill btn-pill--primary"
                    onClick={(e) => handleNav(e, relatedService.path)}
                  >
                    <span>Explore {relatedService.title}</span>
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                  <a
                    href="/#contact"
                    className="btn-pill btn-pill--ghost"
                    onClick={(e) => handleNav(e, '/#contact')}
                  >
                    <span>Start a Brief</span>
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                </div>
              </section>
            )}

            {otherPosts.length > 0 && (
              <section className="subpage__card">
                <h2 className="subpage__h2">More From SPAARK Journal</h2>
                <div className="subpage__related-links">
                  {otherPosts.map((item) => (
                    <a
                      key={item.id}
                      href={item.path}
                      className="subpage__pill-link"
                      onClick={(e) => handleNav(e, item.path)}
                    >
                      <span>{item.title}</span>
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </section>
            )}
          </aside>
        </div>

        <div style={{ marginTop: '32px' }}>
          <a
            href="/blog"
            className="btn-pill btn-pill--ghost"
            onClick={(e) => handleNav(e, '/blog')}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to All Articles</span>
          </a>
        </div>
      </div>
    </article>
  );
};
