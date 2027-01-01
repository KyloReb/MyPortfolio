import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { experienceData } from '../../data/experienceData';
import SmartImage from '../shared/SmartImage';
import './WorkExperience.css';

function parseTimeline(dateStr) {
  const parts = dateStr.split('–').map(s => s.trim());
  const start = parts[0];
  const end = parts[1] || '';

  const startYear = start.match(/\d{4}/)?.[0] || '';
  const endDisplay = end === 'Present' ? 'Present' : end.match(/\w{3}\s*\d{4}/)?.[0] || end;

  const startDate = new Date(start);
  const endDate = end === 'Present' ? new Date() : new Date(end);

  let duration = '';
  if (!isNaN(startDate.getTime()) && !isNaN(endDate.getTime())) {
    const months = (endDate.getFullYear() - startDate.getFullYear()) * 12
      + (endDate.getMonth() - startDate.getMonth());
    if (months >= 12) {
      const years = Math.floor(months / 12);
      const rem = months % 12;
      duration = rem > 0 ? `${years}yr ${rem}mo` : `${years}yr`;
    } else if (months > 0) {
      duration = `${months}mo${months !== 1 ? 's' : ''}`;
    }
  }

  const startShort = start.replace(/\d{4}/, '').trim();
  const endShort = end === 'Present' ? end : end.replace(/\d{4}/, '').trim();

  return { startYear, endDisplay, startShort, endShort, duration };
}

const MonthBadge = ({ start, end }) => (
  <span className="month-badge">{start} – {end}</span>
);

const ExperienceCard = ({
  experience,
  showYear,
  isExpanded,
  onToggle,
  reduceMotion = false,
  variant = 'main',
  entryVariants,
  detailVariants,
}) => {
  const isCurrent = experience.date.includes('Present');
  const { startYear, endDisplay, startShort, endShort, duration } = parseTimeline(experience.date);
  const detailsId = `experience-details-${experience.id}`;
  const responsibilities = experience.responsibilities || [];
  const projectHighlights = experience.projectHighlights || [];
  const hasStructuredDetails = responsibilities.length > 0 || projectHighlights.length > 0;
  const roleClass = isCurrent ? 'timeline-entry--current' : 'timeline-entry--secondary';
  const variantClass = variant === 'earlier'
    ? 'timeline-entry--earlier'
    : variant === 'recent'
      ? 'timeline-entry--recent'
      : '';

  return (
    <motion.article
      className={`timeline-entry ${roleClass} ${variantClass}`.trim()}
      variants={entryVariants}
    >
      {showYear ? (
        <div className="entry-year-block">
          <span className="entry-year">{startYear}</span>
          <MonthBadge start={startShort || startYear} end={endShort || endDisplay} />
          {duration && <span className="entry-duration">{duration}</span>}
        </div>
      ) : (
        <div className="entry-year-block entry-year-block--empty" aria-hidden="true" />
      )}

      <div className="entry-connector" aria-hidden="true">
        <div className={`connector-dot ${isCurrent ? 'connector-dot--current' : ''}`} />
        <div className="connector-line" />
      </div>

      <div className={`entry-card ${isCurrent ? 'entry-card--current' : ''}`}>
        <div className="card-main">
          <button
            type="button"
            className="card-toggle-button"
            onClick={onToggle}
            aria-expanded={isExpanded}
            aria-controls={detailsId}
          >
            <span className="card-title-group">
              {experience.logo && (
                <SmartImage
                  src={experience.logo}
                  alt=""
                  className="card-logo-smart"
                  imgClassName="card-company-logo"
                  loading="lazy"
                  fallback={<span className="card-logo-fallback" aria-hidden="true" />}
                />
              )}
              <span className="card-title-text">
                {isCurrent && <span className="card-role-eyebrow">Current role</span>}
                <span className="card-role-line">
                  <span className="card-role">{experience.role}</span>
                </span>
                <span className="card-company">{experience.company}</span>
                <span className={`card-date-inline ${isCurrent ? 'card-date-inline--current' : ''}`}>
                  {experience.date}
                </span>
              </span>
            </span>
            <span className="card-toggle-meta">
              <span className="card-toggle-label">
                {isExpanded ? 'Hide details' : 'Details'}
              </span>
              <span className={`card-toggle ${isExpanded ? 'open' : ''}`} aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </span>
            </span>
          </button>

          <div className="card-tags">
            {experience.technologies.map((tech) => (
              <span key={tech} className="card-tag">{tech}</span>
            ))}
          </div>

          <AnimatePresence initial={false}>
            {isExpanded && (
              <motion.div
                id={detailsId}
                className={`card-details ${isCurrent ? 'card-details--current' : ''}`}
                key="details"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.3,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                {hasStructuredDetails ? (
                  <motion.div
                    className={`card-detail-groups ${isCurrent ? 'card-detail-groups--current' : ''}`}
                    variants={detailVariants.container}
                    initial="hidden"
                    animate="visible"
                  >
                    {responsibilities.length > 0 && (
                      <motion.div
                        className="card-detail-group card-detail-group--responsibilities"
                        variants={detailVariants.group}
                      >
                        <h4 className="card-detail-heading">Core responsibilities</h4>
                        <ul className="card-responsibilities">
                          {responsibilities.map((item, idx) => (
                            <motion.li
                              key={`${experience.id}-responsibility-${idx}`}
                              variants={detailVariants.item}
                            >
                              {item}
                            </motion.li>
                          ))}
                        </ul>
                      </motion.div>
                    )}

                    {projectHighlights.length > 0 && (
                      <motion.div
                        className="card-detail-group card-detail-group--projects"
                        variants={detailVariants.group}
                      >
                        <h4 className="card-detail-heading">Key project contributions</h4>
                        <ul className="card-projects">
                          {projectHighlights.map((item, idx) => (
                            <motion.li
                              key={`${experience.id}-${item.project}`}
                              className="card-project-item"
                              variants={detailVariants.item}
                            >
                              <span className="card-project-index" aria-hidden="true">
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              <div className="card-project-body">
                                <div className="card-project-head">
                                  <span className="card-project-name">{item.project}</span>
                                  {item.tech && <span className="card-project-tech">{item.tech}</span>}
                                </div>
                                <p>{item.text}</p>
                                {item.projectId && (
                                  <button
                                    type="button"
                                    className="card-project-link"
                                    onClick={() => {
                                      window.dispatchEvent(new CustomEvent('portfolio:open-project', {
                                        detail: { projectId: item.projectId },
                                      }));
                                    }}
                                    aria-label={`View ${item.project} project details`}
                                  >
                                    View project
                                    <span aria-hidden="true">→</span>
                                  </button>
                                )}
                              </div>
                            </motion.li>
                          ))}
                        </ul>
                      </motion.div>
                    )}
                  </motion.div>
                ) : (
                  <p className="card-description">{experience.description}</p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.article>
  );
};

const getFirstInYearIds = (list) => {
  const seen = new Set();
  const firstIds = new Set();
  list.forEach((exp) => {
    const year = exp.date.match(/\d{4}/)?.[0] || 'unknown';
    if (!seen.has(year)) {
      seen.add(year);
      firstIds.add(exp.id);
    }
  });
  return firstIds;
};

const getYearRange = (list) => {
  const years = list
    .map((exp) => Number(exp.date.match(/\d{4}/)?.[0]))
    .filter((year) => Number.isFinite(year));
  if (!years.length) return { min: null, max: null };
  return { min: Math.min(...years), max: Math.max(...years) };
};

const formatRange = (start, end) => {
  if (start === null || start === undefined) return '';
  if (end === null || end === undefined || start === end) return `${start}`;
  return `${start}–${end}`;
};

const EASE_OUT = [0.16, 1, 0.3, 1];

const WorkExperience = () => {
  const reduceMotion = Boolean(useReducedMotion());
  const firstInYearIds = getFirstInYearIds(experienceData);
  const currentExperience = experienceData.find((exp) => exp.date.includes('Present')) || experienceData[0];
  const otherExperiences = experienceData.filter((exp) => exp.id !== currentExperience?.id);
  const visibleExperiences = currentExperience
    ? [currentExperience, ...otherExperiences.slice(0, 1)]
    : [];
  const earlierExperiences = otherExperiences.slice(1);
  const currentId = currentExperience?.id ?? null;

  const [expandedId, setExpandedId] = useState(currentId);
  const [showEarlier, setShowEarlier] = useState(false);

  const earlierPanelId = 'experience-earlier-panel';
  const overallYears = getYearRange(experienceData);
  const overallRange = formatRange(
    overallYears.min,
    currentExperience ? 'Present' : overallYears.max
  );
  const earlierYears = getYearRange(earlierExperiences);
  const earlierRange = formatRange(earlierYears.min, earlierYears.max);

  const timelineContainer = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: reduceMotion ? 0 : 0.08,
        delayChildren: reduceMotion ? 0 : 0.04,
      },
    },
  };

  const entryVariants = {
    hidden: { opacity: reduceMotion ? 1 : 0, y: reduceMotion ? 0 : 14 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduceMotion ? 0 : 0.5, ease: EASE_OUT },
    },
  };

  const detailVariants = {
    container: {
      hidden: {},
      visible: {
        transition: {
          staggerChildren: reduceMotion ? 0 : 0.045,
          delayChildren: reduceMotion ? 0 : 0.04,
        },
      },
    },
    group: {
      hidden: {},
      visible: {},
    },
    item: {
      hidden: { opacity: reduceMotion ? 1 : 0, y: reduceMotion ? 0 : 8 },
      visible: {
        opacity: 1,
        y: 0,
        transition: { duration: reduceMotion ? 0 : 0.3, ease: EASE_OUT },
      },
    },
  };

  const handleToggleRole = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const handleToggleEarlier = () => {
    if (showEarlier && earlierExperiences.some((exp) => exp.id === expandedId)) {
      setExpandedId(currentId);
    }
    setShowEarlier((prev) => !prev);
  };

  return (
    <section id="experience" className="experience-section" aria-labelledby="experience-heading">
      <div className="experience-container">
        <div className="experience-header">
          <h2 id="experience-heading" className="experience-section-title">Work Experience</h2>
          <p className="experience-summary">
            <span className="experience-summary-dot" aria-hidden="true" />
            {experienceData.length} roles
            {overallRange && (
              <>
                <span aria-hidden="true">·</span>
                {overallRange}
              </>
            )}
          </p>
        </div>

        <div className="experience-timeline">
          <motion.div
            className="timeline-track"
            aria-hidden="true"
            initial={reduceMotion ? false : { scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: reduceMotion ? 0 : 0.7, ease: EASE_OUT }}
          />
          <motion.div
            className="timeline-entries"
            variants={timelineContainer}
            initial={reduceMotion ? false : 'hidden'}
            whileInView="visible"
            viewport={{ once: true, amount: 0.15, margin: '0px 0px -40px 0px' }}
          >
            {visibleExperiences.map((experience) => (
              <ExperienceCard
                key={experience.id}
                experience={experience}
                variant={experience.id === currentId ? 'main' : 'recent'}
                showYear={firstInYearIds.has(experience.id)}
                isExpanded={expandedId === experience.id}
                onToggle={() => handleToggleRole(experience.id)}
                reduceMotion={reduceMotion}
                entryVariants={entryVariants}
                detailVariants={detailVariants}
              />
            ))}
          </motion.div>
        </div>

        {earlierExperiences.length > 0 && (
          <div className={`earlier-experience ${showEarlier ? 'is-open' : ''}`}>
            <button
              type="button"
              className="earlier-summary"
              onClick={handleToggleEarlier}
              aria-expanded={showEarlier}
              aria-controls={earlierPanelId}
            >
              <span className="earlier-summary-label">
                <span className="earlier-summary-title">
                  {showEarlier ? 'Hide earlier experience' : 'Show earlier experience'}
                </span>
                <span className="earlier-summary-sub">
                  {earlierExperiences.length} roles
                  {earlierRange && ` · ${earlierRange}`}
                </span>
              </span>
              <span className="earlier-summary-meta">
                <span className={`earlier-chevron ${showEarlier ? 'open' : ''}`} aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </span>
              </span>
            </button>

            <AnimatePresence initial={false}>
              {showEarlier && (
                <motion.div
                  id={earlierPanelId}
                  className="earlier-panel"
                  key="earlier-panel"
                  role="region"
                  aria-label="Earlier work experience"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.32,
                    ease: EASE_OUT,
                  }}
                >
                  <motion.div
                    className="timeline-entries timeline-entries--earlier"
                    variants={timelineContainer}
                    initial={reduceMotion ? false : 'hidden'}
                    animate="visible"
                  >
                    {earlierExperiences.map((experience) => (
                      <ExperienceCard
                        key={experience.id}
                        experience={experience}
                        showYear={false}
                        variant="earlier"
                        isExpanded={expandedId === experience.id}
                        onToggle={() => handleToggleRole(experience.id)}
                        reduceMotion={reduceMotion}
                        entryVariants={entryVariants}
                        detailVariants={detailVariants}
                      />
                    ))}
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  );
};

export default WorkExperience;
