// AwardsCertificates.js
import React, { useState, useCallback, useMemo, useRef, useEffect, lazy, Suspense } from 'react';
import { awardsCertificates } from '../../data/awardsCertificates';
import { getBalancedSpans } from '../../utils/balancedGrid';
import SmartImage from '../shared/SmartImage';
import DelayedSkeleton from '../shared/DelayedSkeleton';
import { ModalSkeleton } from '../shared/SectionSkeletons';
import './AwardsCertificates.css';

const AwardsModal = lazy(() => import('./Modal'));

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'certificate', label: 'Certificates' },
  { id: 'award', label: 'Awards' },
];

const SORT_OPTIONS = [
  { value: 'date', label: 'Date (Newest)' },
  { value: 'alphabetical', label: 'Alphabetical (A–Z)' },
];

const ISSUER_CODES = {
  'Cisco Networking Academy': 'CISCO',
  'Anti-Money Laundering Council of the Philippines': 'AMLC',
  'Universidad de Manila': 'UDM',
};

const getIssuerCode = (issuer) => {
  if (ISSUER_CODES[issuer]) return ISSUER_CODES[issuer];
  return issuer
    .split(' ')
    .filter(Boolean)
    .map((word) => word[0])
    .join('')
    .slice(0, 4)
    .toUpperCase();
};

const dateValue = (date) => {
  const parsed = new Date(date).getTime();
  return Number.isNaN(parsed) ? 0 : parsed;
};

const CheckIcon = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const AwardIcon = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="9" r="5" />
    <path d="m8.5 13.5-1.5 7 5-2.5 5 2.5-1.5-7" />
  </svg>
);

const ExternalLinkIcon = ({ className = '' }) => (
  <svg
    className={`external-link-icon ${className}`}
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);

const ChevronRight = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m9 6 6 6-6 6" />
  </svg>
);

const ChevronDownIcon = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m6 9 6 6 6-6" />
  </svg>
);

const SortIcon = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 7h12M4 12h8M4 17h5" />
    <path d="m17 13 3 3 3-3" transform="translate(-2)" />
  </svg>
);

const AwardVisual = ({ item, variant = 'card' }) => (
  <div
    className={`${variant === 'modal' ? 'modal-award-visual' : 'award-visual'}`}
    role="img"
    aria-label={`${item.title} award`}
  >
    <span className="award-medallion" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="9" r="5" />
        <path d="m8.5 13.5-1.5 7 5-2.5 5 2.5-1.5-7" />
      </svg>
    </span>
    <span className="award-visual-title">{item.title}</span>
    <span className="award-visual-issuer">{item.issuer}</span>
  </div>
);

const ItemMedia = ({ item }) => {
  if (item.type === 'award' || !item.image) {
    return <AwardVisual item={item} />;
  }
  return (
    <SmartImage
      src={item.image}
      alt={`${item.title} certificate preview`}
      loading="lazy"
      fallback={<AwardVisual item={item} />}
    />
  );
};

const LaurelWreath = () => (
  <svg className="honor-laurel" viewBox="0 0 120 120" aria-hidden="true">
    <g fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M52 110C34 104 18 88 15 64c-2-12 2-24 10-33" fill="none" />
      <path d="M25 96c-7-1-12-5-14-11 7-1 13 3 14 11Z" />
      <path d="M20 82c-7-2-11-7-12-13 7 0 12 5 12 13Z" />
      <path d="M18 68c-7-2-10-8-10-14 7 1 11 6 10 14Z" />
      <path d="M20 54c-6-3-9-8-8-14 7 2 10 7 8 14Z" />
      <path d="M25 42c-5-4-7-9-5-15 6 3 8 8 5 15Z" />
      <path d="M34 32c-4-5-4-10-1-15 5 4 6 9 1 15Z" />
    </g>
    <g transform="translate(120 0) scale(-1 1)" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M52 110C34 104 18 88 15 64c-2-12 2-24 10-33" fill="none" />
      <path d="M25 96c-7-1-12-5-14-11 7-1 13 3 14 11Z" />
      <path d="M20 82c-7-2-11-7-12-13 7 0 12 5 12 13Z" />
      <path d="M18 68c-7-2-10-8-10-14 7 1 11 6 10 14Z" />
      <path d="M20 54c-6-3-9-8-8-14 7 2 10 7 8 14Z" />
      <path d="M25 42c-5-4-7-9-5-15 6 3 8 8 5 15Z" />
      <path d="M34 32c-4-5-4-10-1-15 5 4 6 9 1 15Z" />
    </g>
  </svg>
);

const FeaturedHonor = ({ item, issuerCode, onOpen }) => (
  <article className="honor-spotlight">
    <span className="honor-watermark" aria-hidden="true">
      <AwardIcon size={190} />
    </span>

    <div className="honor-seal">
      <div className="honor-emblem">
        <LaurelWreath />
        <div className="honor-medallion" aria-hidden="true">
          <AwardIcon size={26} />
        </div>
        <span className="honor-ribbon">Academic Honor</span>
      </div>
      {item.gpa && (
        <div className="honor-gpa-seal" aria-label={`GPA ${item.gpa}`}>
          <span className="honor-gpa-label">GPA</span>
          <span className="honor-gpa-value">{item.gpa}</span>
        </div>
      )}
    </div>

    <div className="honor-copy">
      <h3 className="honor-title">{item.title}</h3>
      {item.degree && <p className="honor-degree">{item.degree}</p>}
      <p className="honor-meta">
        <span className="issuer-code">{issuerCode}</span>
        <span>{item.issuer}</span>
        <span aria-hidden="true">·</span>
        <span>{item.date}</span>
      </p>
    </div>

    <div className="honor-side">
      <button type="button" className="honor-details-btn" onClick={onOpen}>
        Details
        <span aria-hidden="true">→</span>
      </button>
    </div>
  </article>
);

const AwardsCertificates = () => {
  const [selectedItem, setSelectedItem] = useState(null);
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [activeSortIndex, setActiveSortIndex] = useState(0);
  const [showAllMobile, setShowAllMobile] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const sectionRef = useRef(null);
  const sortMenuRef = useRef(null);
  const sortTriggerRef = useRef(null);
  const sortOptionRefs = useRef([]);

  useEffect(() => {
    if (!sortMenuOpen) return undefined;
    const selectedIndex = Math.max(
      0,
      SORT_OPTIONS.findIndex((option) => option.value === sortBy)
    );
    setActiveSortIndex(selectedIndex);
    const focusTimer = window.setTimeout(() => {
      sortOptionRefs.current[selectedIndex]?.focus();
    }, 0);
    const handlePointerDown = (event) => {
      if (sortMenuRef.current && !sortMenuRef.current.contains(event.target)) {
        setSortMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [sortMenuOpen, sortBy]);

  const chooseSort = useCallback((value) => {
    setSortBy(value);
    setSortMenuOpen(false);
    window.requestAnimationFrame(() => sortTriggerRef.current?.focus());
  }, []);

  const handleSortMenuKeyDown = (event) => {
    const optionCount = SORT_OPTIONS.length;
    if (event.key === 'Escape') {
      event.preventDefault();
      setSortMenuOpen(false);
      sortTriggerRef.current?.focus();
      return;
    }
    if (event.key === 'Tab') {
      setSortMenuOpen(false);
      return;
    }
    let nextIndex = activeSortIndex;
    if (event.key === 'ArrowDown') nextIndex = (activeSortIndex + 1) % optionCount;
    else if (event.key === 'ArrowUp') nextIndex = (activeSortIndex - 1 + optionCount) % optionCount;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = optionCount - 1;
    else return;

    event.preventDefault();
    setActiveSortIndex(nextIndex);
    sortOptionRefs.current[nextIndex]?.focus();
  };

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

  const counts = useMemo(() => ({
    all: awardsCertificates.length,
    certificate: awardsCertificates.filter((item) => item.type === 'certificate').length,
    award: awardsCertificates.filter((item) => item.type === 'award').length,
  }), []);

  const featuredAward = useMemo(
    () => awardsCertificates.find((item) => item.featured) || null,
    []
  );
  const showSpotlight = Boolean(featuredAward) && filter !== 'certificate';

  const displayedItems = useMemo(() => {
    let items = awardsCertificates;
    if (filter !== 'all') {
      items = items.filter((item) => item.type === filter);
    }
    if (featuredAward) {
      items = items.filter((item) => item.id !== featuredAward.id);
    }
    const sorted = [...items];
    if (sortBy === 'alphabetical') {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    } else {
      sorted.sort((a, b) => dateValue(b.date) - dateValue(a.date));
    }
    return sorted;
  }, [filter, sortBy, featuredAward]);

  const itemSpans = useMemo(
    () => getBalancedSpans(displayedItems.length),
    [displayedItems.length]
  );

  const visibleCount = displayedItems.length + (showSpotlight ? 1 : 0);

  const handleCloseModal = useCallback(() => setSelectedItem(null), []);

  const handleBackdropClick = useCallback((e) => {
    if (e.target === e.currentTarget) setSelectedItem(null);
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
        <h2 id="awards-heading" className={`section-title ${isInView ? 'animate-in' : ''}`}>
          Awards &amp; Certificates
        </h2>
        <p className={`section-subtitle ${isInView ? 'animate-in' : ''}`}>
          Verified certifications and academic recognitions.
        </p>

        <div className={`controls-container ${isInView ? 'animate-in' : ''}`}>
          <div className="filter-container" role="group" aria-label="Filter credentials">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`filter-btn ${filter === f.id ? 'active' : ''}`}
                onClick={() => {
                  setFilter(f.id);
                  setShowAllMobile(false);
                }}
                aria-pressed={filter === f.id}
              >
                <span>{f.label}</span>
                <span className="filter-count">{counts[f.id]}</span>
              </button>
            ))}
          </div>

          <div className="awards-controls-right">
            <p className="certificates-count" aria-live="polite">
              Showing {visibleCount} of {awardsCertificates.length}
            </p>
            <div className="sort-container" ref={sortMenuRef}>
              <span className="sort-label" id="awards-sort-label">Sort</span>
              <div className="sort-dropdown">
                <button
                  ref={sortTriggerRef}
                  type="button"
                  className="sort-trigger"
                  aria-haspopup="listbox"
                  aria-expanded={sortMenuOpen}
                  aria-controls="awards-sort-listbox"
                  aria-labelledby="awards-sort-label awards-sort-value"
                  onClick={() => setSortMenuOpen((open) => !open)}
                  onKeyDown={(event) => {
                    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                      event.preventDefault();
                      setSortMenuOpen(true);
                    } else if (event.key === 'Escape') {
                      setSortMenuOpen(false);
                    }
                  }}
                >
                  <SortIcon size={15} />
                  <span id="awards-sort-value" className="sort-trigger-value">
                    {SORT_OPTIONS.find((option) => option.value === sortBy)?.label || SORT_OPTIONS[0].label}
                  </span>
                  <span className="sort-trigger-chevron" aria-hidden="true">
                    <ChevronDownIcon size={12} />
                  </span>
                </button>

                {sortMenuOpen && (
                  <div
                    id="awards-sort-listbox"
                    className="sort-menu"
                    role="listbox"
                    aria-labelledby="awards-sort-label"
                    onKeyDown={handleSortMenuKeyDown}
                  >
                    {SORT_OPTIONS.map((option, index) => {
                      const selected = option.value === sortBy;
                      return (
                        <button
                          key={option.value}
                          ref={(node) => { sortOptionRefs.current[index] = node; }}
                          type="button"
                          role="option"
                          aria-selected={selected}
                          tabIndex={-1}
                          className={`sort-option ${selected ? 'is-selected' : ''}`.trim()}
                          onMouseEnter={() => setActiveSortIndex(index)}
                          onClick={() => chooseSort(option.value)}
                        >
                          <span className="sort-option-check" aria-hidden="true">
                            {selected && <CheckIcon size={14} />}
                          </span>
                          <span>{option.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {showSpotlight && featuredAward && (
          <FeaturedHonor
            item={featuredAward}
            issuerCode={getIssuerCode(featuredAward.issuer)}
            onOpen={() => setSelectedItem(featuredAward)}
          />
        )}

        <div className={`items-grid ${isInView ? 'animate-in' : ''} ${showAllMobile ? 'items-grid--expanded' : 'items-grid--collapsed'}`}>
          {displayedItems.map((item, index) => {
            const isAward = item.type === 'award';
            const issuerCode = getIssuerCode(item.issuer);
            const extraTags = Math.max(0, item.tags.length - 3);

            return (
              <article
                key={item.id}
                className={`item-card ${isAward ? 'item-card--award' : 'item-card--certificate'}`}
                style={{
                  animationDelay: `${index * 0.035}s`,
                  '--grid-span': itemSpans[index],
                }}
              >
                <div className="item-media-container">
                  <button
                    type="button"
                    className="item-media-button"
                    onClick={() => setSelectedItem(item)}
                    aria-label={`View details for ${item.title}`}
                  >
                    <ItemMedia item={item} />
                  </button>
                </div>

                <div className="item-content">
                  <div className="item-issuer-row">
                    <span className="issuer-code">{issuerCode}</span>
                    <span className="item-issuer">{item.issuer}</span>
                    <span
                      className={`item-status-badge ${isAward ? 'item-status-badge--award' : 'item-status-badge--verified'}`}
                    >
                      {isAward ? <AwardIcon /> : <CheckIcon />}
                      <span className="status-badge-label">{isAward ? 'Award' : 'Verified'}</span>
                    </span>
                  </div>

                  <h3 className="item-title">
                    <button
                      type="button"
                      className="item-title-button"
                      onClick={() => setSelectedItem(item)}
                    >
                      {item.title}
                    </button>
                  </h3>

                  <p className="item-date">{item.date}</p>

                  <div className="item-mobile-meta">
                    <span className="item-mobile-date">{item.date}</span>
                    <span className={`item-status-text ${isAward ? 'is-award' : 'is-verified'}`}>
                      {isAward ? 'Award' : 'Verified'}
                    </span>
                  </div>

                  <div className="item-tags">
                    {item.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className="item-tag">{tag}</span>
                    ))}
                    {extraTags > 0 && (
                      <span className="item-tag item-tag-more">+{extraTags}</span>
                    )}
                  </div>

                  <div className="item-card-actions">
                    {item.verifyUrl && (
                      <a
                        className="item-action"
                        href={item.verifyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Verify ${item.title}`}
                      >
                        Verify
                        <ExternalLinkIcon />
                      </a>
                    )}
                    {item.pdf && (
                      <a
                        className="item-action"
                        href={item.pdf}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`View ${item.title} PDF`}
                      >
                        PDF
                      </a>
                    )}
                    <button
                      type="button"
                      className="item-details-btn"
                      onClick={() => setSelectedItem(item)}
                    >
                      Details
                      <span aria-hidden="true">→</span>
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  className="item-mobile-details"
                  onClick={() => setSelectedItem(item)}
                  aria-label={`View details for ${item.title}`}
                >
                  <ChevronRight />
                </button>
              </article>
            );
          })}
        </div>

        {displayedItems.length > 4 && (
          <button
            type="button"
            className="awards-show-more"
            onClick={() => setShowAllMobile((prev) => !prev)}
            aria-expanded={showAllMobile}
          >
            {showAllMobile
              ? 'Show fewer credentials'
              : `Show all ${visibleCount} awards & certificates`}
          </button>
        )}

        {displayedItems.length === 0 && (
          <div className="empty-state">
            <p>No {filter === 'award' ? 'awards' : 'certificates'} found.</p>
            <button type="button" className="clear-filter-btn" onClick={() => setFilter('all')}>
              Show all credentials
            </button>
          </div>
        )}
      </div>

      {selectedItem && (
        <Suspense fallback={<DelayedSkeleton><ModalSkeleton /></DelayedSkeleton>}>
          <AwardsModal
            item={selectedItem}
            onClose={handleCloseModal}
            onBackdropClick={handleBackdropClick}
            onViewPDF={handleViewPDF}
            onVerify={handleVerify}
          />
        </Suspense>
      )}
    </section>
  );
};

export default React.memo(AwardsCertificates);
