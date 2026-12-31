import React, { useEffect, useRef, useCallback } from 'react';
import { EMAIL } from '../../data/siteConfig';
import { TOPIC_OPTIONS } from './constants';
import { getFieldClass } from '../../hooks/useMessageForm';

const MailIcon = () => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </svg>
);

const SendIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m22 2-7 20-4-9-9-4Z" />
    <path d="M22 2 11 13" />
  </svg>
);

const ContactForm = ({
  formData,
  errors,
  touched,
  topic,
  formState,
  submitting,
  submittedEmail,
  onInputChange,
  onBlur,
  onTopicToggle,
  onSubmit,
  onReset,
}) => {
  const errorRef = useRef(null);
  const successButtonRef = useRef(null);

  useEffect(() => {
    if (formState === 'error') {
      const timer = window.setTimeout(() => errorRef.current?.focus?.(), 0);
      return () => window.clearTimeout(timer);
    }
    if (formState === 'success') {
      const timer = window.setTimeout(() => successButtonRef.current?.focus?.(), 0);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [formState]);

  const handleSendAnother = useCallback(() => {
    onReset();
    window.setTimeout(() => document.getElementById('contact-name')?.focus(), 0);
  }, [onReset]);

  if (formState === 'success') {
    const firstName = formData.name.trim().split(/\s+/)[0] || 'there';
    const replyEmail = submittedEmail || formData.email.trim();

    return (
      <div className="contact-form contact-form--spotlight contact-form--success">
        <div className="cf-success" role="status" aria-live="polite">
          <div className="cf-success-checkmark" aria-hidden="true">
            <svg viewBox="0 0 52 52" width="56" height="56">
              <circle className="cf-sc-circle" cx="26" cy="26" r="24" fill="none" stroke="currentColor" strokeWidth="3" />
              <path className="cf-sc-check" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" d="M14 27l7 7 16-16" />
            </svg>
          </div>
          <p className="cf-eyebrow">Message sent</p>
          <h3 className="cf-success-title">Thanks, {firstName}.</h3>
          <p className="cf-success-text">
            Your message is on its way. I&apos;ll reply to <strong>{replyEmail}</strong>.
          </p>
          <button
            ref={successButtonRef}
            type="button"
            className="cf-send-btn cf-send-btn--success"
            onClick={handleSendAnother}
          >
            Send another message
          </button>
        </div>
      </div>
    );
  }

  const messageLength = formData.message.length;

  return (
    <div className="contact-form contact-form--spotlight">
      <div className="cf-header">
        <div className="cf-title-row">
          <span className="cf-badge" aria-hidden="true">
            <MailIcon />
          </span>
          <div>
            <p className="cf-eyebrow">Message</p>
            <h3 className="cf-title">Send a message</h3>
          </div>
        </div>
        <p className="cf-subtitle">
          Have a role, project, or question? I&apos;ll get back to you as soon as possible.
        </p>
      </div>

      <form className="cf-form" onSubmit={onSubmit} noValidate aria-busy={submitting}>
        <p className="sr-only" role="status" aria-live="polite">
          {submitting ? 'Sending message…' : ''}
        </p>

        <div className="cf-topic-group">
          <div className="cf-topic-label-row">
            <span id="contact-topic-label" className="cf-label">What&apos;s this about?</span>
            <span className="cf-optional">Optional</span>
          </div>
          <div className="cf-topic-chips" role="group" aria-labelledby="contact-topic-label">
            {TOPIC_OPTIONS.map((option) => {
              const selected = topic === option;
              return (
                <button
                  key={option}
                  type="button"
                  className={`cf-topic-chip ${selected ? 'is-selected' : ''}`.trim()}
                  onClick={() => onTopicToggle(option)}
                  aria-pressed={selected}
                  disabled={submitting}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>

        <div className="cf-row">
          <div className={getFieldClass('name', formData, errors, touched, 'cf-field')}>
            <label htmlFor="contact-name" className="cf-label">Name</label>
            <input
              id="contact-name"
              type="text"
              name="name"
              placeholder="Your name"
              value={formData.name}
              onChange={onInputChange}
              onBlur={onBlur}
              required
              disabled={submitting}
              autoComplete="name"
              maxLength={100}
              aria-required="true"
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? 'contact-name-error' : undefined}
            />
            {errors.name && (
              <span id="contact-name-error" className="cf-error" role="alert">
                {errors.name}
              </span>
            )}
          </div>

          <div className={getFieldClass('email', formData, errors, touched, 'cf-field')}>
            <label htmlFor="contact-email" className="cf-label">Email</label>
            <input
              id="contact-email"
              type="email"
              name="email"
              placeholder="you@company.com"
              value={formData.email}
              onChange={onInputChange}
              onBlur={onBlur}
              required
              disabled={submitting}
              autoComplete="email"
              aria-required="true"
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? 'contact-email-error' : undefined}
            />
            {errors.email && (
              <span id="contact-email-error" className="cf-error" role="alert">
                {errors.email}
              </span>
            )}
          </div>
        </div>

        <div className={getFieldClass('message', formData, errors, touched, 'cf-field')}>
          <div className="cf-label-row">
            <label htmlFor="contact-message" className="cf-label">Message</label>
            <span className="cf-counter" aria-hidden="true">{messageLength} / 2000</span>
          </div>
          <textarea
            id="contact-message"
            name="message"
            placeholder="Tell me about the role, project, or question…"
            rows="4"
            value={formData.message}
            onChange={onInputChange}
            onBlur={onBlur}
            required
            disabled={submitting}
            maxLength={2000}
            aria-required="true"
            aria-invalid={!!errors.message}
            aria-describedby={errors.message ? 'contact-message-error' : 'contact-message-hint'}
          />
          {errors.message ? (
            <span id="contact-message-error" className="cf-error" role="alert">
              {errors.message}
            </span>
          ) : (
            <span id="contact-message-hint" className="cf-hint">
              Minimum 10 characters
            </span>
          )}
        </div>

        {formState === 'error' && (
          <div ref={errorRef} className="cf-error-banner" role="alert" tabIndex={-1}>
            Message couldn&apos;t be sent. Your text is still here — try again, or email{' '}
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
          </div>
        )}

        <button
          type="submit"
          className="cf-send-btn"
          disabled={submitting}
          aria-label={submitting ? 'Sending message' : 'Send message'}
        >
          {submitting ? (
            <>
              <span className="cf-spinner" aria-hidden="true" />
              Sending…
            </>
          ) : (
            <>
              Send message
              <SendIcon />
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default ContactForm;
