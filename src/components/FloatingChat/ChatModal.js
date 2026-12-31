import React, { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import emailjs from 'emailjs-com';
import { EMAILJS_CONFIG, validateField, validateForm } from '../Contact/constants';
import { EMAIL, PHONE_DISPLAY, PHONE_HREF } from '../../data/siteConfig';
import { useDialog } from '../../hooks/useDialog';
import './ChatModal.css';

const TOPIC_OPTIONS = [
  'Job opportunity',
  'Project / collaboration',
  'General question',
];

const EMPTY_FORM = { name: '', email: '', message: '' };

const SendIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m22 2-7 20-4-9-9-4Z" />
    <path d="M22 2 11 13" />
  </svg>
);

const MailIcon = () => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </svg>
);

const ChatModal = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [topic, setTopic] = useState('');
  const [formState, setFormState] = useState('idle'); // idle | submitting | success | error
  const [copied, setCopied] = useState(false);
  const submittedEmailRef = useRef('');
  const copyTimerRef = useRef(null);
  const submitErrorRef = useRef(null);
  const reduceMotion = Boolean(useReducedMotion());

  const submitting = formState === 'submitting';

  const requestClose = useCallback(() => {
    if (submitting) return;
    onClose();
  }, [submitting, onClose]);

  const dialogRef = useDialog(isOpen, requestClose, '#chat-name');

  const resetForm = useCallback(() => {
    if (copyTimerRef.current) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
    setFormData(EMPTY_FORM);
    setErrors({});
    setTouched({});
    setTopic('');
    setFormState('idle');
    setCopied(false);
    submittedEmailRef.current = '';
  }, []);

  useEffect(() => {
    if (isOpen) resetForm();
  }, [isOpen, resetForm]);

  useEffect(() => () => {
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
  }, []);

  useEffect(() => {
    if (formState !== 'error') return undefined;
    const timer = window.setTimeout(() => submitErrorRef.current?.focus?.(), 0);
    return () => window.clearTimeout(timer);
  }, [formState]);

  const validate = useCallback(() => {
    const errs = validateForm(formData);
    setErrors(errs);
    setTouched({ name: true, email: true, message: true });
    if (Object.keys(errs).length > 0) {
      const first = ['name', 'email', 'message'].find((field) => errs[field]);
      window.setTimeout(() => document.getElementById(`chat-${first}`)?.focus(), 0);
      return false;
    }
    return true;
  }, [formData]);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (touched[name] || errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
    }
    if (formState === 'error') setFormState('idle');
  }, [touched, errors, formState]);

  const handleBlur = useCallback((e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => {
      if (!value.trim() && !prev[name]) return prev;
      return { ...prev, [name]: validateField(name, value) };
    });
  }, []);

  const handleCopyEmail = useCallback(async () => {
    let success = false;

    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(EMAIL);
        success = true;
      } catch {
        success = false;
      }
    }

    if (!success) {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = EMAIL;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        success = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        success = false;
      }
    }

    if (!success) {
      setCopied(false);
      return;
    }

    setCopied(true);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 2200);
  }, []);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    if (submitting || !validate()) return;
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
          subject: topic
            ? `[${topic}] ${formData.name} sent a message from your portfolio`
            : `${formData.name} sent a message from your portfolio`,
        },
        EMAILJS_CONFIG.PUBLIC_KEY
      );
      submittedEmailRef.current = formData.email.trim();
      setFormState('success');
    } catch {
      setFormState('error');
    }
  }, [formData, submitting, topic, validate]);

  const handleOverlayClick = useCallback((e) => {
    if (e.target === e.currentTarget) requestClose();
  }, [requestClose]);

  const handleSendAnother = useCallback(() => {
    resetForm();
  }, [resetForm]);

  if (!isOpen) return null;

  const fieldClass = (name) => {
    let cls = 'chat-form-group';
    if (errors[name]) {
      cls += ' has-error';
    } else if (touched[name] && formData[name].trim() && !validateField(name, formData[name])) {
      cls += ' is-valid';
    }
    return cls;
  };

  const firstName = formData.name.trim().split(/\s+/)[0] || 'there';
  const replyEmail = submittedEmailRef.current || formData.email.trim();
  const messageLength = formData.message.length;
  const successTransition = { duration: reduceMotion ? 0 : 0.25, ease: [0.16, 1, 0.3, 1] };

  return (
    <div className="chat-overlay" onClick={handleOverlayClick}>
      <div
        ref={dialogRef}
        id="chat-dialog"
        className={`chat-modal ${formState === 'success' ? 'chat-modal--success' : ''}`.trim()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={formState === 'success' ? 'chat-success-title' : 'chat-modal-title'}
        aria-describedby={formState === 'success' ? undefined : 'chat-modal-subtitle'}
        tabIndex={-1}
      >
        <button
          type="button"
          className="chat-modal-close"
          onClick={requestClose}
          disabled={submitting}
          aria-label="Close message dialog"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>

        <AnimatePresence mode="wait" initial={false}>
          {formState === 'success' ? (
            <motion.div
              key="success"
              className="cm-success-state"
              role="status"
              aria-live="polite"
              initial={{ opacity: reduceMotion ? 1 : 0, scale: reduceMotion ? 1 : 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: reduceMotion ? 1 : 0, scale: reduceMotion ? 1 : 0.97 }}
              transition={successTransition}
            >
              <div className="cm-success-checkmark" aria-hidden="true">
                <svg viewBox="0 0 52 52" width="56" height="56">
                  <circle className="cm-sc-circle" cx="26" cy="26" r="24" fill="none" stroke="currentColor" strokeWidth="3" />
                  <path className="cm-sc-check" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" d="M14 27l7 7 16-16" />
                </svg>
              </div>
              <p className="cm-success-eyebrow">Message sent</p>
              <h3 id="chat-success-title" className="cm-success-title">
                Thanks, {firstName}.
              </h3>
              <p className="cm-success-text">
                Your message is on its way. I&apos;ll reply to{' '}
                <strong>{replyEmail}</strong>.
              </p>
              <div className="cm-success-actions">
                <button
                  type="button"
                  className="cm-close-btn cm-close-btn--primary"
                  onClick={requestClose}
                  autoFocus
                >
                  Done
                </button>
                <button
                  type="button"
                  className="cm-close-btn"
                  onClick={handleSendAnother}
                >
                  Send another
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="form"
              className="chat-form-view"
              initial={{ opacity: reduceMotion ? 1 : 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: reduceMotion ? 1 : 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.2 }}
            >
              <div className="chat-modal-header">
                <div className="chat-modal-title-row">
                  <span className="chat-modal-badge" aria-hidden="true">
                    <MailIcon />
                  </span>
                  <div>
                    <p className="chat-modal-eyebrow">Contact</p>
                    <h3 id="chat-modal-title" className="chat-modal-title">Send a message</h3>
                  </div>
                </div>
                <p id="chat-modal-subtitle" className="chat-modal-subtitle">
                  Have a role, project, or question? I&apos;ll get back to you as soon as possible.
                </p>
              </div>

              <form className="chat-modal-form" onSubmit={handleSubmit} noValidate aria-busy={submitting}>
                <div className="chat-form-scroll">
                  <p className="sr-only" role="status" aria-live="polite">
                    {submitting ? 'Sending message…' : ''}
                  </p>

                  <div className="chat-topic-group">
                    <div className="chat-topic-label-row">
                      <span id="chat-topic-label" className="chat-label">What&apos;s this about?</span>
                      <span className="chat-optional">Optional</span>
                    </div>
                    <div className="chat-topic-chips" role="group" aria-labelledby="chat-topic-label">
                      {TOPIC_OPTIONS.map((option) => {
                        const selected = topic === option;
                        return (
                          <button
                            key={option}
                            type="button"
                            className={`chat-topic-chip ${selected ? 'is-selected' : ''}`.trim()}
                            onClick={() => setTopic((prev) => (prev === option ? '' : option))}
                            aria-pressed={selected}
                            disabled={submitting}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="chat-fields-row">
                    <div className={fieldClass('name')}>
                      <label htmlFor="chat-name" className="chat-label">Name</label>
                      <input
                        id="chat-name"
                        type="text"
                        name="name"
                        placeholder="Your name"
                        value={formData.name}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        required
                        disabled={submitting}
                        autoComplete="name"
                        maxLength={100}
                        autoFocus
                        aria-invalid={!!errors.name}
                        aria-describedby={errors.name ? 'chat-name-error' : undefined}
                      />
                      {errors.name && (
                        <span id="chat-name-error" className="form-error-cm" role="alert">
                          {errors.name}
                        </span>
                      )}
                    </div>

                    <div className={fieldClass('email')}>
                      <label htmlFor="chat-email" className="chat-label">Email</label>
                      <input
                        id="chat-email"
                        type="email"
                        name="email"
                        placeholder="you@company.com"
                        value={formData.email}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        required
                        disabled={submitting}
                        autoComplete="email"
                        aria-invalid={!!errors.email}
                        aria-describedby={errors.email ? 'chat-email-error' : undefined}
                      />
                      {errors.email && (
                        <span id="chat-email-error" className="form-error-cm" role="alert">
                          {errors.email}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className={fieldClass('message')}>
                    <div className="chat-label-row">
                      <label htmlFor="chat-message" className="chat-label">Message</label>
                      <span className="chat-char-count" aria-hidden="true">{messageLength} / 2000</span>
                    </div>
                    <textarea
                      id="chat-message"
                      name="message"
                      placeholder="Tell me about the role, project, or question…"
                      rows="4"
                      value={formData.message}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      required
                      disabled={submitting}
                      maxLength={2000}
                      aria-invalid={!!errors.message}
                      aria-describedby={errors.message ? 'chat-message-error' : 'chat-message-hint'}
                    />
                    {errors.message ? (
                      <span id="chat-message-error" className="form-error-cm" role="alert">
                        {errors.message}
                      </span>
                    ) : (
                      <span id="chat-message-hint" className="chat-field-hint">
                        Minimum 10 characters
                      </span>
                    )}
                  </div>
                </div>

                <div className="chat-form-footer">
                  {formState === 'error' && (
                    <div
                      ref={submitErrorRef}
                      className="chat-submit-error"
                      role="alert"
                      tabIndex={-1}
                    >
                      Message couldn&apos;t be sent. Try again, or email{' '}
                      <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
                    </div>
                  )}

                  <button
                    type="submit"
                    className="chat-send-btn"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <span className="chat-spinner" aria-hidden="true" />
                        Sending…
                      </>
                    ) : (
                      <>
                        Send message
                        <SendIcon />
                      </>
                    )}
                  </button>

                  <div className="chat-contact-fallback">
                    <div className="chat-contact-row">
                      <span className={`chat-contact-prompt ${copied ? 'is-copied' : ''}`.trim()}>
                        {copied ? 'Copied!' : 'Prefer email?'}
                      </span>
                      <a
                        href={`mailto:${EMAIL}`}
                        className="chat-email-link"
                        onClick={handleCopyEmail}
                        title="Opens your mail app and copies this address"
                        aria-label={`Email ${EMAIL}. Opens your mail app and copies the address.`}
                      >
                        {EMAIL}
                      </a>
                    </div>
                    <div className="chat-contact-row">
                      <span className="chat-contact-prompt">Call or text</span>
                      <a
                        href={PHONE_HREF}
                        className="chat-phone-link"
                        aria-label={`Call or text ${PHONE_DISPLAY}`}
                      >
                        {PHONE_DISPLAY}
                      </a>
                    </div>
                    <span className="sr-only" role="status" aria-live="polite">
                      {copied ? 'Email address copied to clipboard' : ''}
                    </span>
                  </div>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ChatModal;
