import React from 'react';
import { GITHUB_USERNAME } from '../../data/siteConfig';
import './GitHubContributions.css';

const GitHubContributions = ({ github }) => {
  const {
    status,
    total,
    activeDays,
    longestStreak,
    weeks,
    monthLabels,
    retry,
    profileUrl,
  } = github;

  return (
    <section id="github" className="github-section" aria-labelledby="github-heading">
      <div className="github-container">
        <h2 id="github-heading" className="github-section-title">GitHub Contributions</h2>
        <p className="github-subtitle">
          My open-source and personal project activity over the last year.
        </p>

        <div className="github-card">
          <div className="github-card-header">
            <div>
              <p className="github-handle">@{GITHUB_USERNAME}</p>
              <p className="github-card-copy">Contribution activity from the public GitHub calendar.</p>
            </div>
            <a
              className="github-profile-link"
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View GitHub profile"
            >
              <span className="github-profile-label-desktop">View GitHub profile</span>
              <span className="github-profile-label-mobile" aria-hidden="true">GitHub ↗</span>
            </a>
          </div>

          {status === 'loading' && (
            <div className="github-loading" role="status" aria-live="polite">
              <span className="github-loading-label">Loading GitHub contributions…</span>
              <div className="github-skeleton-grid" aria-hidden="true">
                {Array.from({ length: 53 }).map((_, i) => (
                  <span key={i} className="github-skeleton-week" />
                ))}
              </div>
            </div>
          )}

          {status === 'error' && (
            <div className="github-error" role="alert">
              <p>GitHub contributions could not be loaded right now.</p>
              <div className="github-error-actions">
                <button type="button" className="github-retry" onClick={retry}>
                  Try again
                </button>
                <a
                  className="github-profile-link"
                  href={profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open GitHub profile
                </a>
              </div>
            </div>
          )}

          {status === 'success' && (
            <>
              <div className="github-stats">
                <div className="github-stat">
                  <span className="github-stat-value">{total.toLocaleString()}</span>
                  <span className="github-stat-label">
                    Contributions<span className="github-stat-label-more"> (last year)</span>
                  </span>
                </div>
                <div className="github-stat">
                  <span className="github-stat-value">{activeDays.toLocaleString()}</span>
                  <span className="github-stat-label">Active days</span>
                </div>
                <div className="github-stat">
                  <span className="github-stat-value">{longestStreak.toLocaleString()}</span>
                  <span className="github-stat-label">
                    Longest streak<span className="github-stat-label-more"> (days)</span>
                  </span>
                </div>
              </div>

              <div className="github-heatmap-scroll">
                <div className="github-heatmap-inner">
                  <div className="github-months" aria-hidden="true">
                    {monthLabels.map(({ weekIndex, label }) => (
                      <span
                        key={`${label}-${weekIndex}`}
                        className="github-month"
                        style={{ gridColumnStart: weekIndex + 1 }}
                      >
                        {label}
                      </span>
                    ))}
                  </div>
                  <div
                    className="github-heatmap"
                    role="img"
                    aria-label={`GitHub contribution heatmap for the last year: ${total} contributions across ${activeDays} active days.`}
                  >
                    {weeks.map((week, weekIndex) => (
                      <div className="github-week" key={weekIndex}>
                        {week.map((day, dayIndex) =>
                          day ? (
                            <span
                              key={day.date}
                              className={`github-day level-${day.level ?? 0}`}
                              title={`${day.date}: ${day.count} contribution${day.count === 1 ? '' : 's'}`}
                            />
                          ) : (
                            <span key={`empty-${dayIndex}`} className="github-day level-0 github-day-empty" />
                          )
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="github-legend" aria-hidden="true">
                <span>Less</span>
                {[0, 1, 2, 3, 4].map((level) => (
                  <span key={level} className={`github-day level-${level}`} />
                ))}
                <span>More</span>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};

export default GitHubContributions;
