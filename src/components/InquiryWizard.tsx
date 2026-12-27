import React, { useState } from 'react';
import { ArrowLeft, ArrowUpRight, Check, Copy } from 'lucide-react';
import './ClosingSection.css';

const WHATSAPP_NUMBER = '918767505476';
const EMAIL_ADDRESS = 'sparkagency.in@gmail.com';

interface InquiryWizardProps {
  selectedProjectType?: string;
  onProjectTypeChange?: (val: string) => void;
}

const SERVICE_OPTIONS = [
  'Video Editing',
  'Motion Graphics',
  'Content Design',
  'Shoot & Production',
];

const TIMELINE_OPTIONS = [
  'As soon as possible',
  'Within 2 weeks',
  'Within a month',
  'Just exploring',
];

export const InquiryWizard: React.FC<InquiryWizardProps> = ({
  selectedProjectType,
  onProjectTypeChange,
}) => {
  const [step, setStep] = useState(1);
  const [projectType, setProjectType] = useState(selectedProjectType || 'Video Editing');
  const [timeline, setTimeline] = useState('As soon as possible');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const chooseService = (svc: string) => {
    setProjectType(svc);
    onProjectTypeChange?.(svc);
    setStep(2);
  };

  const chooseTimeline = (tl: string) => {
    setTimeline(tl);
    setStep(3);
  };

  const handleWhatsAppSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = [
      `Hi SPAARK! New project brief:`,
      `Name: ${name.trim() || 'Not provided'}`,
      `Email / Handle: ${email.trim() || 'Not provided'}`,
      `Service: ${projectType}`,
      `Timeline: ${timeline}`,
      `Notes: ${message.trim() || 'Looking to discuss deliverables.'}`,
    ].join('\n');
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleCopyEmail = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(EMAIL_ADDRESS).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section id="contact" className="inquiry-section wrap" aria-labelledby="inquiry-heading">
      <div className="inquiry-head">
        <h2 id="inquiry-heading" className="inquiry-title">
          Have a project in mind?{' '}
          <span className="inquiry-muted">Tell us in 4 quick steps.</span>
        </h2>
        <p className="inquiry-sub">Sends straight to WhatsApp (+91 8767505476) — no friction.</p>
      </div>

      <div className="inquiry-card">
        {step === 1 && (
          <div className="inquiry-step">
            <h3 className="inquiry-q">What can we help you create?</h3>
            <div className="inquiry-options">
              {SERVICE_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  className={`inquiry-opt ${projectType === opt ? 'is-selected' : ''}`}
                  onClick={() => chooseService(opt)}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="inquiry-step">
            <h3 className="inquiry-q">When would you like to start?</h3>
            <div className="inquiry-options">
              {TIMELINE_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  className={`inquiry-opt ${timeline === opt ? 'is-selected' : ''}`}
                  onClick={() => chooseTimeline(opt)}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="inquiry-step">
            <h3 className="inquiry-q">Your name &amp; contact info</h3>
            <div className="inquiry-fields">
              <input
                type="text"
                className="inquiry-input"
                placeholder="Your Name / Brand"
                aria-label="Your Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <input
                type="email"
                className="inquiry-input"
                placeholder="Email or Instagram handle"
                aria-label="Email or handle"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button
                type="button"
                className="btn-pill btn-pill--dark"
                onClick={() => setStep(4)}
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          <form className="inquiry-step" onSubmit={handleWhatsAppSubmit}>
            <h3 className="inquiry-q">Share links or quick project notes</h3>
            <textarea
              className="inquiry-input inquiry-textarea"
              rows={3}
              placeholder="e.g. Need 8 Instagram Reels/month + 2D logo intro..."
              aria-label="Project details"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <div className="inquiry-submit-row">
              <button type="submit" className="btn-pill btn-pill--dark">
                <span>Send brief on WhatsApp</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </button>
            </div>
          </form>
        )}

        <div className="inquiry-card__foot">
          <button
            type="button"
            className="inquiry-back-btn"
            disabled={step === 1}
            aria-label="Previous step"
            onClick={() => setStep((s) => Math.max(1, s - 1))}
          >
            <ArrowLeft size={14} aria-hidden="true" />
          </button>

          <div className="inquiry-progress">
            <span className="mono-label">{step} of 4</span>
            <div className="inquiry-bars" aria-hidden="true">
              {[1, 2, 3, 4].map((n) => (
                <i
                  key={n}
                  className={`inquiry-bar ${n <= step ? 'is-active' : ''}`}
                  onClick={() => setStep(n)}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            className="inquiry-copy-email mono-label"
            onClick={handleCopyEmail}
          >
            {copied ? (
              <>
                <Check size={12} aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy size={12} aria-hidden="true" />
                <span>{EMAIL_ADDRESS}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
};
