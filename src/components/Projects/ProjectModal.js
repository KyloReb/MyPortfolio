import React, { useEffect, useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, CloseIcon, GitHubIcon } from './Icons';
import { useDialog } from '../../hooks/useDialog';
import SmartImage from '../shared/SmartImage';
import {
  SWIPE_THRESHOLD,
  CONTENT_EASING,
  CONTENT_DURATION,
} from './projectsConstants';
import './ProjectModal.css';

const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

const modalVariants = {
  hidden: { opacity: 0, scale: 0.96, y: 14 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.3, ease: [0.22, 0.61, 0.36, 1] },
  },
};

const contentVariants = {
  enter: { opacity: 0, scale: 0.98 },
  center: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.98 },
};

const ModalImage = ({ src, alt, title }) => {
  const fallback = (
    <div className="project-modal-image-fallback" role="img" aria-label={`${alt} (image coming soon)`}>
      <span className="project-modal-fallback-title">{title}</span>
      <span className="project-modal-fallback-note">Preview coming soon</span>
    </div>
  );

  return (
    <SmartImage
      src={src}
      alt={alt}
      loading="eager"
      fetchPriority="high"
      className="project-modal-smart-image"
      fallback={fallback}
    />
  );
};

const ProjectModal = ({ projects, currentIndex, onClose, onNavigate, resolveImg }) => {
  const project = projects[currentIndex];
  const screenshots = project?.screenshots || (project ? [project.image] : []);
  const [screenshotIdx, setScreenshotIdx] = useState(0);
  const totalScreenshots = screenshots.length;
  const [swipeStart, setSwipeStart] = useState(null);
  const [swipeOffset, setSwipeOffset] = useState(0);
  const dialogRef = useDialog(true, onClose);

  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < projects.length - 1;

  const goNextProject = useCallback(() => {
    if (hasNext) {
      setScreenshotIdx(0);
      onNavigate(currentIndex + 1);
    }
  }, [hasNext, currentIndex, onNavigate]);

  const goPrevProject = useCallback(() => {
    if (hasPrev) {
      setScreenshotIdx(0);
      onNavigate(currentIndex - 1);
    }
  }, [hasPrev, currentIndex, onNavigate]);

  const nextScreenshot = useCallback(() => {
    setScreenshotIdx((prev) => (prev + 1) % totalScreenshots);
  }, [totalScreenshots]);

  const prevScreenshot = useCallback(() => {
    setScreenshotIdx((prev) => (prev - 1 + totalScreenshots) % totalScreenshots);
  }, [totalScreenshots]);

  /* Arrow keys switch projects */
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowLeft') goPrevProject();
      if (e.key === 'ArrowRight') goNextProject();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [goPrevProject, goNextProject]);

  useEffect(() => {
    setScreenshotIdx(0);
  }, [currentIndex]);

  const handleTouchStart = (e) => {
    setSwipeStart({ x: e.touches[0].clientX, y: e.touches[0].clientY });
    setSwipeOffset(0);
  };

  const handleTouchMove = (e) => {
    if (!swipeStart) return;
    const dx = e.touches[0].clientX - swipeStart.x;
    setSwipeOffset(dx);
  };

  const handleTouchEnd = () => {
    if (!swipeStart) return;
    if (swipeOffset > SWIPE_THRESHOLD && hasPrev) goPrevProject();
    else if (swipeOffset < -SWIPE_THRESHOLD && hasNext) goNextProject();
    setSwipeStart(null);
    setSwipeOffset(0);
  };

  if (!project) return null;

  return createPortal(
    <AnimatePresence>
      <motion.div
        className="project-modal-overlay"
        variants={overlayVariants}
        initial="hidden"
        animate="visible"
        exit="hidden"
        transition={{ duration: 0.2 }}
        onClick={onClose}
      >
        <motion.div
          ref={dialogRef}
          className="project-modal-content"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          tabIndex={-1}
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="project-modal-close"
            onClick={onClose}
            aria-label="Close project details"
          >
            <CloseIcon size={20} />
          </button>

          <div className="project-modal-nav">
            {hasPrev && (
              <button
                type="button"
                className="project-modal-nav-btn prev"
                onClick={goPrevProject}
                aria-label={`Previous project: ${projects[currentIndex - 1].title}`}
              >
                <ChevronLeft size={22} strokeWidth={2} />
              </button>
            )}
            {hasNext && (
              <button
                type="button"
                className="project-modal-nav-btn next"
                onClick={goNextProject}
                aria-label={`Next project: ${projects[currentIndex + 1].title}`}
              >
                <ChevronRight size={22} strokeWidth={2} />
              </button>
            )}
          </div>

          <div
            className="project-modal-body"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            style={
              swipeStart
                ? { transform: `translateX(${swipeOffset * 0.3}px)`, transition: 'none' }
                : {}
            }
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={currentIndex}
                variants={contentVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: CONTENT_DURATION, ease: CONTENT_EASING }}
                className="project-modal-inner"
              >
                <div className="project-modal-gallery">
                  <div className="project-modal-counter" aria-live="polite">
                    Project {currentIndex + 1} of {projects.length}
                    {totalScreenshots > 1 ? ` · Screenshot ${screenshotIdx + 1} of ${totalScreenshots}` : ''}
                  </div>

                  <div
                    className="project-modal-gallery-track"
                    style={{ transform: `translateX(-${screenshotIdx * 100}%)` }}
                  >
                    {screenshots.map((src, i) => (
                      <div key={i} className="project-modal-slide">
                        <ModalImage
                          src={resolveImg ? resolveImg(src) : src}
                          alt={`${project.title} screenshot ${i + 1}`}
                          title={project.title}
                        />
                      </div>
                    ))}
                  </div>

                  {totalScreenshots > 1 && (
                    <>
                      <button
                        type="button"
                        className="modal-gallery-btn modal-gallery-prev"
                        onClick={prevScreenshot}
                        aria-label="Previous screenshot"
                      >
                        <ChevronLeft size={18} />
                      </button>
                      <button
                        type="button"
                        className="modal-gallery-btn modal-gallery-next"
                        onClick={nextScreenshot}
                        aria-label="Next screenshot"
                      >
                        <ChevronRight size={18} />
                      </button>
                      <div className="modal-gallery-dots">
                        {Array.from({ length: totalScreenshots }, (_, i) => (
                          <button
                            key={i}
                            type="button"
                            className={`modal-gallery-dot ${i === screenshotIdx ? 'active' : ''}`}
                            onClick={() => setScreenshotIdx(i)}
                            aria-label={`Go to screenshot ${i + 1}`}
                            aria-current={i === screenshotIdx ? 'true' : undefined}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>

                <div className="project-modal-info">
                  <h3 id="project-modal-title" className="project-modal-title">{project.title}</h3>
                  {project.caseStudy ? (
                    <div className="project-case-study">
                      <p className="project-case-role">
                        <span className="project-case-label">Role</span>
                        {project.caseStudy.role}
                      </p>
                      <div className="project-case-section">
                        <h4>Context</h4>
                        <p>{project.caseStudy.context}</p>
                      </div>
                      <div className="project-case-section">
                        <h4>What I built</h4>
                        <p>{project.caseStudy.built}</p>
                      </div>
                      <div className="project-case-section">
                        <h4>Outcome</h4>
                        <p>{project.caseStudy.outcome}</p>
                      </div>
                    </div>
                  ) : (
                    <p className="project-modal-desc">{project.description}</p>
                  )}
                  <div className="project-modal-tags">
                    {project.tags.map((tag) => (
                      <span key={tag} className="project-tag">
                        {tag}
                      </span>
                    ))}
                    {project.github && (
                      <a
                        href={project.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="project-modal-github"
                      >
                        <GitHubIcon size={16} />
                        View Code
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
};

export default ProjectModal;
