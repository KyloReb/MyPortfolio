import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import emailjs from 'emailjs-com';
import { EMAILJS_CONFIG, validateForm } from '../Contact/constants';
import { EMAIL } from '../../data/siteConfig';
import { useDialog } from '../../hooks/useDialog';
import ToastContainer from '../Toast/Toast';
import { useToast } from '../Toast/useToast';
import './ChatModal.css';

const ChatModal = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState({});
  const [formState, setFormState] = useState('idle'); // idle | submitting | success | error
  const { toasts, remove, error: toastError } = useToast();
  const dialogRef = useDialog(isOpen, onClose);

  useEffect(() => {
    if (isOpen) {
      setFormData({ name: '', email: '', message: '' });
      setErrors({});
      setFormState('idle');
    }
  }, [isOpen]);

  const validate = useCallback(() => {
    const errs = validateForm(formData);
    setErrors(errs);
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

  const handleOverlayClick = useCallback((e) => {
    if (e.target === e.currentTarget) onClose();
  }, [onClose]);

  const fieldClass = (name) => {
    let cls = 'chat-form-group';
    if (errors[name]) cls += ' has-error';
    else if (formData[name]) cls += ' is-valid';
    return cls;
  };

  if (!isOpen) return null;

  const submitting = formState === 'submitting';

  return (
    <div className="chat-overlay" onClick={handleOverlayClick}>
      <div
        ref={dialogRef}
        className="chat-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="chat-modal-title"
        tabIndex={-1}
      >
        <button
          type="button"
          className="chat-modal-close"
          onClick={onClose}
          aria-label="Close message dialog"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>

        <AnimatePresence mode="wait">
          {formState === 'success' ? (
            <motion.div
              key="success"
              className="cm-success-state"
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.25 }}
            >
              <div className="cm-success-checkmark" aria-hidden="true">
                <svg viewBox="0 0 52 52" width="56" height="56">
                  <circle className="cm-sc-circle" cx="26" cy="26" r="24" fill="none" stroke="currentColor" strokeWidth="3" />
                  <path className="cm-sc-check" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" d="M14 27l7 7 16-16" />
                </svg>
              </div>
              <h3 className="cm-success-title">Message Sent!</h3>
              <p className="cm-success-text">Thank you for reaching out. I&apos;ll get back to you soon.</p>
              <button type="button" className="cm-close-btn" onClick={onClose}>Close</button>
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <div className="chat-modal-header">
                <h3 id="chat-modal-title">Send a Message</h3>
                <p>I&apos;ll get back to you as soon as possible.</p>
              </div>

              <form className="chat-modal-form" onSubmit={handleSubmit} noValidate>
                <p className="sr-only" role="status" aria-live="polite">
                  {submitting ? 'Sending message…' : ''}
                </p>

                <div className={fieldClass('name')}>
                  <label htmlFor="chat-name" className="chat-label">Name</label>
                  <input
                    id="chat-name"
                    type="text"
                    name="name"
                    placeholder="Your Name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    disabled={submitting}
                    autoComplete="name"
                    maxLength={100}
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
                    placeholder="Your Email"
                    value={formData.email}
                    onChange={handleChange}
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
                <div className={fieldClass('message')}>
                  <label htmlFor="chat-message" className="chat-label">Message</label>
                  <textarea
                    id="chat-message"
                    name="message"
                    placeholder="Your Message"
                    rows="4"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    disabled={submitting}
                    maxLength={2000}
                    aria-invalid={!!errors.message}
                    aria-describedby={errors.message ? 'chat-message-error' : undefined}
                  />
                  {errors.message && (
                    <span id="chat-message-error" className="form-error-cm" role="alert">
                      {errors.message}
                    </span>
                  )}
                </div>

                {formState === 'error' && (
                  <div className="chat-submit-error" role="alert">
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
                      Sending...
                    </>
                  ) : (
                    'Send Message'
                  )}
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <ToastContainer toasts={toasts} onRemove={remove} />
    </div>
  );
};

export default ChatModal;
