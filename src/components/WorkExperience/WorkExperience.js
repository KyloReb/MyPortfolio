import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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

const ExperienceCard = ({ experience, index, showYear, defaultExpanded = false }) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const isCurrent = experience.date.includes('Present');
  const { startYear, endDisplay, startShort, endShort, duration } = parseTimeline(experience.date);
  const detailsId = `experience-details-${experience.id}`;
  const responsibilities = experience.responsibilities || [];
  const projectHighlights = experience.projectHighlights || [];

  const toggleExpand = () => setIsExpanded(prev => !prev);

  return (
    <article className={`timeline-entry ${isCurrent ? 'timeline-entry--current' : 'timeline-entry--secondary'}`}>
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
            onClick={toggleExpand}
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
                <span className="card-role-line">
                  <span className="card-role">{experience.role}</span>
                  {isCurrent && <span className="card-current-badge">Current</span>}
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
                className="card-details"
                key="details"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              >
                {(responsibilities.length > 0 || projectHighlights.length > 0) ? (
                  <div className="card-detail-groups">
                    {responsibilities.length > 0 && (
                      <div className="card-detail-group">
                        <h4 className="card-detail-heading">Core responsibilities</h4>
                        <ul className="card-responsibilities">
                          {responsibilities.map((item, idx) => (
                            <li key={`${experience.id}-responsibility-${idx}`}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {projectHighlights.length > 0 && (
                      <div className="card-detail-group">
                        <h4 className="card-detail-heading">Key project contributions</h4>
                        <ul className="card-projects">
                          {projectHighlights.map((item) => (
                            <li key={`${experience.id}-${item.project}`} className="card-project-item">
                              <div className="card-project-head">
                                <span className="card-project-name">{item.project}</span>
                                {item.tech && <span className="card-project-tech">{item.tech}</span>}
                              </div>
                              <p>{item.text}</p>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="card-description">{experience.description}</p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </article>
  );
};

const getFirstInYear = (list) => {
  const seen = new Set();
  const firstIndices = new Set();
  list.forEach((exp, idx) => {
    const year = exp.date.match(/\d{4}/)?.[0] || 'unknown';
    if (!seen.has(year)) {
      seen.add(year);
      firstIndices.add(idx);
    }
  });
  return firstIndices;
};

const WorkExperience = () => {
  const firstInYear = getFirstInYear(experienceData);

  return (
    <section id="experience" className="experience-section" aria-labelledby="experience-heading">
      <div className="experience-container">
        <h2 id="experience-heading" className="experience-section-title">Work Experience</h2>
        <div className="timeline-track" aria-hidden="true" />
        <div className="timeline-entries">
          {experienceData.map((experience, index) => (
            <ExperienceCard
              key={experience.id}
              experience={experience}
              index={index}
              showYear={firstInYear.has(index)}
              defaultExpanded={experience.date.includes('Present')}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default WorkExperience;
