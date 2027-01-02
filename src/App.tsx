import { useCallback, useEffect, useMemo, useState } from 'react';
import { CustomCursor } from './components/CustomCursor';
import { ScrollProgressRail } from './components/motion/ScrollProgressRail';
import { ensureGsapPlugins, prefersReducedMotion } from './components/motion/gsapSetup';
import { Header, type NavSectionId } from './components/Header';
import { Hero } from './components/Hero';
import { ServicesSection } from './components/ServicesSection';
import { WorkSection } from './components/WorkSection';
import { HomeFaqSection } from './components/HomeFaqSection';
import { HowWeWorkSection } from './components/HowWeWorkSection';
import { AboutSection } from './components/AboutSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { ContactSection } from './components/ContactSection';
import { ReactiveFooter } from './components/ReactiveFooter';
import { ProjectModal } from './components/ProjectModal';
import { SeoHead } from './components/seo/SeoHead';
import { ServiceDetailPage } from './components/pages/ServiceDetailPage';
import { CaseStudyPage } from './components/pages/CaseStudyPage';
import { BlogListPage } from './components/pages/BlogListPage';
import { BlogPostPage } from './components/pages/BlogPostPage';
import { FaqPage } from './components/pages/FaqPage';
import { NotFoundPage } from './components/pages/NotFoundPage';
import { AdminPage } from './components/pages/AdminPage';
import { hydrateRemoteCms, useCmsData } from './cms/cmsStore';
import type { PortfolioProject } from './data/projects';
import {
  normalizePathname,
  resolveRouteMeta,
} from './seo/siteConfig';

const SECTION_IDS: NavSectionId[] = ['home', 'services', 'work', 'about', 'contact'];

function resolveRedirectPath(raw: string, redirects: { from: string; to: string }[]): string {
  const normalized = normalizePathname(raw);
  const match = redirects.find((r) => normalizePathname(r.from) === normalized);
  return match ? normalizePathname(match.to) : normalized;
}

function scrollToSectionElement(id: NavSectionId) {
  if (typeof window === 'undefined') return;
  if (id === 'home') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  const el = document.getElementById(id);
  if (!el) return;

  const rect = el.getBoundingClientRect();
  const sectionTop = rect.top + window.scrollY;
  // Align viewport right inside the section border so the previous section is never partially visible at top;
  // section padding-top clears the fixed navbar cleanly on desktop, tablet, and mobile.
  const targetY = Math.max(0, Math.round(sectionTop + 2));
  window.scrollTo({ top: targetY, behavior: 'smooth' });
}

export function App({ initialPath }: { initialPath?: string }) {
  const cms = useCmsData();

  const [pathname, setPathname] = useState<string>(() => {
    if (initialPath) return resolveRedirectPath(initialPath, cms.redirects);
    if (typeof window !== 'undefined') return resolveRedirectPath(window.location.pathname, cms.redirects);
    return '/';
  });

  const [activeSection, setActiveSection] = useState<NavSectionId>('home');
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);
  const [preselectedService, setPreselectedService] = useState<string>('');

  // Sync browser URL bar if initialized from a legacy redirect route
  useEffect(() => {
    if (typeof window !== 'undefined' && normalizePathname(window.location.pathname) !== pathname) {
      window.history.replaceState({}, '', pathname);
    }

    const onPopState = () => {
      setPathname(resolveRedirectPath(window.location.pathname, cms.redirects));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [pathname, cms.redirects]);

  // Hydrate live CMS state from Vercel /api/cms when configured
  useEffect(() => {
    void hydrateRemoteCms();
  }, []);

  const route = useMemo(() => resolveRouteMeta(pathname, cms), [pathname, cms]);

  const navigatePath = useCallback(
    (target: string) => {
      const [rawPath, hashPart] = target.split('#');
      const cleanPath = resolveRedirectPath(rawPath || '/', cms.redirects);
      const nextUrl = hashPart ? `${cleanPath}#${hashPart}` : cleanPath;

      if (cleanPath !== pathname) {
        window.history.pushState({}, '', nextUrl);
        setPathname(cleanPath);
      }

      if (hashPart) {
        window.setTimeout(() => {
          if (SECTION_IDS.includes(hashPart as NavSectionId)) {
            scrollToSectionElement(hashPart as NavSectionId);
          } else {
            const el = document.getElementById(hashPart);
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, cleanPath === pathname ? 0 : 90);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [pathname, cms.redirects]
  );

  const scrollToSection = useCallback(
    (id: NavSectionId) => {
      if (pathname !== '/') {
        navigatePath(`/#${id}`);
        setActiveSection(id);
        return;
      }
      scrollToSectionElement(id);
      setActiveSection(id);
    },
    [pathname, navigatePath]
  );

  // Animate Huggo-style tape seams across section borders on Home
  useEffect(() => {
    if (route.kind !== 'home' || prefersReducedMotion()) return;
    const { gsap } = ensureGsapPlugins();
    const ctx = gsap.context(() => {
      document.querySelectorAll('.ht-join').forEach((seam) => {
        const inner = seam.querySelector('.ht-join-in');
        if (!inner) return;
        gsap.fromTo(
          inner,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: seam,
              start: 'top 95%',
              end: 'top 45%',
              scrub: 0.5,
            },
          }
        );
      });
    });
    return () => ctx.revert();
  }, [route.kind]);

  const navActiveSection: NavSectionId =
    route.kind === 'service'
      ? 'services'
      : route.kind === 'case-study'
        ? 'work'
        : route.kind !== 'home'
          ? 'home'
          : activeSection;

  // Track active navigation section accurately on native scroll
  useEffect(() => {
    if (route.kind !== 'home') {
      return;
    }

    const handleScroll = () => {
      const headerEl = document.querySelector('.site-header');
      const headerHeight = headerEl ? Math.ceil(headerEl.getBoundingClientRect().height) : 76;
      const marker = window.scrollY + headerHeight + Math.min(180, window.innerHeight * 0.22);
      let current: NavSectionId = 'home';

      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (top <= marker) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [route.kind]);

  const handleStepProject = (delta: number) => {
    if (!selectedProject) return;
    const idx = cms.projects.findIndex((p) => p.id === selectedProject.id);
    if (idx === -1) return;
    const nextIdx = (idx + delta + cms.projects.length) % cms.projects.length;
    setSelectedProject(cms.projects[nextIdx]);
  };

  const handleInquire = (serviceTitle: string) => {
    setPreselectedService(serviceTitle);
    scrollToSection('contact');
  };

  if (route.kind === 'admin') {
    return (
      <>
        <SeoHead route={route} />
        <AdminPage cms={cms} onNavigatePath={navigatePath} />
      </>
    );
  }

  return (
    <>
      <SeoHead route={route} />
      <div className="grain-overlay" aria-hidden="true" />
      <ScrollProgressRail />
      <CustomCursor />

      <Header activeSection={navActiveSection} onNavigate={scrollToSection} />

      <main id="main-content">
        {route.kind === 'home' && (
          <>
            <Hero
              onExploreWork={() => scrollToSection('work')}
              onExploreServices={() => scrollToSection('services')}
            />

            <ServicesSection onInquireService={handleInquire} />

            <div className="ht-join ht-join-masking" aria-hidden="true">
              <i className="ht-join-in" />
            </div>

            <WorkSection onSelectProject={setSelectedProject} />

            <HowWeWorkSection onContactClick={() => scrollToSection('contact')} />

            <TestimonialsSection />

            <AboutSection
              teamPhotoAlt={cms.mediaAlts.teamPhotoAlt}
              onContactClick={() => scrollToSection('contact')}
            />

            <HomeFaqSection
              faqs={cms.generalFaqs}
              onContactClick={() => scrollToSection('contact')}
              onOpenFullFaq={() => navigatePath('/faq')}
            />

            <div className="ht-join ht-join-duct" aria-hidden="true">
              <i className="ht-join-in" />
            </div>

            <ContactSection
              selectedProjectType={preselectedService}
              onProjectTypeChange={setPreselectedService}
            />
          </>
        )}

        {route.kind === 'service' && route.service && (
          <ServiceDetailPage service={route.service} cms={cms} onNavigatePath={navigatePath} />
        )}

        {route.kind === 'case-study' && route.caseStudy && (
          <CaseStudyPage caseStudy={route.caseStudy} cms={cms} onNavigatePath={navigatePath} />
        )}

        {route.kind === 'blog-index' && (
          <BlogListPage
            blogs={cms.blogs}
            services={cms.services}
            onNavigatePath={navigatePath}
          />
        )}

        {route.kind === 'blog-post' && route.blogPost && (
          <BlogPostPage
            post={route.blogPost}
            allPosts={cms.blogs}
            services={cms.services}
            onNavigatePath={navigatePath}
          />
        )}

        {route.kind === 'faq' && (
          <FaqPage
            faqs={cms.generalFaqs}
            services={cms.services}
            onNavigatePath={navigatePath}
          />
        )}

        {route.kind === 'not-found' && <NotFoundPage onNavigatePath={navigatePath} />}
      </main>

      <ReactiveFooter
        onNavigate={scrollToSection}
        onNavigatePath={navigatePath}
        mediaAlts={cms.mediaAlts}
      />

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onPrev={() => handleStepProject(-1)}
        onNext={() => handleStepProject(1)}
        onStartSimilar={handleInquire}
        onOpenCaseStudy={(path) => {
          setSelectedProject(null);
          navigatePath(path);
        }}
      />
    </>
  );
}

export default App;
