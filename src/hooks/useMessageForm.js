import { useState, useCallback } from 'react';
import emailjs from 'emailjs-com';
import {
  EMAILJS_CONFIG,
  validateField,
  validateForm,
  buildMessageSubject,
} from '../components/Contact/constants';
import { EMAIL } from '../data/siteConfig';

const EMPTY_FORM = { name: '', email: '', message: '' };

export const getFieldClass = (name, formData, errors, touched, baseClass = 'field') => {
  let cls = baseClass;
  if (errors[name]) {
    cls += ' has-error';
  } else if (
    touched[name] &&
    formData[name].trim() &&
    !validateField(name, formData[name])
  ) {
    cls += ' is-valid';
  }
  return cls;
};

export function useMessageForm({ idPrefix = 'contact' } = {}) {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [topic, setTopic] = useState('');
  const [formState, setFormState] = useState('idle'); // idle | submitting | success | error
  const [submittedEmail, setSubmittedEmail] = useState('');

  const submitting = formState === 'submitting';

  const resetForm = useCallback(() => {
    setFormData(EMPTY_FORM);
    setErrors({});
    setTouched({});
    setTopic('');
    setFormState('idle');
    setSubmittedEmail('');
  }, []);

  const validate = useCallback(() => {
    const errs = validateForm(formData);
    setErrors(errs);
    setTouched({ name: true, email: true, message: true });

    if (Object.keys(errs).length > 0) {
      const first = ['name', 'email', 'message'].find((field) => errs[field]);
      window.setTimeout(
        () => document.getElementById(`${idPrefix}-${first}`)?.focus(),
        0
      );
      return false;
    }
    return true;
  }, [formData, idPrefix]);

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

  const toggleTopic = useCallback((option) => {
    setTopic((prev) => (prev === option ? '' : option));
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
          subject: buildMessageSubject(formData.name, topic),
        },
        EMAILJS_CONFIG.PUBLIC_KEY
      );
      setSubmittedEmail(formData.email.trim());
      setFormState('success');
    } catch {
      setFormState('error');
    }
  }, [formData, submitting, topic, validate]);

  return {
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
  };
}
