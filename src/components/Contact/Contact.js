import React, { useState, useCallback, useRef, useEffect, lazy, Suspense } from 'react';
import { socialLinks } from '../../data/socialLinks';
import { EMAIL, PHONE_DISPLAY, PHONE_HREF } from '../../data/siteConfig';
import { useMessageForm } from '../../hooks/useMessageForm';
import { copyToClipboard } from '../../utils/copyToClipboard';
import { EmailIcon, PhoneIcon, GithubIcon, LinkedInIcon, FacebookIcon } from './Icons';
import DelayedSkeleton from '../shared/DelayedSkeleton';
import { ModalSkeleton } from '../shared/SectionSkeletons';
import ContactForm from './ContactForm';
import './Contact.css';

const ResumeModal = lazy(() => import('../shared/ResumeModal'));

const ArrowUpRightIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 17 17 7" />
    <path d="M7 7h10v10" />
  </svg>
);

const ResumeIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
    <path d="M14 2v6h6" />
    <path d="M8 13h8M8 17h6" />
  </svg>
);

const renderContactValue = (text, type) => {
  if (type !== 'Email' || !text.includes('@')) return text;
  const [localPart, domain] = text.split('@');
  return (
    <>
      {localPart}
      <wbr />@{domain}
    </>
  );
};

const ContactRow = ({ icon, text, href, onActivate, copied, type }) => (
  <a
    className={`contact-item contact-item-row contact-item-row--clickable ${copied ? 'is-copied' : ''}`.trim()}
    href={href}
    onClick={() => onActivate(type, text)}
    title={
      type === 'Email'
        ? `Email ${text} — opens your mail app and copies the address`
        : `Call ${text} — opens your dialer and copies the number`
    }
    aria-label={
      type === 'Email'
        ? `Email ${text}. Opens your mail app and copies the address.`
        : `Call or text ${text}. Opens your dialer and copies the number.`
    }
  >
    <span className="contact-icon" aria-hidden="true">{icon}</span>
    <span className="contact-meta">
      <span className="contact-kind">{type === 'Email' ? 'Email' : 'Phone'}</span>
      <span className="contact-text">{renderContactValue(text, type)}</span>
    </span>
    <span className={`contact-copied ${copied ? 'is-visible' : ''}`.trim()} aria-hidden={!copied}>
      {copied ? 'Copied!' : ''}
    </span>
  </a>
);

const SocialLink = ({ href, icon, text }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="contact-item social-link"
    aria-label={`Visit my ${text} profile`}
  >
    <span className="contact-icon" aria-hidden="true">{icon}</span>
    <span className="contact-text">{text}</span>
    <span className="contact-arrow" aria-hidden="true"><ArrowUpRightIcon /></span>
  </a>
);

const Contact = () => {
  const {
    formData,
    errors,
    touched,
    topic,
    formState,
    submitting,
    submittedEmail,
    resetForm,
    handleChange,
    handleBlur,
    toggleTopic,
    handleSubmit,
  } = useMessageForm({ idPrefix: 'contact' });

  const [showResume, setShowResume] = useState(false);
  const [copiedType, setCopiedType] = useState('');
  const [copiedAnnouncement, setCopiedAnnouncement] = useState('');
  const copyTimerRef = useRef(null);

  useEffect(() => () => {
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
  }, []);

  const handleViewResume = useCallback(() => setShowResume(true), []);

  const handleContactActivate = useCallback(async (type, text) => {
    const success = await copyToClipboard(text);
    if (!success) return;

    setCopiedType(type);
    setCopiedAnnouncement(`${type === 'Email' ? 'Email address' : 'Phone number'} copied to clipboard`);

    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedType('');
      setCopiedAnnouncement('');
    }, 2200);
  }, []);

  return (
    <section id="contact" className="contact-section" aria-labelledby="contact-heading">
      <div className="container">
        <h2 id="contact-heading" className="section-title">Get In Touch</h2>

        <div className="contact-container">
          <div className="contact-info">
            <h3>Let&apos;s Connect</h3>
            <p>
              I&apos;m always open to discussing new opportunities, creative projects,
              or potential collaborations. Feel free to reach out if you&apos;d like to
              work together or just say hello!
            </p>

            <div className="contact-items-wrapper">
              <div className="contact-items-grid">
                <ContactRow
                  icon={<EmailIcon />}
                  text={EMAIL}
                  href={`mailto:${EMAIL}`}
                  onActivate={handleContactActivate}
                  copied={copiedType === 'Email'}
                  type="Email"
                />
                <ContactRow
                  icon={<PhoneIcon />}
                  text={PHONE_DISPLAY}
                  href={PHONE_HREF}
                  onActivate={handleContactActivate}
                  copied={copiedType === 'Phone'}
                  type="Phone"
                />
                <SocialLink href={socialLinks.github} icon={<GithubIcon />} text="GitHub" />
                <SocialLink href={socialLinks.linkedin} icon={<LinkedInIcon />} text="LinkedIn" />
                <SocialLink href={socialLinks.facebook} icon={<FacebookIcon />} text="Facebook" />
              </div>
            </div>

            <button type="button" className="contact-resume-link" onClick={handleViewResume}>
              <ResumeIcon />
              View Resume
              <span aria-hidden="true">→</span>
            </button>
          </div>

          <div className="contact-form-wrapper">
            <ContactForm
              formData={formData}
              errors={errors}
              touched={touched}
              topic={topic}
              formState={formState}
              submitting={submitting}
              submittedEmail={submittedEmail}
              onInputChange={handleChange}
              onBlur={handleBlur}
              onTopicToggle={toggleTopic}
              onSubmit={handleSubmit}
              onReset={resetForm}
            />
          </div>
        </div>
      </div>

      <span className="sr-only" role="status" aria-live="polite">
        {copiedAnnouncement}
      </span>

      {showResume && (
        <Suspense fallback={<DelayedSkeleton><ModalSkeleton /></DelayedSkeleton>}>
          <ResumeModal open={showResume} onClose={() => setShowResume(false)} />
        </Suspense>
      )}
    </section>
  );
};

export default React.memo(Contact);
