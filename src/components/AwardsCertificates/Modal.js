// AwardsModal.js
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useDialog } from '../../hooks/useDialog';
import './Modal.css';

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

const CheckIcon = React.memo(({ className = '' }) => (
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

const ModalImageComponent = React.memo(({ item, imageLoaded, onImageLoad }) => (
  <div className="modal-image-wrapper">
    {!imageLoaded && (
      <div className="image-skeleton" aria-hidden="true">
        <div className="skeleton-shimmer" />
      </div>
    )}
    <img
      src={item.image}
      alt={`${item.title} certificate preview`}
      className={`modal-image ${imageLoaded ? 'image-loaded' : 'image-loading'}`}
      onLoad={() => onImageLoad(item.id)}
      loading="lazy"
    />
  </div>
));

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
        {copied ? <CheckIcon /> : <CopyIcon />}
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
  imageLoaded,
  onImageLoad
}) => {
  const dialogRef = useDialog(Boolean(item), onClose);

  if (!item) return null;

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
              <ModalImageComponent
                item={item}
                imageLoaded={imageLoaded}
                onImageLoad={onImageLoad}
              />
            </div>

            {item.verifyUrl && (
              <div className="verification-note">
                <p>
                  <strong>Verification:</strong> This {item.type} can be verified online through the issuer's official platform.
                </p>
              </div>
            )}
          </div>

          <div className="modal-details">
            <div className="modal-header">
              <div className="modal-badge">
                {item.type === 'award' ? 'Award' : 'Certificate'}
              </div>
              <div className="modal-title-container">
                <h3 id="award-modal-title" className="modal-title">
                  {item.title}
                </h3>
                {item.verifyUrl && (
                  <ExternalLinkIcon className="modal-title-icon" />
                )}
              </div>
            </div>

            <div className="modal-meta">
              <p className="modal-issuer">
                <strong>Issuer:</strong> {item.issuer}
              </p>
              <p className="modal-date">
                <strong>Date:</strong> {item.date}
              </p>
              <p className="modal-expiration">
                <strong>Expiration:</strong> {item.expirationDate}
              </p>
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
