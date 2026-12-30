// AwardsModal — responsive credential dossier (desktop) / bottom sheet (mobile)
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useDialog } from '../../hooks/useDialog';
import SmartImage from '../shared/SmartImage';
import './Modal.css';

const ISSUER_CODES = {
  'Cisco Networking Academy': 'CISCO',
  'Anti-Money Laundering Council of the Philippines': 'AMLC',
  'Universidad de Manila': 'UDM',
};

const getIssuerCode = (issuer = '') => {
  if (ISSUER_CODES[issuer]) return ISSUER_CODES[issuer];
  return issuer
    .split(' ')
    .filter(Boolean)
    .map((word) => word[0])
    .join('')
    .slice(0, 4)
    .toUpperCase();
};

const CloseIcon = React.memo(() => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
));

const ExternalLinkIcon = React.memo(({ className = '' }) => (
  <svg
    className={`external-link-icon ${className}`}
    width="15"
    height="15"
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
));

const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const ShieldCheckIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

const AwardMedallion = ({ size = 26 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="9" r="5" />
    <path d="m8.5 13.5-1.5 7 5-2.5 5 2.5-1.5-7" />
  </svg>
);

const CopyIcon = React.memo(({ className = '' }) => (
  <svg
    className={`copy-icon ${className}`}
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
));

const CheckCopyIcon = React.memo(({ className = '' }) => (
  <svg
    className={`copy-icon ${className}`}
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
));

const LaurelWreath = () => (
  <svg className="modal-honor-laurel" viewBox="0 0 120 120" aria-hidden="true">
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

const ModalMedia = ({ item }) => {
  const issuerCode = getIssuerCode(item.issuer);

  if (item.type === 'award' || !item.image) {
    if (item.featured) {
      return (
        <div
          className="modal-honor-plate"
          role="img"
          aria-label={`${item.title} academic honor${item.gpa ? `, GPA ${item.gpa}` : ''}`}
        >
          <span className="modal-honor-watermark" aria-hidden="true">
            <AwardMedallion size={180} />
          </span>

          <div className="modal-honor-seal">
            <LaurelWreath />
            <span className="modal-honor-medallion" aria-hidden="true">
              <AwardMedallion size={26} />
            </span>
            <span className="modal-honor-ribbon">Academic Honor</span>
          </div>

          <strong className="modal-honor-title">{item.title}</strong>
          {item.degree && <span className="modal-honor-degree">{item.degree}</span>}
          <span className="modal-honor-meta">
            <span className="modal-honor-code">{issuerCode}</span>
            <span>{item.issuer}</span>
            <span aria-hidden="true">·</span>
            <span>{item.date}</span>
          </span>
          {item.gpa && (
            <span className="modal-honor-gpa" aria-label={`GPA ${item.gpa}`}>
              <span className="modal-honor-gpa-label">GPA</span>
              <span className="modal-honor-gpa-value">{item.gpa}</span>
            </span>
          )}
        </div>
      );
    }

    return (
      <div
        className="modal-award-visual"
        role="img"
        aria-label={`${item.title} award`}
      >
        <span className="award-medallion" aria-hidden="true">
          <AwardMedallion size={26} />
        </span>
        <span className="award-visual-title">{item.title}</span>
        <span className="award-visual-issuer">{item.issuer}</span>
      </div>
    );
  }

  return (
    <SmartImage
      src={item.image}
      alt={`${item.title} certificate preview`}
      className="modal-image-smart"
      imgClassName="modal-image"
      loading="eager"
      fetchPriority="high"
      fallback={(
        <div className="modal-award-visual" role="img" aria-label={`${item.title} certificate preview unavailable`}>
          <span className="award-medallion" aria-hidden="true"><AwardMedallion size={26} /></span>
          <span className="award-visual-title">{item.title}</span>
          <span className="award-visual-issuer">{item.issuer}</span>
        </div>
      )}
    />
  );
};

const CredentialIdComponent = React.memo(({ credentialId }) => {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef(null);

  useEffect(() => () => clearTimeout(timeoutRef.current), []);

  const markCopied = () => {
    setCopied(true);
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setCopied(false), 2000);
  };

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(credentialId);
      markCopied();
    } catch {
      const textArea = document.createElement('textarea');
      textArea.value = credentialId;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      markCopied();
    }
  }, [credentialId]);

  return (
    <div className="credential-id-container">
      <span className="credential-id-text">{credentialId}</span>
      <button
        type="button"
        className={`btn-copy ${copied ? 'copied' : ''}`}
        onClick={handleCopy}
        aria-label={copied ? 'Credential ID copied' : 'Copy credential ID'}
        title={copied ? 'Copied!' : 'Copy to clipboard'}
      >
        {copied ? <CheckCopyIcon /> : <CopyIcon />}
      </button>
      {copied && (
        <div className="copy-notification" role="status" aria-live="polite">
          Copied
        </div>
      )}
    </div>
  );
});

const DRAG_CLOSE_THRESHOLD = 96;

const AwardsModal = React.memo(({
  item,
  onClose,
  onBackdropClick,
  onViewPDF,
  onVerify,
}) => {
  const dialogRef = useDialog(Boolean(item), onClose);
  const dragRef = useRef({ active: false, pointerId: null, startY: 0, offset: 0 });
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => () => {
    dragRef.current.active = false;
  }, []);

  const handleSheetPointerDown = useCallback((event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (typeof window.matchMedia === 'function' && !window.matchMedia('(max-width: 767px)').matches) return;
    dragRef.current = {
      active: true,
      pointerId: event.pointerId,
      startY: event.clientY,
      offset: 0,
    };
    setIsDragging(true);
    setDragY(0);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }, []);

  const handleSheetPointerMove = useCallback((event) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== event.pointerId) return;
    const offset = Math.max(0, event.clientY - drag.startY);
    drag.offset = offset;
    setDragY(offset);
  }, []);

  const finishSheetDrag = useCallback((event) => {
    const drag = dragRef.current;
    if (!drag.active || (event && drag.pointerId !== event.pointerId)) return;
    const offset = drag.offset;
    dragRef.current = { active: false, pointerId: null, startY: 0, offset: 0 };
    setIsDragging(false);
    if (offset > DRAG_CLOSE_THRESHOLD) {
      onClose?.();
    } else {
      setDragY(0);
    }
  }, [onClose]);

  if (!item) return null;

  const isAward = item.type === 'award';
  const issuerCode = getIssuerCode(item.issuer);
  const hasPrimaryActions = Boolean(item.verifyUrl || item.pdf);

  return (
    <div
      className="modal-backdrop"
      onClick={onBackdropClick}
    >
      <div
        ref={dialogRef}
        className={`modal-content ${isDragging ? 'is-dragging' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="award-modal-title"
        tabIndex={-1}
        style={{ '--modal-drag-y': `${dragY}px` }}
      >
        <div
          className="modal-sheet-bar"
          onPointerDown={handleSheetPointerDown}
          onPointerMove={handleSheetPointerMove}
          onPointerUp={finishSheetDrag}
          onPointerCancel={finishSheetDrag}
          onLostPointerCapture={finishSheetDrag}
        >
          <span className="modal-sheet-handle" aria-hidden="true" />
        </div>

        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close credential details"
        >
          <CloseIcon />
        </button>

        <div className="modal-body">
          <div className="modal-scroll">
            <div className="modal-header">
              <div className={`modal-badge ${isAward ? 'modal-badge--award' : 'modal-badge--verified'}`}>
                {item.featured ? 'Academic Honor' : isAward ? 'Award' : (<><CheckIcon /> Verified</>)}
              </div>
              <h3 id="award-modal-title" className="modal-title">
                {item.title}
              </h3>
              {item.degree && (
                <p className="modal-degree">{item.degree}</p>
              )}
            </div>

            <div className="modal-media-container">
              <div className="modal-media-section">
                <div className="modal-image-wrapper">
                  <ModalMedia item={item} />
                </div>
              </div>

              {item.verifyUrl && (
                <div className="verification-note">
                  <span className="verification-icon" aria-hidden="true">
                    <ShieldCheckIcon />
                  </span>
                  <p>
                    <strong>Verifiable credential</strong>
                    <span>
                      This credential can be verified online through the issuer&apos;s official platform.
                    </span>
                  </p>
                </div>
              )}
            </div>

            <div className="modal-info">
              <div className="modal-meta">
                <div className="modal-meta-item modal-meta-item--wide">
                  <span className="modal-meta-label">Issuer</span>
                  <p className="modal-meta-value">
                    <span className="modal-issuer-code">{issuerCode}</span>
                    <span>{item.issuer}</span>
                  </p>
                </div>

                <div className="modal-meta-item">
                  <span className="modal-meta-label">Date</span>
                  <p className="modal-meta-value">{item.date}</p>
                </div>

                {item.expirationDate && (
                  <div className="modal-meta-item">
                    <span className="modal-meta-label">Expiration</span>
                    <p className="modal-meta-value">{item.expirationDate}</p>
                  </div>
                )}

                {item.credentialId && (
                  <div className="modal-meta-item modal-meta-item--wide">
                    <span className="modal-meta-label">Credential ID</span>
                    <CredentialIdComponent credentialId={item.credentialId} />
                  </div>
                )}
              </div>

              <p className="modal-description">
                {item.description}
              </p>

              <div className="modal-tags">
                {item.tags.map((tag) => (
                  <span key={tag} className="modal-tag">{tag}</span>
                ))}
              </div>
            </div>
          </div>

          <div className={`modal-actions ${hasPrimaryActions ? '' : 'modal-actions--close-only'}`}>
            {item.verifyUrl && (
              <button
                type="button"
                className="btn-verify"
                onClick={(e) => onVerify(item.verifyUrl, e)}
              >
                Verify credential
                <ExternalLinkIcon />
              </button>
            )}
            {item.pdf && (
              <button
                type="button"
                className="btn-primary"
                onClick={(e) => onViewPDF(item.pdf, e)}
              >
                View PDF
              </button>
            )}
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});

export default AwardsModal;
