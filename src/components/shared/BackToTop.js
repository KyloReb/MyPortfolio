import React, { useEffect, useRef, useState } from 'react';
import './BackToTop.css';

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

const BackToTop = () => {
  const [visible, setVisible] = useState(false);
  const rafRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 600);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const scrollToTop = () => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const start = window.scrollY;
    if (reduce || start <= 0) {
      window.scrollTo(0, 0);
      return;
    }

    const duration = Math.min(950, Math.max(500, start * 0.14));
    let startTime = null;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    const step = (now) => {
      if (startTime === null) startTime = now;
      const progress = Math.min((now - startTime) / duration, 1);
      const next = Math.round(start * (1 - easeOutCubic(progress)));
      window.scrollTo(0, next);
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        window.scrollTo(0, 0);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(step);
  };

  return (
    <button
      type="button"
      className={`back-to-top ${visible ? 'is-visible' : ''}`}
      onClick={scrollToTop}
      aria-label="Back to top"
      tabIndex={visible ? 0 : -1}
    >
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19V5" />
        <path d="M5 12l7-7 7 7" />
      </svg>
      <span className="back-to-top-label" aria-hidden="true">Top</span>
    </button>
  );
};

export default BackToTop;
