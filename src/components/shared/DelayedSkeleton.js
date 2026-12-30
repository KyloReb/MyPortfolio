import React, { useEffect, useState } from 'react';

const DelayedSkeleton = ({ children, delay = 150 }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(true), delay);
    return () => window.clearTimeout(timer);
  }, [delay]);

  return (
    <div className={`delayed-skeleton ${visible ? 'is-visible' : ''}`} aria-hidden="true">
      {children}
    </div>
  );
};

export default DelayedSkeleton;
