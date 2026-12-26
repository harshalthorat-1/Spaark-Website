import { PORTFOLIO_PROJECTS, type PortfolioProject } from '../data/projects';

export interface RedirectRule {
  from: string;
  to: string;
  status: 301 | 302;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface ServicePageConfig {
  id: 'editing' | 'motion' | 'content' | 'production';
  slug: string;
  path: string;
  title: string;
  tagline: string;
  metaTitle: string;
  metaDescription: string;
  heroSummary: string;
  detailedOverview: string[];
  deliverables: string[];
  process: { step: string; detail: string }[];
  relatedCaseSlugs: string[];
  faqs: FaqItem[];
}

export interface CaseStudyConfig extends PortfolioProject {
  slug: string;
  path: string;
  metaTitle: string;
  metaDescription: string;
  clientType: string;
  challenge: string;
  approach: string;
  outcome: string;
  relatedServiceSlug: string;
}

export const SITE_URL =
  (typeof import.meta !== 'undefined' &&
    (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_SITE_URL) ||
  'https://spaarkin.vercel.app';

export const BUSINESS_INFO = {
  name: 'SPAARK',
  legalName: 'SPAARK Creative & Motion Studio',
  tagline: 'Independent Creative, Video Editing & Motion Studio',
  city: 'Pune',
  region: 'Maharashtra',
  country: 'India',
  email: 'sparkagency.in@gmail.com',
  whatsapp: '+91 8767505476',
  whatsappUrl: 'https://wa.me/918767505476',
  instagramHandle: '@spaark.agcy',
  instagramUrl: 'https://www.instagram.com/spaark.agcy/',
  discordUrl: 'https://discord.gg/bXrQeCGx4',
  ogImagePath: '/images/spaark-team.png',
  crew: [
    { name: 'Harshal', role: 'Creative & Video Editing', instagram: 'https://www.instagram.com/harshalt_11/' },
    { name: 'Shubham', role: 'Motion & Visual Storytelling', instagram: 'https://www.instagram.com/_shubham_3738/' },
    { name: 'Tejas', role: 'Production & Direction', instagram: 'https://www.instagram.com/k_tejas_dabhade/' },
  ],
};

export const SERVICES_SEO: ServicePageConfig[] = [
  {
    id: 'editing',
    slug: 'video-editing',
    path: '/services/video-editing',
    title: 'Video Editing',
    tagline: 'Short-form reels, long-form videos, ads, brand films and storytelling.',
    metaTitle: 'Video Editing Services in Pune — Reels, YouTube & Brand Films | SPAARK',
    metaDescription:
      'SPAARK edits high-retention Instagram Reels, YouTube videos, commercial ads, and brand films from Pune, Maharashtra. Pacing, hooks, captions, and sound design built to move people.',
    heroSummary:
      'From punchy 9:16 Instagram Reels to documentary-style YouTube episodes and brand films, we cut footage around human attention and rhythm.',
    detailedOverview: [
      'Every frame we keep earns its second. Our editing workflow focuses on immediate opening hooks, clean visual breathing room, intentional pacing shifts, and layered sound design that makes viewers finish watching.',
      'Whether you are a creator scaling weekly YouTube uploads, an educational platform like TechSummit Trainers or Beep Career, or a consumer brand launching ads, we adapt seamlessly to your voice and audience.',
    ],
    deliverables: [
      '9:16 Instagram Reels & YouTube Shorts',
      '16:9 Long-Form YouTube & Podcast Edits',
      'Commercial & Product Ad Cuts',
      'Sound Design, Mixing & Subtitling',
    ],
    process: [
      { step: '01 · Hook & Story Spine', detail: 'We audit raw footage and lock the strongest opening 3 seconds and narrative arc.' },
      { step: '02 · Rhythmic Cut & Sound', detail: 'Precision frame cuts, B-roll layering, whooshes, risers, and clean dialogue leveling.' },
      { step: '03 · Color, Captions & Export', detail: 'Consistent brand color grading, readable kinetic captions, and platform-ready masters.' },
    ],
    relatedCaseSlugs: ['beep-reel-01', 'beep-reel-02', 'pizza-commercial-cut'],
    faqs: [
      {
        id: 've-1',
        question: 'What video formats does SPAARK edit and deliver?',
        answer:
          'We deliver 9:16 vertical masters for Instagram Reels and YouTube Shorts, 16:9 widescreen cuts for YouTube and websites, and 4:5 or 1:1 paid social ad variants.',
      },
      {
        id: 've-2',
        question: 'Do you work with clients outside Pune?',
        answer:
          'Yes. While our studio is based in Pune, Maharashtra, we collaborate remotely with creators, agencies, and brands across India and globally via cloud footage transfers.',
      },
    ],
  },
  {
    id: 'motion',
    slug: 'motion-graphics',
    path: '/services/motion-graphics',
    title: 'Motion Graphics',
    tagline: '2D animation, typography animation, transitions and visual effects.',
    metaTitle: 'Motion Graphics & 2D Animation Studio in Pune | SPAARK',
    metaDescription:
      'Custom 2D animation, kinetic typography, SaaS UI explainers, logo stings, and visual effects crafted by SPAARK in Pune, Maharashtra.',
    heroSummary:
      'We design expressive 2D motion systems, kinetic titles, and product UI animations that make complex ideas effortless to grasp in seconds.',
    detailedOverview: [
      'Static screens rarely hold attention. Our motion graphics blend crisp vector storytelling, custom easing curves, and playful typographic rhythm so your product or brand identity feels alive.',
      'From SaaS explainer films and brand intro sequences to custom transition packs for creators, every motion asset is tailored instead of pulled from generic stock presets.',
    ],
    deliverables: [
      '2D Explainer & SaaS UI Animation',
      'Kinetic Typography & Title Sequences',
      'Custom Brand Intro & Logo Stings',
      'Seamless Transitions & Visual Effects',
    ],
    process: [
      { step: '01 · Visual Storyboard', detail: 'We map key scenes, type hierarchy, and brand color rules before animating a frame.' },
      { step: '02 · Keyframe & Easing Craft', detail: 'Smooth custom curves, tactile squash-and-stretch, and frame-accurate music sync.' },
      { step: '03 · Multi-Ratio Renders', detail: 'Clean ProRes/MP4 exports plus reusable alpha-channel overlays when needed.' },
    ],
    relatedCaseSlugs: ['mateya-intro', 'saas-motion-explainer'],
    faqs: [
      {
        id: 'mg-1',
        question: 'Can SPAARK animate our SaaS product or UI screenshots?',
        answer:
          'Yes. We turn Figma screens, product workflows, and feature launches into crisp 2D motion explainers like our SaaS Motion Explainer showcase.',
      },
      {
        id: 'mg-2',
        question: 'Do you create custom intros and title packages for channels?',
        answer:
          'Yes. We design custom logo reveals, lower thirds, and repeatable title animations matched to your channel identity.',
      },
    ],
  },
  {
    id: 'content',
    slug: 'content-design',
    path: '/services/content-design',
    title: 'Content Design',
    tagline: 'Creative concepts, social media content, visual storytelling and content direction.',
    metaTitle: 'Content Design & Social Media Storytelling | SPAARK Pune',
    metaDescription:
      'Scroll-stopping social content concepts, multi-brand reel series, AI-assisted visual storytelling, and creative direction by SPAARK.',
    heroSummary:
      'Great execution starts with a clear concept. We shape hooks, visual formats, AI-assisted story visuals, and multi-brand content pipelines.',
    detailedOverview: [
      'Consistent social growth requires more than random edits—it needs repeatable formats with recognizable visual taste. We partner with social media managers, founders, and creators to ideate concepts before cameras even roll.',
      'From multi-brand content systems (supporting teams like Buzzscript across Mateya, TidyBlueprints, and Butterscotch) to AI-assisted spiritual narratives and educational reels, we handle concept through final publish.',
    ],
    deliverables: [
      'Hook & Concept Ideation',
      'Repeatable Social Format Systems',
      'AI-Assisted Visual Storyboarding',
      'Multi-Platform Content Direction',
    ],
    process: [
      { step: '01 · Audience & Hook Audit', detail: 'Identify what stops your target viewer and which visual formats fit your voice.' },
      { step: '02 · Concept & Script Direction', detail: 'Develop punchy talking points, visual cues, and shot prompts for effortless filming.' },
      { step: '03 · Design & Iteration Loop', detail: 'Refine thumbnails, pacing, and narrative hooks based on live performance.' },
    ],
    relatedCaseSlugs: ['beep-reel-02', 'mateya-intro'],
    faqs: [
      {
        id: 'cd-1',
        question: 'Does SPAARK help with content ideas if we only have a rough topic?',
        answer:
          'Yes. We regularly help coaching institutes, founders, and creators turn raw subject expertise into structured hooks, scripts, and visual formats.',
      },
    ],
  },
  {
    id: 'production',
    slug: 'shoot-and-production',
    path: '/services/shoot-and-production',
    title: 'Shoot & Production',
    tagline: 'Creative shoots, video production and visual execution.',
    metaTitle: 'Creative Video Shoots & Production in Pune | SPAARK',
    metaDescription:
      'End-to-end creative shoots, lighting, camera direction, event highlights, and post-production finishing in Pune, Maharashtra by SPAARK.',
    heroSummary:
      'Hands-on on-set direction, lighting, filming, and seamless post-production handoff across Pune and surrounding locations.',
    detailedOverview: [
      'When your project needs fresh footage rather than remote raw files, our Pune crew handles set styling, camera movement, lighting design, and on-set direction.',
      'Because the same creative team directing the shoot also edits and grades the final cut, zero energy gets lost between production and post.',
    ],
    deliverables: [
      'On-Location & Studio Shoots (Pune)',
      'Commercial & Product Videography',
      'Event Coverage & Highlight Reels',
      'Color Grading & Final Master Delivery',
    ],
    process: [
      { step: '01 · Pre-Production & Shot List', detail: 'Lock locations, lighting mood, props, and frame-by-frame shot plans.' },
      { step: '02 · Production Day', detail: 'Directed camera, audio capture, and lighting choreography built for clean post edits.' },
      { step: '03 · Edit, Grade & Sound', detail: 'Seamless in-house post-production straight through final delivery.' },
    ],
    relatedCaseSlugs: ['pizza-commercial-cut', 'beep-reel-01'],
    faqs: [
      {
        id: 'sp-1',
        question: 'Where does SPAARK conduct physical video shoots?',
        answer:
          'Our production crew operates primarily in Pune, Maharashtra and nearby cities, covering brand shoots, studio setups, and live events.',
      },
    ],
  },
];

const CASE_EXTRAS: Record<
  string,
  {
    slug: string;
    clientType: string;
    challenge: string;
    approach: string;
    outcome: string;
    relatedServiceSlug: string;
  }
> = {
  'beep-video-1': {
    slug: 'beep-reel-01',
    clientType: 'Beep Career — Skills & Certification Platform',
    challenge:
      'Capture attention on fast-moving social feeds while communicating career certification value clearly on mobile.',
    approach:
      'Built a tight 9:16 rhythmic edit pairing rapid visual transitions, crisp readable typography, and punchy sound design cues.',
    outcome:
      'A repeatable vertical reel structure tailored for high viewer retention on Instagram Reels and YouTube Shorts.',
    relatedServiceSlug: 'video-editing',
  },
  'beep-video-2': {
    slug: 'beep-reel-02',
    clientType: 'Beep Career — Social Media Campaign',
    challenge:
      'Maintain momentum across a multi-part vertical series without feeling repetitive.',
    approach:
      'Varied pacing beats, visual hooks, and clean audio mixing to keep the narrative moving smoothly from start to finish.',
    outcome:
      'Cohesive follow-up reel extending the campaign visual language across mobile feeds.',
    relatedServiceSlug: 'content-design',
  },
  'mateya-intro': {
    slug: 'mateya-intro',
    clientType: 'Mateya (Multi-Brand Social Collaboration)',
    challenge:
      'Establish brand tone and visual energy within the very first two seconds of a vertical intro reel.',
    approach:
      'Combined custom motion framing, bold typographic rhythm, and synced audio transitions in native 9:16 format.',
    outcome:
      'An expressive, signature brand introduction ready for social launch and pinned feed placement.',
    relatedServiceSlug: 'motion-graphics',
  },
  'pizza-v4': {
    slug: 'pizza-commercial-cut',
    clientType: 'Food & Hospitality Commercial Showcase',
    challenge:
      'Translate tactile food textures and appetite appeal into a tight 16:9 promotional spot.',
    approach:
      'Tightened cut timing around sizzling sound cues, warm color polish, and energetic shot sequencing.',
    outcome:
      'A vibrant widescreen commercial cut suited for brand websites, digital displays, and social launches.',
    relatedServiceSlug: 'shoot-and-production',
  },
  'saas-animation': {
    slug: 'saas-motion-explainer',
    clientType: 'SaaS & Creative Technology Showcase',
    challenge:
      'Show product UI interactions cleanly without overwhelming viewers with dense screen recordings.',
    approach:
      'Crafted smooth 2D UI motion animations with purposeful easing, focus highlights, and clear pacing.',
    outcome:
      'A clean 16:9 explainer film transforming software workflows into an approachable visual story.',
    relatedServiceSlug: 'motion-graphics',
  },
};

export const CASE_STUDIES_SEO: CaseStudyConfig[] = PORTFOLIO_PROJECTS.map((project) => {
  const extra = CASE_EXTRAS[project.id];
  const slug = extra?.slug ?? project.id;
  return {
    ...project,
    slug,
    path: `/work/${slug}`,
    metaTitle: `${project.title} — ${project.category} Case Study | SPAARK`,
    metaDescription: `${project.summary} ${project.format} showcase by SPAARK Creative & Motion Studio in Pune, Maharashtra.`,
    clientType: extra?.clientType ?? project.category,
    challenge: extra?.challenge ?? project.briefNotes,
    approach: extra?.approach ?? project.summary,
    outcome: extra?.outcome ?? 'Delivered as a clean platform-ready master.',
    relatedServiceSlug: extra?.relatedServiceSlug ?? 'video-editing',
  };
});

export const GENERAL_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'What does SPAARK specialize in?',
    answer:
      'SPAARK is an independent creative and motion studio in Pune, Maharashtra specializing in Video Editing (Reels, YouTube, ads, brand films), Motion Graphics (2D animation, kinetic typography, SaaS explainers), Content Design, and Shoot & Production.',
  },
  {
    id: 'faq-2',
    question: 'Where is SPAARK located and do you work remotely?',
    answer:
      'Our three-person core crew (Harshal, Shubham, and Tejas) is based in Pune, Maharashtra, India. We shoot locally in and around Pune and collaborate remotely with creators and brands across India and worldwide.',
  },
  {
    id: 'faq-3',
    question: 'Who has SPAARK worked with?',
    answer:
      'SPAARK has edited and produced content for social media manager Buzzscript (across Mateya, TidyBlueprints, and Butterscotch), Pune engineering institute TechSummit Trainers, Beep Career, event host Neha Hebalkar, actor Roshni Kapoor (5M+ Instagram followers), Shivoham, and chess creator Amogh K.',
  },
  {
    id: 'faq-4',
    question: 'How do I start a project with SPAARK?',
    answer:
      'Fill out the project brief form in our Contact section to send your Name, Email, Project Type, and Brief directly to our WhatsApp (+91 8767505476), or email us at sparkagency.in@gmail.com.',
  },
  {
    id: 'faq-5',
    question: 'Do you handle both 9:16 vertical reels and 16:9 widescreen films?',
    answer:
      'Yes. We edit and animate native 9:16 vertical reels for Instagram and YouTube Shorts as well as 16:9 widescreen commercial films, SaaS explainers, and YouTube videos.',
  },
  {
    id: 'faq-6',
    question: 'Can SPAARK help with AI-assisted visuals and story editing?',
    answer:
      'Yes. As shown in our work for spiritual storytelling pages like Shivoham, we blend AI-generated visual sequences with disciplined editing, pacing, and sound design.',
  },
];

export const REDIRECTS: RedirectRule[] = [
  { from: '/video-editing', to: '/services/video-editing', status: 301 },
  { from: '/motion-graphics', to: '/services/motion-graphics', status: 301 },
  { from: '/content-design', to: '/services/content-design', status: 301 },
  { from: '/shoot-and-production', to: '/services/shoot-and-production', status: 301 },
  { from: '/reels', to: '/services/video-editing', status: 301 },
  { from: '/faqs', to: '/faq', status: 301 },
];

export function normalizePathname(raw: string): string {
  const clean = raw.split('?')[0].split('#')[0];
  if (clean.length > 1 && clean.endsWith('/')) {
    return clean.slice(0, -1);
  }
  return clean || '/';
}

export interface ResolvedRoute {
  kind: 'home' | 'service' | 'case-study' | 'faq' | 'not-found';
  path: string;
  statusCode: 200 | 404;
  title: string;
  description: string;
  canonicalUrl: string;
  robots: 'index, follow' | 'noindex, follow';
  ogType: 'website' | 'article';
  ogImage: string;
  service?: ServicePageConfig;
  caseStudy?: CaseStudyConfig;
  jsonLd: Record<string, unknown>[];
}

function buildOrganizationSchema(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': `${SITE_URL}/#organization`,
    name: BUSINESS_INFO.legalName,
    alternateName: BUSINESS_INFO.name,
    url: SITE_URL,
    email: BUSINESS_INFO.email,
    telephone: BUSINESS_INFO.whatsapp,
    image: `${SITE_URL}${BUSINESS_INFO.ogImagePath}`,
    description:
      'Independent creative agency based in Pune, Maharashtra specializing in video editing, motion graphics, content design, and creative shoot production.',
    address: {
      '@type': 'PostalAddress',
      addressLocality: BUSINESS_INFO.city,
      addressRegion: BUSINESS_INFO.region,
      addressCountry: 'IN',
    },
    areaServed: ['Pune', 'Maharashtra', 'India', 'Worldwide'],
    sameAs: [BUSINESS_INFO.instagramUrl, BUSINESS_INFO.discordUrl],
    founder: BUSINESS_INFO.crew.map((member) => ({
      '@type': 'Person',
      name: member.name,
      sameAs: member.instagram,
    })),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'SPAARK Creative & Motion Services',
      itemListElement: SERVICES_SEO.map((svc, index) => ({
        '@type': 'Offer',
        position: index + 1,
        itemOffered: {
          '@type': 'Service',
          name: svc.title,
          description: svc.tagline,
          url: `${SITE_URL}${svc.path}`,
        },
      })),
    },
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

export function resolveRouteMeta(rawPathname: string): ResolvedRoute {
  const path = normalizePathname(rawPathname);
  const ogImage = `${SITE_URL}${BUSINESS_INFO.ogImagePath}`;

  if (path === '/') {
    return {
      kind: 'home',
      path: '/',
      statusCode: 200,
      title: 'SPAARK — Pune Creative, Video Editing & Motion Studio',
      description:
        'SPAARK is an independent creative agency based in Pune, Maharashtra specializing in video editing, motion graphics, content design, and creative shoot production.',
      canonicalUrl: `${SITE_URL}/`,
      robots: 'index, follow',
      ogType: 'website',
      ogImage,
      jsonLd: [
        buildOrganizationSchema(),
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: BUSINESS_INFO.name,
          url: SITE_URL,
        },
        buildFaqSchema(GENERAL_FAQS),
      ],
    };
  }

  const service = SERVICES_SEO.find((s) => s.path === path);
  if (service) {
    return {
      kind: 'service',
      path: service.path,
      statusCode: 200,
      title: service.metaTitle,
      description: service.metaDescription,
      canonicalUrl: `${SITE_URL}${service.path}`,
      robots: 'index, follow',
      ogType: 'article',
      ogImage,
      service,
      jsonLd: [
        buildOrganizationSchema(),
        {
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: service.title,
          description: service.metaDescription,
          provider: { '@id': `${SITE_URL}/#organization` },
          areaServed: ['Pune', 'Maharashtra', 'India', 'Worldwide'],
          url: `${SITE_URL}${service.path}`,
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: service.title, item: `${SITE_URL}${service.path}` },
          ],
        },
        ...(service.faqs.length ? [buildFaqSchema(service.faqs)] : []),
      ],
    };
  }

  const caseStudy = CASE_STUDIES_SEO.find((c) => c.path === path);
  if (caseStudy) {
    return {
      kind: 'case-study',
      path: caseStudy.path,
      statusCode: 200,
      title: caseStudy.metaTitle,
      description: caseStudy.metaDescription,
      canonicalUrl: `${SITE_URL}${caseStudy.path}`,
      robots: 'index, follow',
      ogType: 'article',
      ogImage,
      caseStudy,
      jsonLd: [
        buildOrganizationSchema(),
        {
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: caseStudy.title,
          description: caseStudy.metaDescription,
          genre: caseStudy.category,
          creator: { '@id': `${SITE_URL}/#organization` },
          url: `${SITE_URL}${caseStudy.path}`,
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Work', item: `${SITE_URL}/#work` },
            { '@type': 'ListItem', position: 3, name: caseStudy.title, item: `${SITE_URL}${caseStudy.path}` },
          ],
        },
      ],
    };
  }

  if (path === '/faq') {
    return {
      kind: 'faq',
      path: '/faq',
      statusCode: 200,
      title: 'Frequently Asked Questions — Video Editing & Motion | SPAARK Pune',
      description:
        'Answers about SPAARK’s video editing, 2D motion graphics, content design, Pune shoot production, turnaround, and project booking.',
      canonicalUrl: `${SITE_URL}/faq`,
      robots: 'index, follow',
      ogType: 'website',
      ogImage,
      jsonLd: [buildOrganizationSchema(), buildFaqSchema(GENERAL_FAQS)],
    };
  }

  return {
    kind: 'not-found',
    path,
    statusCode: 404,
    title: '404 — Page Not Found | SPAARK Studio',
    description: 'The requested page could not be found on SPAARK Creative & Motion Studio.',
    canonicalUrl: `${SITE_URL}/404`,
    robots: 'noindex, follow',
    ogType: 'website',
    ogImage,
    jsonLd: [],
  };
}

export function getAllIndexablePaths(): string[] {
  return [
    '/',
    ...SERVICES_SEO.map((s) => s.path),
    ...CASE_STUDIES_SEO.map((c) => c.path),
    '/faq',
  ];
}
