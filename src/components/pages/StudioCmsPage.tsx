import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Download,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { buildRobotsTxt, DEFAULT_CMS_DATA } from '../../cms/cmsStore';
import type {
  BlogPostConfig,
  FaqItem,
  ProjectCaseConfig,
  ServicePageConfig,
  SpaarkCmsData,
} from '../../cms/cmsTypes';
import './SubPage.css';

interface StudioCmsPageProps {
  cms: SpaarkCmsData;
  onUpdateCms: (next: SpaarkCmsData) => void;
  onResetCms: () => void;
  onNavigatePath: (path: string) => void;
}

type CmsTab = 'seo' | 'services' | 'projects' | 'blogs' | 'faqs' | 'robots';

function slugify(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const INPUT_STYLE: React.CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: '12px',
  border: '2px solid var(--ht-cocoa)',
  background: '#fffdf4',
  fontSize: '14px',
  color: 'var(--ht-cocoa)',
};

export const StudioCmsPage: React.FC<StudioCmsPageProps> = ({
  cms,
  onUpdateCms,
  onResetCms,
  onNavigatePath,
}) => {
  const [tab, setTab] = useState<CmsTab>('seo');
  const [statusMsg, setStatusMsg] = useState('');

  const flash = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(''), 3200);
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(cms, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'spaark.cms.json';
    a.click();
    URL.revokeObjectURL(url);
    flash('Downloaded spaark.cms.json — commit to src/cms/spaark.cms.json to publish.');
  };

  const handleDownloadRobots = () => {
    const txt = buildRobotsTxt(cms, cms.site.defaultSiteUrl);
    const blob = new Blob([txt], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'robots.txt';
    a.click();
    URL.revokeObjectURL(url);
    flash('Downloaded robots.txt.');
  };

  const handleAddService = () => {
    const nextNum = cms.services.length + 1;
    const slug = `custom-service-${nextNum}`;
    const nextSvc: ServicePageConfig = {
      id: `svc-${Date.now()}`,
      slug,
      path: `/services/${slug}`,
      title: `New Service ${nextNum}`,
      tagline: 'Describe this creative service in one crisp sentence.',
      metaTitle: `New Service ${nextNum} | SPAARK Studio`,
      metaDescription: 'Dedicated creative service page managed via SPAARK Studio CMS.',
      canonicalPath: `/services/${slug}`,
      robots: 'index, follow',
      heroSummary: 'Explain who this service helps and what outcome SPAARK delivers.',
      detailedOverview: ['Add detailed service context here for clients and search engines.'],
      deliverables: ['Primary Deliverable', 'Revisions & Export'],
      process: [
        { step: '01 · Discovery', detail: 'Align goals, creative direction, and timeline.' },
        { step: '02 · Production', detail: 'Execute edits, motion, or production pass cleanly.' },
      ],
      pricingGuide: {
        model: 'Custom Project Scope',
        turnaround: '3–5 business days',
        startingNote: 'Contact SPAARK via WhatsApp or email for tailored scoping.',
        includes: ['Revision round included', 'Multi-platform delivery'],
      },
      relatedCaseSlugs: [],
      faqs: [],
    };
    onUpdateCms({ ...cms, services: [...cms.services, nextSvc] });
    flash('Added new service draft! Edit fields below and preview live.');
  };

  const handleAddProject = () => {
    const nextNum = cms.projects.length + 1;
    const slug = `new-project-${nextNum}`;
    const nextProj: ProjectCaseConfig = {
      id: `proj-${Date.now()}`,
      slug,
      path: `/work/${slug}`,
      title: `New Showcase ${nextNum}`,
      category: 'Video Editing',
      orientation: 'vertical',
      format: '9:16 Vertical Reel',
      summary: 'Short project summary for portfolio cards and search snippets.',
      briefNotes: 'Extended project brief notes.',
      deliverables: ['Final Cut', 'Sound Design'],
      accentBg: '#162820',
      accentInk: '#f3f0d0',
      accentHighlight: '#c8eb6a',
      videoSrc: '/work/vertical/beep-1.mp4',
      posterAlt: `Preview frame of New Showcase ${nextNum} by SPAARK`,
      uploadDate: new Date().toISOString().split('T')[0],
      durationIso: 'PT30S',
      metaTitle: `New Showcase ${nextNum} — Case Study | SPAARK`,
      metaDescription: 'Portfolio case study managed through SPAARK Studio CMS.',
      canonicalPath: `/work/${slug}`,
      robots: 'index, follow',
      clientType: 'Brand / Creator Campaign',
      challenge: 'Describe the client challenge.',
      approach: 'Describe SPAARK’s creative approach.',
      outcome: 'Describe the final deliverable and impact.',
      relatedServiceSlug: cms.services[0]?.slug ?? 'video-editing',
    };
    onUpdateCms({ ...cms, projects: [...cms.projects, nextProj] });
    flash('Added new portfolio item draft.');
  };

  const handleAddBlog = () => {
    const nextNum = cms.blogs.length + 1;
    const slug = `new-article-${nextNum}`;
    const nextPost: BlogPostConfig = {
      id: `blog-${Date.now()}`,
      slug,
      path: `/blog/${slug}`,
      title: `New Production Guide ${nextNum}`,
      category: 'Video Editing',
      publishedAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
      readTime: '4 min read',
      authorName: cms.crew[0]?.name ?? 'Harshal',
      excerpt: 'Concise summary of what readers and answer engines will learn from this article.',
      coverImage: '/images/spaark-team.png',
      coverAlt: 'SPAARK studio editorial article cover illustration',
      metaTitle: `New Production Guide ${nextNum} | SPAARK Journal`,
      metaDescription: 'Article published via SPAARK Studio CMS.',
      canonicalPath: `/blog/${slug}`,
      robots: 'index, follow',
      relatedServiceSlug: cms.services[0]?.slug ?? 'video-editing',
      sections: [
        {
          questionHeading: 'Why does this creative technique matter?',
          paragraphs: ['Write clear, direct answer paragraphs here for readers and AI search engines.'],
        },
      ],
    };
    onUpdateCms({ ...cms, blogs: [nextPost, ...cms.blogs] });
    flash('Added new blog article draft.');
  };

  const handleAddFaq = () => {
    const nextFaq: FaqItem = {
      id: `faq-${Date.now()}`,
      question: 'New frequently asked question?',
      answer: 'Provide a clear, concise answer for clients and answer engines.',
    };
    onUpdateCms({ ...cms, generalFaqs: [...cms.generalFaqs, nextFaq] });
    flash('Added new FAQ.');
  };

  return (
    <section className="subpage subpage--paper" aria-labelledby="cms-page-title">
      <div className="container">
        <nav className="subpage__crumb" aria-label="Breadcrumb">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigatePath('/');
            }}
          >
            Home
          </a>
          <span aria-hidden="true">/</span>
          <span>Owner CMS Studio</span>
        </nav>

        <h1 id="cms-page-title" className="subpage__title" style={{ fontSize: 'clamp(34px, 5vw, 66px)' }}>
          Owner Content &amp; SEO Studio
        </h1>
        <p className="subpage__lead">
          Manage SEO titles, descriptions, canonical URLs, slugs, services, portfolio items, blog posts, FAQs, image ALT texts, redirects, and <code>robots.txt</code> without developer intervention. Changes preview live in your browser; download <code>spaark.cms.json</code> to commit and auto-build static HTML + <code>sitemap.xml</code>.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '22px' }}>
          <button type="button" className="btn-pill btn-pill--primary" onClick={handleDownloadJson}>
            <Download size={16} aria-hidden="true" />
            <span>Export spaark.cms.json</span>
          </button>
          <button type="button" className="btn-pill btn-pill--ghost" onClick={handleDownloadRobots}>
            <Download size={16} aria-hidden="true" />
            <span>Export robots.txt</span>
          </button>
          <button
            type="button"
            className="btn-pill btn-pill--ghost"
            onClick={() => {
              onResetCms();
              flash('Reset preview draft back to committed defaults.');
            }}
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>Reset Draft</span>
          </button>
        </div>

        {statusMsg && (
          <div
            role="status"
            style={{
              marginTop: '14px',
              padding: '10px 14px',
              borderRadius: '12px',
              border: '2px solid var(--ht-ink)',
              background: 'var(--ht-lime2)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              fontWeight: 700,
              fontSize: '14px',
            }}
          >
            <Check size={16} aria-hidden="true" />
            <span>{statusMsg}</span>
          </div>
        )}

        <div
          role="tablist"
          aria-label="CMS Editor Sections"
          style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '24px' }}
        >
          {(
            [
              ['seo', 'Pages, SEO & ALTs'],
              ['services', `Services (${cms.services.length})`],
              ['projects', `Portfolio (${cms.projects.length})`],
              ['blogs', `Blog (${cms.blogs.length})`],
              ['faqs', `FAQs (${cms.generalFaqs.length})`],
              ['robots', 'Robots & Redirects'],
            ] as [CmsTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              className={`cms-tab-btn ${tab === id ? 'cms-tab-btn--active' : ''}`}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </div>

        <div style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {tab === 'seo' && (
            <>
              <section className="subpage__card">
                <h2 className="subpage__h2">Domain &amp; Business Profile</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
                  <div>
                    <label className="cms-label">Canonical Site URL</label>
                    <input
                      style={INPUT_STYLE}
                      value={cms.site.defaultSiteUrl}
                      onChange={(e) =>
                        onUpdateCms({ ...cms, site: { ...cms.site, defaultSiteUrl: e.target.value } })
                      }
                    />
                  </div>
                  <div>
                    <label className="cms-label">Team Photo ALT Text</label>
                    <input
                      style={INPUT_STYLE}
                      value={cms.mediaAlts.teamPhotoAlt}
                      onChange={(e) =>
                        onUpdateCms({
                          ...cms,
                          mediaAlts: { ...cms.mediaAlts, teamPhotoAlt: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="cms-label">Open Graph Image ALT</label>
                    <input
                      style={INPUT_STYLE}
                      value={cms.site.ogImageAlt}
                      onChange={(e) =>
                        onUpdateCms({ ...cms, site: { ...cms.site, ogImageAlt: e.target.value } })
                      }
                    />
                  </div>
                </div>
              </section>

              {(['home', 'blogIndex', 'faq'] as const).map((key) => {
                const page = cms.pages[key];
                return (
                  <section key={key} className="subpage__card">
                    <h2 className="subpage__h2">Page Meta: {key}</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
                      <div>
                        <label className="cms-label">Meta Title</label>
                        <input
                          style={INPUT_STYLE}
                          value={page.metaTitle}
                          onChange={(e) =>
                            onUpdateCms({
                              ...cms,
                              pages: {
                                ...cms.pages,
                                [key]: { ...page, metaTitle: e.target.value },
                              },
                            })
                          }
                        />
                      </div>
                      <div>
                        <label className="cms-label">Canonical Path</label>
                        <input
                          style={INPUT_STYLE}
                          value={page.canonicalPath}
                          onChange={(e) =>
                            onUpdateCms({
                              ...cms,
                              pages: {
                                ...cms.pages,
                                [key]: { ...page, canonicalPath: e.target.value },
                              },
                            })
                          }
                        />
                      </div>
                      <div>
                        <label className="cms-label">Indexing Control</label>
                        <select
                          style={INPUT_STYLE}
                          value={page.robots}
                          onChange={(e) =>
                            onUpdateCms({
                              ...cms,
                              pages: {
                                ...cms.pages,
                                [key]: {
                                  ...page,
                                  robots: e.target.value as 'index, follow' | 'noindex, follow',
                                },
                              },
                            })
                          }
                        >
                          <option value="index, follow">index, follow</option>
                          <option value="noindex, follow">noindex, follow</option>
                        </select>
                      </div>
                      <div style={{ gridColumn: '1 / -1' }}>
                        <label className="cms-label">Meta Description</label>
                        <textarea
                          rows={2}
                          style={INPUT_STYLE}
                          value={page.metaDescription}
                          onChange={(e) =>
                            onUpdateCms({
                              ...cms,
                              pages: {
                                ...cms.pages,
                                [key]: { ...page, metaDescription: e.target.value },
                              },
                            })
                          }
                        />
                      </div>
                    </div>
                  </section>
                );
              })}
            </>
          )}

          {tab === 'services' && (
            <>
              <div>
                <button type="button" className="btn-pill btn-pill--primary" onClick={handleAddService}>
                  <Plus size={16} aria-hidden="true" />
                  <span>Add New Service Page</span>
                </button>
              </div>
              {cms.services.map((svc, idx) => (
                <section key={svc.id} className="subpage__card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '12px' }}>
                    <h2 className="subpage__h2" style={{ margin: 0 }}>{svc.title}</h2>
                    <a
                      href={svc.path}
                      className="subpage__pill-link"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigatePath(svc.path);
                      }}
                    >
                      Preview {svc.path}
                    </a>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                    <div>
                      <label className="cms-label">Service Title</label>
                      <input
                        style={INPUT_STYLE}
                        value={svc.title}
                        onChange={(e) => {
                          const services = [...cms.services];
                          services[idx] = { ...svc, title: e.target.value };
                          onUpdateCms({ ...cms, services });
                        }}
                      />
                    </div>
                    <div>
                      <label className="cms-label">URL Slug (/services/slug)</label>
                      <input
                        style={INPUT_STYLE}
                        value={svc.slug}
                        onChange={(e) => {
                          const clean = slugify(e.target.value);
                          const services = [...cms.services];
                          services[idx] = {
                            ...svc,
                            slug: clean,
                            path: `/services/${clean}`,
                            canonicalPath: `/services/${clean}`,
                          };
                          onUpdateCms({ ...cms, services });
                        }}
                      />
                    </div>
                    <div>
                      <label className="cms-label">Indexing</label>
                      <select
                        style={INPUT_STYLE}
                        value={svc.robots}
                        onChange={(e) => {
                          const services = [...cms.services];
                          services[idx] = {
                            ...svc,
                            robots: e.target.value as 'index, follow' | 'noindex, follow',
                          };
                          onUpdateCms({ ...cms, services });
                        }}
                      >
                        <option value="index, follow">index, follow</option>
                        <option value="noindex, follow">noindex, follow</option>
                      </select>
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <label className="cms-label">Meta Title</label>
                      <input
                        style={INPUT_STYLE}
                        value={svc.metaTitle}
                        onChange={(e) => {
                          const services = [...cms.services];
                          services[idx] = { ...svc, metaTitle: e.target.value };
                          onUpdateCms({ ...cms, services });
                        }}
                      />
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <label className="cms-label">Meta Description</label>
                      <textarea
                        rows={2}
                        style={INPUT_STYLE}
                        value={svc.metaDescription}
                        onChange={(e) => {
                          const services = [...cms.services];
                          services[idx] = { ...svc, metaDescription: e.target.value };
                          onUpdateCms({ ...cms, services });
                        }}
                      />
                    </div>
                  </div>
                </section>
              ))}
            </>
          )}

          {tab === 'projects' && (
            <>
              <div>
                <button type="button" className="btn-pill btn-pill--primary" onClick={handleAddProject}>
                  <Plus size={16} aria-hidden="true" />
                  <span>Add Portfolio Project</span>
                </button>
              </div>
              {cms.projects.map((proj, idx) => (
                <section key={proj.id} className="subpage__card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '12px' }}>
                    <h2 className="subpage__h2" style={{ margin: 0 }}>{proj.title}</h2>
                    <a
                      href={proj.path}
                      className="subpage__pill-link"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigatePath(proj.path);
                      }}
                    >
                      Preview {proj.path}
                    </a>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                    <div>
                      <label className="cms-label">Project Title</label>
                      <input
                        style={INPUT_STYLE}
                        value={proj.title}
                        onChange={(e) => {
                          const projects = [...cms.projects];
                          projects[idx] = { ...proj, title: e.target.value };
                          onUpdateCms({ ...cms, projects });
                        }}
                      />
                    </div>
                    <div>
                      <label className="cms-label">URL Slug (/work/slug)</label>
                      <input
                        style={INPUT_STYLE}
                        value={proj.slug}
                        onChange={(e) => {
                          const clean = slugify(e.target.value);
                          const projects = [...cms.projects];
                          projects[idx] = {
                            ...proj,
                            slug: clean,
                            path: `/work/${clean}`,
                            canonicalPath: `/work/${clean}`,
                          };
                          onUpdateCms({ ...cms, projects });
                        }}
                      />
                    </div>
                    <div>
                      <label className="cms-label">Poster / Media ALT Text</label>
                      <input
                        style={INPUT_STYLE}
                        value={proj.posterAlt}
                        onChange={(e) => {
                          const projects = [...cms.projects];
                          projects[idx] = { ...proj, posterAlt: e.target.value };
                          onUpdateCms({ ...cms, projects });
                        }}
                      />
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <label className="cms-label">Summary</label>
                      <textarea
                        rows={2}
                        style={INPUT_STYLE}
                        value={proj.summary}
                        onChange={(e) => {
                          const projects = [...cms.projects];
                          projects[idx] = { ...proj, summary: e.target.value };
                          onUpdateCms({ ...cms, projects });
                        }}
                      />
                    </div>
                  </div>
                </section>
              ))}
            </>
          )}

          {tab === 'blogs' && (
            <>
              <div>
                <button type="button" className="btn-pill btn-pill--primary" onClick={handleAddBlog}>
                  <Plus size={16} aria-hidden="true" />
                  <span>Publish New Blog Article</span>
                </button>
              </div>
              {cms.blogs.map((post, idx) => (
                <section key={post.id} className="subpage__card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '12px' }}>
                    <h2 className="subpage__h2" style={{ margin: 0 }}>{post.title}</h2>
                    <a
                      href={post.path}
                      className="subpage__pill-link"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigatePath(post.path);
                      }}
                    >
                      Preview {post.path}
                    </a>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                    <div>
                      <label className="cms-label">Article Headline</label>
                      <input
                        style={INPUT_STYLE}
                        value={post.title}
                        onChange={(e) => {
                          const blogs = [...cms.blogs];
                          blogs[idx] = { ...post, title: e.target.value };
                          onUpdateCms({ ...cms, blogs });
                        }}
                      />
                    </div>
                    <div>
                      <label className="cms-label">Slug (/blog/slug)</label>
                      <input
                        style={INPUT_STYLE}
                        value={post.slug}
                        onChange={(e) => {
                          const clean = slugify(e.target.value);
                          const blogs = [...cms.blogs];
                          blogs[idx] = {
                            ...post,
                            slug: clean,
                            path: `/blog/${clean}`,
                            canonicalPath: `/blog/${clean}`,
                          };
                          onUpdateCms({ ...cms, blogs });
                        }}
                      />
                    </div>
                    <div>
                      <label className="cms-label">Cover Image ALT</label>
                      <input
                        style={INPUT_STYLE}
                        value={post.coverAlt}
                        onChange={(e) => {
                          const blogs = [...cms.blogs];
                          blogs[idx] = { ...post, coverAlt: e.target.value };
                          onUpdateCms({ ...cms, blogs });
                        }}
                      />
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <label className="cms-label">Excerpt &amp; Meta Description</label>
                      <textarea
                        rows={2}
                        style={INPUT_STYLE}
                        value={post.excerpt}
                        onChange={(e) => {
                          const blogs = [...cms.blogs];
                          blogs[idx] = {
                            ...post,
                            excerpt: e.target.value,
                            metaDescription: e.target.value,
                          };
                          onUpdateCms({ ...cms, blogs });
                        }}
                      />
                    </div>
                  </div>
                </section>
              ))}
            </>
          )}

          {tab === 'faqs' && (
            <>
              <div>
                <button type="button" className="btn-pill btn-pill--primary" onClick={handleAddFaq}>
                  <Plus size={16} aria-hidden="true" />
                  <span>Add Studio FAQ</span>
                </button>
              </div>
              {cms.generalFaqs.map((faq, idx) => (
                <section key={faq.id} className="subpage__card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span className="mono-label">FAQ #{idx + 1}</span>
                    <button
                      type="button"
                      className="subpage__pill-link"
                      onClick={() =>
                        onUpdateCms({
                          ...cms,
                          generalFaqs: cms.generalFaqs.filter((f) => f.id !== faq.id),
                        })
                      }
                    >
                      <Trash2 size={13} aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  </div>
                  <div style={{ display: 'grid', gap: '10px' }}>
                    <div>
                      <label className="cms-label">Question</label>
                      <input
                        style={INPUT_STYLE}
                        value={faq.question}
                        onChange={(e) => {
                          const generalFaqs = [...cms.generalFaqs];
                          generalFaqs[idx] = { ...faq, question: e.target.value };
                          onUpdateCms({ ...cms, generalFaqs });
                        }}
                      />
                    </div>
                    <div>
                      <label className="cms-label">Answer</label>
                      <textarea
                        rows={2}
                        style={INPUT_STYLE}
                        value={faq.answer}
                        onChange={(e) => {
                          const generalFaqs = [...cms.generalFaqs];
                          generalFaqs[idx] = { ...faq, answer: e.target.value };
                          onUpdateCms({ ...cms, generalFaqs });
                        }}
                      />
                    </div>
                  </div>
                </section>
              ))}
            </>
          )}

          {tab === 'robots' && (
            <section className="subpage__card">
              <h2 className="subpage__h2">Configurable robots.txt &amp; Redirects Preview</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
                <div>
                  <label className="cms-label">Disallow Paths (comma separated)</label>
                  <input
                    style={INPUT_STYLE}
                    value={cms.robots.disallow.join(', ')}
                    onChange={(e) =>
                      onUpdateCms({
                        ...cms,
                        robots: {
                          ...cms.robots,
                          disallow: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        },
                      })
                    }
                  />
                  <pre
                    style={{
                      marginTop: '14px',
                      padding: '14px',
                      borderRadius: '14px',
                      border: '2px solid var(--ht-cocoa)',
                      background: '#fffdf4',
                      fontSize: '12.5px',
                      overflowX: 'auto',
                    }}
                  >
                    {buildRobotsTxt(cms, cms.site.defaultSiteUrl)}
                  </pre>
                </div>

                <div>
                  <label className="cms-label">Configured 301 Redirects ({cms.redirects.length})</label>
                  <ul className="subpage__list">
                    {cms.redirects.map((r) => (
                      <li key={r.from}>
                        <code>{r.from}</code> → <code>{r.to}</code> ({r.status})
                      </li>
                    ))}
                  </ul>
                  <p className="mono-label" style={{ marginTop: '14px', fontSize: '11px', opacity: 0.78 }}>
                    Default CMS schema version synced with <code>src/cms/spaark.cms.json</code> (
                    {DEFAULT_CMS_DATA.services.length} services, {DEFAULT_CMS_DATA.projects.length} works,{' '}
                    {DEFAULT_CMS_DATA.blogs.length} articles).
                  </p>
                </div>
              </div>
            </section>
          )}
        </div>

        <div style={{ marginTop: '32px' }}>
          <a
            href="/"
            className="btn-pill btn-pill--ghost"
            onClick={(e) => {
              e.preventDefault();
              onNavigatePath('/');
            }}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to SPAARK Home</span>
          </a>
        </div>
      </div>
    </section>
  );
};
