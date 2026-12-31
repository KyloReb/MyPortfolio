import React from 'react';
import './TrailerSpotlight.css';

const PlayIcon = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M8 5.4v13.2a1 1 0 0 0 1.52.85l10.4-6.6a1 1 0 0 0 0-1.7L9.52 4.55A1 1 0 0 0 8 5.4Z" />
  </svg>
);

const SpeakerIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M11 5 6 9H3v6h3l5 4V5Z" />
    <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
  </svg>
);

const TrailerSpotlight = ({ project, posterSrc, onPlay, onDetails }) => {
  const trailer = project.trailer;
  if (!trailer) return null;

  return (
    <section className="trailer-spotlight" aria-labelledby="trailer-spotlight-title">
      <div className="trailer-spotlight-media">
        <button
          type="button"
          className="trailer-spotlight-poster"
          onClick={onPlay}
          aria-label={`Play ${project.title} trailer, ${trailer.duration}`}
        >
          <img
            src={posterSrc}
            alt={`${project.title} trailer poster`}
            loading="lazy"
            decoding="async"
            onError={(event) => {
              if (trailer.posterFallback) {
                event.currentTarget.onerror = null;
                event.currentTarget.src = posterSrc.replace(trailer.poster, trailer.posterFallback);
              }
            }}
          />
          <span className="trailer-spotlight-shade" aria-hidden="true" />
          <span className="trailer-spotlight-badge">Featured trailer</span>
          <span className="trailer-spotlight-runtime">{trailer.duration}</span>
          <span className="trailer-spotlight-play" aria-hidden="true">
            <PlayIcon size={26} />
          </span>
          <span className="trailer-spotlight-caption">
            {trailer.label || 'Gameplay trailer'}
          </span>
        </button>
      </div>

      <div className="trailer-spotlight-copy">
        <p className="trailer-spotlight-kicker">{project.title} · Game trailer</p>
        <h3 id="trailer-spotlight-title" className="trailer-spotlight-title">
          Watch {project.title} in action
        </h3>
        <p className="trailer-spotlight-desc">{project.description}</p>

        <div className="trailer-spotlight-meta">
          <span className="trailer-spotlight-chip">
            <PlayIcon size={11} />
            Gameplay trailer
          </span>
          <span className="trailer-spotlight-chip">{trailer.duration}</span>
          {trailer.hasAudio && (
            <span className="trailer-spotlight-chip">
              <SpeakerIcon size={12} />
              Sound on
            </span>
          )}
        </div>

        {project.tags?.length > 0 && (
          <div className="trailer-spotlight-tags" aria-label="Game technologies">
            {project.tags.map((tag) => (
              <span key={tag} className="trailer-spotlight-tag">{tag}</span>
            ))}
          </div>
        )}

        <div className="trailer-spotlight-actions">
          <button type="button" className="trailer-play-btn" onClick={onPlay}>
            <PlayIcon size={16} />
            Play trailer
          </button>
          <button type="button" className="trailer-details-btn" onClick={onDetails}>
            Project details
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </section>
  );
};

export default TrailerSpotlight;
