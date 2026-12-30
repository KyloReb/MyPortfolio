import React from 'react';
import Skeleton from './Skeleton';
import './Skeletons.css';

export const ProjectsSkeleton = () => (
  <section className="projects-section skeleton-section" aria-hidden="true">
    <div className="projects-container sk-container">
      <Skeleton className="sk-title" />
      <Skeleton className="sk-subtitle" />
      <div className="sk-projects-bento">
        <Skeleton className="sk-projects-lead" />
        <div className="sk-projects-side">
          <Skeleton className="sk-projects-compact" />
          <Skeleton className="sk-projects-compact" />
          <Skeleton className="sk-projects-compact" />
        </div>
      </div>
      <div className="sk-projects-row">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="sk-project-card" />
        ))}
      </div>
    </div>
  </section>
);

export const ExperienceSkeleton = () => (
  <section className="experience-section skeleton-section" aria-hidden="true">
    <div className="experience-container sk-container">
      <Skeleton className="sk-title" />
      <div className="sk-experience-list">
        <Skeleton className="sk-experience-current" />
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="sk-experience-row" />
        ))}
      </div>
    </div>
  </section>
);

export const SkillsSkeleton = () => (
  <section className="skills-section skeleton-section" aria-hidden="true">
    <div className="skills-container sk-container">
      <Skeleton className="sk-title" />
      <div className="sk-skills-tabs">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="sk-skill-tab" />
        ))}
      </div>
      <div className="sk-skills-grid">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="sk-skill-block" />
        ))}
      </div>
    </div>
  </section>
);

const HEATMAP_BARS = [
  18, 32, 12, 52, 28, 40, 16, 62, 24, 36, 48, 20, 30, 58, 14, 42, 26, 34,
  50, 22, 38, 46, 18, 60, 28, 44,
];

export const GitHubContributionsSkeleton = () => (
  <section className="github-section skeleton-section" aria-hidden="true">
    <div className="github-container sk-container">
      <Skeleton className="sk-title" />
      <Skeleton className="sk-subtitle" />
      <div className="sk-github-card">
        <div className="sk-github-head">
          <Skeleton className="sk-github-handle" />
          <Skeleton className="sk-github-btn" />
        </div>
        <div className="sk-github-stats">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i}>
              <Skeleton className="sk-stat-value" />
              <Skeleton className="sk-stat-label" />
            </div>
          ))}
        </div>
        <div className="sk-github-heatmap">
          {HEATMAP_BARS.map((height, i) => (
            <Skeleton key={i} className="sk-github-bar" style={{ height: `${height}%` }} />
          ))}
        </div>
        <Skeleton className="sk-github-legend" />
      </div>
    </div>
  </section>
);

export const AwardsSkeleton = () => (
  <section className="awards-certificates-section skeleton-section" aria-hidden="true">
    <div className="container sk-container">
      <Skeleton className="sk-title" />
      <Skeleton className="sk-subtitle" />
      <div className="sk-awards-controls">
        <div className="sk-awards-filters">
          <Skeleton className="sk-awards-pill" />
          <Skeleton className="sk-awards-pill" />
          <Skeleton className="sk-awards-pill" />
        </div>
        <Skeleton className="sk-awards-pill" />
      </div>
      <Skeleton className="sk-awards-spotlight" />
      <div className="sk-awards-grid">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="sk-award-card" />
        ))}
      </div>
    </div>
  </section>
);

export const ContactSkeleton = () => (
  <section className="contact-section skeleton-section" aria-hidden="true">
    <div className="container sk-container">
      <Skeleton className="sk-title" />
      <div className="sk-contact-grid">
        <div>
          <Skeleton className="sk-contact-heading" />
          <Skeleton className="sk-contact-line" />
          <Skeleton className="sk-contact-line" />
          <Skeleton className="sk-contact-line" />
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="sk-contact-row" />
          ))}
        </div>
        <div className="sk-contact-form">
          <Skeleton className="sk-contact-input" />
          <Skeleton className="sk-contact-input" />
          <Skeleton className="sk-contact-input sk-contact-input--tall" />
          <Skeleton className="sk-contact-button" />
        </div>
      </div>
    </div>
  </section>
);

export const ModalSkeleton = () => (
  <div className="sk-modal-overlay" aria-hidden="true">
    <div className="sk-modal-panel">
      <Skeleton className="sk-modal-media" />
      <div className="sk-modal-lines">
        <Skeleton className="sk-modal-title" />
        <Skeleton className="sk-modal-line sk-modal-line--short" />
        <Skeleton className="sk-modal-line sk-modal-line--long" />
        <Skeleton className="sk-modal-line sk-modal-line--long" />
        <Skeleton className="sk-modal-line sk-modal-line--short" />
      </div>
    </div>
  </div>
);
