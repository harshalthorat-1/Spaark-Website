import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BookOpen,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  Film,
  Globe,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  Lock,
  Plus,
  RotateCcw,
  Save,
  Search,
  Settings,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ADMIN_TOKEN_STORAGE_KEY,
  buildRobotsTxt,
  clearCmsDraft,
  DEFAULT_CMS_DATA,
  hydrateRemoteCms,
  publishCmsRemote,
  saveCmsDraft,
  verifyAdminPasscode,
  type CmsServerCapabilities,
} from '../../cms/cmsStore';
import { uploadMediaAsset } from '../../cms/mediaStorage';
import type {
  BlogPostConfig,
  BuildServiceConfig,
  FaqItem,
  NavItemConfig,
  ProjectCaseConfig,
  ServicePageConfig,
  SpaarkCmsData,
} from '../../cms/cmsTypes';
import { ResolvedImg, ResolvedVideo } from '../common/ResolvedMedia';
import './AdminPage.css';

interface AdminPageProps {
  cms: SpaarkCmsData;
  onNavigatePath: (path: string) => void;
}

type AdminTab = 'portfolio' | 'services' | 'blogs' | 'global' | 'faqs' | 'seo';

function slugify(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function splitLines(raw: string): string[] {
  return raw
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
}

function splitTags(raw: string): string[] {
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export const AdminPage: React.FC<AdminPageProps> = ({ cms, onNavigatePath }) => {
  const [draft, setDraft] = useState<SpaarkCmsData>(cms);
  const [tab, setTab] = useState<AdminTab>('portfolio');
  const [serviceMode, setServiceMode] = useState<'pages' | 'build'>('pages');

  const [selectedProjectId, setSelectedProjectId] = useState<string>(cms.projects[0]?.id ?? '');
  const [projectFilter, setProjectFilter] = useState('');
  const [selectedServiceId, setSelectedServiceId] = useState<string>(cms.services[0]?.id ?? '');
  const [selectedBuildId, setSelectedBuildId] = useState<string>(cms.buildServices?.[0]?.id ?? '');
  const [selectedBlogId, setSelectedBlogId] = useState<string>(cms.blogs[0]?.id ?? '');

  const [caps, setCaps] = useState<CmsServerCapabilities | null>(null);
  const [adminToken, setAdminToken] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    return window.sessionStorage.getItem(ADMIN_TOKEN_STORAGE_KEY) ?? '';
  });
  const [passInput, setPassInput] = useState('');
  const [authUnlocked, setAuthUnlocked] = useState<boolean>(true);
  const [authError, setAuthError] = useState('');
  const [busyMsg, setBusyMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  // Check Vercel server capabilities & auth requirement cleanly on mount
  useEffect(() => {
    let active = true;
    hydrateRemoteCms().then(async (serverCaps) => {
      if (!active || !serverCaps) return;
      setCaps(serverCaps);
      if (serverCaps.authRequired) {
        const stored = window.sessionStorage.getItem(ADMIN_TOKEN_STORAGE_KEY) ?? '';
        if (!stored) {
          setAuthUnlocked(false);
          return;
        }
        const check = await verifyAdminPasscode(stored);
        if (active) setAuthUnlocked(check.ok);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const flash = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(''), 4200);
  };

  const commitLocalDraft = (next: SpaarkCmsData, message?: string) => {
    setDraft(next);
    saveCmsDraft(next);
    if (message) flash(message);
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const result = await verifyAdminPasscode(passInput);
    if (result.ok) {
      window.sessionStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, passInput);
      setAdminToken(passInput);
      setAuthUnlocked(true);
      setPassInput('');
      flash('Admin Studio unlocked.');
    } else {
      setAuthError(result.message || 'Incorrect passcode.');
    }
  };

  const handlePublish = async () => {
    setBusyMsg('Publishing...');
    const result = await publishCmsRemote(draft, adminToken);
    setBusyMsg('');
    flash(result.message);
  };

  const handleReset = () => {
    clearCmsDraft();
    setDraft(DEFAULT_CMS_DATA);
    setSelectedProjectId(DEFAULT_CMS_DATA.projects[0]?.id ?? '');
    setSelectedServiceId(DEFAULT_CMS_DATA.services[0]?.id ?? '');
    setSelectedBuildId(DEFAULT_CMS_DATA.buildServices?.[0]?.id ?? '');
    setSelectedBlogId(DEFAULT_CMS_DATA.blogs[0]?.id ?? '');
    flash('Reset to committed site defaults.');
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'spaark.cms.json';
    a.click();
    URL.revokeObjectURL(url);
    flash('Exported spaark.cms.json.');
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as SpaarkCmsData;
      commitLocalDraft(parsed, `Imported ${file.name} into live draft.`);
    } catch {
      flash('Invalid JSON file. Please upload a valid spaark.cms.json backup.');
    } finally {
      e.target.value = '';
    }
  };

  const handleMediaFileUpload = async (
    file: File | undefined,
    folder: 'videos' | 'images',
    onUrl: (url: string) => void
  ) => {
    if (!file) return;
    setBusyMsg(`Uploading ${file.name}...`);
    try {
      const result = await uploadMediaAsset(file, folder, adminToken);
      onUrl(result.url);
      flash(result.message);
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setBusyMsg('');
    }
  };

  // ---------------- Portfolio CRUD ----------------
  const filteredProjects = draft.projects.filter((p) => {
    const q = projectFilter.trim().toLowerCase();
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.clientType.toLowerCase().includes(q)
    );
  });
  const activeProject =
    draft.projects.find((p) => p.id === selectedProjectId) ?? draft.projects[0] ?? null;

  const updateProject = (id: string, patch: Partial<ProjectCaseConfig>) => {
    const nextProjects = draft.projects.map((p) => (p.id === id ? { ...p, ...patch } : p));
    commitLocalDraft({ ...draft, projects: nextProjects });
  };

  const handleAddProject = () => {
    const num = draft.projects.length + 1;
    const slug = `project-cut-${Date.now().toString(36)}`;
    const created: ProjectCaseConfig = {
      id: `proj-${Date.now()}`,
      slug,
      path: `/work/${slug}`,
      title: `New Project ${num}`,
      category: 'Video Editing',
      orientation: 'vertical',
      format: '9:16 Vertical Reel',
      summary: 'Short editorial summary of this video edit or motion showcase.',
      briefNotes: 'Extended creative brief and cut breakdown notes.',
      deliverables: ['Final Cut', 'Sound Design'],
      accentBg: '#162820',
      accentInk: '#f3f0d0',
      accentHighlight: '#c8eb6a',
      videoSrc: '/work/vertical/beep-1.mp4',
      previewTimeSec: 0.5,
      posterSrc: '',
      posterAlt: `Preview frame of New Project ${num} by SPAARK`,
      uploadDate: new Date().toISOString().split('T')[0],
      durationIso: 'PT30S',
      metaTitle: `New Project ${num} — Case Study | SPAARK`,
      metaDescription: 'Portfolio showcase and production case study by SPAARK Studio.',
      canonicalPath: `/work/${slug}`,
      robots: 'index, follow',
      clientType: 'Client / Brand Name',
      challenge: 'Describe the client challenge and content objective.',
      approach: 'Explain pacing, motion, sound design, or shoot execution.',
      outcome: 'Summarize final impact and multi-platform delivery.',
      relatedServiceSlug: draft.services[0]?.slug ?? 'video-editing',
    };
    const next = { ...draft, projects: [created, ...draft.projects] };
    commitLocalDraft(next, 'Added new project to Portfolio.');
    setSelectedProjectId(created.id);
  };

  const handleDuplicateProject = (src: ProjectCaseConfig) => {
    const slug = `${src.slug}-copy-${Date.now().toString(36).slice(-4)}`;
    const copy: ProjectCaseConfig = {
      ...src,
      id: `proj-${Date.now()}`,
      slug,
      path: `/work/${slug}`,
      canonicalPath: `/work/${slug}`,
      title: `${src.title} (Copy)`,
    };
    const next = { ...draft, projects: [copy, ...draft.projects] };
    commitLocalDraft(next, `Duplicated "${src.title}".`);
    setSelectedProjectId(copy.id);
  };

  const handleDeleteProject = (id: string) => {
    if (draft.projects.length <= 1) {
      flash('Keep at least one portfolio showcase item.');
      return;
    }
    const remaining = draft.projects.filter((p) => p.id !== id);
    commitLocalDraft({ ...draft, projects: remaining }, 'Deleted project.');
    setSelectedProjectId(remaining[0]?.id ?? '');
  };

  // ---------------- Services Pages & Build Rows CRUD ----------------
  const activeService =
    draft.services.find((s) => s.id === selectedServiceId) ?? draft.services[0] ?? null;

  const updateService = (id: string, patch: Partial<ServicePageConfig>) => {
    const nextServices = draft.services.map((s) => (s.id === id ? { ...s, ...patch } : s));
    commitLocalDraft({ ...draft, services: nextServices });
  };

  const handleAddServicePage = () => {
    const num = draft.services.length + 1;
    const slug = `custom-service-${Date.now().toString(36).slice(-4)}`;
    const created: ServicePageConfig = {
      id: `svc-${Date.now()}`,
      slug,
      path: `/services/${slug}`,
      published: true,
      title: `New Service ${num}`,
      tagline: 'Describe this creative capability in one clear sentence.',
      metaTitle: `New Service ${num} | SPAARK Studio`,
      metaDescription: 'Dedicated creative service page managed via SPAARK Studio CMS.',
      canonicalPath: `/services/${slug}`,
      robots: 'index, follow',
      heroSummary: 'Explain who this service helps and what SPAARK delivers.',
      detailedOverview: ['Add detailed service workflow context for visitors and search engines.'],
      deliverables: ['Primary Deliverable', 'Revisions & Final Master'],
      process: [
        { step: '01 · Discovery', detail: 'Align objectives, style references, and delivery schedule.' },
        { step: '02 · Production & Finish', detail: 'Craft edits, motion, color, and sound polish.' },
      ],
      pricingGuide: {
        model: 'Custom Project Scope',
        turnaround: '3–5 business days',
        startingNote: 'Reach out on WhatsApp or email for a custom quote.',
        includes: ['Revision rounds included', 'Multi-platform aspect ratios'],
      },
      relatedCaseSlugs: [],
      faqs: [
        {
          id: `svc-faq-${Date.now()}`,
          question: 'How do we start with this service?',
          answer: 'Send your brief or raw footage via WhatsApp or the project form and we confirm schedule within 24 hours.',
        },
      ],
    };
    commitLocalDraft({ ...draft, services: [...draft.services, created] }, 'Created new service page.');
    setSelectedServiceId(created.id);
  };

  const handleDeleteServicePage = (id: string) => {
    const remaining = draft.services.filter((s) => s.id !== id);
    commitLocalDraft({ ...draft, services: remaining }, 'Removed service page.');
    setSelectedServiceId(remaining[0]?.id ?? '');
  };

  const buildRows = draft.buildServices ?? [];
  const activeBuildRow = buildRows.find((b) => b.id === selectedBuildId) ?? buildRows[0] ?? null;

  const updateBuildRow = (id: string, patch: Partial<BuildServiceConfig>) => {
    const next = buildRows.map((b) => (b.id === id ? { ...b, ...patch } : b));
    commitLocalDraft({ ...draft, buildServices: next });
  };

  const handleAddBuildRow = () => {
    const nextNum = String(buildRows.length + 1).padStart(2, '0');
    const created: BuildServiceConfig = {
      id: `build-${Date.now()}`,
      num: nextNum,
      title: 'New capability',
      description: 'Short description shown directly in the What We Build interactive service list.',
      tags: ['CUSTOM', 'FAST DELIVERY'],
      badgeLabel: '9:16 PREVIEW',
      videoSrc: '/work/vertical/beep-1.mp4',
      startSec: 0.5,
      inquiryType: 'Video Editing',
      published: true,
    };
    commitLocalDraft({ ...draft, buildServices: [...buildRows, created] }, 'Added homepage service row.');
    setSelectedBuildId(created.id);
  };

  const handleDeleteBuildRow = (id: string) => {
    const next = buildRows.filter((b) => b.id !== id);
    commitLocalDraft({ ...draft, buildServices: next }, 'Removed homepage service row.');
    setSelectedBuildId(next[0]?.id ?? '');
  };

  // ---------------- Blogs CRUD ----------------
  const activeBlog = draft.blogs.find((b) => b.id === selectedBlogId) ?? draft.blogs[0] ?? null;

  const updateBlog = (id: string, patch: Partial<BlogPostConfig>) => {
    const next = draft.blogs.map((b) => (b.id === id ? { ...b, ...patch } : b));
    commitLocalDraft({ ...draft, blogs: next });
  };

  const handleAddBlog = () => {
    const num = draft.blogs.length + 1;
    const slug = `studio-guide-${Date.now().toString(36).slice(-4)}`;
    const today = new Date().toISOString().split('T')[0];
    const created: BlogPostConfig = {
      id: `blog-${Date.now()}`,
      slug,
      path: `/blog/${slug}`,
      title: `New Production Guide ${num}`,
      category: 'Video Editing',
      publishedAt: today,
      updatedAt: today,
      readTime: '4 min read',
      authorName: draft.crew[0]?.name ?? 'Harshal',
      excerpt: 'Write a clear excerpt summarizing what creators and brands will learn.',
      coverImage: '/images/spaark-team.png',
      coverAlt: `Cover image for New Production Guide ${num}`,
      metaTitle: `New Production Guide ${num} | SPAARK Journal`,
      metaDescription: 'Editorial production guide from SPAARK Studio in Pune.',
      canonicalPath: `/blog/${slug}`,
      robots: 'index, follow',
      relatedServiceSlug: draft.services[0]?.slug ?? 'video-editing',
      sections: [
        {
          questionHeading: 'Why does this workflow matter for retention?',
          paragraphs: ['Add practical insights and studio takeaways here.'],
          bullets: ['Key takeaway 1', 'Key takeaway 2'],
        },
      ],
    };
    commitLocalDraft({ ...draft, blogs: [created, ...draft.blogs] }, 'Created new blog article.');
    setSelectedBlogId(created.id);
  };

  const handleDeleteBlog = (id: string) => {
    const remaining = draft.blogs.filter((b) => b.id !== id);
    commitLocalDraft({ ...draft, blogs: remaining }, 'Deleted blog post.');
    setSelectedBlogId(remaining[0]?.id ?? '');
  };

  // ---------------- Passcode Gate ----------------
  if (!authUnlocked) {
    return (
      <div className="admin-auth-gate">
        <form className="admin-auth-card" onSubmit={handleUnlock}>
          <span className="admin-brand__badge">
            <Lock size={12} /> SPAARK HIDDEN ADMIN
          </span>
          <h1 className="admin-auth-title">
            Unlock Studio CMS
          </h1>
          <p style={{ margin: 0, fontSize: '13.5px', color: '#5c564e', lineHeight: 1.5 }}>
            Enter your configured <code>CMS_ADMIN_PASSWORD</code> passcode to edit portfolio projects, services, blogs, and SEO settings on Vercel.
          </p>
          <input
            type="password"
            className="admin-input"
            placeholder="Enter admin passcode..."
            value={passInput}
            onChange={(e) => setPassInput(e.target.value)}
          />
          {authError && (
            <div style={{ color: '#b42318', fontSize: '12.5px', fontWeight: 700 }}>{authError}</div>
          )}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button type="submit" className="admin-btn admin-btn--primary" style={{ flex: 1 }}>
              Unlock CMS
            </button>
            <button
              type="button"
              className="admin-btn"
              onClick={() => onNavigatePath('/')}
            >
              <ArrowLeft size={14} /> Site
            </button>
          </div>
        </form>
      </div>
    );
  }

  const navItems: NavItemConfig[] = draft.navigation ?? [
    { id: 'home', label: 'Home', target: 'home', kind: 'section', visible: true },
    { id: 'services', label: 'Services', target: 'services', kind: 'section', visible: true },
    { id: 'work', label: 'Work', target: 'work', kind: 'section', visible: true },
    { id: 'about', label: 'About', target: 'about', kind: 'section', visible: true },
  ];

  const homeContent = draft.homeContent!;

  return (
    <div className="admin-shell">
      {/* Top Studio Header */}
      <header className="admin-topbar">
        <div className="admin-topbar__inner">
          <div className="admin-brand">
            <span className="admin-brand__badge">HIDDEN /ADMIN</span>
            <span className="admin-brand__title">SPAARK Studio CMS</span>
          </div>

          <div className="admin-topbar__actions">
            <button
              type="button"
              className="admin-btn"
              onClick={() => onNavigatePath('/')}
            >
              <ArrowLeft size={14} />
              <span>View Live Site</span>
            </button>

            <button
              type="button"
              className="admin-btn admin-btn--lime"
              onClick={() => {
                saveCmsDraft(draft);
                flash('Saved browser draft cleanly.');
              }}
            >
              <Save size={14} />
              <span>Save Draft</span>
            </button>

            <button
              type="button"
              className="admin-btn admin-btn--primary"
              disabled={Boolean(busyMsg)}
              onClick={handlePublish}
            >
              <Check size={14} />
              <span>{busyMsg || 'Publish Live'}</span>
            </button>

            <button type="button" className="admin-btn" onClick={handleDownloadJson}>
              <Download size={14} />
              <span>Export JSON</span>
            </button>

            <button type="button" className="admin-btn" onClick={handleReset} title="Reset unsaved edits">
              <RotateCcw size={14} />
            </button>
          </div>
        </div>
      </header>

      <div className="admin-container">
        {/* Status & Vercel Connection Capabilities Bar */}
        <div className="admin-status-bar">
          <div>
            <strong>{statusMsg || 'Ready.'}</strong>{' '}
            <span style={{ color: '#5c564e' }}>
              Changes save instantly to your browser draft and push live via Vercel endpoints when connected.
            </span>
          </div>
          <div className="admin-caps">
            <span className={`admin-cap ${caps?.authRequired ? 'is-on' : ''}`}>
              {caps?.authRequired ? 'Auth: Passcode Locked' : 'Auth: Set CMS_ADMIN_PASSWORD'}
            </span>
            <span className={`admin-cap ${caps?.blob ? 'is-on' : ''}`}>
              {caps?.blob ? 'Uploads: Vercel Blob' : 'Uploads: Browser IDB + GitHub'}
            </span>
            <span className={`admin-cap ${caps?.kv ? 'is-on' : ''}`}>
              {caps?.kv ? 'Live DB: Vercel KV' : caps?.github ? 'Publish: GitHub Commit' : 'Publish: Local Draft / Export'}
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="admin-tabs" aria-label="CMS Workspace Sections">
          {(
            [
              { id: 'portfolio', label: `Portfolio (${draft.projects.length})`, Icon: Film },
              { id: 'services', label: `Services (${draft.services.length})`, Icon: Layers },
              { id: 'blogs', label: `Blogs (${draft.blogs.length})`, Icon: BookOpen },
              { id: 'global', label: 'Global Content & Links', Icon: Globe },
              { id: 'faqs', label: `FAQs & Process (${draft.generalFaqs.length})`, Icon: HelpCircle },
              { id: 'seo', label: 'SEO, Redirects & Vercel', Icon: Settings },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              className={`admin-tab ${tab === id ? 'is-active' : ''}`}
              onClick={() => setTab(id)}
            >
              <Icon size={15} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        {/* ======================== TAB 1: PORTFOLIO ======================== */}
        {tab === 'portfolio' && (
          <div className="admin-workspace">
            <aside className="admin-panel">
              <div className="admin-panel__head">
                <h2 className="admin-panel__title">Projects</h2>
                <button type="button" className="admin-btn admin-btn--primary admin-btn--sm" onClick={handleAddProject}>
                  <Plus size={14} /> Add
                </button>
              </div>

              <div style={{ position: 'relative', marginBottom: '10px' }}>
                <Search
                  size={14}
                  style={{ position: 'absolute', left: '10px', top: '11px', color: '#6f685e' }}
                />
                <input
                  type="search"
                  className="admin-input"
                  style={{ paddingLeft: '30px' }}
                  placeholder="Filter by title, client, category..."
                  value={projectFilter}
                  onChange={(e) => setProjectFilter(e.target.value)}
                />
              </div>

              <div className="admin-list">
                {filteredProjects.map((proj) => (
                  <button
                    key={proj.id}
                    type="button"
                    className={`admin-list-item ${activeProject?.id === proj.id ? 'is-selected' : ''}`}
                    onClick={() => setSelectedProjectId(proj.id)}
                  >
                    <span className="admin-list-item__title">{proj.title}</span>
                    <span className="admin-list-item__meta">
                      <span>{proj.category}</span>
                      <span>{proj.orientation === 'vertical' ? '9:16' : '16:9'}</span>
                    </span>
                  </button>
                ))}
              </div>
            </aside>

            {activeProject && (
              <section className="admin-panel" aria-label="Edit Selected Project">
                <div className="admin-panel__head">
                  <h2 className="admin-panel__title">{activeProject.title}</h2>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="admin-btn admin-btn--sm"
                      onClick={() => onNavigatePath(activeProject.path)}
                    >
                      Open Case Page ↗
                    </button>
                    <button
                      type="button"
                      className="admin-btn admin-btn--sm"
                      onClick={() => handleDuplicateProject(activeProject)}
                    >
                      <Copy size={13} /> Duplicate
                    </button>
                    <button
                      type="button"
                      className="admin-btn admin-btn--danger admin-btn--sm"
                      onClick={() => handleDeleteProject(activeProject.id)}
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                </div>

                <div className="admin-form-grid">
                  <label className="admin-field">
                    <span className="admin-label">Project Title</span>
                    <input
                      className="admin-input"
                      value={activeProject.title}
                      onChange={(e) => updateProject(activeProject.id, { title: e.target.value })}
                    />
                  </label>

                  <label className="admin-field">
                    <span className="admin-label">Client / Brand Name</span>
                    <input
                      className="admin-input"
                      value={activeProject.clientType}
                      onChange={(e) => updateProject(activeProject.id, { clientType: e.target.value })}
                    />
                  </label>

                  <label className="admin-field">
                    <span className="admin-label">Category</span>
                    <input
                      className="admin-input"
                      list="spaark-project-categories"
                      value={activeProject.category}
                      onChange={(e) => updateProject(activeProject.id, { category: e.target.value })}
                    />
                    <datalist id="spaark-project-categories">
                      <option value="Video Editing" />
                      <option value="Motion Graphics" />
                      <option value="Content Design" />
                      <option value="Shoot & Production" />
                    </datalist>
                  </label>

                  <label className="admin-field">
                    <span className="admin-label">Related Service Page Slug</span>
                    <select
                      className="admin-select"
                      value={activeProject.relatedServiceSlug}
                      onChange={(e) => updateProject(activeProject.id, { relatedServiceSlug: e.target.value })}
                    >
                      {draft.services.map((s) => (
                        <option key={s.id} value={s.slug}>
                          {s.title} ({s.slug})
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="admin-field">
                    <span className="admin-label">Orientation</span>
                    <select
                      className="admin-select"
                      value={activeProject.orientation}
                      onChange={(e) => {
                        const orientation = e.target.value as 'vertical' | 'horizontal';
                        updateProject(activeProject.id, {
                          orientation,
                          format: orientation === 'vertical' ? '9:16 Vertical Reel' : '16:9 Widescreen',
                        });
                      }}
                    >
                      <option value="vertical">Vertical (9:16 Reel)</option>
                      <option value="horizontal">Horizontal (16:9 Film)</option>
                    </select>
                  </label>

                  <label className="admin-field">
                    <span className="admin-label">URL Slug (/work/slug)</span>
                    <input
                      className="admin-input"
                      value={activeProject.slug}
                      onChange={(e) => {
                        const nextSlug = slugify(e.target.value) || 'project';
                        updateProject(activeProject.id, {
                          slug: nextSlug,
                          path: `/work/${nextSlug}`,
                          canonicalPath: `/work/${nextSlug}`,
                        });
                      }}
                    />
                  </label>

                  <div className="admin-field admin-field--full">
                    <span className="admin-label">Video File Upload or URL</span>
                    <div className="admin-upload-row">
                      <input
                        className="admin-input"
                        style={{ flex: 1, minWidth: '220px' }}
                        value={activeProject.videoSrc}
                        onChange={(e) => updateProject(activeProject.id, { videoSrc: e.target.value })}
                        placeholder="/work/vertical/beep-1.mp4 or https://..."
                      />
                      <label className="admin-upload-btn">
                        <Upload size={14} />
                        <span>Upload Video (MP4/WebM)</span>
                        <input
                          type="file"
                          accept="video/*"
                          onChange={(e) =>
                            handleMediaFileUpload(e.target.files?.[0], 'videos', (url) =>
                              updateProject(activeProject.id, { videoSrc: url })
                            )
                          }
                        />
                      </label>
                    </div>
                    {activeProject.videoSrc && (
                      <div className="admin-preview-box">
                        <ResolvedVideo
                          src={activeProject.videoSrc}
                          poster={activeProject.posterSrc}
                          controls
                          muted
                          playsInline
                        />
                      </div>
                    )}
                  </div>

                  <div className="admin-field admin-field--full">
                    <span className="admin-label">Poster Image Upload / URL &amp; ALT Text</span>
                    <div className="admin-upload-row">
                      <input
                        className="admin-input"
                        style={{ flex: 1, minWidth: '200px' }}
                        value={activeProject.posterSrc ?? ''}
                        onChange={(e) => updateProject(activeProject.id, { posterSrc: e.target.value })}
                        placeholder="Optional custom thumbnail URL"
                      />
                      <label className="admin-upload-btn">
                        <ImageIcon size={14} />
                        <span>Upload Image</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) =>
                            handleMediaFileUpload(e.target.files?.[0], 'images', (url) =>
                              updateProject(activeProject.id, { posterSrc: url })
                            )
                          }
                        />
                      </label>
                    </div>
                    <input
                      className="admin-input"
                      style={{ marginTop: '6px' }}
                      value={activeProject.posterAlt}
                      onChange={(e) => updateProject(activeProject.id, { posterAlt: e.target.value })}
                      placeholder="Image ALT description for SEO & accessibility"
                    />
                  </div>

                  <label className="admin-field">
                    <span className="admin-label">Deliverables (comma separated)</span>
                    <input
                      className="admin-input"
                      value={activeProject.deliverables.join(', ')}
                      onChange={(e) =>
                        updateProject(activeProject.id, { deliverables: splitTags(e.target.value) })
                      }
                    />
                  </label>

                  <label className="admin-field">
                    <span className="admin-label">Duration ISO (e.g. PT35S)</span>
                    <input
                      className="admin-input"
                      value={activeProject.durationIso}
                      onChange={(e) => updateProject(activeProject.id, { durationIso: e.target.value })}
                    />
                  </label>

                  <label className="admin-field admin-field--full">
                    <span className="admin-label">Project Summary</span>
                    <textarea
                      className="admin-textarea"
                      value={activeProject.summary}
                      onChange={(e) => updateProject(activeProject.id, { summary: e.target.value })}
                    />
                  </label>

                  <label className="admin-field admin-field--full">
                    <span className="admin-label">Case Study — Challenge</span>
                    <textarea
                      className="admin-textarea"
                      value={activeProject.challenge}
                      onChange={(e) => updateProject(activeProject.id, { challenge: e.target.value })}
                    />
                  </label>

                  <label className="admin-field">
                    <span className="admin-label">Case Study — Approach</span>
                    <textarea
                      className="admin-textarea"
                      value={activeProject.approach}
                      onChange={(e) => updateProject(activeProject.id, { approach: e.target.value })}
                    />
                  </label>

                  <label className="admin-field">
                    <span className="admin-label">Case Study — Outcome</span>
                    <textarea
                      className="admin-textarea"
                      value={activeProject.outcome}
                      onChange={(e) => updateProject(activeProject.id, { outcome: e.target.value })}
                    />
                  </label>

                  <label className="admin-field">
                    <span className="admin-label">SEO Meta Title</span>
                    <input
                      className="admin-input"
                      value={activeProject.metaTitle}
                      onChange={(e) => updateProject(activeProject.id, { metaTitle: e.target.value })}
                    />
                  </label>

                  <label className="admin-field">
                    <span className="admin-label">Indexing</span>
                    <select
                      className="admin-select"
                      value={activeProject.robots}
                      onChange={(e) =>
                        updateProject(activeProject.id, {
                          robots: e.target.value as 'index, follow' | 'noindex, follow',
                        })
                      }
                    >
                      <option value="index, follow">index, follow</option>
                      <option value="noindex, follow">noindex, follow</option>
                    </select>
                  </label>

                  <label className="admin-field admin-field--full">
                    <span className="admin-label">SEO Meta Description</span>
                    <textarea
                      className="admin-textarea"
                      value={activeProject.metaDescription}
                      onChange={(e) => updateProject(activeProject.id, { metaDescription: e.target.value })}
                    />
                  </label>
                </div>
              </section>
            )}
          </div>
        )}

        {/* ======================== TAB 2: SERVICES ======================== */}
        {tab === 'services' && (
          <div>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '14px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`admin-btn ${serviceMode === 'pages' ? 'admin-btn--primary' : ''}`}
                onClick={() => setServiceMode('pages')}
              >
                Dedicated Service Pages ({draft.services.length})
              </button>
              <button
                type="button"
                className={`admin-btn ${serviceMode === 'build' ? 'admin-btn--primary' : ''}`}
                onClick={() => setServiceMode('build')}
              >
                Homepage &ldquo;What We Build&rdquo; Hover List ({buildRows.length})
              </button>
            </div>

            {serviceMode === 'pages' ? (
              <div className="admin-workspace">
                <aside className="admin-panel">
                  <div className="admin-panel__head">
                    <h2 className="admin-panel__title">Service Pages</h2>
                    <button
                      type="button"
                      className="admin-btn admin-btn--primary admin-btn--sm"
                      onClick={handleAddServicePage}
                    >
                      <Plus size={14} /> Add
                    </button>
                  </div>

                  <div className="admin-list">
                    {draft.services.map((svc) => (
                      <button
                        key={svc.id}
                        type="button"
                        className={`admin-list-item ${activeService?.id === svc.id ? 'is-selected' : ''}`}
                        onClick={() => setSelectedServiceId(svc.id)}
                      >
                        <span className="admin-list-item__title">{svc.title}</span>
                        <span className="admin-list-item__meta">
                          <span>{svc.path}</span>
                          <span style={{ color: svc.published === false ? '#b42318' : '#15803d' }}>
                            {svc.published === false ? 'Unpublished' : 'Published'}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                </aside>

                {activeService && (
                  <section className="admin-panel" aria-label="Edit Service Page">
                    <div className="admin-panel__head">
                      <h2 className="admin-panel__title">{activeService.title}</h2>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className={`admin-btn admin-btn--sm ${
                            activeService.published !== false ? 'admin-btn--lime' : ''
                          }`}
                          onClick={() =>
                            updateService(activeService.id, {
                              published: activeService.published === false,
                            })
                          }
                        >
                          {activeService.published !== false ? (
                            <>
                              <Eye size={13} /> Published
                            </>
                          ) : (
                            <>
                              <EyeOff size={13} /> Unpublished
                            </>
                          )}
                        </button>
                        {activeService.published !== false && (
                          <button
                            type="button"
                            className="admin-btn admin-btn--sm"
                            onClick={() => onNavigatePath(activeService.path)}
                          >
                            View Page ↗
                          </button>
                        )}
                        <button
                          type="button"
                          className="admin-btn admin-btn--danger admin-btn--sm"
                          onClick={() => handleDeleteServicePage(activeService.id)}
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    </div>

                    <div className="admin-form-grid">
                      <label className="admin-field">
                        <span className="admin-label">Service Title</span>
                        <input
                          className="admin-input"
                          value={activeService.title}
                          onChange={(e) => updateService(activeService.id, { title: e.target.value })}
                        />
                      </label>

                      <label className="admin-field">
                        <span className="admin-label">Slug (/services/slug)</span>
                        <input
                          className="admin-input"
                          value={activeService.slug}
                          onChange={(e) => {
                            const nextSlug = slugify(e.target.value) || 'service';
                            updateService(activeService.id, {
                              slug: nextSlug,
                              path: `/services/${nextSlug}`,
                              canonicalPath: `/services/${nextSlug}`,
                            });
                          }}
                        />
                      </label>

                      <label className="admin-field admin-field--full">
                        <span className="admin-label">Tagline</span>
                        <input
                          className="admin-input"
                          value={activeService.tagline}
                          onChange={(e) => updateService(activeService.id, { tagline: e.target.value })}
                        />
                      </label>

                      <label className="admin-field admin-field--full">
                        <span className="admin-label">Hero Summary</span>
                        <textarea
                          className="admin-textarea"
                          value={activeService.heroSummary}
                          onChange={(e) => updateService(activeService.id, { heroSummary: e.target.value })}
                        />
                      </label>

                      <label className="admin-field admin-field--full">
                        <span className="admin-label">Detailed Overview Paragraphs (one paragraph per line)</span>
                        <textarea
                          className="admin-textarea"
                          rows={4}
                          value={activeService.detailedOverview.join('\n')}
                          onChange={(e) =>
                            updateService(activeService.id, {
                              detailedOverview: splitLines(e.target.value),
                            })
                          }
                        />
                      </label>

                      <label className="admin-field">
                        <span className="admin-label">Deliverables (one per line)</span>
                        <textarea
                          className="admin-textarea"
                          value={activeService.deliverables.join('\n')}
                          onChange={(e) =>
                            updateService(activeService.id, { deliverables: splitLines(e.target.value) })
                          }
                        />
                      </label>

                      <label className="admin-field">
                        <span className="admin-label">Pricing Model &amp; Turnaround</span>
                        <input
                          className="admin-input"
                          style={{ marginBottom: '6px' }}
                          value={activeService.pricingGuide.model}
                          onChange={(e) =>
                            updateService(activeService.id, {
                              pricingGuide: { ...activeService.pricingGuide, model: e.target.value },
                            })
                          }
                        />
                        <input
                          className="admin-input"
                          value={activeService.pricingGuide.turnaround}
                          onChange={(e) =>
                            updateService(activeService.id, {
                              pricingGuide: { ...activeService.pricingGuide, turnaround: e.target.value },
                            })
                          }
                        />
                      </label>

                      <label className="admin-field">
                        <span className="admin-label">SEO Meta Title</span>
                        <input
                          className="admin-input"
                          value={activeService.metaTitle}
                          onChange={(e) => updateService(activeService.id, { metaTitle: e.target.value })}
                        />
                      </label>

                      <label className="admin-field">
                        <span className="admin-label">Indexing</span>
                        <select
                          className="admin-select"
                          value={activeService.robots}
                          onChange={(e) =>
                            updateService(activeService.id, {
                              robots: e.target.value as 'index, follow' | 'noindex, follow',
                            })
                          }
                        >
                          <option value="index, follow">index, follow</option>
                          <option value="noindex, follow">noindex, follow</option>
                        </select>
                      </label>

                      <label className="admin-field admin-field--full">
                        <span className="admin-label">SEO Meta Description</span>
                        <textarea
                          className="admin-textarea"
                          value={activeService.metaDescription}
                          onChange={(e) =>
                            updateService(activeService.id, { metaDescription: e.target.value })
                          }
                        />
                      </label>

                      {/* Service-Specific FAQs */}
                      <div className="admin-field admin-field--full admin-subcard">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span className="admin-label">Service-Specific FAQs ({activeService.faqs.length})</span>
                          <button
                            type="button"
                            className="admin-btn admin-btn--sm admin-btn--primary"
                            onClick={() =>
                              updateService(activeService.id, {
                                faqs: [
                                  ...activeService.faqs,
                                  {
                                    id: `sfaq-${Date.now()}`,
                                    question: 'New service question?',
                                    answer: 'Answer explaining details clearly.',
                                  },
                                ],
                              })
                            }
                          >
                            <Plus size={12} /> Add FAQ
                          </button>
                        </div>

                        {activeService.faqs.map((faq, fIdx) => (
                          <div
                            key={faq.id}
                            style={{
                              display: 'grid',
                              gap: '6px',
                              padding: '10px',
                              background: '#ffffff',
                              borderRadius: '10px',
                              border: '1px solid rgba(22,19,15,0.12)',
                            }}
                          >
                            <div style={{ display: 'flex', gap: '8px' }}>
                              <input
                                className="admin-input"
                                value={faq.question}
                                onChange={(e) => {
                                  const nextFaqs = activeService.faqs.map((item, i) =>
                                    i === fIdx ? { ...item, question: e.target.value } : item
                                  );
                                  updateService(activeService.id, { faqs: nextFaqs });
                                }}
                                placeholder="Question"
                              />
                              <button
                                type="button"
                                className="admin-btn admin-btn--danger admin-btn--sm"
                                onClick={() =>
                                  updateService(activeService.id, {
                                    faqs: activeService.faqs.filter((_, i) => i !== fIdx),
                                  })
                                }
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                            <textarea
                              className="admin-textarea"
                              value={faq.answer}
                              onChange={(e) => {
                                const nextFaqs = activeService.faqs.map((item, i) =>
                                  i === fIdx ? { ...item, answer: e.target.value } : item
                                );
                                updateService(activeService.id, { faqs: nextFaqs });
                              }}
                              placeholder="Answer"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </section>
                )}
              </div>
            ) : (
              <div className="admin-workspace">
                <aside className="admin-panel">
                  <div className="admin-panel__head">
                    <h2 className="admin-panel__title">What We Build Rows</h2>
                    <button
                      type="button"
                      className="admin-btn admin-btn--primary admin-btn--sm"
                      onClick={handleAddBuildRow}
                    >
                      <Plus size={14} /> Add
                    </button>
                  </div>
                  <div className="admin-list">
                    {buildRows.map((row) => (
                      <button
                        key={row.id}
                        type="button"
                        className={`admin-list-item ${activeBuildRow?.id === row.id ? 'is-selected' : ''}`}
                        onClick={() => setSelectedBuildId(row.id)}
                      >
                        <span className="admin-list-item__title">
                          {row.num} · {row.title}
                        </span>
                        <span className="admin-list-item__meta">
                          <span>{row.tags.join(' · ')}</span>
                          <span style={{ color: row.published === false ? '#b42318' : '#15803d' }}>
                            {row.published === false ? 'Hidden' : 'Live'}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                </aside>

                {activeBuildRow && (
                  <section className="admin-panel">
                    <div className="admin-panel__head">
                      <h2 className="admin-panel__title">{activeBuildRow.title}</h2>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          type="button"
                          className={`admin-btn admin-btn--sm ${
                            activeBuildRow.published !== false ? 'admin-btn--lime' : ''
                          }`}
                          onClick={() =>
                            updateBuildRow(activeBuildRow.id, {
                              published: activeBuildRow.published === false,
                            })
                          }
                        >
                          {activeBuildRow.published !== false ? (
                            <>
                              <Eye size={13} /> Published
                            </>
                          ) : (
                            <>
                              <EyeOff size={13} /> Unpublished
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          className="admin-btn admin-btn--danger admin-btn--sm"
                          onClick={() => handleDeleteBuildRow(activeBuildRow.id)}
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    </div>

                    <div className="admin-form-grid">
                      <label className="admin-field">
                        <span className="admin-label">Service Row Title</span>
                        <input
                          className="admin-input"
                          value={activeBuildRow.title}
                          onChange={(e) => updateBuildRow(activeBuildRow.id, { title: e.target.value })}
                        />
                      </label>

                      <label className="admin-field">
                        <span className="admin-label">Hover Card Badge Label</span>
                        <input
                          className="admin-input"
                          value={activeBuildRow.badgeLabel}
                          onChange={(e) => updateBuildRow(activeBuildRow.id, { badgeLabel: e.target.value })}
                        />
                      </label>

                      <label className="admin-field admin-field--full">
                        <span className="admin-label">Description</span>
                        <textarea
                          className="admin-textarea"
                          value={activeBuildRow.description}
                          onChange={(e) => updateBuildRow(activeBuildRow.id, { description: e.target.value })}
                        />
                      </label>

                      <label className="admin-field">
                        <span className="admin-label">Right-Column Tags (comma separated)</span>
                        <input
                          className="admin-input"
                          value={activeBuildRow.tags.join(', ')}
                          onChange={(e) => updateBuildRow(activeBuildRow.id, { tags: splitTags(e.target.value) })}
                        />
                      </label>

                      <label className="admin-field">
                        <span className="admin-label">Start Preview Sec</span>
                        <input
                          type="number"
                          step="0.5"
                          className="admin-input"
                          value={activeBuildRow.startSec}
                          onChange={(e) =>
                            updateBuildRow(activeBuildRow.id, { startSec: Number(e.target.value) || 0 })
                          }
                        />
                      </label>

                      <div className="admin-field admin-field--full">
                        <span className="admin-label">Hover Preview Reel Video</span>
                        <div className="admin-upload-row">
                          <input
                            className="admin-input"
                            style={{ flex: 1, minWidth: '220px' }}
                            value={activeBuildRow.videoSrc}
                            onChange={(e) => updateBuildRow(activeBuildRow.id, { videoSrc: e.target.value })}
                          />
                          <label className="admin-upload-btn">
                            <Upload size={14} />
                            <span>Upload Reel Video</span>
                            <input
                              type="file"
                              accept="video/*"
                              onChange={(e) =>
                                handleMediaFileUpload(e.target.files?.[0], 'videos', (url) =>
                                  updateBuildRow(activeBuildRow.id, { videoSrc: url })
                                )
                              }
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                  </section>
                )}
              </div>
            )}
          </div>
        )}

        {/* ======================== TAB 3: BLOGS ======================== */}
        {tab === 'blogs' && (
          <div className="admin-workspace">
            <aside className="admin-panel">
              <div className="admin-panel__head">
                <h2 className="admin-panel__title">Blog Articles</h2>
                <button
                  type="button"
                  className="admin-btn admin-btn--primary admin-btn--sm"
                  onClick={handleAddBlog}
                >
                  <Plus size={14} /> New Post
                </button>
              </div>
              <div className="admin-list">
                {draft.blogs.map((post) => (
                  <button
                    key={post.id}
                    type="button"
                    className={`admin-list-item ${activeBlog?.id === post.id ? 'is-selected' : ''}`}
                    onClick={() => setSelectedBlogId(post.id)}
                  >
                    <span className="admin-list-item__title">{post.title}</span>
                    <span className="admin-list-item__meta">
                      <span>{post.category}</span>
                      <span>{post.publishedAt}</span>
                    </span>
                  </button>
                ))}
              </div>
            </aside>

            {activeBlog && (
              <section className="admin-panel">
                <div className="admin-panel__head">
                  <h2 className="admin-panel__title">{activeBlog.title}</h2>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      className="admin-btn admin-btn--sm"
                      onClick={() => onNavigatePath(activeBlog.path)}
                    >
                      View Article ↗
                    </button>
                    <button
                      type="button"
                      className="admin-btn admin-btn--danger admin-btn--sm"
                      onClick={() => handleDeleteBlog(activeBlog.id)}
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                </div>

                <div className="admin-form-grid">
                  <label className="admin-field admin-field--full">
                    <span className="admin-label">Article Headline</span>
                    <input
                      className="admin-input"
                      value={activeBlog.title}
                      onChange={(e) => updateBlog(activeBlog.id, { title: e.target.value })}
                    />
                  </label>

                  <label className="admin-field">
                    <span className="admin-label">Slug (/blog/slug)</span>
                    <input
                      className="admin-input"
                      value={activeBlog.slug}
                      onChange={(e) => {
                        const s = slugify(e.target.value) || 'article';
                        updateBlog(activeBlog.id, {
                          slug: s,
                          path: `/blog/${s}`,
                          canonicalPath: `/blog/${s}`,
                        });
                      }}
                    />
                  </label>

                  <label className="admin-field">
                    <span className="admin-label">Category &amp; Read Time</span>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: '8px' }}>
                      <input
                        className="admin-input"
                        value={activeBlog.category}
                        onChange={(e) => updateBlog(activeBlog.id, { category: e.target.value })}
                      />
                      <input
                        className="admin-input"
                        value={activeBlog.readTime}
                        onChange={(e) => updateBlog(activeBlog.id, { readTime: e.target.value })}
                      />
                    </div>
                  </label>

                  <label className="admin-field">
                    <span className="admin-label">Author Name</span>
                    <input
                      className="admin-input"
                      value={activeBlog.authorName}
                      onChange={(e) => updateBlog(activeBlog.id, { authorName: e.target.value })}
                    />
                  </label>

                  <label className="admin-field">
                    <span className="admin-label">Published Date</span>
                    <input
                      type="date"
                      className="admin-input"
                      value={activeBlog.publishedAt}
                      onChange={(e) =>
                        updateBlog(activeBlog.id, {
                          publishedAt: e.target.value,
                          updatedAt: new Date().toISOString().split('T')[0],
                        })
                      }
                    />
                  </label>

                  <div className="admin-field admin-field--full">
                    <span className="admin-label">Cover Image Upload / URL &amp; ALT Text</span>
                    <div className="admin-upload-row">
                      <input
                        className="admin-input"
                        style={{ flex: 1, minWidth: '220px' }}
                        value={activeBlog.coverImage}
                        onChange={(e) => updateBlog(activeBlog.id, { coverImage: e.target.value })}
                      />
                      <label className="admin-upload-btn">
                        <ImageIcon size={14} />
                        <span>Upload Cover</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) =>
                            handleMediaFileUpload(e.target.files?.[0], 'images', (url) =>
                              updateBlog(activeBlog.id, { coverImage: url })
                            )
                          }
                        />
                      </label>
                    </div>
                    <input
                      className="admin-input"
                      style={{ marginTop: '6px' }}
                      value={activeBlog.coverAlt}
                      onChange={(e) => updateBlog(activeBlog.id, { coverAlt: e.target.value })}
                      placeholder="Cover image ALT description"
                    />
                  </div>

                  <label className="admin-field admin-field--full">
                    <span className="admin-label">Excerpt</span>
                    <textarea
                      className="admin-textarea"
                      value={activeBlog.excerpt}
                      onChange={(e) => updateBlog(activeBlog.id, { excerpt: e.target.value })}
                    />
                  </label>

                  <div className="admin-field admin-field--full admin-subcard">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="admin-label">Article Sections ({activeBlog.sections.length})</span>
                      <button
                        type="button"
                        className="admin-btn admin-btn--sm admin-btn--primary"
                        onClick={() =>
                          updateBlog(activeBlog.id, {
                            sections: [
                              ...activeBlog.sections,
                              {
                                questionHeading: 'New Section Question?',
                                paragraphs: ['Add paragraph content here.'],
                                bullets: [],
                              },
                            ],
                          })
                        }
                      >
                        <Plus size={12} /> Add Section
                      </button>
                    </div>

                    {activeBlog.sections.map((sec, sIdx) => (
                      <div
                        key={sIdx}
                        style={{
                          display: 'grid',
                          gap: '8px',
                          padding: '10px',
                          background: '#ffffff',
                          borderRadius: '10px',
                          border: '1px solid rgba(22,19,15,0.12)',
                        }}
                      >
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <input
                            className="admin-input"
                            value={sec.questionHeading}
                            onChange={(e) => {
                              const nextSecs = activeBlog.sections.map((s, i) =>
                                i === sIdx ? { ...s, questionHeading: e.target.value } : s
                              );
                              updateBlog(activeBlog.id, { sections: nextSecs });
                            }}
                            placeholder="Section Heading / Question"
                          />
                          <button
                            type="button"
                            className="admin-btn admin-btn--danger admin-btn--sm"
                            onClick={() =>
                              updateBlog(activeBlog.id, {
                                sections: activeBlog.sections.filter((_, i) => i !== sIdx),
                              })
                            }
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                        <textarea
                          className="admin-textarea"
                          value={sec.paragraphs.join('\n')}
                          onChange={(e) => {
                            const nextSecs = activeBlog.sections.map((s, i) =>
                              i === sIdx ? { ...s, paragraphs: splitLines(e.target.value) } : s
                            );
                            updateBlog(activeBlog.id, { sections: nextSecs });
                          }}
                          placeholder="Paragraphs (one per line)"
                        />
                        <textarea
                          className="admin-textarea"
                          value={(sec.bullets ?? []).join('\n')}
                          onChange={(e) => {
                            const nextSecs = activeBlog.sections.map((s, i) =>
                              i === sIdx ? { ...s, bullets: splitLines(e.target.value) } : s
                            );
                            updateBlog(activeBlog.id, { sections: nextSecs });
                          }}
                          placeholder="Optional bullet points (one per line)"
                        />
                      </div>
                    ))}
                  </div>

                  <label className="admin-field">
                    <span className="admin-label">SEO Meta Title</span>
                    <input
                      className="admin-input"
                      value={activeBlog.metaTitle}
                      onChange={(e) => updateBlog(activeBlog.id, { metaTitle: e.target.value })}
                    />
                  </label>

                  <label className="admin-field">
                    <span className="admin-label">Indexing</span>
                    <select
                      className="admin-select"
                      value={activeBlog.robots}
                      onChange={(e) =>
                        updateBlog(activeBlog.id, {
                          robots: e.target.value as 'index, follow' | 'noindex, follow',
                        })
                      }
                    >
                      <option value="index, follow">index, follow</option>
                      <option value="noindex, follow">noindex, follow</option>
                    </select>
                  </label>

                  <label className="admin-field admin-field--full">
                    <span className="admin-label">SEO Meta Description</span>
                    <textarea
                      className="admin-textarea"
                      value={activeBlog.metaDescription}
                      onChange={(e) => updateBlog(activeBlog.id, { metaDescription: e.target.value })}
                    />
                  </label>
                </div>
              </section>
            )}
          </div>
        )}

        {/* ======================== TAB 4: GLOBAL CONTENT & LINKS ======================== */}
        {tab === 'global' && (
          <div className="admin-workspace admin-workspace--single" style={{ display: 'grid', gap: '20px' }}>
            {/* Contact Info & Social Links */}
            <section className="admin-panel">
              <div className="admin-panel__head">
                <h2 className="admin-panel__title">Brand, Contact &amp; Social Media Links</h2>
              </div>

              <div className="admin-form-grid">
                <label className="admin-field">
                  <span className="admin-label">Brand Name</span>
                  <input
                    className="admin-input"
                    value={draft.site.brandName}
                    onChange={(e) =>
                      commitLocalDraft({ ...draft, site: { ...draft.site, brandName: e.target.value } })
                    }
                  />
                </label>

                <label className="admin-field">
                  <span className="admin-label">Studio Email</span>
                  <input
                    className="admin-input"
                    value={draft.site.email}
                    onChange={(e) =>
                      commitLocalDraft({ ...draft, site: { ...draft.site, email: e.target.value } })
                    }
                  />
                </label>

                <label className="admin-field">
                  <span className="admin-label">WhatsApp Number (for Project Briefs)</span>
                  <input
                    className="admin-input"
                    value={draft.site.whatsapp}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/[^\d]/g, '');
                      commitLocalDraft({
                        ...draft,
                        site: {
                          ...draft.site,
                          whatsapp: e.target.value,
                          whatsappUrl: digits ? `https://wa.me/${digits}` : draft.site.whatsappUrl,
                        },
                      });
                    }}
                  />
                </label>

                <label className="admin-field">
                  <span className="admin-label">City / Region</span>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <input
                      className="admin-input"
                      value={draft.site.city}
                      onChange={(e) =>
                        commitLocalDraft({ ...draft, site: { ...draft.site, city: e.target.value } })
                      }
                    />
                    <input
                      className="admin-input"
                      value={draft.site.region}
                      onChange={(e) =>
                        commitLocalDraft({ ...draft, site: { ...draft.site, region: e.target.value } })
                      }
                    />
                  </div>
                </label>

                <label className="admin-field">
                  <span className="admin-label">Instagram Handle &amp; URL</span>
                  <div style={{ display: 'grid', gridTemplateColumns: '130px 1fr', gap: '8px' }}>
                    <input
                      className="admin-input"
                      value={draft.site.instagramHandle}
                      onChange={(e) =>
                        commitLocalDraft({
                          ...draft,
                          site: { ...draft.site, instagramHandle: e.target.value },
                        })
                      }
                    />
                    <input
                      className="admin-input"
                      value={draft.site.instagramUrl}
                      onChange={(e) =>
                        commitLocalDraft({
                          ...draft,
                          site: { ...draft.site, instagramUrl: e.target.value },
                        })
                      }
                    />
                  </div>
                </label>

                <label className="admin-field">
                  <span className="admin-label">Discord Community URL</span>
                  <input
                    className="admin-input"
                    value={draft.site.discordUrl}
                    onChange={(e) =>
                      commitLocalDraft({ ...draft, site: { ...draft.site, discordUrl: e.target.value } })
                    }
                  />
                </label>

                <label className="admin-field">
                  <span className="admin-label">LinkedIn Profile URL</span>
                  <input
                    className="admin-input"
                    value={draft.site.linkedinUrl ?? ''}
                    onChange={(e) =>
                      commitLocalDraft({ ...draft, site: { ...draft.site, linkedinUrl: e.target.value } })
                    }
                    placeholder="https://www.linkedin.com/company/..."
                  />
                </label>

                <label className="admin-field">
                  <span className="admin-label">Join SPAARK Google Form URL</span>
                  <input
                    className="admin-input"
                    value={draft.site.joinFormUrl ?? ''}
                    onChange={(e) =>
                      commitLocalDraft({ ...draft, site: { ...draft.site, joinFormUrl: e.target.value } })
                    }
                  />
                </label>

                <label className="admin-field admin-field--full">
                  <span className="admin-label">Studio Bio Description (Footer &amp; SEO)</span>
                  <textarea
                    className="admin-textarea"
                    value={draft.site.description}
                    onChange={(e) =>
                      commitLocalDraft({ ...draft, site: { ...draft.site, description: e.target.value } })
                    }
                  />
                </label>
              </div>
            </section>

            {/* Navigation Menu Manager */}
            <section className="admin-panel">
              <div className="admin-panel__head">
                <h2 className="admin-panel__title">Navigation Menu</h2>
                <button
                  type="button"
                  className="admin-btn admin-btn--primary admin-btn--sm"
                  onClick={() =>
                    commitLocalDraft({
                      ...draft,
                      navigation: [
                        ...navItems,
                        {
                          id: `nav-${Date.now()}`,
                          label: 'Blog',
                          target: '/blog',
                          kind: 'route',
                          visible: true,
                        },
                      ],
                    })
                  }
                >
                  <Plus size={13} /> Add Menu Link
                </button>
              </div>

              <div className="admin-form-grid" style={{ marginBottom: '12px' }}>
                <label className="admin-field">
                  <span className="admin-label">Header Right CTA Button Label</span>
                  <input
                    className="admin-input"
                    value={draft.site.headerCtaLabel ?? "Let's Talk"}
                    onChange={(e) =>
                      commitLocalDraft({
                        ...draft,
                        site: { ...draft.site, headerCtaLabel: e.target.value },
                      })
                    }
                  />
                </label>
              </div>

              <div style={{ display: 'grid', gap: '10px' }}>
                {navItems.map((item, idx) => (
                  <div
                    key={item.id}
                    className="admin-subcard"
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'minmax(110px, 1fr) minmax(130px, 1fr) 120px auto',
                      gap: '8px',
                      alignItems: 'center',
                    }}
                  >
                    <input
                      className="admin-input"
                      value={item.label}
                      onChange={(e) => {
                        const next = navItems.map((n, i) =>
                          i === idx ? { ...n, label: e.target.value } : n
                        );
                        commitLocalDraft({ ...draft, navigation: next });
                      }}
                      placeholder="Label"
                    />
                    <input
                      className="admin-input"
                      value={item.target}
                      onChange={(e) => {
                        const next = navItems.map((n, i) =>
                          i === idx ? { ...n, target: e.target.value } : n
                        );
                        commitLocalDraft({ ...draft, navigation: next });
                      }}
                      placeholder="Section ID or URL"
                    />
                    <select
                      className="admin-select"
                      value={item.kind}
                      onChange={(e) => {
                        const next = navItems.map((n, i) =>
                          i === idx
                            ? { ...n, kind: e.target.value as NavItemConfig['kind'] }
                            : n
                        );
                        commitLocalDraft({ ...draft, navigation: next });
                      }}
                    >
                      <option value="section">Section (#)</option>
                      <option value="route">Internal Page</option>
                      <option value="external">External Link</option>
                    </select>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button
                        type="button"
                        className="admin-btn admin-btn--sm"
                        title="Toggle visibility"
                        onClick={() => {
                          const next = navItems.map((n, i) =>
                            i === idx ? { ...n, visible: !n.visible } : n
                          );
                          commitLocalDraft({ ...draft, navigation: next });
                        }}
                      >
                        {item.visible ? <Eye size={13} /> : <EyeOff size={13} />}
                      </button>
                      <button
                        type="button"
                        className="admin-btn admin-btn--sm"
                        disabled={idx === 0}
                        onClick={() => {
                          const copy = [...navItems];
                          [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                          commitLocalDraft({ ...draft, navigation: copy });
                        }}
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        className="admin-btn admin-btn--sm"
                        disabled={idx === navItems.length - 1}
                        onClick={() => {
                          const copy = [...navItems];
                          [copy[idx], copy[idx + 1]] = [copy[idx + 1], copy[idx]];
                          commitLocalDraft({ ...draft, navigation: copy });
                        }}
                      >
                        <ArrowDown size={13} />
                      </button>
                      <button
                        type="button"
                        className="admin-btn admin-btn--danger admin-btn--sm"
                        disabled={navItems.length <= 1}
                        onClick={() =>
                          commitLocalDraft({
                            ...draft,
                            navigation: navItems.filter((_, i) => i !== idx),
                          })
                        }
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Website Text, Images & ALT Tags */}
            <section className="admin-panel">
              <div className="admin-panel__head">
                <h2 className="admin-panel__title">Website Copy, Images &amp; ALT Descriptions</h2>
              </div>

              <div className="admin-form-grid">
                <label className="admin-field">
                  <span className="admin-label">Hero CTA Button Text</span>
                  <input
                    className="admin-input"
                    value={homeContent.heroExploreLabel}
                    onChange={(e) =>
                      commitLocalDraft({
                        ...draft,
                        homeContent: { ...homeContent, heroExploreLabel: e.target.value },
                      })
                    }
                  />
                </label>

                <label className="admin-field">
                  <span className="admin-label">Services Section Heading (&ldquo;What we build&rdquo;)</span>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <input
                      className="admin-input"
                      value={homeContent.servicesHeadingPrefix}
                      onChange={(e) =>
                        commitLocalDraft({
                          ...draft,
                          homeContent: { ...homeContent, servicesHeadingPrefix: e.target.value },
                        })
                      }
                    />
                    <input
                      className="admin-input"
                      value={homeContent.servicesHeadingItalic}
                      onChange={(e) =>
                        commitLocalDraft({
                          ...draft,
                          homeContent: { ...homeContent, servicesHeadingItalic: e.target.value },
                        })
                      }
                    />
                  </div>
                </label>

                <label className="admin-field admin-field--full">
                  <span className="admin-label">Services Section Intro</span>
                  <input
                    className="admin-input"
                    value={homeContent.servicesIntro}
                    onChange={(e) =>
                      commitLocalDraft({
                        ...draft,
                        homeContent: { ...homeContent, servicesIntro: e.target.value },
                      })
                    }
                  />
                </label>

                <label className="admin-field">
                  <span className="admin-label">About Heading (use new lines for breaks)</span>
                  <textarea
                    className="admin-textarea"
                    value={homeContent.aboutHeading}
                    onChange={(e) =>
                      commitLocalDraft({
                        ...draft,
                        homeContent: { ...homeContent, aboutHeading: e.target.value },
                      })
                    }
                  />
                </label>

                <label className="admin-field">
                  <span className="admin-label">About Description</span>
                  <textarea
                    className="admin-textarea"
                    value={homeContent.aboutDescription}
                    onChange={(e) =>
                      commitLocalDraft({
                        ...draft,
                        homeContent: { ...homeContent, aboutDescription: e.target.value },
                      })
                    }
                  />
                </label>

                <div className="admin-field admin-field--full">
                  <span className="admin-label">Team Illustration Image &amp; ALT Text</span>
                  <div className="admin-upload-row">
                    <input
                      className="admin-input"
                      style={{ flex: 1, minWidth: '220px' }}
                      value={homeContent.aboutImagePath}
                      onChange={(e) =>
                        commitLocalDraft({
                          ...draft,
                          homeContent: { ...homeContent, aboutImagePath: e.target.value },
                        })
                      }
                    />
                    <label className="admin-upload-btn">
                      <ImageIcon size={14} />
                      <span>Upload Team Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          handleMediaFileUpload(e.target.files?.[0], 'images', (url) =>
                            commitLocalDraft({
                              ...draft,
                              homeContent: { ...homeContent, aboutImagePath: url },
                            })
                          )
                        }
                      />
                    </label>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '8px', flexWrap: 'wrap' }}>
                    <div className="admin-preview-box" style={{ maxWidth: '140px', marginTop: 0 }}>
                      <ResolvedImg src={homeContent.aboutImagePath} alt={draft.mediaAlts.teamPhotoAlt} />
                    </div>
                    <input
                      className="admin-input"
                      style={{ flex: 1, minWidth: '220px' }}
                      value={draft.mediaAlts.teamPhotoAlt}
                      onChange={(e) =>
                        commitLocalDraft({
                          ...draft,
                          mediaAlts: { ...draft.mediaAlts, teamPhotoAlt: e.target.value },
                        })
                      }
                      placeholder="Team image ALT text"
                    />
                  </div>
                </div>

                <label className="admin-field">
                  <span className="admin-label">Contact Heading</span>
                  <textarea
                    className="admin-textarea"
                    value={homeContent.contactHeading}
                    onChange={(e) =>
                      commitLocalDraft({
                        ...draft,
                        homeContent: { ...homeContent, contactHeading: e.target.value },
                      })
                    }
                  />
                </label>

                <label className="admin-field">
                  <span className="admin-label">Contact Subtitle</span>
                  <textarea
                    className="admin-textarea"
                    value={homeContent.contactSubtext}
                    onChange={(e) =>
                      commitLocalDraft({
                        ...draft,
                        homeContent: { ...homeContent, contactSubtext: e.target.value },
                      })
                    }
                  />
                </label>

                <label className="admin-field">
                  <span className="admin-label">Discord Icon ALT</span>
                  <input
                    className="admin-input"
                    value={draft.mediaAlts.discordIconAlt}
                    onChange={(e) =>
                      commitLocalDraft({
                        ...draft,
                        mediaAlts: { ...draft.mediaAlts, discordIconAlt: e.target.value },
                      })
                    }
                  />
                </label>

                <label className="admin-field">
                  <span className="admin-label">Instagram Icon ALT</span>
                  <input
                    className="admin-input"
                    value={draft.mediaAlts.instagramIconAlt}
                    onChange={(e) =>
                      commitLocalDraft({
                        ...draft,
                        mediaAlts: { ...draft.mediaAlts, instagramIconAlt: e.target.value },
                      })
                    }
                  />
                </label>
              </div>
            </section>
          </div>
        )}

        {/* ======================== TAB 5: FAQS & PROCESS ======================== */}
        {tab === 'faqs' && (
          <div className="admin-workspace admin-workspace--single" style={{ display: 'grid', gap: '20px' }}>
            <section className="admin-panel">
              <div className="admin-panel__head">
                <h2 className="admin-panel__title">FAQs ({draft.generalFaqs.length})</h2>
                <button
                  type="button"
                  className="admin-btn admin-btn--primary admin-btn--sm"
                  onClick={() => {
                    const created: FaqItem = {
                      id: `faq-${Date.now()}`,
                      category: 'General Questions',
                      featuredOnHome: false,
                      question: 'New FAQ Question?',
                      answer: 'Provide a clear, helpful studio answer here.',
                    };
                    commitLocalDraft(
                      { ...draft, generalFaqs: [created, ...draft.generalFaqs] },
                      'Added new FAQ.'
                    );
                  }}
                >
                  <Plus size={14} /> Add FAQ
                </button>
              </div>

              <div style={{ display: 'grid', gap: '10px' }}>
                {draft.generalFaqs.map((faq, idx) => (
                  <div key={faq.id} className="admin-subcard">
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                      <input
                        className="admin-input"
                        style={{ flex: 1, minWidth: '220px' }}
                        value={faq.question}
                        onChange={(e) => {
                          const next = draft.generalFaqs.map((f, i) =>
                            i === idx ? { ...f, question: e.target.value } : f
                          );
                          commitLocalDraft({ ...draft, generalFaqs: next });
                        }}
                      />
                      <input
                        className="admin-input"
                        style={{ width: '170px' }}
                        value={faq.category ?? 'General Questions'}
                        onChange={(e) => {
                          const next = draft.generalFaqs.map((f, i) =>
                            i === idx ? { ...f, category: e.target.value } : f
                          );
                          commitLocalDraft({ ...draft, generalFaqs: next });
                        }}
                      />
                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700 }}>
                        <input
                          type="checkbox"
                          checked={Boolean(faq.featuredOnHome)}
                          onChange={(e) => {
                            const next = draft.generalFaqs.map((f, i) =>
                              i === idx ? { ...f, featuredOnHome: e.target.checked } : f
                            );
                            commitLocalDraft({ ...draft, generalFaqs: next });
                          }}
                        />
                        <span>Home Hover Top 5</span>
                      </label>
                      <button
                        type="button"
                        className="admin-btn admin-btn--danger admin-btn--sm"
                        onClick={() =>
                          commitLocalDraft({
                            ...draft,
                            generalFaqs: draft.generalFaqs.filter((_, i) => i !== idx),
                          })
                        }
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                    <textarea
                      className="admin-textarea"
                      value={faq.answer}
                      onChange={(e) => {
                        const next = draft.generalFaqs.map((f, i) =>
                          i === idx ? { ...f, answer: e.target.value } : f
                        );
                        commitLocalDraft({ ...draft, generalFaqs: next });
                      }}
                    />
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ======================== TAB 6: SEO, REDIRECTS & VERCEL ======================== */}
        {tab === 'seo' && (
          <div className="admin-workspace admin-workspace--single" style={{ display: 'grid', gap: '20px' }}>
            <section className="admin-panel">
              <div className="admin-panel__head">
                <h2 className="admin-panel__title">Global &amp; Page SEO Metadata</h2>
              </div>

              <div className="admin-form-grid">
                <label className="admin-field">
                  <span className="admin-label">Production Domain (https://spaarkin.vercel.app)</span>
                  <input
                    className="admin-input"
                    value={draft.site.defaultSiteUrl}
                    onChange={(e) =>
                      commitLocalDraft({
                        ...draft,
                        site: { ...draft.site, defaultSiteUrl: e.target.value },
                      })
                    }
                  />
                </label>

                <label className="admin-field">
                  <span className="admin-label">OG Share Image &amp; ALT</span>
                  <input
                    className="admin-input"
                    value={draft.site.ogImagePath}
                    onChange={(e) =>
                      commitLocalDraft({
                        ...draft,
                        site: { ...draft.site, ogImagePath: e.target.value },
                      })
                    }
                  />
                </label>

                {(['home', 'blogIndex', 'faq'] as const).map((key) => (
                  <div key={key} className="admin-field admin-field--full admin-subcard">
                    <span className="admin-label">
                      Page Meta: {key === 'home' ? 'Homepage (/)' : key === 'blogIndex' ? 'Blog Index (/blog)' : 'FAQ Directory (/faq)'}
                    </span>
                    <div className="admin-form-grid">
                      <input
                        className="admin-input"
                        value={draft.pages[key].metaTitle}
                        onChange={(e) =>
                          commitLocalDraft({
                            ...draft,
                            pages: {
                              ...draft.pages,
                              [key]: { ...draft.pages[key], metaTitle: e.target.value },
                            },
                          })
                        }
                        placeholder="Meta Title"
                      />
                      <select
                        className="admin-select"
                        value={draft.pages[key].robots}
                        onChange={(e) =>
                          commitLocalDraft({
                            ...draft,
                            pages: {
                              ...draft.pages,
                              [key]: {
                                ...draft.pages[key],
                                robots: e.target.value as 'index, follow' | 'noindex, follow',
                              },
                            },
                          })
                        }
                      >
                        <option value="index, follow">index, follow</option>
                        <option value="noindex, follow">noindex, follow</option>
                      </select>
                      <textarea
                        className="admin-textarea admin-field--full"
                        value={draft.pages[key].metaDescription}
                        onChange={(e) =>
                          commitLocalDraft({
                            ...draft,
                            pages: {
                              ...draft.pages,
                              [key]: { ...draft.pages[key], metaDescription: e.target.value },
                            },
                          })
                        }
                        placeholder="Meta Description"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="admin-panel">
              <div className="admin-panel__head">
                <h2 className="admin-panel__title">Robots.txt, Backup &amp; Vercel Setup</h2>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <label className="admin-btn admin-btn--sm" style={{ cursor: 'pointer' }}>
                    <Upload size={13} />
                    <span>Import JSON</span>
                    <input type="file" accept="application/json" style={{ display: 'none' }} onChange={handleImportJson} />
                  </label>
                  <button
                    type="button"
                    className="admin-btn admin-btn--sm"
                    onClick={() => {
                      const txt = buildRobotsTxt(draft, draft.site.defaultSiteUrl);
                      const blob = new Blob([txt], { type: 'text/plain' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = 'robots.txt';
                      a.click();
                      URL.revokeObjectURL(url);
                      flash('Downloaded robots.txt.');
                    }}
                  >
                    <Download size={13} /> Download robots.txt
                  </button>
                </div>
              </div>

              <div className="admin-form-grid">
                <label className="admin-field">
                  <span className="admin-label">Disallow Paths (comma separated; /admin always protected)</span>
                  <input
                    className="admin-input"
                    value={draft.robots.disallow.join(', ')}
                    onChange={(e) =>
                      commitLocalDraft({
                        ...draft,
                        robots: { ...draft.robots, disallow: splitTags(e.target.value) },
                      })
                    }
                  />
                </label>

                <div className="admin-field">
                  <span className="admin-label">Generated robots.txt Preview</span>
                  <pre
                    style={{
                      margin: 0,
                      padding: '10px',
                      borderRadius: '10px',
                      background: '#16130f',
                      color: '#f6f3ee',
                      fontSize: '11px',
                      overflowX: 'auto',
                    }}
                  >
                    {buildRobotsTxt(draft, draft.site.defaultSiteUrl)}
                  </pre>
                </div>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};
