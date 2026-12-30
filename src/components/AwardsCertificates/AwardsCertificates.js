// AwardsCertificates.js
import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { awardsCertificates } from '../../data/awardsCertificates';
import AwardsModal from './Modal';
import './AwardsCertificates.css';

const AwardsCertificates = () => {
  const [selectedItem, setSelectedItem] = useState(null);
  const [sortBy, setSortBy] = useState('date');
  const [imageLoaded, setImageLoaded] = useState({});
  const [isInView, setIsInView] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsInView(true);
      },
      { threshold: 0.05 }
    );
    const node = sectionRef.current;
    if (node) observer.observe(node);
    return () => {
      if (node) observer.unobserve(node);
    };
  }, []);

  const sortedItems = useMemo(() => {
    const items = [...awardsCertificates];
    if (sortBy === 'alphabetical') {
      return items.sort((a, b) => a.title.localeCompare(b.title));
    }
    return items.sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [sortBy]);

  const handleImageLoad = useCallback((id) => {
    setImageLoaded(prev => ({ ...prev, [id]: true }));
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedItem(null);
  }, []);

  const handleBackdropClick = useCallback((e) => {
    if (e.target === e.currentTarget) setSelectedItem(null);
  }, []);

  const handleKeyDown = useCallback((e, item) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setSelectedItem(item);
    }
  }, []);

  const handleViewPDF = useCallback((pdfUrl, e) => {
    e?.stopPropagation();
    if (pdfUrl) window.open(pdfUrl, '_blank', 'noopener,noreferrer');
  }, []);

  const handleVerify = useCallback((verifyUrl, e) => {
    e?.stopPropagation();
    if (verifyUrl) window.open(verifyUrl, '_blank', 'noopener,noreferrer');
  }, []);

  return (
    <section id="awards-certificates" className="awards-certificates-section" ref={sectionRef} aria-labelledby="awards-heading">
      <div className="container">
        <h2 id="awards-heading" className={`section-title ${isInView ? 'animate-in' : ''}`}>Awards &amp; Certificates</h2>
        <p className={`section-subtitle ${isInView ? 'animate-in' : ''}`}>
          Certifications and recognitions that showcase my expertise and achievements
        </p>

        <div className={`controls-container ${isInView ? 'animate-in' : ''}`}>
          <p className="certificates-count">{sortedItems.length} verified credentials</p>
          <div className="sort-container">
            <label htmlFor="sort-select" className="sort-label">Sort by:</label>
            <select
              id="sort-select"
              className="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="date">Date (Newest)</option>
              <option value="alphabetical">Alphabetical</option>
            </select>
          </div>
        </div>

        <div className={`items-grid ${isInView ? 'animate-in' : ''}`}>
          {sortedItems.map((item, index) => (
            <ItemCard
              key={item.id}
              item={item}
              index={index}
              onItemClick={setSelectedItem}
              onKeyDown={handleKeyDown}
              imageLoaded={imageLoaded[item.id]}
              onImageLoad={handleImageLoad}
              isInView={isInView}
            />
          ))}
        </div>
      </div>

      {selectedItem && (
        <AwardsModal
          item={selectedItem}
          onClose={handleCloseModal}
          onBackdropClick={handleBackdropClick}
          onViewPDF={handleViewPDF}
          onVerify={handleVerify}
          imageLoaded={imageLoaded[selectedItem.id]}
          onImageLoad={handleImageLoad}
        />
      )}
    </section>
  );
};

const ImageComponent = React.memo(({ item, isModal = false, imageLoaded, onImageLoad }) => (
  <div className={`image-wrapper ${isModal ? 'modal-image-wrapper' : 'card-image-wrapper'}`}>
    {!imageLoaded && (
      <div className="image-skeleton" aria-hidden="true">
        <div className="skeleton-shimmer" />
      </div>
    )}
    <img
      src={item.image}
      alt={item.title}
      className={`item-image ${isModal ? 'modal-image' : 'card-image'} ${imageLoaded ? 'image-loaded' : 'image-loading'}`}
      onLoad={() => onImageLoad(item.id)}
      loading="lazy"
    />
  </div>
));

const ExternalLinkIcon = React.memo(({ className = '' }) => (
  <svg
    className={`external-link-icon ${className}`}
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
));

const ItemCard = React.memo(({ item, onItemClick, onKeyDown, imageLoaded, onImageLoad, isInView, index }) => {
  const handleClick = () => onItemClick(item);
  const handleKeyPress = (e) => onKeyDown(e, item);

  return (
    <div
      className={`item-card ${isInView ? 'animate-in' : ''}`}
      style={{ animationDelay: `${index * 0.04}s` }}
      onClick={handleClick}
      onKeyDown={handleKeyPress}
      role="button"
      tabIndex={0}
      aria-label={`View credential details for ${item.title}`}
    >
      <div className="item-media-container">
        <ImageComponent
          item={item}
          imageLoaded={imageLoaded}
          onImageLoad={onImageLoad}
        />
        <div className="item-type-badge">
          <span className="badge-text">{item.type === 'award' ? 'Award' : 'Certificate'}</span>
        </div>
      </div>

      <div className="item-content">
        <div className="item-title-container">
          <h3 className="item-title">{item.title}</h3>
          {item.verifyUrl && <ExternalLinkIcon className="item-title-icon" />}
        </div>
        <p className="item-issuer">{item.issuer}</p>
        <p className="item-date">{item.date}</p>
        <div className="item-tags">
          {item.tags.slice(0, 4).map((tag) => (
            <span key={tag} className="item-tag">{tag}</span>
          ))}
        </div>
      </div>
    </div>
  );
});

export default React.memo(AwardsCertificates);
