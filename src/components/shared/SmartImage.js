import React, { useState } from 'react';

const SmartImage = ({
  src,
  alt,
  className = '',
  imgClassName = '',
  loading = 'lazy',
  fetchPriority,
  fallback = null,
  onLoad,
  ...imgProps
}) => {
  const [status, setStatus] = useState('loading');

  if (!src || status === 'error') {
    return fallback || (
      <span className={`smart-image smart-image--fallback ${className}`} role="img" aria-label={alt} />
    );
  }

  return (
    <span className={`smart-image ${className}`}>
      {status === 'loading' && (
        <span className="skeleton smart-image-skeleton" aria-hidden="true" />
      )}
      <img
        src={src}
        alt={alt}
        className={`smart-image-img ${imgClassName} ${status === 'loaded' ? 'is-loaded' : ''}`}
        loading={loading}
        decoding="async"
        fetchPriority={fetchPriority}
        onLoad={() => {
          setStatus('loaded');
          onLoad?.();
        }}
        onError={() => setStatus('error')}
        {...imgProps}
      />
    </span>
  );
};

export default SmartImage;
