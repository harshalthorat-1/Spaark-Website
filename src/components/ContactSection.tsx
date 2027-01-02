import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { MaskedReveal } from './motion/TextReveal';
import { ScrollReveal } from './motion/ScrollReveal';
import { MagneticButton } from './motion/MagneticButton';
import { useCmsData } from '../cms/cmsStore';
import './ContactSection.css';

interface ContactSectionProps {
  selectedProjectType: string;
  onProjectTypeChange: (value: string) => void;
}

interface FormValues {
  name: string;
  email: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  projectType?: string;
  message?: string;
}

const PROJECT_TYPES = [
  'Video Editing',
  'Motion Graphics',
  'Content Design',
  'Shoot & Production',
  'Full Creative Campaign',
];

export const ContactSection: React.FC<ContactSectionProps> = ({
  selectedProjectType,
  onProjectTypeChange,
}) => {
  const cms = useCmsData();
  const hc = cms.homeContent;
  const headingLines = (hc?.contactHeading || "Have an idea?\nLet's make\nit happen.").split('\n');
  const subtext =
    hc?.contactSubtext ||
    "Tell us what you're working on in Pune or anywhere in the world — we'll help bring it to life.";

  const [values, setValues] = useState<FormValues>({
    name: '',
    email: '',
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [submittedSnapshot, setSubmittedSnapshot] = useState<
    (FormValues & { projectType: string }) | null
  >(null);

  const validate = (data: FormValues, projectType: string): FormErrors => {
    const next: FormErrors = {};
    if (!data.name.trim()) next.name = 'Please enter your name.';
    if (!data.email.trim()) {
      next.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!projectType.trim()) next.projectType = 'Please select a project type.';
    if (!data.message.trim() || data.message.trim().length < 10) {
      next.message = 'Tell us a little more about your idea (at least 10 characters).';
    }
    return next;
  };

  const whatsappDigits = cms.site.whatsapp.replace(/[^\d]/g, '') || '918767505476';

  const buildWhatsAppUrl = (data: FormValues, projectType: string) => {
    const lines = [
      'New SPAARK Project Inquiry',
      '',
      `Name: ${data.name.trim()}`,
      `Email: ${data.email.trim()}`,
      `Project Type: ${projectType}`,
      `Brief: ${data.message.trim()}`,
    ];
    return `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validate(values, selectedProjectType);
    setErrors(validation);

    if (Object.keys(validation).length > 0) {
      setStatus('error');
      return;
    }

    const currentType = selectedProjectType;
    const whatsappUrl = buildWhatsAppUrl(values, currentType);
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

    setSubmittedSnapshot({ ...values, projectType: currentType });
    setStatus('success');
    setValues({ name: '', email: '', message: '' });
    onProjectTypeChange('');
    setErrors({});
  };

  const handleFieldChange = (field: keyof FormValues, val: string) => {
    setValues((prev) => ({ ...prev, [field]: val }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (status === 'error') {
      setStatus('idle');
    }
  };

  return (
    <section id="contact" className="contact-section" aria-labelledby="contact-heading">
        <div className="container contact-section__grid">
          <div>
            <ScrollReveal>
              <span className="section-eyebrow">
                <Sparkles size={13} aria-hidden="true" />
                06 — Start a Project
              </span>
            </ScrollReveal>

            <MaskedReveal delayMs={80}>
              <h2 id="contact-heading" className="contact-section__heading">
                {headingLines.map((line, i) => (
                  <React.Fragment key={i}>
                    {i > 0 && <br />}
                    {line}
                  </React.Fragment>
                ))}
              </h2>
            </MaskedReveal>

            <ScrollReveal delayMs={140}>
              <p className="contact-section__lead">
                {subtext}
              </p>
            </ScrollReveal>
          </div>

          <ScrollReveal delayMs={140}>
            <div className="contact-form-card">
              {status === 'success' && submittedSnapshot ? (
                <div className="contact-success" role="status" aria-live="polite">
                  <span className="contact-success__badge">
                    <CheckCircle2 size={15} aria-hidden="true" />
                    BRIEF RECEIVED
                  </span>
                  <h3
                    className="display-regular"
                    style={{ margin: 0, fontSize: 'clamp(32px, 4vw, 44px)', lineHeight: 0.96 }}
                  >
                    Thanks, {submittedSnapshot.name}.
                  </h3>
                  <p style={{ margin: 0, color: 'var(--ink-muted)', lineHeight: 1.6 }}>
                    Your{' '}
                    <strong style={{ color: 'var(--ink)' }}>
                      {submittedSnapshot.projectType}
                    </strong>{' '}
                    inquiry is validated and ready. You can also reach us directly at{' '}
                    <a
                      href={`mailto:${cms.site.email}`}
                      style={{ textDecoration: 'underline', fontWeight: 700 }}
                    >
                      {cms.site.email}
                    </a>
                    .
                  </p>
                  <div style={{ paddingTop: '8px', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <button
                      type="button"
                      className="btn-pill btn-pill--primary"
                      onClick={() => setStatus('idle')}
                    >
                      Send Another Inquiry
                    </button>
                    <a
                      href={buildWhatsAppUrl(submittedSnapshot, submittedSnapshot.projectType)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mono-label"
                      style={{ textDecoration: 'underline', fontSize: '11.5px' }}
                    >
                      Open WhatsApp ({cms.site.whatsapp}) ↗
                    </a>
                  </div>
                </div>
              ) : (
                <form className="contact-form" onSubmit={handleSubmit} noValidate>
                  {status === 'error' && Object.keys(errors).length > 0 && (
                    <div className="contact-form__error-banner" role="alert">
                      <AlertCircle size={17} aria-hidden="true" />
                      <span>Please complete the highlighted fields before sending.</span>
                    </div>
                  )}

                  <div className="contact-field">
                    <label htmlFor="contact-name" className="contact-field__label">
                      Your Name *
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      placeholder="Alex Rivera"
                      className="contact-field__input"
                      value={values.name}
                      aria-invalid={Boolean(errors.name)}
                      onChange={(e) => handleFieldChange('name', e.target.value)}
                    />
                    {errors.name && <span className="contact-field__error">{errors.name}</span>}
                  </div>

                  <div className="contact-field">
                    <label htmlFor="contact-email" className="contact-field__label">
                      Email Address *
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@brand.com"
                      className="contact-field__input"
                      value={values.email}
                      aria-invalid={Boolean(errors.email)}
                      onChange={(e) => handleFieldChange('email', e.target.value)}
                    />
                    {errors.email && <span className="contact-field__error">{errors.email}</span>}
                  </div>

                  <div className="contact-field contact-field--full">
                    <label htmlFor="contact-project-type" className="contact-field__label">
                      Project Type *
                    </label>
                    <select
                      id="contact-project-type"
                      name="projectType"
                      className="contact-field__select"
                      value={selectedProjectType}
                      aria-invalid={Boolean(errors.projectType)}
                      onChange={(e) => {
                        onProjectTypeChange(e.target.value);
                        if (errors.projectType) {
                          setErrors((prev) => ({ ...prev, projectType: undefined }));
                        }
                        if (status === 'error') setStatus('idle');
                      }}
                    >
                      <option value="">Select a discipline</option>
                      {PROJECT_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                    {errors.projectType && (
                      <span className="contact-field__error">{errors.projectType}</span>
                    )}
                  </div>

                  <div className="contact-field contact-field--full">
                    <label htmlFor="contact-message" className="contact-field__label">
                      Project Brief *
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={4}
                      placeholder="Tell us about your timeline, visual references, deliverables, or goals..."
                      className="contact-field__textarea"
                      value={values.message}
                      aria-invalid={Boolean(errors.message)}
                      onChange={(e) => handleFieldChange('message', e.target.value)}
                    />
                    {errors.message && (
                      <span className="contact-field__error">{errors.message}</span>
                    )}
                  </div>

                  <div
                    className="contact-field--full"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '12px',
                    }}
                  >
                    <MagneticButton
                      type="submit"
                      disabled={status === 'submitting'}
                      className="btn-pill btn-pill--primary"
                      data-cursor="SEND"
                    >
                      <span>{status === 'submitting' ? 'Sending Brief...' : 'Send Project Brief'}</span>
                      <ArrowUpRight size={17} aria-hidden="true" />
                    </MagneticButton>
                    <span className="mono-label" style={{ fontSize: '10.5px', color: 'var(--ink-soft)' }}>
                      Reply target: sparkagency.in@gmail.com
                    </span>
                  </div>
                </form>
              )}
            </div>
          </ScrollReveal>
        </div>
      </section>
  );
};
