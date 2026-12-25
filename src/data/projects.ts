export type ProjectCategory =
  | 'Video Editing'
  | 'Motion Graphics'
  | 'Content Design'
  | 'Shoot & Production';

export type ProjectOrientation = 'vertical' | 'horizontal';

export interface PortfolioProject {
  id: string;
  title: string;
  category: ProjectCategory;
  orientation: ProjectOrientation;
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
}

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  // Vertical Reels (3)
  {
    id: 'beep-video-1',
    title: 'Beep — Reel 01',
    category: 'Video Editing',
    orientation: 'vertical',
    format: '9:16 Vertical Reel',
    summary:
      'High-tempo vertical edit pairing sharp pacing, clean sound cues, and social-first framing.',
    briefNotes:
      'Vertical 9:16 reel cut built for mobile retention with rhythmic transitions and punchy audio sync.',
    deliverables: ['Vertical Reel Cut', 'Sound Design', 'Social Master'],
    accentBg: '#162820',
    accentInk: '#f3f0d0',
    accentHighlight: '#c8eb6a',
    videoSrc: '/work/vertical/beep-1.mp4',
  },
  {
    id: 'beep-video-2',
    title: 'Beep — Reel 02',
    category: 'Content Design',
    orientation: 'vertical',
    format: '9:16 Vertical Reel',
    summary:
      'Snappy vertical storytelling designed to hold attention from the opening frame.',
    briefNotes:
      'Second vertical cut in the Beep series focusing on kinetic pacing, visual continuity, and clean audio mix.',
    deliverables: ['Vertical Storytelling', 'Pacing & Cuts', 'Audio Mix'],
    accentBg: '#24513f',
    accentInk: '#f3f0d0',
    accentHighlight: '#f2bfa4',
    videoSrc: '/work/vertical/beep-2.mp4',
  },
  {
    id: 'mateya-intro',
    title: 'Mateya Intro',
    category: 'Motion Graphics',
    orientation: 'vertical',
    format: '9:16 Vertical Reel',
    summary:
      'Dynamic intro reel combining bold motion framing, typography rhythm, and crisp transitions.',
    briefNotes:
      'Vertical brand introduction reel crafted to establish visual tone immediately on social feeds.',
    deliverables: ['Intro Sequence', 'Motion Framing', 'Sound Sync'],
    accentBg: '#1f1938',
    accentInk: '#f3f0d0',
    accentHighlight: '#d8cff8',
    videoSrc: '/work/vertical/mateya-intro.mp4',
  },

  // Horizontal Videos (2)
  {
    id: 'pizza-v4',
    title: 'Pizza — Commercial Cut',
    category: 'Shoot & Production',
    orientation: 'horizontal',
    format: '16:9 Widescreen',
    summary:
      'Appetite-driven commercial edit with crisp pacing, appetizing textures, and sound polish.',
    briefNotes:
      'Widescreen 16:9 promotional edit blending tight visual cuts with rich sound design and color polish.',
    deliverables: ['Commercial Edit', 'Color & Polish', 'Sound Design'],
    accentBg: '#38765e',
    accentInk: '#f3f0d0',
    accentHighlight: '#c8eb6a',
    videoSrc: '/work/horizontal/pizza-v4.mp4',
  },
  {
    id: 'saas-animation',
    title: 'SaaS Motion Explainer',
    category: 'Motion Graphics',
    orientation: 'horizontal',
    format: '16:9 Widescreen',
    summary:
      'Smooth 2D UI & motion graphics film turning product workflows into a clear visual story.',
    briefNotes:
      'Widescreen 16:9 motion design piece built with fluid UI animations, clean easing, and visual clarity.',
    deliverables: ['2D Motion Graphics', 'UI Animation', 'Explainer Cut'],
    accentBg: '#101a14',
    accentInk: '#f3f0d0',
    accentHighlight: '#d8cff8',
    videoSrc: '/work/horizontal/saas-animation.mp4',
    previewTimeSec: 2.2,
  },
];
