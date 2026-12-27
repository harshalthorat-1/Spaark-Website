import { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollProgressRail } from './components/motion/ScrollProgressRail';
import type { NavSectionId } from './components/Header';
import { ShowcaseIntro } from './components/ShowcaseIntro';
import { WorkShowcase } from './components/WorkShowcase';
import { TestimonialsShowcase } from './components/TestimonialsShowcase';
import { ProcessScrubber } from './components/ProcessScrubber';
import { StudioIdeasSection } from './components/StudioIdeasSection';
import { CrewExperienceSection } from './components/CrewExperienceSection';
import { HomeFaqSection } from './components/HomeFaqSection';
import { InquiryWizard } from './components/InquiryWizard';
import { BottomDock } from './components/BottomDock';
import { ClosingRevealFooter } from './components/ClosingRevealFooter';
import { ProjectModal } from './components/ProjectModal';
import { SeoHead } from './components/seo/SeoHead';
import { ServiceDetailPage } from './components/pages/ServiceDetailPage';
import { CaseStudyPage } from './components/pages/CaseStudyPage';
import { BlogListPage } from './components/pages/BlogListPage';
import { BlogPostPage } from './components/pages/BlogPostPage';
import { FaqPage } from './components/pages/FaqPage';
import { NotFoundPage } from './components/pages/NotFoundPage';
import { useCmsData } from './cms/cmsStore';
import type { PortfolioProject } from './data/projects';
import { normalizePathname, resolveRouteMeta } from './seo/siteConfig';

const SECTION_IDS: NavSectionId[] = ['home', 'about', 'work', 'process', 'services', 'contact'];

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
  const targetY = Math.max(0, Math.round(rect.top + window.scrollY - 24));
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

  const navActiveSection: NavSectionId =
    route.kind === 'service'
      ? 'services'
      : route.kind === 'case-study'
        ? 'work'
        : route.kind !== 'home'
          ? 'home'
          : activeSection;

  useEffect(() => {
    if (route.kind !== 'home') return;

    const handleScroll = () => {
      const marker = window.scrollY + Math.min(220, window.innerHeight * 0.28);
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

  return (
    <>
      <SeoHead route={route} />
      <div className="grain-overlay" aria-hidden="true" />
      <ScrollProgressRail />

      <main id="main-content">
        {route.kind === 'home' && (
          <>
            <ShowcaseIntro
              onStartProject={() => scrollToSection('contact')}
              onExploreWork={() => scrollToSection('work')}
            />

            <WorkShowcase onSelectProject={setSelectedProject} />

            <TestimonialsShowcase />

            <ProcessScrubber />

            <StudioIdeasSection
              services={cms.services}
              onOpenServicePath={(path) => navigatePath(path)}
            />

            <CrewExperienceSection teamPhotoAlt={cms.mediaAlts.teamPhotoAlt} />

            <HomeFaqSection
              faqs={cms.generalFaqs}
              onContactClick={() => scrollToSection('contact')}
              onOpenFullFaq={() => navigatePath('/faq')}
            />

            <InquiryWizard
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

      <ClosingRevealFooter
        onNavigateSection={scrollToSection}
        onNavigatePath={navigatePath}
      />

      <BottomDock
        activeSection={navActiveSection}
        onNavigateSection={scrollToSection}
        onOpenBlog={() => navigatePath('/blog')}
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
