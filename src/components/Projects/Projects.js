import React, { useState, useMemo, useCallback, useEffect, useRef, lazy, Suspense } from 'react';
import { projects, projectFilters } from '../../data/projectsData';
import { GitHubIcon } from './Icons';
import { resolveImg } from './projectsConstants';
import { useScrollToSection } from '../../hooks/useScrollToSection';
import { getBalancedSpans } from '../../utils/balancedGrid';
import GameSpotlight from './GameSpotlight';
import SmartImage from '../shared/SmartImage';
import DelayedSkeleton from '../shared/DelayedSkeleton';
import { ModalSkeleton } from '../shared/SectionSkeletons';
import './Projects.css';

const ProjectModal = lazy(() => import('./ProjectModal'));

const TrailerBadgePlayIcon = () => (
  <svg viewBox="0 0 24 24" width="10" height="10" fill="currentColor" aria-hidden="true">
    <path d="M8 5.4v13.2a1 1 0 0 0 1.52.85l10.4-6.6a1 1 0 0 0 0-1.7L9.52 4.55A1 1 0 0 0 8 5.4Z" />
  </svg>
);

const ProjectImage = ({ src, alt, title }) => {
  const fallback = (
    <div className="project-image-fallback" role="img" aria-label={`${alt} (image coming soon)`}>
      <span className="project-image-fallback-mark" aria-hidden="true">
        {title.split(' ').map((word) => word[0]).join('').slice(0, 3)}
      </span>
      <span className="project-image-fallback-title">{title}</span>
      <span className="project-image-fallback-note">Preview coming soon</span>
    </div>
  );

  return (
    <SmartImage
      src={src}
      alt={alt}
      loading="lazy"
      fallback={fallback}
    />
  );
};

const getStatusClass = (status) => {
  if (status === 'Production · Internal') return 'production';
  if (status === 'Public repo') return 'repo';
  return 'case';
};

const ProjectStatus = ({ status, className = '' }) => {
  if (!status) return null;
  return (
    <span className={`project-status project-status--${getStatusClass(status)} ${className}`.trim()}>
      {status}
    </span>
  );
};

const ProofStrip = ({ points }) => {
  if (!points?.length) return null;
  return (
    <div className="project-proof-strip" aria-label="Project impact metrics">
      {points.map((point) => (
        <div key={`${point.value}-${point.label}`} className="project-proof-cell">
          <strong>{point.value}</strong>
          <span>{point.label}</span>
        </div>
      ))}
    </div>
  );
};

const ProofLine = ({ points }) => {
  if (!points?.length) return null;
  const visible = points.slice(0, 2);
  return (
    <div className="project-proof-line" aria-label="Project impact metrics">
      {visible.map((point, index) => (
        <span key={`${point.value}-${point.label}`} className="project-proof-line-item">
          {index > 0 && <span className="project-proof-line-sep" aria-hidden="true">·</span>}
          <strong>{point.value}</strong>
          <span>{point.label}</span>
        </span>
      ))}
    </div>
  );
};

const SpotlightBackdrop = ({ webpSrc, gifSrc, posterSrc }) => {
  const backdropRef = useRef(null);
  const [canAnimate, setCanAnimate] = useState(false);
  const [showAnimation, setShowAnimation] = useState(false);
  const [animationLoaded, setAnimationLoaded] = useState(false);
  const [animationError, setAnimationError] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const reduceQuery = typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
    const desktopQuery = typeof window.matchMedia === 'function'
      ? window.matchMedia('(min-width: 768px)')
      : null;

    const syncPreference = () => {
      const connection = navigator.connection;
      const constrained =
        connection?.saveData === true ||
        ['slow-2g', '2g', '3g'].includes(connection?.effectiveType);
      const reduceMotion = Boolean(reduceQuery?.matches);
      const isDesktop = desktopQuery ? desktopQuery.matches : true;
      setCanAnimate(Boolean(webpSrc || gifSrc) && isDesktop && !reduceMotion && !constrained);
    };

    syncPreference();
    reduceQuery?.addEventListener?.('change', syncPreference);
    desktopQuery?.addEventListener?.('change', syncPreference);

    return () => {
      reduceQuery?.removeEventListener?.('change', syncPreference);
      desktopQuery?.removeEventListener?.('change', syncPreference);
    };
  }, [webpSrc, gifSrc]);

  useEffect(() => {
    if (!canAnimate) {
      setShowAnimation(false);
      return undefined;
    }

    const node = backdropRef.current;
    if (!node) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      setShowAnimation(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setShowAnimation(entry.isIntersecting),
      { rootMargin: '350px 0px', threshold: 0.01 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [canAnimate]);

  useEffect(() => {
    if (!showAnimation) {
      setAnimationLoaded(false);
      setAnimationError(false);
    }
  }, [showAnimation]);

  const animationActive = canAnimate && showAnimation && !animationError;

  return (
    <div ref={backdropRef} className="game-spotlight-backdrop" aria-hidden="true">
      {!animationLoaded && (
        <img
          className="game-spotlight-bg-poster"
          src={posterSrc}
          alt=""
          loading="lazy"
          decoding="async"
        />
      )}
      {animationActive && (
        <picture className={`game-spotlight-bg-media ${animationLoaded ? 'is-ready' : ''}`}>
          {webpSrc && <source srcSet={webpSrc} type="image/webp" />}
          <img
            src={gifSrc || webpSrc}
            alt=""
            decoding="async"
            onLoad={() => setAnimationLoaded(true)}
            onError={() => setAnimationError(true)}
          />
        </picture>
      )}
      <span className="game-spotlight-bg-shade" />
    </div>
  );
};

const FeaturedLeadCard = ({ project, onOpen }) => {
  const study = project.caseStudy;
  return (
    <article className="featured-lead">
      {project.github && (
        <a
          href={project.github}
          target="_blank"
          rel="noopener noreferrer"
          className="featured-lead-repo"
          aria-label={`View ${project.title} source code on GitHub`}
        >
          <GitHubIcon size={15} />
        </a>
      )}
      <button
        type="button"
        className="featured-lead-media"
        onClick={onOpen}
        aria-label={`View details for ${project.title}`}
      >
        <div className="project-image">
          <ProjectImage
            src={resolveImg(project.image)}
            alt={`${project.title} screenshot`}
            title={project.title}
          />
        </div>
      </button>
      <div className="featured-lead-shade" aria-hidden="true" />
      <div className="featured-lead-content">
        <div className="featured-lead-meta">
          <span className="featured-badge">Featured project</span>
          <ProjectStatus status={project.status} />
        </div>
        <h3 className="featured-lead-title">
          <button type="button" className="featured-title-button" onClick={onOpen}>
            {project.title}
          </button>
        </h3>
        <p className="featured-lead-context">{study?.context || project.description}</p>
        <ProofStrip points={project.proofPoints} />
        <div className="featured-lead-tags">
          {project.tags.slice(0, 4).map((tag) => (
            <span key={tag} className="featured-lead-tag">{tag}</span>
          ))}
        </div>
        <button
          type="button"
          className="featured-lead-cta"
          onClick={onOpen}
          aria-label={`Read more about ${project.title}`}
        >
          Read more
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </article>
  );
};

const FeaturedCompactCard = ({ project, onOpen }) => {
  const study = project.caseStudy;
  return (
    <article className="featured-compact">
      <button
        type="button"
        className="featured-compact-media"
        onClick={onOpen}
        aria-label={`View details for ${project.title}`}
      >
        <div className="project-image">
          <ProjectImage
            src={resolveImg(project.image)}
            alt={`${project.title} screenshot`}
            title={project.title}
          />
        </div>
      </button>

      <div className="featured-compact-body">
        <div className="featured-compact-head">
          <h3 className="featured-compact-title">
            <button type="button" className="featured-title-button" onClick={onOpen}>
              {project.title}
            </button>
          </h3>
          {project.github && (
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              className="featured-compact-repo"
              aria-label={`View ${project.title} source code on GitHub`}
            >
              <GitHubIcon size={15} />
            </a>
          )}
        </div>
        <ProjectStatus status={project.status} className="project-status--compact" />
        <p className="featured-compact-context">{study?.context || project.description}</p>
        <ProofLine points={project.proofPoints} />
        <div className="featured-compact-footer">
          <div className="featured-compact-tags">
            {project.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="project-tag">{tag}</span>
            ))}
          </div>
          <button
            type="button"
            className="featured-compact-cta"
            onClick={onOpen}
            aria-label={`Read more about ${project.title}`}
          >
            Read more
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </article>
  );
};

const Projects = () => {
  const scrollToSection = useScrollToSection();
  const [activeFilter, setActiveFilter] = useState('all');
  const [modalState, setModalState] = useState(null);
  const [activeCompactIndex, setActiveCompactIndex] = useState(0);
  const [activeMoreIndex, setActiveMoreIndex] = useState(0);
  const [isCompactView, setIsCompactView] = useState(() => (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(max-width: 767px)').matches
  ));
  const sideTrackRef = useRef(null);
  const scrollRafRef = useRef(null);
  const moreTrackRef = useRef(null);
  const moreScrollRafRef = useRef(null);

  const featuredProjects = useMemo(() => projects.filter((p) => p.featured), []);
  const moreProjects = useMemo(() => projects.filter((p) => !p.featured), []);
  const leadProject = featuredProjects[0];
  const sideProjects = featuredProjects.slice(1);
  const trailerProject = useMemo(() => moreProjects.find((p) => p.trailer) || null, [moreProjects]);
  const trailerProjectIndex = useMemo(
    () => (trailerProject ? moreProjects.findIndex((p) => p.id === trailerProject.id) : -1),
    [moreProjects, trailerProject]
  );

  const updateActiveCompact = useCallback(() => {
    const track = sideTrackRef.current;
    if (!track) return;

    const cards = Array.from(track.querySelectorAll('.featured-compact'));
    if (!cards.length) return;

    if (track.scrollWidth <= track.clientWidth + 1) {
      setActiveCompactIndex(0);
      return;
    }

    const trackRect = track.getBoundingClientRect();
    const trackCenter = trackRect.left + track.clientWidth / 2;
    let closestIndex = 0;
    let closestDistance = Infinity;

    cards.forEach((card, index) => {
      const cardRect = card.getBoundingClientRect();
      const distance = Math.abs((cardRect.left + cardRect.width / 2) - trackCenter);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });

    setActiveCompactIndex((prev) => (prev === closestIndex ? prev : closestIndex));
  }, []);

  const handleSideScroll = useCallback(() => {
    if (scrollRafRef.current !== null) return;
    scrollRafRef.current = window.requestAnimationFrame(() => {
      scrollRafRef.current = null;
      updateActiveCompact();
    });
  }, [updateActiveCompact]);

  const goToCompactProject = useCallback((index) => {
    const track = sideTrackRef.current;
    const cards = track ? Array.from(track.querySelectorAll('.featured-compact')) : [];
    const card = cards[index];
    if (!track || !card) return;

    const trackRect = track.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    const targetLeft = track.scrollLeft + (cardRect.left - trackRect.left);
    const reduceMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    track.scrollTo({
      left: targetLeft,
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
    setActiveCompactIndex(index);
  }, []);

  const updateActiveMore = useCallback(() => {
    const track = moreTrackRef.current;
    if (!track) return;

    const cards = Array.from(track.querySelectorAll('.project-card'));
    if (!cards.length || track.scrollWidth <= track.clientWidth + 1) {
      setActiveMoreIndex(0);
      return;
    }

    const trackRect = track.getBoundingClientRect();
    const trackCenter = trackRect.left + track.clientWidth / 2;
    let closestIndex = 0;
    let closestDistance = Infinity;

    cards.forEach((card, index) => {
      const cardRect = card.getBoundingClientRect();
      const distance = Math.abs((cardRect.left + cardRect.width / 2) - trackCenter);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });

    setActiveMoreIndex((prev) => (prev === closestIndex ? prev : closestIndex));
  }, []);

  const handleMoreScroll = useCallback(() => {
    if (moreScrollRafRef.current !== null) return;
    moreScrollRafRef.current = window.requestAnimationFrame(() => {
      moreScrollRafRef.current = null;
      updateActiveMore();
    });
  }, [updateActiveMore]);

  const goToMoreProject = useCallback((index) => {
    const track = moreTrackRef.current;
    const cards = track ? Array.from(track.querySelectorAll('.project-card')) : [];
    const card = cards[index];
    if (!track || !card) return;

    const trackRect = track.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    const targetLeft = track.scrollLeft + (cardRect.left - trackRect.left);
    const reduceMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    track.scrollTo({
      left: targetLeft,
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
    setActiveMoreIndex(index);
  }, []);

  useEffect(() => {
    const track = sideTrackRef.current;
    if (!track) return undefined;

    const mediaQuery = typeof window.matchMedia === 'function'
      ? window.matchMedia('(max-width: 767px)')
      : null;

    const syncLayout = () => {
      setIsCompactView(mediaQuery ? mediaQuery.matches : false);
      updateActiveCompact();
    };

    syncLayout();
    track.addEventListener('scroll', handleSideScroll, { passive: true });
    window.addEventListener('resize', syncLayout);
    mediaQuery?.addEventListener?.('change', syncLayout);

    return () => {
      track.removeEventListener('scroll', handleSideScroll);
      window.removeEventListener('resize', syncLayout);
      mediaQuery?.removeEventListener?.('change', syncLayout);
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = null;
      }
    };
  }, [handleSideScroll, updateActiveCompact]);

  const filteredMoreProjects = useMemo(() => {
    if (activeFilter === 'all') return moreProjects;
    const selected = projectFilters.find((f) => f.id === activeFilter);
    if (!selected?.categories) return moreProjects;
    return moreProjects.filter((p) => p.categories.some((c) => selected.categories.includes(c)));
  }, [activeFilter, moreProjects]);

  const moreSpans = useMemo(
    () => getBalancedSpans(filteredMoreProjects.length),
    [filteredMoreProjects.length]
  );

  useEffect(() => {
    const track = moreTrackRef.current;
    if (!track) return undefined;

    const syncLayout = () => updateActiveMore();

    track.scrollLeft = 0;
    setActiveMoreIndex(0);
    updateActiveMore();
    track.addEventListener('scroll', handleMoreScroll, { passive: true });
    window.addEventListener('resize', syncLayout);

    return () => {
      track.removeEventListener('scroll', handleMoreScroll);
      window.removeEventListener('resize', syncLayout);
      if (moreScrollRafRef.current !== null) {
        window.cancelAnimationFrame(moreScrollRafRef.current);
        moreScrollRafRef.current = null;
      }
    };
  }, [activeFilter, filteredMoreProjects.length, handleMoreScroll, updateActiveMore]);

  const filterCounts = useMemo(() => {
    return projectFilters.reduce((counts, filter) => {
      if (filter.id === 'all') {
        counts[filter.id] = moreProjects.length;
      } else {
        counts[filter.id] = moreProjects.filter((p) =>
          p.categories.some((c) => filter.categories.includes(c))
        ).length;
      }
      return counts;
    }, {});
  }, [moreProjects]);

  const CATEGORY_LABELS = {
    web: 'Web',
    api: 'API',
    desktop: 'Desktop',
    mobile: 'Mobile',
    game: 'Game',
    ar: 'AR/3D',
  };
  const getCategoryLabel = (project) =>
    CATEGORY_LABELS[project.categories?.[0]] || 'Project';

  const openModal = useCallback(
    (list, index, options = {}) => setModalState({
      projects: list,
      index,
      autoPlayTrailer: Boolean(options.autoPlayTrailer),
    }),
    []
  );

  useEffect(() => {
    const handleOpenProject = (event) => {
      const projectId = event.detail?.projectId;
      if (!projectId) return;
      const project = projects.find((item) => item.id === projectId);
      if (!project) return;
      const list = project.featured ? featuredProjects : moreProjects;
      const listIndex = list.findIndex((item) => item.id === projectId);
      if (listIndex < 0) return;
      document.getElementById('projects')?.scrollIntoView({ block: 'start' });
      openModal(list, listIndex);
    };
    window.addEventListener('portfolio:open-project', handleOpenProject);
    return () => window.removeEventListener('portfolio:open-project', handleOpenProject);
  }, [featuredProjects, moreProjects, openModal]);

  return (
    <section id="projects" className="projects-section" aria-labelledby="projects-heading">
      <div className="section-atmosphere section-atmosphere--projects" aria-hidden="true" />
      <div className="projects-container">
        <h2 id="projects-heading" className="projects-section-title">My Projects</h2>
        <p className="projects-section-subtitle">
          Selected work across fintech, mobile learning, desktop systems, and web APIs.
        </p>

        {trailerProject && (
          <div className="projects-trailer-shortcut-wrap">
            <button
              type="button"
              className="projects-trailer-shortcut"
              onClick={() => scrollToSection('game-spotlight')}
              aria-label={`Jump to the ${trailerProject.title} game trailer preview`}
            >
              <span className="projects-trailer-shortcut-icon" aria-hidden="true">
                <TrailerBadgePlayIcon />
              </span>
              <span className="projects-trailer-shortcut-copy">
                <span className="projects-trailer-shortcut-label">Watch game trailer</span>
                <span className="projects-trailer-shortcut-meta">
                  {trailerProject.title} · {trailerProject.trailer.preview?.duration || trailerProject.trailer.duration} preview
                </span>
              </span>
              <span className="projects-trailer-shortcut-arrow" aria-hidden="true">↓</span>
            </button>
          </div>
        )}

        <div className="featured-bento" aria-label="Featured case studies">
          {leadProject && (
            <FeaturedLeadCard
              project={leadProject}
              onOpen={() => openModal(featuredProjects, 0)}
            />
          )}
          <div
            ref={sideTrackRef}
            className="featured-bento-side"
            role={isCompactView && sideProjects.length > 1 ? 'region' : undefined}
            aria-label={isCompactView && sideProjects.length > 1 ? 'More featured projects' : undefined}
            tabIndex={isCompactView && sideProjects.length > 1 ? 0 : undefined}
          >
            {sideProjects.map((project, index) => (
              <FeaturedCompactCard
                key={project.id}
                project={project}
                onOpen={() => openModal(featuredProjects, index + 1)}
              />
            ))}
          </div>

          {sideProjects.length > 1 && (
            <div className="featured-carousel-meta">
              <div className="featured-carousel-dots" role="group" aria-label="Featured project slide navigation">
                {sideProjects.map((project, index) => (
                  <button
                    key={project.id}
                    type="button"
                    className={`featured-carousel-dot ${activeCompactIndex === index ? 'active' : ''}`}
                    onClick={() => goToCompactProject(index)}
                    aria-label={`Show ${project.title}`}
                    aria-current={activeCompactIndex === index ? 'true' : undefined}
                  />
                ))}
              </div>
              <span className="featured-carousel-hint" aria-hidden="true">
                Swipe to explore
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14" />
                  <path d="m13 6 6 6-6 6" />
                </svg>
              </span>
            </div>
          )}
        </div>

        <div className="more-projects-header">
          <div className="more-projects-heading">
            <h3 className="more-projects-title">More projects</h3>
            <p className="more-projects-count" aria-live="polite">
              Showing {filteredMoreProjects.length} of {moreProjects.length} projects
            </p>
          </div>
          <div className="projects-filter" role="group" aria-label="Filter more projects by category">
            {projectFilters.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`project-filter-pill ${activeFilter === f.id ? 'active' : ''}`}
                onClick={() => {
                  setActiveFilter(f.id);
                }}
                aria-pressed={activeFilter === f.id}
              >
                <span>{f.label}</span>
                <span className="project-filter-count">{filterCounts[f.id]}</span>
              </button>
            ))}
          </div>
        </div>

        <div
          ref={moreTrackRef}
          className="projects-grid"
          role={isCompactView && filteredMoreProjects.length > 1 ? 'region' : undefined}
          aria-label={isCompactView && filteredMoreProjects.length > 1 ? 'More projects' : undefined}
          tabIndex={isCompactView && filteredMoreProjects.length > 1 ? 0 : undefined}
        >
          {filteredMoreProjects.map((project, indexInList) => {
            const extraTags = Math.max(0, project.tags.length - 3);
            const categoryLabel = getCategoryLabel(project);
            return (
              <article
                key={project.id}
                className="project-card"
                style={{ '--grid-span': moreSpans[indexInList] }}
              >
                <div className="project-image-wrapper">
                  <div className="project-image">
                    <ProjectImage
                      src={resolveImg(project.image)}
                      alt={`${project.title} screenshot`}
                      title={project.title}
                    />
                  </div>

                  <span className="project-category-badge">{categoryLabel}</span>

                  {project.trailer && (
                    <span className="project-trailer-badge">
                      <TrailerBadgePlayIcon />
                      Trailer · {project.trailer.duration}
                    </span>
                  )}

                  {project.github && (
                    <div className="project-image-links">
                      <a
                        href={project.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="project-link-icon"
                        aria-label={`View ${project.title} source code on GitHub`}
                      >
                        <GitHubIcon size={18} />
                      </a>
                    </div>
                  )}

                  <div className="project-image-gradient" aria-hidden="true" />
                </div>

                <div className="project-body">
                  <ProjectStatus status={project.status} className="project-status--compact" />
                  <div className="project-title-row">
                    <h3 className="project-title">{project.title}</h3>
                    {project.github && (
                      <a
                        href={project.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="project-card-repo-inline"
                        aria-label={`View ${project.title} source code on GitHub`}
                      >
                        <GitHubIcon size={15} />
                      </a>
                    )}
                    <span className="project-card-arrow" aria-hidden="true">↗</span>
                  </div>
                  <p className="project-description-text">{project.description}</p>
                  <span className="project-card-readmore" aria-hidden="true">
                    Read more
                    <span>→</span>
                  </span>
                  <div className="project-tags">
                    {project.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className="project-tag">
                        {tag}
                      </span>
                    ))}
                    {extraTags > 0 && (
                      <span className="project-tag project-tag-more">+{extraTags}</span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  className="project-card-hit"
                  onClick={() => openModal(filteredMoreProjects, indexInList)}
                  aria-label={`View details for ${project.title}`}
                />
              </article>
            );
          })}
        </div>

        {filteredMoreProjects.length > 1 && (
          <div className="featured-carousel-meta more-carousel-meta">
            <div className="featured-carousel-dots" role="group" aria-label="More projects slide navigation">
              {filteredMoreProjects.map((project, index) => (
                <button
                  key={project.id}
                  type="button"
                  className={`featured-carousel-dot ${activeMoreIndex === index ? 'active' : ''}`}
                  onClick={() => goToMoreProject(index)}
                  aria-label={`Show ${project.title}`}
                  aria-current={activeMoreIndex === index ? 'true' : undefined}
                />
              ))}
            </div>
            <span className="featured-carousel-hint" aria-hidden="true">
              Swipe to explore
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14" />
                <path d="m13 6 6 6-6 6" />
              </svg>
            </span>
          </div>
        )}

        {filteredMoreProjects.length === 0 && (
          <div className="projects-empty-state">
            <p className="projects-empty">No projects match this category.</p>
            <button
              type="button"
              className="projects-clear-filter"
              onClick={() => setActiveFilter('all')}
            >
              Show all projects
            </button>
          </div>
        )}
      </div>

      {trailerProject && (
        <div id="game-spotlight" className="game-spotlight-band">
          <SpotlightBackdrop
            webpSrc={
              trailerProject.trailer.backgroundAnimation?.webp
                ? resolveImg(trailerProject.trailer.backgroundAnimation.webp)
                : ''
            }
            gifSrc={
              trailerProject.trailer.backgroundAnimation?.gif
                ? resolveImg(trailerProject.trailer.backgroundAnimation.gif)
                : ''
            }
            posterSrc={resolveImg(trailerProject.trailer.poster)}
          />
          <div className="game-spotlight-inner">
            <GameSpotlight
              project={trailerProject}
              posterSrc={resolveImg(trailerProject.trailer.poster)}
              onPlay={() => openModal(moreProjects, trailerProjectIndex, { autoPlayTrailer: true })}
              onDetails={() => openModal(moreProjects, trailerProjectIndex)}
              isModalOpen={Boolean(modalState)}
            />
          </div>
        </div>
      )}

      {modalState && (
        <Suspense fallback={<DelayedSkeleton><ModalSkeleton /></DelayedSkeleton>}>
          <ProjectModal
            projects={modalState.projects}
            currentIndex={modalState.index}
            autoPlayTrailer={modalState.autoPlayTrailer}
            onClose={() => setModalState(null)}
            onNavigate={(idx) => setModalState((prev) => (
              prev ? { ...prev, index: idx, autoPlayTrailer: false } : prev
            ))}
            resolveImg={resolveImg}
          />
        </Suspense>
      )}
    </section>
  );
};

export default Projects;
