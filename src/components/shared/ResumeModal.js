import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useDialog } from '../../hooks/useDialog';
import Skeleton from './Skeleton';
import { RESUME_URL, RESUME_DOWNLOAD_NAME } from '../../data/siteConfig';
import './ResumeModal.css';

const ResumeDialog = ({ onClose }) => {
  const dialogRef = useDialog(true, onClose);
  const [showSkeleton, setShowSkeleton] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowSkeleton(false), 1800);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <motion.div
      className="resume-modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        ref={dialogRef}
        className="resume-modal-content"
        role="dialog"
        aria-modal="true"
        aria-labelledby="resume-modal-title"
        tabIndex={-1}
        initial={{ opacity: 0, scale: 0.96, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 20 }}
        transition={{ duration: 0.25, ease: [0.22, 0.61, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="resume-modal-toolbar">
          <h2 id="resume-modal-title" className="resume-modal-title">
            David Rebancos II — Resume
          </h2>
          <div className="resume-modal-actions">
            <a
              className="resume-modal-download"
              href={RESUME_URL}
              download={RESUME_DOWNLOAD_NAME}
            >
              Download PDF
            </a>
            <button
              type="button"
              className="resume-modal-close"
              onClick={onClose}
              aria-label="Close resume"
            >
              ✕
            </button>
          </div>
        </div>
        <div className="resume-modal-iframe-wrap">
          {showSkeleton && (
            <div className="resume-iframe-skeleton" aria-hidden="true">
              <Skeleton className="resume-skeleton-title" />
              <Skeleton className="resume-skeleton-page" />
            </div>
          )}
          <iframe
            src={RESUME_URL}
            className="resume-modal-iframe"
            title="David Rebancos II resume"
            onLoad={() => setShowSkeleton(false)}
          />
        </div>
      </motion.div>
    </motion.div>
  );
};

const ResumeModal = ({ open, onClose }) => {
  if (typeof document === 'undefined') return null;
  return createPortal(
    <AnimatePresence>
      {open && <ResumeDialog onClose={onClose} />}
    </AnimatePresence>,
    document.body
  );
};

export default ResumeModal;
