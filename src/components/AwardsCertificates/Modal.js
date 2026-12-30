// AwardsModal.js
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

const ExternalLinkIcon = React.memo(({ className = '' }) => (
  <svg
    className={`external-link-icon ${className}`}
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

const CopyIcon = React.memo(({ className = '' }) => (
  <svg
    className={`copy-icon ${className}`}
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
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
    strokeWidth="2"
    aria-hidden="true"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
));

const ModalMedia = ({ item }) => {
  const visual = (
    <div className="modal-award-visual" role="img" aria-label={`${item.title} ${item.type === 'award' ? 'award' : 'certificate'}`}>
      <span className="award-medallion" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="9" r="5" />
          <path d="m8.5 13.5-1.5 7 5-2.5 5 2.5-1.5-7" />
        </svg>
      </span>
      <span className="award-visual-title">{item.title}</span>
      <span className="award-visual-issuer">{item.issuer}</span>
    </div>
  );

  if (item.type === 'award' || !item.image) {
    return visual;
  }

  return (
    <SmartImage
      src={item.image}
      alt={`${item.title} certificate preview`}
      className="modal-image-smart"
      imgClassName="modal-image"
      loading="eager"
      fetchPriority="high"
      fallback={visual}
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
          Copied to clipboard
        </div>
      )}
    </div>
  );
});

const AwardsModal = React.memo(({
  item,
  onClose,
  onBackdropClick,
  onViewPDF,
  onVerify,
}) => {
  const dialogRef = useDialog(Boolean(item), onClose);

  if (!item) return null;

  const isAward = item.type === 'award';
  const issuerCode = getIssuerCode(item.issuer);

  return (
    <div
      className="modal-backdrop"
      onClick={onBackdropClick}
    >
      <div
        ref={dialogRef}
        className="modal-content"
        role="dialog"
        aria-modal="true"
        aria-labelledby="award-modal-title"
        tabIndex={-1}
      >
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close credential details"
        >
          ×
        </button>

        <div className="modal-body">
          <div className="modal-media-container">
            <div className="modal-media-section">
              <div className="modal-image-wrapper">
                <ModalMedia item={item} />
              </div>
            </div>

            {item.verifyUrl && (
              <div className="verification-note">
                <p>
                  <strong>Verification:</strong> This credential can be verified online through the issuer&apos;s official platform.
                </p>
              </div>
            )}
          </div>

          <div className="modal-details">
            <div className="modal-header">
              <div className={`modal-badge ${isAward ? 'modal-badge--award' : 'modal-badge--verified'}`}>
                {item.featured ? 'Academic Honor' : isAward ? 'Award' : (<><CheckIcon /> Verified</>)}
              </div>
              <div className="modal-title-container">
                <h3 id="award-modal-title" className="modal-title">
                  {item.title}
                </h3>
                {item.verifyUrl && (
                  <ExternalLinkIcon className="modal-title-icon" />
                )}
              </div>
              {item.degree && (
                <p className="modal-degree">{item.degree}</p>
              )}
            </div>

            <div className="modal-meta">
              <p className="modal-issuer">
                <span className="modal-issuer-code">{issuerCode}</span>
                <span><strong>Issuer:</strong> {item.issuer}</span>
              </p>
              <p className="modal-date">
                <strong>Date:</strong> {item.date}
              </p>
              {item.expirationDate && (
                <p className="modal-expiration">
                  <strong>Expiration:</strong> {item.expirationDate}
                </p>
              )}
              {item.credentialId && (
                <div className="modal-credential-row">
                  <strong>Credential ID:</strong>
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

            <div className="modal-actions">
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
    </div>
  );
});

export default AwardsModal;
