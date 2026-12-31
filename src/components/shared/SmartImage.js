import React, { useState } from 'react';

const SmartImage = ({
  src,
  sources = [],
  sizes,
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

  const image = (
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
  );

  return (
    <span className={`smart-image ${className}`}>
      {status === 'loading' && (
        <span className="skeleton smart-image-skeleton" aria-hidden="true" />
      )}
      {sources.length > 0 ? (
        <picture className="smart-image-picture">
          {sources.map((source, index) => (
            <source
              key={`${source.type || 'source'}-${index}`}
              type={source.type}
              srcSet={source.srcSet}
              sizes={source.sizes || sizes}
              media={source.media}
            />
          ))}
          {image}
        </picture>
      ) : image}
    </span>
  );
};

export default SmartImage;
