import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { resolveImg, resolveVideo } from './projectsConstants';
import './GameTrailer.css';

const PlayIcon = ({ size = 30 }) => (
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

const ReplayIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <path d="M3 3v5h5" />
  </svg>
);

const OpenIcon = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 17 17 7M7 7h10v10" />
  </svg>
);

const GameTrailer = ({
  trailer,
  title,
  active = true,
  autoPlay = false,
  onPlayingChange,
}) => {
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ended, setEnded] = useState(false);
  const [error, setError] = useState(false);

  const videoRef = useRef(null);
  const autoPlayedRef = useRef(false);
  const playingChangeRef = useRef(onPlayingChange);
  const endedRef = useRef(false);

  useEffect(() => {
    playingChangeRef.current = onPlayingChange;
  }, [onPlayingChange]);

  useEffect(() => {
    endedRef.current = ended;
  }, [ended]);

  const sources = useMemo(() => {
    const isMobileOrConstrained = typeof window !== 'undefined' && (
      (typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 767px)').matches) ||
      navigator.connection?.saveData === true ||
      ['slow-2g', '2g', '3g'].includes(navigator.connection?.effectiveType)
    );
    const variant = isMobileOrConstrained
      ? trailer.sources.mobile
      : trailer.sources.desktop;

    return {
      webm: resolveVideo(variant.webm),
      mp4: resolveVideo(variant.mp4),
      poster: resolveImg(trailer.poster),
      posterFallback: trailer.posterFallback ? resolveImg(trailer.posterFallback) : '',
    };
  }, [trailer]);

  const handlePlayFailure = useCallback((failure) => {
    // Autoplay restrictions and interrupted play attempts should leave the poster ready to click.
    if (failure?.name === 'NotAllowedError' || failure?.name === 'AbortError') {
      setLoading(false);
      setStarted(false);
      setEnded(false);
      playingChangeRef.current?.(false);
      return;
    }
    setError(true);
    setLoading(false);
    setStarted(false);
    playingChangeRef.current?.(false);
  }, []);

  const startPlayback = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    const wasError = error;
    setError(false);
    setEnded(false);
    setLoading(true);
    setStarted(true);
    playingChangeRef.current?.(true);

    if (wasError) {
      video.load();
    }

    const attempt = video.play();
    if (attempt?.catch) {
      attempt.catch(handlePlayFailure);
    }
  }, [error, handlePlayFailure]);

  const handleReplay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    setEnded(false);
    setLoading(true);
    playingChangeRef.current?.(true);
    try {
      video.currentTime = 0;
    } catch {
      // Ignore reset errors and let play continue.
    }
    const attempt = video.play();
    if (attempt?.catch) {
      attempt.catch(handlePlayFailure);
    }
  }, [handlePlayFailure]);

  // Respect explicit auto-play intent only once per mounted trailer.
  useEffect(() => {
    if (!autoPlay || !active || autoPlayedRef.current) return;
    autoPlayedRef.current = true;
    startPlayback();
  }, [autoPlay, active, startPlayback]);

  // Pause and reset when the gallery switches away from the trailer.
  useEffect(() => {
    if (active) return;
    const video = videoRef.current;
    if (video) {
      video.pause();
      try {
        video.currentTime = 0;
      } catch {
        // Ignore media reset errors.
      }
    }
    setStarted(false);
    setLoading(false);
    setEnded(false);
    setError(false);
    playingChangeRef.current?.(false);
  }, [active]);

  useEffect(() => () => {
    const video = videoRef.current;
    if (video) {
      video.pause();
      try {
        video.currentTime = 0;
      } catch {
        // Ignore media reset errors on unmount.
      }
    }
    playingChangeRef.current?.(false);
  }, []);

  if (!trailer) return null;

  return (
    <div className={`game-trailer ${started ? 'is-playing' : ''} ${error ? 'has-error' : ''}`}>
      <video
        ref={videoRef}
        className="game-trailer-video"
        controls={started}
        playsInline
        preload="none"
        poster={sources.poster}
        aria-label={`${title} ${trailer.label || 'gameplay trailer'}`}
        tabIndex={active ? 0 : -1}
        onCanPlay={() => setLoading(false)}
        onPlaying={() => {
          setLoading(false);
          setEnded(false);
          setStarted(true);
        }}
        onWaiting={() => {
          if (started) setLoading(true);
        }}
        onPause={() => {
          setLoading(false);
          if (!endedRef.current) playingChangeRef.current?.(false);
        }}
        onEnded={() => {
          setEnded(true);
          setLoading(false);
          playingChangeRef.current?.(false);
        }}
        onError={handlePlayFailure}
      >
        <source src={sources.webm} type="video/webm" />
        <source src={sources.mp4} type="video/mp4" />
        <p>{trailer.description || `${title} gameplay trailer`}</p>
      </video>

      {!started && !error && (
        <button
          type="button"
          className="game-trailer-poster"
          onClick={startPlayback}
          tabIndex={active ? 0 : -1}
          aria-label={`Play ${title} trailer, ${trailer.duration}`}
        >
          <img
            src={sources.poster}
            alt=""
            loading="eager"
            fetchPriority="high"
            onError={(event) => {
              if (sources.posterFallback && event.currentTarget.src !== sources.posterFallback) {
                event.currentTarget.src = sources.posterFallback;
              }
            }}
          />
          <span className="game-trailer-shade" aria-hidden="true" />
          <span className="game-trailer-top">
            <span className="game-trailer-chip">Official trailer</span>
            <span className="game-trailer-chip game-trailer-chip--time">{trailer.duration}</span>
          </span>
          <span className="game-trailer-play" aria-hidden="true">
            <PlayIcon size={30} />
          </span>
          <span className="game-trailer-bottom">
            <span className="game-trailer-caption">
              {trailer.label || 'Gameplay trailer'}
            </span>
            {trailer.hasAudio && (
              <span className="game-trailer-sound">
                <SpeakerIcon size={14} />
                Sound on
              </span>
            )}
          </span>
        </button>
      )}

      {started && loading && !error && (
        <div className="game-trailer-loading" role="status" aria-live="polite">
          <span className="game-trailer-spinner" aria-hidden="true" />
          <span>Loading trailer…</span>
        </div>
      )}

      {started && ended && !error && (
        <div className="game-trailer-ended">
          <button type="button" className="game-trailer-replay" onClick={handleReplay}>
            <ReplayIcon size={16} />
            Replay trailer
          </button>
        </div>
      )}

      {error && (
        <div className="game-trailer-error" role="alert">
          <span className="game-trailer-error-icon" aria-hidden="true">
            <PlayIcon size={20} />
          </span>
          <p>Trailer could not be played right now.</p>
          <div className="game-trailer-error-actions">
            <button type="button" className="game-trailer-retry" onClick={startPlayback}>
              Try again
            </button>
            <a
              href={sources.mp4}
              target="_blank"
              rel="noopener noreferrer"
              className="game-trailer-open"
            >
              Open trailer
              <OpenIcon size={14} />
            </a>
          </div>
        </div>
      )}
    </div>
  );
};

export default GameTrailer;
