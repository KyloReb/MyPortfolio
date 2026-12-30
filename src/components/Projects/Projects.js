import React, { useState, useMemo, useCallback, lazy, Suspense } from 'react';
import { projects, projectFilters } from '../../data/projectsData';
import { GitHubIcon } from './Icons';
import { resolveImg } from './projectsConstants';
import SmartImage from '../shared/SmartImage';
import DelayedSkeleton from '../shared/DelayedSkeleton';
import { ModalSkeleton } from '../shared/SectionSkeletons';
import './Projects.css';

const ProjectModal = lazy(() => import('./ProjectModal'));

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

const FeaturedLeadCard = ({ project, onOpen }) => {
  const study = project.caseStudy;
  return (
    <article className="featured-lead">
      <button
        type="button"
        className="featured-lead-media"
        onClick={onOpen}
        aria-label={`Read case study for ${project.title}`}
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
          {project.github && (
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              className="featured-repo-link"
              aria-label={`View ${project.title} source code on GitHub`}
            >
              <GitHubIcon size={16} />
              View code
            </a>
          )}
        </div>
        <h3 className="featured-lead-title">
          <button type="button" className="featured-title-button" onClick={onOpen}>
            {project.title}
          </button>
        </h3>
        <p className="featured-lead-context">{study?.context || project.description}</p>
        <div className="featured-lead-tags">
          {project.tags.slice(0, 4).map((tag) => (
            <span key={tag} className="featured-lead-tag">{tag}</span>
          ))}
        </div>
        <button
          type="button"
          className="featured-lead-cta"
          onClick={onOpen}
          aria-label={`Read case study for ${project.title}`}
        >
          Read case study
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
        aria-label={`Read case study for ${project.title}`}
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
        <p className="featured-compact-context">{study?.context || project.description}</p>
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
            aria-label={`Read case study for ${project.title}`}
          >
            Case study
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </article>
  );
};

const Projects = () => {
  const [activeFilter, setActiveFilter] = useState('all');
  const [showAllMore, setShowAllMore] = useState(false);
  const [modalState, setModalState] = useState(null);

  const featuredProjects = useMemo(() => projects.filter((p) => p.featured), []);
  const moreProjects = useMemo(() => projects.filter((p) => !p.featured), []);
  const leadProject = featuredProjects[0];
  const sideProjects = featuredProjects.slice(1);

  const filteredMoreProjects = useMemo(() => {
    if (activeFilter === 'all') return moreProjects;
    const selected = projectFilters.find((f) => f.id === activeFilter);
    if (!selected?.categories) return moreProjects;
    return moreProjects.filter((p) => p.categories.some((c) => selected.categories.includes(c)));
  }, [activeFilter, moreProjects]);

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

  const openModal = useCallback((list, index) => setModalState({ projects: list, index }), []);

  return (
    <section id="projects" className="projects-section" aria-labelledby="projects-heading">
      <div className="projects-container">
        <h2 id="projects-heading" className="projects-section-title">My Projects</h2>
        <p className="projects-section-subtitle">
          Selected work across fintech, mobile learning, desktop systems, and web APIs.
        </p>

        <div className="featured-bento" aria-label="Featured case studies">
          {leadProject && (
            <FeaturedLeadCard
              project={leadProject}
              onOpen={() => openModal(featuredProjects, 0)}
            />
          )}
          <div className="featured-bento-side">
            {sideProjects.map((project, index) => (
              <FeaturedCompactCard
                key={project.id}
                project={project}
                onOpen={() => openModal(featuredProjects, index + 1)}
              />
            ))}
          </div>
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
                  setShowAllMore(false);
                }}
                aria-pressed={activeFilter === f.id}
              >
                <span>{f.label}</span>
                <span className="project-filter-count">{filterCounts[f.id]}</span>
              </button>
            ))}
          </div>
        </div>

        <div className={`projects-grid ${showAllMore ? '' : 'projects-grid--collapsed'}`}>
          {filteredMoreProjects.map((project) => {
            const indexInList = filteredMoreProjects.indexOf(project);
            const extraTags = Math.max(0, project.tags.length - 3);
            const categoryLabel = getCategoryLabel(project);
            return (
              <article key={project.id} className="project-card">
                <div className="project-image-wrapper">
                  <div className="project-image">
                    <ProjectImage
                      src={resolveImg(project.image)}
                      alt={`${project.title} screenshot`}
                      title={project.title}
                    />
                  </div>

                  <span className="project-category-badge">{categoryLabel}</span>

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
                  <div className="project-title-row">
                    <h3 className="project-title">{project.title}</h3>
                    <span className="project-card-arrow" aria-hidden="true">↗</span>
                  </div>
                  <p className="project-description-text">{project.description}</p>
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

        {filteredMoreProjects.length > 4 && (
          <button
            type="button"
            className="projects-show-more"
            onClick={() => setShowAllMore((prev) => !prev)}
            aria-expanded={showAllMore}
          >
            {showAllMore
              ? 'Show fewer projects'
              : `Show all ${filteredMoreProjects.length} projects`}
          </button>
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

      {modalState && (
        <Suspense fallback={<DelayedSkeleton><ModalSkeleton /></DelayedSkeleton>}>
          <ProjectModal
            projects={modalState.projects}
            currentIndex={modalState.index}
            onClose={() => setModalState(null)}
            onNavigate={(idx) => setModalState((prev) => (prev ? { ...prev, index: idx } : prev))}
            resolveImg={resolveImg}
          />
        </Suspense>
      )}
    </section>
  );
};

export default Projects;
