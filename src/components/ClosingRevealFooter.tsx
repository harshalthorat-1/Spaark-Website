import React from 'react';
import { ArrowUpRight, Video } from 'lucide-react';
import type { NavSectionId } from './Header';
import './ClosingSection.css';

interface ClosingRevealFooterProps {
  onNavigateSection: (id: NavSectionId) => void;
  onNavigatePath?: (path: string) => void;
}

const FLOATING_TUNNEL_CARDS = [
  { title: 'Beep Reel 01', tag: '9:16 Edit', style: { top: '12%', left: '6%', transform: 'rotate(-7deg)' } },
  { title: 'Mateya Intro', tag: '2D Motion', style: { top: '15%', right: '7%', transform: 'rotate(7deg)' } },
  { title: 'Buzzscript Suite', tag: 'Multi-Brand', style: { bottom: '24%', left: '8%', transform: 'rotate(5deg)' } },
  { title: 'Pizza Commercial', tag: '16:9 Film', style: { bottom: '22%', right: '8%', transform: 'rotate(-6deg)' } },
  { title: 'SaaS Explainer', tag: 'UI Motion', style: { top: '46%', left: '3%', transform: 'rotate(-10deg)' } },
  { title: 'Roshni Kapoor', tag: 'Creator Reels', style: { top: '44%', right: '4%', transform: 'rotate(8deg)' } },
];

export const ClosingRevealFooter: React.FC<ClosingRevealFooterProps> = ({
  onNavigateSection,
  onNavigatePath,
}) => {
  const handleSubpage = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (!onNavigatePath) return;
    e.preventDefault();
    onNavigatePath(path);
  };

  return (
    <>
      <footer className="minimal-footer wrap" aria-label="SPAARK Footer">
        <div className="minimal-footer__left">
          <span>SPAARK Creative &amp; Motion Studio · Pune, India · © 2026</span>
          <span className="minimal-footer__dot">·</span>
          <a href="/services/video-editing" onClick={(e) => handleSubpage(e, '/services/video-editing')}>
            Services
          </a>
          <a href="/blog" onClick={(e) => handleSubpage(e, '/blog')}>
            Blog
          </a>
          <a href="/faq" onClick={(e) => handleSubpage(e, '/faq')}>
            FAQ
          </a>
        </div>

        <div className="minimal-footer__right">
          <a
            href="https://www.instagram.com/spaark.agcy/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Instagram
          </a>
          <a href="https://discord.gg/bXrQeCGx4" target="_blank" rel="noopener noreferrer">
            Discord
          </a>
          <a
            href="https://docs.google.com/forms/d/e/1FAIpQLSfqxh9ruuLcfazd7EEQU3vzxmif_waJOnVev25BStW3f2H9Kw/viewform"
            target="_blank"
            rel="noopener noreferrer"
          >
            Work with us
          </a>
          <a href="mailto:sparkagency.in@gmail.com">Email</a>
        </div>
      </footer>

      {/* Dark Closing 3D Showcase Curtain matching reference bottom reveal */}
      <section className="closing-curtain" aria-label="Start a project with SPAARK">
        <div className="closing-cloud" aria-hidden="true">
          {FLOATING_TUNNEL_CARDS.map((card) => (
            <div key={card.title} className="closing-float-card" style={card.style}>
              <span className="mono-label">{card.tag}</span>
              <strong>{card.title}</strong>
            </div>
          ))}
        </div>

        <div className="closing-center">
          <p className="closing-eyebrow">Let&apos;s build yours</p>
          <a
            href="/#contact"
            className="closing-big-cta"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('contact');
            }}
          >
            <span className="closing-avatar" aria-hidden="true">
              <Video size={20} />
            </span>
            <span className="closing-cta-copy">
              <strong>
                Start a project <ArrowUpRight size={18} aria-hidden="true" />
              </strong>
              <span className="mono-label">One brief, a clear next step</span>
            </span>
          </a>
        </div>
      </section>
    </>
  );
};
