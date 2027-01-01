import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, CloseIcon, GitHubIcon } from './Icons';
import GameTrailer from './GameTrailer';
import { useDialog } from '../../hooks/useDialog';
import SmartImage from '../shared/SmartImage';
import {
  SWIPE_THRESHOLD,
  CONTENT_EASING,
  CONTENT_DURATION,
} from './projectsConstants';
import './ProjectModal.css';

const CATEGORY_LABELS = {
  web: 'Web',
  api: 'API',
  desktop: 'Desktop',
  mobile: 'Mobile',
  game: 'Game',
  ar: 'AR',
};

const DRAG_CLOSE_THRESHOLD = 96;

const getCategoryLabel = (categories = []) =>
  categories.map((category) => CATEGORY_LABELS[category] || category).join(' · ');

const CASE_SECTIONS = [
  { key: 'context', number: '01', label: 'Problem' },
  { key: 'built', number: '02', label: 'Built' },
  { key: 'outcome', number: '03', label: 'Result' },
];

const getStatusClass = (status) => {
  if (status === 'Production · Internal') return 'production';
  if (status === 'Public repo') return 'repo';
  return 'case';
};

const ModalImage = ({ src, alt, title }) => {
  const fallback = (
    <div className="project-modal-image-fallback" role="img" aria-label={`${alt} (image coming soon)`}>
      <span className="project-modal-fallback-mark" aria-hidden="true">
        {title.split(' ').map((word) => word[0]).join('').slice(0, 3)}
      </span>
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
      imgClassName="project-modal-image"
      fallback={fallback}
    />
  );
};

const ThumbPlayIcon = () => (
  <svg viewBox="0 0 24 24" width="11" height="11" fill="currentColor" aria-hidden="true">
    <path d="M8 5.4v13.2a1 1 0 0 0 1.52.85l10.4-6.6a1 1 0 0 0 0-1.7L9.52 4.55A1 1 0 0 0 8 5.4Z" />
  </svg>
);

const ProjectModal = ({ projects, currentIndex, onClose, onNavigate, resolveImg, autoPlayTrailer = false }) => {
  const project = projects[currentIndex];
  const screenshots = useMemo(
    () => project?.screenshots || (project ? [project.image] : []),
    [project]
  );
  const mediaItems = useMemo(() => {
    if (!project) return [];
    const items = [];
    if (project.trailer) {
      items.push({ type: 'video', key: 'trailer', trailer: project.trailer });
    }
    screenshots.forEach((src, index) => {
      items.push({
        type: 'image',
        key: `image-${index}`,
        src,
        imageNumber: index + 1,
      });
    });
    return items;
  }, [project, screenshots]);

  const [mediaIdx, setMediaIdx] = useState(0);
  const [trailerPlaying, setTrailerPlaying] = useState(false);
  const totalMedia = mediaItems.length;
  const totalScreenshots = screenshots.length;
  const currentMedia = mediaItems[mediaIdx] || mediaItems[0];
  const dialogRef = useDialog(Boolean(project), onClose);

  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < projects.length - 1;

  // Sheet drag state (mobile)
  const dragRef = useRef({ active: false, pointerId: null, startY: 0, offset: 0 });
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  // Horizontal swipe state (project switching)
  const swipeRef = useRef({ active: false, x: 0, y: 0, locked: null });
  const [swipeOffset, setSwipeOffset] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);

  const handleTrailerPlayingChange = useCallback((playing) => {
    setTrailerPlaying(Boolean(playing));
  }, []);

  const goNextProject = useCallback(() => {
    if (hasNext) {
      setMediaIdx(0);
      onNavigate(currentIndex + 1);
    }
  }, [hasNext, currentIndex, onNavigate]);

  const goPrevProject = useCallback(() => {
    if (hasPrev) {
      setMediaIdx(0);
      onNavigate(currentIndex - 1);
    }
  }, [hasPrev, currentIndex, onNavigate]);

  const nextMedia = useCallback(() => {
    if (totalMedia > 1) setMediaIdx((prev) => (prev + 1) % totalMedia);
  }, [totalMedia]);

  const prevMedia = useCallback(() => {
    if (totalMedia > 1) setMediaIdx((prev) => (prev - 1 + totalMedia) % totalMedia);
  }, [totalMedia]);

  /* Arrow keys switch projects — unless the user is interacting with media controls */
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      if (trailerPlaying) return;
      if (e.target instanceof Element && e.target.closest('video, .game-trailer')) return;
      if (e.key === 'ArrowLeft') goPrevProject();
      if (e.key === 'ArrowRight') goNextProject();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [goPrevProject, goNextProject, trailerPlaying]);

  useEffect(() => {
    setMediaIdx(0);
    setTrailerPlaying(false);
  }, [currentIndex]);

  useEffect(() => {
    setTrailerPlaying(false);
  }, [mediaIdx]);

  useEffect(() => () => {
    dragRef.current.active = false;
    swipeRef.current.active = false;
  }, []);

  // Mobile: drag the sheet bar down to dismiss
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

  // Horizontal swipe to switch projects, with intent locking so vertical scroll is untouched
  const handleTouchStart = (event) => {
    const touch = event.touches[0];
    if (!touch) return;
    const target = event.target;
    if (trailerPlaying || (target instanceof Element && target.closest('.game-trailer'))) {
      swipeRef.current = { active: false, x: 0, y: 0, locked: null };
      return;
    }
    swipeRef.current = { active: true, x: touch.clientX, y: touch.clientY, locked: null };
  };

  const handleTouchMove = (event) => {
    const swipe = swipeRef.current;
    const touch = event.touches[0];
    if (!swipe.active || !touch || trailerPlaying) return;
    const dx = touch.clientX - swipe.x;
    const dy = touch.clientY - swipe.y;

    if (!swipe.locked) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      swipe.locked = Math.abs(dx) > Math.abs(dy) * 1.2 ? 'x' : 'y';
      if (swipe.locked === 'x') setIsSwiping(true);
    }

    if (swipe.locked === 'x') {
      setSwipeOffset(dx);
    }
  };

  const finishProjectSwipe = () => {
    const swipe = swipeRef.current;
    if (swipe.active && swipe.locked === 'x') {
      if (swipeOffset > SWIPE_THRESHOLD && hasPrev) goPrevProject();
      else if (swipeOffset < -SWIPE_THRESHOLD && hasNext) goNextProject();
    }
    swipeRef.current = { active: false, x: 0, y: 0, locked: null };
    setSwipeOffset(0);
    setIsSwiping(false);
  };

  if (!project) return null;

  const categoryLabel = getCategoryLabel(project.categories);
  const showProjectNav = projects.length > 1;
  const showFooter = showProjectNav || Boolean(project.github);

  return createPortal(
    <div className="project-modal-overlay" onClick={onClose}>
      <div
        ref={dialogRef}
        className={`project-modal-content ${isDragging ? 'is-dragging' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        tabIndex={-1}
        style={{ '--project-drag-y': `${dragY}px` }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="project-modal-sheet-bar"
          onPointerDown={handleSheetPointerDown}
          onPointerMove={handleSheetPointerMove}
          onPointerUp={finishSheetDrag}
          onPointerCancel={finishSheetDrag}
          onLostPointerCapture={finishSheetDrag}
        >
          <span className="project-modal-sheet-handle" aria-hidden="true" />
        </div>

        <button
          type="button"
          className="project-modal-close"
          onClick={onClose}
          aria-label="Close project details"
        >
          <CloseIcon size={20} />
        </button>

        <div
          className={`project-modal-body ${isSwiping ? 'is-swiping' : ''}`}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={finishProjectSwipe}
          onTouchCancel={finishProjectSwipe}
          style={isSwiping ? { transform: `translateX(${swipeOffset * 0.25}px)` } : undefined}
        >
          <div className="project-modal-header">
            <div className="project-modal-eyebrow">
              {categoryLabel && (
                <span className="project-modal-category">{categoryLabel}</span>
              )}
              {project.featured && (
                <span className="project-modal-featured">Featured</span>
              )}
              {project.status && (
                <span className={`project-status project-status--${getStatusClass(project.status)}`}>
                  {project.status}
                </span>
              )}
            </div>
            <h3 id="project-modal-title" className="project-modal-title">
              {project.title}
            </h3>
            {project.caseStudy?.role && (
              <p className="project-modal-role">
                <span className="project-case-label">Role</span>
                {project.caseStudy.role}
              </p>
            )}
          </div>

          <div className={`project-modal-stage ${project.trailer ? 'project-modal-stage--trailer' : ''}`}>
            <div className="project-modal-gallery">
              <div className={`project-modal-counter ${currentMedia?.type === 'video' ? 'project-modal-counter--video' : ''}`} aria-live="polite">
                Project {currentIndex + 1} of {projects.length}
                {currentMedia?.type === 'video'
                  ? ` · Trailer${currentMedia.trailer?.duration ? ` · ${currentMedia.trailer.duration}` : ''}`
                  : totalScreenshots > 1
                    ? ` · Screenshot ${currentMedia?.imageNumber || 1} of ${totalScreenshots}`
                    : ''}
              </div>

              <div className="project-modal-viewport">
                <div
                  className="project-modal-track"
                  style={{ transform: `translateX(-${mediaIdx * 100}%)` }}
                >
                  {mediaItems.map((item, i) => (
                    <div
                      key={item.key}
                      className={`project-modal-slide ${item.type === 'video' ? 'project-modal-slide--video' : ''}`}
                      aria-hidden={i !== mediaIdx}
                    >
                      {item.type === 'video' ? (
                        <GameTrailer
                          trailer={item.trailer}
                          title={project.title}
                          active={i === mediaIdx}
                          autoPlay={autoPlayTrailer && i === 0}
                          onPlayingChange={handleTrailerPlayingChange}
                        />
                      ) : (
                        <ModalImage
                          src={resolveImg ? resolveImg(item.src) : item.src}
                          alt={`${project.title} screenshot ${item.imageNumber}`}
                          title={project.title}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {totalMedia > 1 && (
                <>
                  <button
                    type="button"
                    className="project-modal-shot-btn prev"
                    onClick={prevMedia}
                    aria-label="Previous media"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    className="project-modal-shot-btn next"
                    onClick={nextMedia}
                    aria-label="Next media"
                  >
                    <ChevronRight size={18} />
                  </button>
                </>
              )}
            </div>

            {totalMedia > 1 && (
              <div className="project-modal-thumbs" aria-label="Project media">
                {mediaItems.map((item, i) => (
                  <button
                    key={item.key}
                    type="button"
                    className={`project-modal-thumb ${i === mediaIdx ? 'active' : ''} ${item.type === 'video' ? 'project-modal-thumb--video' : ''}`}
                    onClick={() => setMediaIdx(i)}
                    aria-label={
                      item.type === 'video'
                        ? `Show trailer${item.trailer?.duration ? ` (${item.trailer.duration})` : ''}`
                        : `Show screenshot ${item.imageNumber}`
                    }
                    aria-current={i === mediaIdx ? 'true' : undefined}
                  >
                    <img
                      src={
                        item.type === 'video'
                          ? resolveImg(item.trailer.poster)
                          : (resolveImg ? resolveImg(item.src) : item.src)
                      }
                      alt=""
                      loading="lazy"
                      aria-hidden="true"
                    />
                    {item.type === 'video' && (
                      <span className="project-modal-thumb-play" aria-hidden="true">
                        <ThumbPlayIcon />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div
            key={currentIndex}
            className="project-modal-scroll"
            tabIndex={0}
            aria-label={`${project.title} details`}
            style={{
              animationDuration: `${CONTENT_DURATION}s`,
              animationTimingFunction: `cubic-bezier(${CONTENT_EASING.join(', ')})`,
            }}
          >
            {project.caseStudy ? (
              <div className="project-case-study">
                {project.proofPoints?.length > 0 && (
                  <div className="project-modal-proof" aria-label="Project impact metrics">
                    {project.proofPoints.map((point) => (
                      <div key={`${point.value}-${point.label}`} className="project-modal-proof-item">
                        <strong>{point.value}</strong>
                        <span>{point.label}</span>
                      </div>
                    ))}
                  </div>
                )}
                {CASE_SECTIONS.map(({ key, number, label }) => (
                  <section key={key} className="project-case-section">
                    <span className="project-case-number" aria-hidden="true">{number}</span>
                    <div className="project-case-body">
                      <h4>{label}</h4>
                      <p>{project.caseStudy[key]}</p>
                    </div>
                  </section>
                ))}

                {project.capabilities?.length > 0 && (
                  <div className="project-capabilities">
                    <h4 className="project-capabilities-title">Capabilities</h4>
                    <ul className="project-capabilities-list">
                      {project.capabilities.map((capability) => (
                        <li key={capability}>{capability}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {project.engineeringNote && (
                  <p className="project-engineering-note">
                    <strong>Engineering note</strong>
                    {project.engineeringNote}
                  </p>
                )}
              </div>
            ) : (
              <p className="project-modal-desc">{project.description}</p>
            )}

            {project.tags?.length > 0 && (
              <div className="project-modal-tags" aria-label="Technologies used">
                {project.tags.map((tag) => (
                  <span key={tag} className="project-tag">{tag}</span>
                ))}
              </div>
            )}
          </div>

          {showFooter && (
            <div className={`project-modal-footer ${project.github ? '' : 'project-modal-footer--no-repo'}`}>
              {showProjectNav && (
                <div className="project-modal-nav">
                  <button
                    type="button"
                    className="project-nav-btn"
                    onClick={goPrevProject}
                    disabled={!hasPrev}
                    aria-label={hasPrev ? `Previous project: ${projects[currentIndex - 1].title}` : 'No previous project'}
                  >
                    <ChevronLeft size={18} />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    className="project-nav-btn"
                    onClick={goNextProject}
                    disabled={!hasNext}
                    aria-label={hasNext ? `Next project: ${projects[currentIndex + 1].title}` : 'No next project'}
                  >
                    <span>Next</span>
                    <ChevronRight size={18} />
                  </button>
                </div>
              )}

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
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ProjectModal;
