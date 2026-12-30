import React, { useState, useCallback, lazy, Suspense } from 'react';
import { socialLinks } from '../../data/socialLinks';
import { EMAIL, PHONE_DISPLAY, PHONE_HREF } from '../../data/siteConfig';
import emailjs from 'emailjs-com';
import { EMAILJS_CONFIG, validateForm } from './constants';
import { EmailIcon, PhoneIcon, GithubIcon, LinkedInIcon, FacebookIcon } from './Icons';
import ToastContainer from '../Toast/Toast';
import { useToast } from '../Toast/useToast';
import DelayedSkeleton from '../shared/DelayedSkeleton';
import { ModalSkeleton } from '../shared/SectionSkeletons';
import ContactForm from './ContactForm';
import './Contact.css';

const ResumeModal = lazy(() => import('../shared/ResumeModal'));

const CopyIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

const ArrowUpRightIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 17 17 7" />
    <path d="M7 7h10v10" />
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

const ContactRow = ({ icon, text, href, onCopy, type }) => (
  <div className="contact-item contact-item-row">
    <a
      className="contact-item-link"
      href={href}
      title={type === 'Email' ? `Email ${text}` : `Call ${text}`}
    >
      <span className="contact-icon" aria-hidden="true">{icon}</span>
      <span className="contact-meta">
        <span className="contact-kind">{type === 'Email' ? 'Email' : 'Phone'}</span>
        <span className="contact-text">{renderContactValue(text, type)}</span>
      </span>
    </a>
    <button
      type="button"
      className="contact-copy-btn"
      onClick={() => onCopy(text, type)}
      aria-label={`Copy ${type.toLowerCase()}`}
      title={`Copy ${type.toLowerCase()}`}
    >
      <CopyIcon />
    </button>
  </div>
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
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState({});
  const [formState, setFormState] = useState('idle'); // idle | submitting | success | error
  const [showResume, setShowResume] = useState(false);
  const { toasts, remove, success: toastSuccess, error: toastError } = useToast();

  const validate = useCallback(() => {
    const errs = validateForm(formData);
    setErrors(errs);
    const errorFields = Object.keys(errs);
    if (errorFields.length > 0) {
      const first = ['name', 'email', 'message'].find((field) => errs[field]);
      window.setTimeout(() => document.getElementById(`contact-${first}`)?.focus(), 0);
      return false;
    }
    return true;
  }, [formData]);

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    if (formState === 'error') setFormState('idle');
  }, [errors, formState]);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    if (formState === 'submitting' || !validate()) return;
    setFormState('submitting');

    try {
      await emailjs.send(
        EMAILJS_CONFIG.SERVICE_ID,
        EMAILJS_CONFIG.TEMPLATE_ID,
        {
          from_name: formData.name,
          from_email: formData.email,
          message: formData.message,
          to_email: EMAIL,
          reply_to: formData.email,
          subject: `${formData.name} sent a message from your portfolio`,
        },
        EMAILJS_CONFIG.PUBLIC_KEY
      );
      setFormState('success');
    } catch {
      setFormState('error');
      toastError('Message could not be sent. Please try again or email me directly.');
    }
  }, [formData, formState, validate, toastError]);

  const handleResetForm = useCallback(() => {
    setFormData({ name: '', email: '', message: '' });
    setErrors({});
    setFormState('idle');
  }, []);

  const handleViewResume = useCallback(() => setShowResume(true), []);

  const copyToClipboard = useCallback(async (text, type) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      toastSuccess(`${type} copied to clipboard!`);
    } catch {
      toastError('Failed to copy to clipboard');
    }
  }, [toastSuccess, toastError]);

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
                  onCopy={copyToClipboard}
                  type="Email"
                />
                <ContactRow
                  icon={<PhoneIcon />}
                  text={PHONE_DISPLAY}
                  href={PHONE_HREF}
                  onCopy={copyToClipboard}
                  type="Phone number"
                />
                <SocialLink href={socialLinks.github} icon={<GithubIcon />} text="GitHub" />
                <SocialLink href={socialLinks.linkedin} icon={<LinkedInIcon />} text="LinkedIn" />
                <SocialLink href={socialLinks.facebook} icon={<FacebookIcon />} text="Facebook" />
              </div>
            </div>
          </div>

          <div className="contact-form-wrapper">
            <ContactForm
              formData={formData}
              errors={errors}
              isSubmitting={formState === 'submitting'}
              formState={formState}
              onInputChange={handleInputChange}
              onSubmit={handleSubmit}
              onReset={handleResetForm}
              onViewResume={handleViewResume}
            />
          </div>
        </div>
      </div>

      <ToastContainer toasts={toasts} onRemove={remove} />
      {showResume && (
        <Suspense fallback={<DelayedSkeleton><ModalSkeleton /></DelayedSkeleton>}>
          <ResumeModal open={showResume} onClose={() => setShowResume(false)} />
        </Suspense>
      )}
    </section>
  );
};

export default React.memo(Contact);
