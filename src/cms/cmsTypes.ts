export interface RedirectRule {
  from: string;
  to: string;
  status: 301 | 302;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category?: string;
  featuredOnHome?: boolean;
}

export interface CrewMemberConfig {
  name: string;
  role: string;
  bio: string;
  instagram: string;
}

export interface PricingTierInfo {
  model: string;
  turnaround: string;
  startingNote: string;
  includes: string[];
}

export interface PageMetaConfig {
  metaTitle: string;
  metaDescription: string;
  canonicalPath: string;
  robots: 'index, follow' | 'noindex, follow';
}

export interface ServicePageConfig {
  id: string;
  slug: string;
  path: string;
  title: string;
  tagline: string;
  metaTitle: string;
  metaDescription: string;
  canonicalPath: string;
  robots: 'index, follow' | 'noindex, follow';
  heroSummary: string;
  detailedOverview: string[];
  deliverables: string[];
  process: { step: string; detail: string }[];
  pricingGuide: PricingTierInfo;
  relatedCaseSlugs: string[];
  faqs: FaqItem[];
}

export interface ProjectCaseConfig {
  id: string;
  slug: string;
  path: string;
  title: string;
  category: 'Video Editing' | 'Motion Graphics' | 'Content Design' | 'Shoot & Production';
  orientation: 'vertical' | 'horizontal';
  format: string;
  summary: string;
  briefNotes: string;
  deliverables: string[];
  accentBg: string;
  accentInk: string;
  accentHighlight: string;
  videoSrc: string;
  previewTimeSec?: number;
  posterSrc?: string;
  posterAlt: string;
  uploadDate: string;
  durationIso: string;
  metaTitle: string;
  metaDescription: string;
  canonicalPath: string;
  robots: 'index, follow' | 'noindex, follow';
  clientType: string;
  challenge: string;
  approach: string;
  outcome: string;
  relatedServiceSlug: string;
}

export interface BlogSectionBlock {
  questionHeading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface BlogPostConfig {
  id: string;
  slug: string;
  path: string;
  title: string;
  category: string;
  publishedAt: string;
  updatedAt: string;
  readTime: string;
  authorName: string;
  excerpt: string;
  coverImage: string;
  coverAlt: string;
  metaTitle: string;
  metaDescription: string;
  canonicalPath: string;
  robots: 'index, follow' | 'noindex, follow';
  sections: BlogSectionBlock[];
  relatedServiceSlug: string;
}

export interface RobotsConfig {
  allow: string[];
  disallow: string[];
  includeSitemap: boolean;
  extraNotes: string;
}

export interface MediaAltConfig {
  teamPhotoAlt: string;
  discordIconAlt: string;
  instagramIconAlt: string;
  linkedinIconAlt: string;
}

export interface SpaarkCmsData {
  site: {
    brandName: string;
    legalName: string;
    tagline: string;
    defaultSiteUrl: string;
    description: string;
    city: string;
    region: string;
    country: string;
    areaServed: string[];
    email: string;
    whatsapp: string;
    whatsappUrl: string;
    instagramHandle: string;
    instagramUrl: string;
    discordUrl: string;
    ogImagePath: string;
    ogImageAlt: string;
  };
  pages: {
    home: PageMetaConfig;
    blogIndex: PageMetaConfig;
    faq: PageMetaConfig;
  };
  robots: RobotsConfig;
  mediaAlts: MediaAltConfig;
  crew: CrewMemberConfig[];
  services: ServicePageConfig[];
  projects: ProjectCaseConfig[];
  blogs: BlogPostConfig[];
  generalFaqs: FaqItem[];
  redirects: RedirectRule[];
}
