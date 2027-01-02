import { DEFAULT_CMS_DATA } from '../cms/cmsStore';
import type {
  BlogPostConfig,
  FaqItem,
  ProjectCaseConfig,
  RedirectRule,
  ServicePageConfig,
  SpaarkCmsData,
} from '../cms/cmsTypes';

export type {
  BlogPostConfig,
  FaqItem,
  ProjectCaseConfig as CaseStudyConfig,
  RedirectRule,
  ServicePageConfig,
};

export function getSiteUrl(cms: SpaarkCmsData = DEFAULT_CMS_DATA): string {
  const envUrl =
    typeof import.meta !== 'undefined'
      ? (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_SITE_URL
      : undefined;
  return (envUrl || cms.site.defaultSiteUrl || 'https://spaarkin.vercel.app').replace(/\/+$/, '');
}

export const SITE_URL = getSiteUrl(DEFAULT_CMS_DATA);
export const BUSINESS_INFO = DEFAULT_CMS_DATA.site;
export const SERVICES_SEO = DEFAULT_CMS_DATA.services;
export const CASE_STUDIES_SEO = DEFAULT_CMS_DATA.projects;
export const BLOG_POSTS_SEO = DEFAULT_CMS_DATA.blogs;
export const GENERAL_FAQS = DEFAULT_CMS_DATA.generalFaqs;
export const REDIRECTS = DEFAULT_CMS_DATA.redirects;

export function normalizePathname(raw: string): string {
  const clean = raw.split('?')[0].split('#')[0];
  if (clean.length > 1 && clean.endsWith('/')) {
    return clean.slice(0, -1);
  }
  return clean || '/';
}

export interface ResolvedRoute {
  kind: 'home' | 'service' | 'case-study' | 'blog-index' | 'blog-post' | 'faq' | 'admin' | 'not-found';
  path: string;
  statusCode: 200 | 404;
  title: string;
  description: string;
  canonicalUrl: string;
  robots: 'index, follow' | 'noindex, follow' | 'noindex, nofollow';
  ogType: 'website' | 'article';
  ogImage: string;
  ogImageAlt: string;
  service?: ServicePageConfig;
  caseStudy?: ProjectCaseConfig;
  blogPost?: BlogPostConfig;
  jsonLd: Record<string, unknown>[];
}

function buildOrganizationNodes(cms: SpaarkCmsData, siteUrl: string): Record<string, unknown>[] {
  const logoUrl = `${siteUrl}${cms.site.ogImagePath}`;
  const personNodes = cms.crew.map((member) => ({
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: member.name,
    jobTitle: member.role,
    description: member.bio,
    sameAs: [member.instagram],
    worksFor: { '@id': `${siteUrl}/#organization` },
  }));

  const orgNode: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'ProfessionalService'],
    '@id': `${siteUrl}/#organization`,
    name: cms.site.legalName,
    alternateName: cms.site.brandName,
    url: siteUrl,
    logo: logoUrl,
    image: logoUrl,
    email: cms.site.email,
    telephone: cms.site.whatsapp,
    description: cms.site.description,
    address: {
      '@type': 'PostalAddress',
      addressLocality: cms.site.city,
      addressRegion: cms.site.region,
      addressCountry: 'IN',
    },
    areaServed: cms.site.areaServed,
    sameAs: [cms.site.instagramUrl, cms.site.discordUrl],
    founder: cms.crew.map((member) => ({
      '@type': 'Person',
      name: member.name,
      jobTitle: member.role,
      sameAs: member.instagram,
    })),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: `${cms.site.brandName} Creative & Motion Services`,
      itemListElement: cms.services
        .filter((svc) => svc.published !== false)
        .map((svc, index) => ({
        '@type': 'Offer',
        position: index + 1,
        itemOffered: {
          '@type': 'Service',
          name: svc.title,
          description: svc.tagline,
          url: `${siteUrl}${svc.path}`,
        },
      })),
    },
  };

  return [orgNode, ...personNodes];
}

function buildVideoObjectNode(
  project: ProjectCaseConfig,
  cms: SpaarkCmsData,
  siteUrl: string
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: project.title,
    description: project.summary,
    thumbnailUrl: `${siteUrl}${project.posterSrc || cms.site.ogImagePath}`,
    contentUrl: `${siteUrl}${project.videoSrc}`,
    embedUrl: `${siteUrl}${project.path}`,
    uploadDate: project.uploadDate,
    duration: project.durationIso,
    genre: project.category,
    encodingFormat: 'video/mp4',
    publisher: { '@id': `${siteUrl}/#organization` },
  };
}

function buildFaqSchema(items: FaqItem[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

function buildBreadcrumbSchema(
  items: { name: string; url: string }[]
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function resolveRouteMeta(
  rawPathname: string,
  cms: SpaarkCmsData = DEFAULT_CMS_DATA
): ResolvedRoute {
  const path = normalizePathname(rawPathname);
  const siteUrl = getSiteUrl(cms);
  const ogImage = `${siteUrl}${cms.site.ogImagePath}`;

  if (path === '/') {
    const page = cms.pages.home;
    const canonical = `${siteUrl}${page.canonicalPath === '/' ? '/' : page.canonicalPath}`;
    return {
      kind: 'home',
      path: '/',
      statusCode: 200,
      title: page.metaTitle,
      description: page.metaDescription,
      canonicalUrl: canonical,
      robots: page.robots,
      ogType: 'website',
      ogImage,
      ogImageAlt: cms.site.ogImageAlt,
      jsonLd: [
        ...buildOrganizationNodes(cms, siteUrl),
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: cms.site.brandName,
          url: siteUrl,
          publisher: { '@id': `${siteUrl}/#organization` },
        },
        ...cms.projects.map((p) => buildVideoObjectNode(p, cms, siteUrl)),
        buildFaqSchema(cms.generalFaqs),
      ],
    };
  }

  const service = cms.services.find(
    (s) => s.published !== false && normalizePathname(s.path) === path
  );
  if (service) {
    const canonical = `${siteUrl}${service.canonicalPath || service.path}`;
    return {
      kind: 'service',
      path: service.path,
      statusCode: 200,
      title: service.metaTitle,
      description: service.metaDescription,
      canonicalUrl: canonical,
      robots: service.robots,
      ogType: 'article',
      ogImage,
      ogImageAlt: cms.site.ogImageAlt,
      service,
      jsonLd: [
        ...buildOrganizationNodes(cms, siteUrl),
        {
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: service.title,
          serviceType: service.title,
          description: service.metaDescription,
          provider: { '@id': `${siteUrl}/#organization` },
          areaServed: cms.site.areaServed,
          url: canonical,
          offers: {
            '@type': 'Offer',
            description: `${service.pricingGuide.model} — ${service.pricingGuide.startingNote}`,
          },
        },
        buildBreadcrumbSchema([
          { name: 'Home', url: `${siteUrl}/` },
          { name: 'Services', url: `${siteUrl}/#services` },
          { name: service.title, url: canonical },
        ]),
        ...(service.faqs.length ? [buildFaqSchema(service.faqs)] : []),
      ],
    };
  }

  const caseStudy = cms.projects.find((c) => normalizePathname(c.path) === path);
  if (caseStudy) {
    const canonical = `${siteUrl}${caseStudy.canonicalPath || caseStudy.path}`;
    return {
      kind: 'case-study',
      path: caseStudy.path,
      statusCode: 200,
      title: caseStudy.metaTitle,
      description: caseStudy.metaDescription,
      canonicalUrl: canonical,
      robots: caseStudy.robots,
      ogType: 'article',
      ogImage,
      ogImageAlt: caseStudy.posterAlt,
      caseStudy,
      jsonLd: [
        ...buildOrganizationNodes(cms, siteUrl),
        {
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: caseStudy.title,
          description: caseStudy.metaDescription,
          genre: caseStudy.category,
          creator: { '@id': `${siteUrl}/#organization` },
          url: canonical,
        },
        buildVideoObjectNode(caseStudy, cms, siteUrl),
        buildBreadcrumbSchema([
          { name: 'Home', url: `${siteUrl}/` },
          { name: 'Work', url: `${siteUrl}/#work` },
          { name: caseStudy.title, url: canonical },
        ]),
      ],
    };
  }

  if (path === '/blog') {
    const page = cms.pages.blogIndex;
    const canonical = `${siteUrl}${page.canonicalPath || '/blog'}`;
    return {
      kind: 'blog-index',
      path: '/blog',
      statusCode: 200,
      title: page.metaTitle,
      description: page.metaDescription,
      canonicalUrl: canonical,
      robots: page.robots,
      ogType: 'website',
      ogImage,
      ogImageAlt: cms.site.ogImageAlt,
      jsonLd: [
        ...buildOrganizationNodes(cms, siteUrl),
        {
          '@context': 'https://schema.org',
          '@type': 'Blog',
          name: `${cms.site.brandName} Journal`,
          description: page.metaDescription,
          url: canonical,
          publisher: { '@id': `${siteUrl}/#organization` },
          blogPost: cms.blogs.map((post) => ({
            '@type': 'BlogPosting',
            headline: post.title,
            url: `${siteUrl}${post.path}`,
            datePublished: post.publishedAt,
            author: { '@type': 'Person', name: post.authorName },
          })),
        },
        buildBreadcrumbSchema([
          { name: 'Home', url: `${siteUrl}/` },
          { name: 'Blog', url: canonical },
        ]),
      ],
    };
  }

  const blogPost = cms.blogs.find((b) => normalizePathname(b.path) === path);
  if (blogPost) {
    const canonical = `${siteUrl}${blogPost.canonicalPath || blogPost.path}`;
    const author = cms.crew.find((c) => c.name === blogPost.authorName);
    return {
      kind: 'blog-post',
      path: blogPost.path,
      statusCode: 200,
      title: blogPost.metaTitle,
      description: blogPost.metaDescription,
      canonicalUrl: canonical,
      robots: blogPost.robots,
      ogType: 'article',
      ogImage: `${siteUrl}${blogPost.coverImage}`,
      ogImageAlt: blogPost.coverAlt,
      blogPost,
      jsonLd: [
        ...buildOrganizationNodes(cms, siteUrl),
        {
          '@context': 'https://schema.org',
          '@type': ['Article', 'BlogPosting'],
          headline: blogPost.title,
          description: blogPost.metaDescription,
          articleSection: blogPost.category,
          datePublished: blogPost.publishedAt,
          dateModified: blogPost.updatedAt,
          image: `${siteUrl}${blogPost.coverImage}`,
          mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
          author: {
            '@type': 'Person',
            name: blogPost.authorName,
            ...(author?.instagram ? { sameAs: author.instagram } : {}),
          },
          publisher: { '@id': `${siteUrl}/#organization` },
        },
        buildBreadcrumbSchema([
          { name: 'Home', url: `${siteUrl}/` },
          { name: 'Blog', url: `${siteUrl}/blog` },
          { name: blogPost.title, url: canonical },
        ]),
      ],
    };
  }

  if (path === '/faq') {
    const page = cms.pages.faq;
    const canonical = `${siteUrl}${page.canonicalPath || '/faq'}`;
    return {
      kind: 'faq',
      path: '/faq',
      statusCode: 200,
      title: page.metaTitle,
      description: page.metaDescription,
      canonicalUrl: canonical,
      robots: page.robots,
      ogType: 'website',
      ogImage,
      ogImageAlt: cms.site.ogImageAlt,
      jsonLd: [
        ...buildOrganizationNodes(cms, siteUrl),
        buildFaqSchema(cms.generalFaqs),
        buildBreadcrumbSchema([
          { name: 'Home', url: `${siteUrl}/` },
          { name: 'FAQ', url: canonical },
        ]),
      ],
    };
  }

  if (path === '/admin') {
    return {
      kind: 'admin',
      path: '/admin',
      statusCode: 200,
      title: 'SPAARK Studio Admin',
      description: 'Private content management dashboard for SPAARK Creative & Motion Studio.',
      canonicalUrl: `${siteUrl}/admin`,
      robots: 'noindex, nofollow',
      ogType: 'website',
      ogImage,
      ogImageAlt: cms.site.ogImageAlt,
      jsonLd: [],
    };
  }

  return {
    kind: 'not-found',
    path,
    statusCode: 404,
    title: '404 — Page Not Found | SPAARK Studio',
    description: 'The requested page could not be found on SPAARK Creative & Motion Studio.',
    canonicalUrl: `${siteUrl}/404`,
    robots: 'noindex, follow',
    ogType: 'website',
    ogImage,
    ogImageAlt: cms.site.ogImageAlt,
    jsonLd: [],
  };
}

export function getAllIndexablePaths(cms: SpaarkCmsData = DEFAULT_CMS_DATA): string[] {
  return [
    '/',
    ...cms.services.filter((s) => s.published !== false).map((s) => s.path),
    ...cms.projects.map((c) => c.path),
    '/blog',
    ...cms.blogs.map((b) => b.path),
    '/faq',
  ];
}
