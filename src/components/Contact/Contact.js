import React, { useState, useCallback, useRef, useEffect } from 'react';
import { socialLinks } from '../../data/socialLinks';
import { EMAIL, PHONE_DISPLAY, PHONE_HREF } from '../../data/siteConfig';
import { useMessageForm } from '../../hooks/useMessageForm';
import { copyToClipboard } from '../../utils/copyToClipboard';
import { EmailIcon, PhoneIcon, GithubIcon, LinkedInIcon, FacebookIcon } from './Icons';
import ContactForm from './ContactForm';
import './Contact.css';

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

  const [copiedType, setCopiedType] = useState('');
  const [copiedAnnouncement, setCopiedAnnouncement] = useState('');
  const copyTimerRef = useRef(null);

  useEffect(() => () => {
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
  }, []);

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
      <div className="section-atmosphere section-atmosphere--contact" aria-hidden="true" />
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

          <div className="contact-block contact-direct">
            <h4 className="contact-block-label">Direct lines</h4>
            <div className="contact-direct-grid">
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
            </div>
          </div>

          <div className="contact-block contact-social">
            <h4 className="contact-block-label">Socials</h4>
            <div className="contact-social-grid">
              <SocialLink href={socialLinks.github} icon={<GithubIcon />} text="GitHub" />
              <SocialLink href={socialLinks.linkedin} icon={<LinkedInIcon />} text="LinkedIn" />
              <SocialLink href={socialLinks.facebook} icon={<FacebookIcon />} text="Facebook" />
            </div>
          </div>
        </div>
      </div>

      <span className="sr-only" role="status" aria-live="polite">
        {copiedAnnouncement}
      </span>
    </section>
  );
};

export default React.memo(Contact);
