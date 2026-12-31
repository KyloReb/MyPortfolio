import React, { useEffect, useRef, useState } from 'react';
import './DeferredSection.css';

/**
 * Mounts its children only when the placeholder approaches the viewport.
 * Keeps a real section id on the placeholder so navigation/hash links work
 * before the lazy chunk or section content has loaded.
 */
const DeferredSection = ({ id, children, placeholder }) => {
  const [shouldRender, setShouldRender] = useState(
    () => typeof IntersectionObserver === 'undefined'
  );
  const placeholderRef = useRef(null);

  useEffect(() => {
    const handleActivate = (event) => {
      if (event.detail?.id === id) setShouldRender(true);
    };

    window.addEventListener('portfolio:activate-section', handleActivate);
    return () => window.removeEventListener('portfolio:activate-section', handleActivate);
  }, [id]);

  useEffect(() => {
    if (shouldRender) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      setShouldRender(true);
      return undefined;
    }

    const node = placeholderRef.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldRender(true);
          observer.disconnect();
        }
      },
      { rootMargin: '300px 0px', threshold: 0.01 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [shouldRender]);

  if (!shouldRender) {
    return (
      <div
        ref={placeholderRef}
        id={id}
        className="deferred-section-placeholder"
        aria-hidden="true"
      >
        {placeholder}
      </div>
    );
  }

  return children;
};

export default DeferredSection;
