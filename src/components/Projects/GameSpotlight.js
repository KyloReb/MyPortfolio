import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { resolveImg, resolveVideo } from './projectsConstants';
import './GameSpotlight.css';

const PlayIcon = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M8 5.4v13.2a1 1 0 0 0 1.52.85l10.4-6.6a1 1 0 0 0 0-1.7L9.52 4.55A1 1 0 0 0 8 5.4Z" />
  </svg>
);

const SpeakerIcon = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M11 5 6 9H3v6h3l5 4V5Z" />
    <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
  </svg>
);

const MutedIcon = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M11 5 6 9H3v6h3l5 4V5Z" />
    <path d="m16 9 5 6M21 9l-5 6" />
  </svg>
);

const GameSpotlight = ({
  project,
  posterSrc,
  onPlay,
  onDetails,
  isModalOpen = false,
}) => {
  const trailer = project.trailer;
  const preview = trailer?.preview;
  const spotlightRef = useRef(null);
  const videoRef = useRef(null);

  const [shouldLoadPreview, setShouldLoadPreview] = useState(false);
  const [previewInView, setPreviewInView] = useState(false);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [previewError, setPreviewError] = useState(false);

  const canAutoplayPreview = useMemo(() => {
    if (!preview || typeof window === 'undefined') return false;
    const reduceMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const connection = navigator.connection;
    const constrained =
      connection?.saveData === true ||
      ['slow-2g', '2g', '3g'].includes(connection?.effectiveType);
    return !reduceMotion && !constrained;
  }, [preview]);

  const showPreviewVideo = Boolean(
    preview && canAutoplayPreview && shouldLoadPreview && !previewError
  );

  // Load the lightweight preview slightly before it enters view, and track visibility for play/pause.
  useEffect(() => {
    if (!preview || !canAutoplayPreview) return undefined;
    if (typeof IntersectionObserver === 'undefined') return undefined;

    const node = spotlightRef.current;
    if (!node) return undefined;

    const loadObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoadPreview(true);
          loadObserver.disconnect();
        }
      },
      { rootMargin: '250px 0px', threshold: 0 }
    );

    const activeObserver = new IntersectionObserver(
      ([entry]) => {
        setPreviewInView(entry.isIntersecting);
      },
      { threshold: 0.35 }
    );

    loadObserver.observe(node);
    activeObserver.observe(node);

    return () => {
      loadObserver.disconnect();
      activeObserver.disconnect();
    };
  }, [preview, canAutoplayPreview]);

  // Play only while visible and no dialog is open; pause otherwise.
  useEffect(() => {
    if (!showPreviewVideo) return;
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;

    if (previewInView && !isModalOpen) {
      const attempt = video.play();
      if (attempt?.catch) {
        attempt.catch(() => {
          setPreviewPlaying(false);
          setPreviewError(true);
        });
      }
    } else {
      video.pause();
    }
  }, [showPreviewVideo, previewInView, isModalOpen]);

  const handlePreviewError = useCallback(() => {
    setPreviewPlaying(false);
    setPreviewError(true);
  }, []);

  if (!trailer) return null;

  const previewLabel = previewPlaying
    ? `Muted preview · ${preview?.duration || '0:08'} loop`
    : (trailer.label || 'Official gameplay trailer');

  return (
    <div className="game-spotlight" ref={spotlightRef} aria-labelledby="game-spotlight-title">
      <div className="game-spotlight-media">
        <img
          className="game-spotlight-poster"
          src={posterSrc}
          alt=""
          loading="lazy"
          decoding="async"
          onError={(event) => {
            if (trailer.posterFallback) {
              const fallback = resolveImg(trailer.posterFallback);
              if (event.currentTarget.src !== fallback) {
                event.currentTarget.src = fallback;
              }
            }
          }}
        />

        {showPreviewVideo && (
          <video
            ref={videoRef}
            className={`game-spotlight-preview-video ${previewPlaying ? 'is-visible' : ''}`}
            muted
            loop
            playsInline
            autoPlay
            preload="auto"
            poster={posterSrc}
            aria-hidden="true"
            tabIndex={-1}
            onPlaying={() => setPreviewPlaying(true)}
            onPause={() => setPreviewPlaying(false)}
            onError={handlePreviewError}
          >
            <source src={resolveVideo(preview.webm)} type="video/webm" />
            <source src={resolveVideo(preview.mp4)} type="video/mp4" />
          </video>
        )}

        <span className="game-spotlight-shade" aria-hidden="true" />

        <button
          type="button"
          className="game-spotlight-overlay"
          onClick={onPlay}
          aria-label={`Play ${project.title} full trailer with sound, ${trailer.duration}`}
        >
          <span className="game-spotlight-top">
            <span className="game-spotlight-badge">Featured game trailer</span>
            <span className="game-spotlight-runtime">{trailer.duration}</span>
          </span>

          {!previewPlaying && (
            <span className="game-spotlight-play" aria-hidden="true">
              <PlayIcon size={26} />
            </span>
          )}

          <span className="game-spotlight-bottom">
            <span className="game-spotlight-caption">{previewLabel}</span>
            {previewPlaying ? (
              <span className="game-spotlight-watch" aria-hidden="true">
                <PlayIcon size={12} />
                Watch full trailer
              </span>
            ) : trailer.hasAudio ? (
              <span className="game-spotlight-sound" aria-hidden="true">
                <SpeakerIcon size={13} />
                Sound on
              </span>
            ) : null}
          </span>

          {!previewPlaying && preview && canAutoplayPreview && !previewError && (
            <span className="game-spotlight-muted-hint" aria-hidden="true">
              <MutedIcon size={12} />
              Preview starts muted
            </span>
          )}
        </button>
      </div>

      <div className="game-spotlight-copy">
        <p className="game-spotlight-kicker">{project.title} · Game spotlight</p>
        <h3 id="game-spotlight-title" className="game-spotlight-title">
          Watch {project.title} in action
        </h3>
        <p className="game-spotlight-desc">{project.description}</p>

        <div className="game-spotlight-meta">
          <span className="game-spotlight-chip">
            <PlayIcon size={11} />
            Gameplay trailer
          </span>
          <span className="game-spotlight-chip">{trailer.duration}</span>
          {trailer.hasAudio && (
            <span className="game-spotlight-chip">
              <SpeakerIcon size={12} />
              Sound on
            </span>
          )}
        </div>

        {project.tags?.length > 0 && (
          <div className="game-spotlight-tags" aria-label="Game technologies">
            {project.tags.map((tag) => (
              <span key={tag} className="game-spotlight-tag">{tag}</span>
            ))}
          </div>
        )}

        <div className="game-spotlight-actions">
          <button type="button" className="game-spotlight-play-btn" onClick={onPlay}>
            <PlayIcon size={16} />
            Play full trailer
          </button>
          <button type="button" className="game-spotlight-details-btn" onClick={onDetails}>
            Project details
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default GameSpotlight;
