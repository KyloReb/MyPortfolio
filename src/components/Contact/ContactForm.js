import React from 'react';
import { motion } from 'framer-motion';
import { EMAIL } from '../../data/siteConfig';

/**
 * Contact form with labels, validation wiring, loading spinner, persistent error state, and success state.
 */
const ContactForm = ({
  formData,
  errors,
  isSubmitting,
  formState,
  onInputChange,
  onSubmit,
  onReset,
  onViewResume,
}) => {
  const fieldClass = (name) => {
    let cls = 'form-group';
    if (errors[name]) cls += ' has-error';
    else if (formData[name]) cls += ' is-valid';
    return cls;
  };

  if (formState === 'success') {
    return (
      <motion.div
        className="form-success-state"
        role="status"
        aria-live="polite"
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.25 }}
      >
        <div className="success-checkmark" aria-hidden="true">
          <svg viewBox="0 0 52 52" width="64" height="64">
            <circle className="success-circle" cx="26" cy="26" r="24" fill="none" stroke="currentColor" strokeWidth="3" />
            <path className="success-check" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" d="M14 27l7 7 16-16" />
          </svg>
        </div>
        <h3 className="success-title">Message Sent!</h3>
        <p className="success-text">Thank you for reaching out. I&apos;ll get back to you as soon as possible.</p>
        <button type="button" className="success-reset-btn" onClick={onReset}>
          Send another message
        </button>
      </motion.div>
    );
  }

  const submitting = isSubmitting || formState === 'submitting';

  return (
    <form className="contact-form" onSubmit={onSubmit} noValidate>
      <p className="sr-only" role="status" aria-live="polite">
        {submitting ? 'Sending message…' : ''}
      </p>

      <div className="form-row">
        <div className={fieldClass('name')}>
          <label htmlFor="contact-name" className="form-label">Name</label>
          <input
            id="contact-name"
            type="text"
            name="name"
            placeholder="Your Name"
            value={formData.name}
            onChange={onInputChange}
            required
            disabled={submitting}
            autoComplete="name"
            maxLength={100}
            aria-required="true"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? 'contact-name-error' : undefined}
          />
          {errors.name && (
            <span id="contact-name-error" className="form-error" role="alert">
              {errors.name}
            </span>
          )}
        </div>

        <div className={fieldClass('email')}>
          <label htmlFor="contact-email" className="form-label">Email</label>
          <input
            id="contact-email"
            type="email"
            name="email"
            placeholder="Your Email"
            value={formData.email}
            onChange={onInputChange}
            required
            disabled={submitting}
            autoComplete="email"
            aria-required="true"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'contact-email-error' : undefined}
          />
          {errors.email && (
            <span id="contact-email-error" className="form-error" role="alert">
              {errors.email}
            </span>
          )}
        </div>
      </div>

      <div className={`${fieldClass('message')} form-group--message`}>
        <label htmlFor="contact-message" className="form-label">Message</label>
        <textarea
          id="contact-message"
          name="message"
          placeholder="Your Message"
          rows="4"
          value={formData.message}
          onChange={onInputChange}
          required
          disabled={submitting}
          maxLength={2000}
          aria-required="true"
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? 'contact-message-error' : undefined}
        />
        {errors.message && (
          <span id="contact-message-error" className="form-error" role="alert">
            {errors.message}
          </span>
        )}
      </div>

      {formState === 'error' && (
        <div className="form-submit-error" role="alert">
          <p>
            Your message couldn&apos;t be sent right now. Your text is still here — try again,
            or email <a href={`mailto:${EMAIL}`}>{EMAIL}</a> directly.
          </p>
        </div>
      )}

      <div className="form-actions">
        <button
          type="submit"
          className="send-button"
          disabled={submitting}
          aria-label={submitting ? 'Sending message' : 'Send message'}
        >
          {submitting ? (
            <>
              <span className="button-spinner" aria-hidden="true" />
              <span>Sending...</span>
            </>
          ) : (
            <span>Send Message</span>
          )}
        </button>

        <button
          type="button"
          className="resume-button"
          onClick={onViewResume}
          disabled={submitting}
          aria-label="View resume"
        >
          <span>View Resume</span>
        </button>
      </div>
    </form>
  );
};

export default ContactForm;
