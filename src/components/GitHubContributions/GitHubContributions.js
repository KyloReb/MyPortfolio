import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GITHUB_USERNAME } from '../../data/siteConfig';
import './GitHubContributions.css';

const GithubIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
  </svg>
);

const PulseIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 12h4l2.2-6 4.1 12L15.5 12H21" />
  </svg>
);

const CalendarIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="5" width="18" height="16" rx="3" />
    <path d="M8 3v4M16 3v4M3 10h18" />
    <path d="M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01" />
  </svg>
);

const FlameIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 22c4 0 7-2.8 7-6.8 0-3.1-1.8-5.3-4.1-7.2-.8 1.6-1.9 2.4-2.7 2.4-.6 0-.9-.4-.9-1.3 0-2.1.9-4.5 1.4-6.6-3.9 1.8-7.7 6.3-7.7 11.6C5 18.9 8.1 22 12 22Z" />
    <path d="M12 18.5c1.7 0 3-1.2 3-2.9 0-1.3-.7-2.4-1.9-3.3-.3.8-.8 1.2-1.2 1.2-.3 0-.5-.2-.5-.7-.9.8-1.4 1.8-1.4 2.8 0 1.7 1.3 2.9 3 2.9Z" />
  </svg>
);

const SunIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);

const TrophyIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M8 4h8v5a4 4 0 0 1-8 0V4Z" />
    <path d="M8 6H5a2 2 0 0 0 2 4h1M16 6h3a2 2 0 0 1-2 4h-1M12 13v4M8.5 21h7M10 17h4" />
  </svg>
);

const ArrowUpRightIcon = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 17 17 7M7 7h10v10" />
  </svg>
);

const ChevronDownIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m6 9 6 6 6-6" />
  </svg>
);

const CheckIcon = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const formatDayDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const formatContributionCount = (count) => {
  const value = Number(count) || 0;
  return `${value.toLocaleString()} contribution${value === 1 ? '' : 's'}`;
};

const AnimatedNumber = ({ value }) => {
  const target = Number(value) || 0;
  const [display, setDisplay] = useState(target);
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    const reduceMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!node || reduceMotion || typeof IntersectionObserver === 'undefined') {
      setDisplay(target);
      return undefined;
    }

    let rafId = null;
    let cancelled = false;
    let started = false;

    const run = () => {
      if (started) return;
      started = true;
      const startTime = performance.now();
      const duration = 650;
      const tick = (now) => {
        if (cancelled) return;
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(Math.round(target * eased));
        if (progress < 1) {
          rafId = window.requestAnimationFrame(tick);
        }
      };
      rafId = window.requestAnimationFrame(tick);
    };

    setDisplay(0);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          run();
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(node);

    return () => {
      cancelled = true;
      observer.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [target]);

  return <span ref={ref}>{display.toLocaleString()}</span>;
};

const GitHubContributions = ({ github }) => {
  const {
    status,
    total,
    allTimeTotal,
    firstContributionYear,
    highlights,
    activeDays,
    longestStreak,
    weeks,
    monthLabels,
    halves = [],
    retry,
    profileUrl,
    availableYears = [],
    yearActivity = {},
  } = github;

  const [hoverDate, setHoverDate] = useState(null);
  const [focusedDate, setFocusedDate] = useState(null);
  const [pinnedDate, setPinnedDate] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ left: 0, top: 0, date: null });
  const [selectedPeriod, setSelectedPeriod] = useState('last');
  const [periodMenuOpen, setPeriodMenuOpen] = useState(false);
  const [activeOptionIndex, setActiveOptionIndex] = useState(0);
  const [isMobileHeatmap, setIsMobileHeatmap] = useState(() => (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(max-width: 767px)').matches
  ));

  const heatmapCardRef = useRef(null);
  const heatmapStageRef = useRef(null);
  const periodMenuRef = useRef(null);
  const periodTriggerRef = useRef(null);
  const periodOptionRefs = useRef([]);

  const selectedYear = selectedPeriod !== 'last' && yearActivity?.[selectedPeriod]
    ? selectedPeriod
    : 'last';
  const yearData = selectedYear !== 'last' ? yearActivity[selectedYear] : null;
  const activeWeeks = yearData?.weeks || weeks;
  const activeMonthLabels = yearData?.monthLabels || monthLabels;
  const activeHighlights = yearData?.highlights || highlights;
  const activeHalves = yearData?.halves || halves;
  const periodTotal = yearData?.total ?? total;
  const periodActiveDays = yearData?.activeDays ?? activeDays;
  const periodLongestStreak = yearData?.longestStreak ?? longestStreak;
  const periodLabel = selectedYear === 'last' ? 'Last 12 months' : selectedYear;

  const periodOptions = useMemo(() => [
    { value: 'last', label: 'Last 12 months', count: total },
    ...availableYears.map((year) => ({
      value: String(year),
      label: String(year),
      count: yearActivity?.[String(year)]?.total ?? 0,
    })),
  ], [availableYears, total, yearActivity]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const mediaQuery = window.matchMedia('(max-width: 767px)');
    const syncLayout = () => setIsMobileHeatmap(mediaQuery.matches);
    syncLayout();
    mediaQuery.addEventListener?.('change', syncLayout);
    return () => mediaQuery.removeEventListener?.('change', syncLayout);
  }, []);

  useEffect(() => {
    setHoverDate(null);
    setFocusedDate(null);
    setPinnedDate(null);
  }, [selectedYear]);

  useEffect(() => {
    if (!periodMenuOpen) return undefined;
    const selectedIndex = Math.max(
      0,
      periodOptions.findIndex((option) => option.value === selectedYear)
    );
    setActiveOptionIndex(selectedIndex);
    const focusTimer = window.setTimeout(() => {
      periodOptionRefs.current[selectedIndex]?.focus();
    }, 0);
    const handlePointerDown = (event) => {
      if (periodMenuRef.current && !periodMenuRef.current.contains(event.target)) {
        setPeriodMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [periodMenuOpen, periodOptions, selectedYear]);

  const choosePeriod = useCallback((value) => {
    setSelectedPeriod(value);
    setPeriodMenuOpen(false);
    window.requestAnimationFrame(() => periodTriggerRef.current?.focus());
  }, []);

  const handlePeriodMenuKeyDown = (event) => {
    const optionCount = periodOptions.length;
    if (!optionCount) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      setPeriodMenuOpen(false);
      periodTriggerRef.current?.focus();
      return;
    }
    if (event.key === 'Tab') {
      setPeriodMenuOpen(false);
      return;
    }

    let nextIndex = activeOptionIndex;
    if (event.key === 'ArrowDown') nextIndex = (activeOptionIndex + 1) % optionCount;
    else if (event.key === 'ArrowUp') nextIndex = (activeOptionIndex - 1 + optionCount) % optionCount;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = optionCount - 1;
    else return;

    event.preventDefault();
    setActiveOptionIndex(nextIndex);
    periodOptionRefs.current[nextIndex]?.focus();
  };

  const days = useMemo(() => activeWeeks.flat().filter(Boolean), [activeWeeks]);
  const daysByDate = useMemo(() => new Map(days.map((day) => [day.date, day])), [days]);
  const latestDay = days[days.length - 1] || null;
  const latestActiveDay = [...days].reverse().find((day) => (Number(day.count) || 0) > 0) || latestDay;

  const tooltipDate = hoverDate || focusedDate || pinnedDate;
  const tooltipDay = tooltipDate ? daysByDate.get(tooltipDate) : null;

  const displayDate = hoverDate || focusedDate || pinnedDate || latestActiveDay?.date;
  const displayDay = displayDate ? daysByDate.get(displayDate) : latestActiveDay;
  const focusTabDate = focusedDate || pinnedDate || latestActiveDay?.date;
  const isPinned = displayDay && pinnedDate === displayDay.date;

  // Keep hover/focus date valid if data reloads or the year changes.
  useEffect(() => {
    if (hoverDate && !daysByDate.has(hoverDate)) setHoverDate(null);
    if (focusedDate && !daysByDate.has(focusedDate)) setFocusedDate(null);
    if (pinnedDate && !daysByDate.has(pinnedDate)) setPinnedDate(null);
  }, [daysByDate, hoverDate, focusedDate, pinnedDate]);

  // Clear a pinned day when clicking outside the heatmap card.
  useEffect(() => {
    if (!pinnedDate) return undefined;
    const handlePointerDown = (event) => {
      if (heatmapCardRef.current && !heatmapCardRef.current.contains(event.target)) {
        setPinnedDate(null);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [pinnedDate]);

  // Position the tooltip under the active day cell.
  useEffect(() => {
    if (!tooltipDate) return undefined;
    const stage = heatmapStageRef.current;
    if (!stage) return undefined;

    const updatePosition = () => {
      const cell = stage.querySelector(`[data-date="${tooltipDate}"]`);
      if (!cell) return;
      const stageRect = stage.getBoundingClientRect();
      const cellRect = cell.getBoundingClientRect();
      const halfTooltip = 94;
      const minLeft = halfTooltip + 4;
      const maxLeft = Math.max(minLeft, stageRect.width - halfTooltip - 4);
      const left = Math.min(Math.max(cellRect.left + cellRect.width / 2 - stageRect.left, minLeft), maxLeft);
      const top = cellRect.bottom - stageRect.top + 8;
      setTooltipPos((prev) => (
        prev.date === tooltipDate && prev.left === left && prev.top === top
          ? prev
          : { left, top, date: tooltipDate }
      ));
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    stage.addEventListener('scroll', updatePosition, { passive: true });
    return () => {
      window.removeEventListener('resize', updatePosition);
      stage.removeEventListener('scroll', updatePosition);
    };
  }, [tooltipDate]);

  const handleDayKeyDown = useCallback((event, date) => {
    const index = days.findIndex((day) => day.date === date);
    if (index < 0) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      setHoverDate(null);
      setFocusedDate(null);
      setPinnedDate(null);
      event.currentTarget.blur();
      return;
    }

    let nextIndex = null;
    switch (event.key) {
      case 'ArrowLeft':
        nextIndex = index - 7;
        break;
      case 'ArrowRight':
        nextIndex = index + 7;
        break;
      case 'ArrowUp':
        nextIndex = index - 1;
        break;
      case 'ArrowDown':
        nextIndex = index + 1;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = days.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    const clamped = Math.min(Math.max(nextIndex, 0), days.length - 1);
    const nextDate = days[clamped].date;
    setFocusedDate(nextDate);
    window.requestAnimationFrame(() => {
      heatmapStageRef.current?.querySelector(`[data-date="${nextDate}"]`)?.focus();
    });
  }, [days]);

  const renderWeeks = (weekList) => weekList.map((week, weekIndex) => (
    <div
      className="github-week"
      key={weekIndex}
      style={{ '--week-index': Math.min(weekIndex, 26) }}
    >
      {week.map((day, dayIndex) =>
        day ? (
          <button
            key={day.date}
            type="button"
            data-date={day.date}
            className={`github-day github-day--button level-${day.level ?? 0} ${pinnedDate === day.date ? 'is-pinned' : ''} ${displayDay?.date === day.date ? 'is-current' : ''}`}
            aria-label={`${formatDayDate(day.date)}: ${formatContributionCount(day.count)}`}
            aria-pressed={pinnedDate === day.date}
            tabIndex={day.date === focusTabDate ? 0 : -1}
            onFocus={() => setFocusedDate(day.date)}
            onBlur={() => setFocusedDate((prev) => (prev === day.date ? null : prev))}
            onPointerEnter={(event) => {
              if (event.pointerType === 'mouse') setHoverDate(day.date);
            }}
            onPointerLeave={(event) => {
              if (event.pointerType === 'mouse') {
                setHoverDate((prev) => (prev === day.date ? null : prev));
              }
            }}
            onClick={() => setPinnedDate((prev) => (prev === day.date ? null : day.date))}
            onKeyDown={(event) => handleDayKeyDown(event, day.date)}
          />
        ) : (
          <span
            key={`empty-${dayIndex}`}
            className="github-day level-0 github-day-empty"
            aria-hidden="true"
          />
        )
      )}
    </div>
  ));

  return (
    <section id="github" className="github-section" aria-labelledby="github-heading">
      <div className="github-container">
        <div className="github-heading-wrap">
          <span className="github-eyebrow">Open source &amp; activity</span>
          <h2 id="github-heading" className="github-section-title">GitHub Contributions</h2>
          <p className="github-subtitle">
            A live look at my open-source and personal project activity.
          </p>
        </div>

        {status === 'loading' && (
          <div className="github-card github-state-card">
            <div className="github-loading" role="status" aria-live="polite">
              <span className="github-loading-label">Loading GitHub contributions…</span>
              <div className="github-skeleton-grid" aria-hidden="true">
                {Array.from({ length: 53 }).map((_, i) => (
                  <span key={i} className="github-skeleton-week" />
                ))}
              </div>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="github-card github-state-card">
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
                  <ArrowUpRightIcon />
                </a>
              </div>
            </div>
          </div>
        )}

        {status === 'success' && (
          <div className="github-dashboard">
            <div className="github-dashboard-header">
              <div className="github-identity">
                <span className="github-avatar" aria-hidden="true">
                  <GithubIcon size={20} />
                </span>
                <div>
                  <p className="github-handle">@{GITHUB_USERNAME}</p>
                  <p className="github-card-copy">
                    Live contribution data from the public GitHub calendar.
                  </p>
                </div>
              </div>
              <a
                className="github-profile-link"
                href={profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="View GitHub profile"
              >
                <span className="github-profile-label-desktop">View GitHub profile</span>
                <span className="github-profile-label-mobile" aria-hidden="true">GitHub</span>
                <ArrowUpRightIcon />
              </a>
            </div>

            <div className="github-stats" aria-label="Contribution statistics">
              <article className="github-stat github-stat--alltime">
                <div className="github-stat-head">
                  <span className="github-stat-icon" aria-hidden="true"><GithubIcon size={18} /></span>
                  <span className="github-stat-tag">All-time</span>
                </div>
                <span className="github-stat-value">
                  <AnimatedNumber value={allTimeTotal} />
                </span>
                <span className="github-stat-label">Contributions</span>
                {firstContributionYear && (
                  <span className="github-stat-meta">Since {firstContributionYear}</span>
                )}
              </article>

              <article className="github-stat">
                <div className="github-stat-head">
                  <span className="github-stat-icon" aria-hidden="true"><PulseIcon /></span>
                </div>
                <span className="github-stat-value">
                  <AnimatedNumber value={periodTotal} />
                </span>
                <span className="github-stat-label">{periodLabel}</span>
                <span className="github-stat-meta">Contributions</span>
              </article>

              <article className="github-stat">
                <div className="github-stat-head">
                  <span className="github-stat-icon" aria-hidden="true"><CalendarIcon /></span>
                </div>
                <span className="github-stat-value">
                  <AnimatedNumber value={periodActiveDays} />
                </span>
                <span className="github-stat-label">Active days</span>
                <span className="github-stat-meta">{periodLabel}</span>
              </article>

              <article className="github-stat">
                <div className="github-stat-head">
                  <span className="github-stat-icon" aria-hidden="true"><FlameIcon /></span>
                </div>
                <span className="github-stat-value">
                  <AnimatedNumber value={periodLongestStreak} />
                </span>
                <span className="github-stat-label">Longest streak</span>
                <span className="github-stat-meta">
                  Days · {selectedYear === 'last' ? 'last 12 months' : selectedYear}
                </span>
              </article>
            </div>

            <div className="github-card github-heatmap-card" ref={heatmapCardRef}>
              <div className="github-panel-head">
                <div>
                  <p className="github-panel-kicker">Daily activity</p>
                  <div className="github-period-menu" ref={periodMenuRef}>
                    <button
                      ref={periodTriggerRef}
                      type="button"
                      className="github-period-trigger"
                      aria-haspopup="listbox"
                      aria-expanded={periodMenuOpen}
                      aria-controls="github-period-listbox"
                      onClick={() => setPeriodMenuOpen((open) => !open)}
                      onKeyDown={(event) => {
                        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                          event.preventDefault();
                          setPeriodMenuOpen(true);
                        } else if (event.key === 'Escape') {
                          setPeriodMenuOpen(false);
                        }
                      }}
                    >
                      <CalendarIcon size={14} />
                      <span>{periodLabel}</span>
                      <span className="github-period-chevron" aria-hidden="true">
                        <ChevronDownIcon size={12} />
                      </span>
                    </button>

                    {periodMenuOpen && (
                      <div
                        id="github-period-listbox"
                        className="github-period-list"
                        role="listbox"
                        aria-label="Contribution period"
                        onKeyDown={handlePeriodMenuKeyDown}
                      >
                        {periodOptions.map((option, index) => {
                          const selected = option.value === selectedYear;
                          return (
                            <button
                              key={option.value}
                              ref={(node) => { periodOptionRefs.current[index] = node; }}
                              type="button"
                              role="option"
                              aria-selected={selected}
                              tabIndex={-1}
                              className={`github-period-option ${selected ? 'is-selected' : ''}`.trim()}
                              onMouseEnter={() => setActiveOptionIndex(index)}
                              onClick={() => choosePeriod(option.value)}
                            >
                              <span className="github-period-option-main">
                                <span className="github-period-option-check" aria-hidden="true">
                                  {selected && <CheckIcon size={14} />}
                                </span>
                                <span>{option.label}</span>
                              </span>
                              <span className="github-period-option-count">{option.count.toLocaleString()}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
                <p className="github-panel-hint">Hover, tap, or use arrow keys</p>
              </div>

              {days.length === 0 ? (
                <p className="github-empty-note">
                  No contributions recorded {selectedYear === 'last' ? 'in the last 12 months' : `in ${selectedYear}`} yet.
                </p>
              ) : (
                <>
                  <div className="github-heatmap-stage" ref={heatmapStageRef}>
                    {isMobileHeatmap ? (
                      <div className="github-heatmap-halves">
                        {activeHalves.map((half) => (
                          <div
                            className="github-heatmap-half"
                            key={half.label}
                            style={{ '--half-weeks': half.weeks.length }}
                          >
                            <div className="github-half-head">
                              <span className="github-half-label">{half.label}</span>
                            </div>
                            <div className="github-heatmap-scroll">
                              <div className="github-heatmap-inner">
                                <div className="github-months github-months--half" aria-hidden="true">
                                  {half.monthLabels.map(({ weekIndex, label }) => (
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
                                  className="github-heatmap github-heatmap--half"
                                  role="group"
                                  aria-label={`Daily contributions for ${half.label}. Use arrow keys to explore days and press Enter to pin a day.`}
                                >
                                  {renderWeeks(half.weeks)}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="github-heatmap-scroll">
                        <div className="github-heatmap-inner">
                          <div className="github-months" aria-hidden="true">
                            {activeMonthLabels.map(({ weekIndex, label }) => (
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
                            role="group"
                            aria-label={`Daily contributions for ${selectedYear === 'last' ? 'the last 12 months' : selectedYear}. Use arrow keys to explore days and press Enter to pin a day.`}
                          >
                            {renderWeeks(activeWeeks)}
                          </div>
                        </div>
                      </div>
                    )}

                    {tooltipDay && (
                      <div
                        className="github-tooltip"
                        style={{ left: `${tooltipPos.left}px`, top: `${tooltipPos.top}px` }}
                        role="presentation"
                      >
                        <span className={`github-day github-tooltip-dot level-${tooltipDay.level ?? 0}`} aria-hidden="true" />
                        <span className="github-tooltip-copy">
                          <span className="github-tooltip-date">{formatDayDate(tooltipDay.date)}</span>
                          <span className="github-tooltip-count">{formatContributionCount(tooltipDay.count)}</span>
                        </span>
                      </div>
                    )}
                  </div>

                  {displayDay && (
                    <div className="github-day-readout" role="status" aria-live="polite">
                      <span className={`github-day github-readout-dot level-${displayDay.level ?? 0}`} aria-hidden="true" />
                      <span className="github-readout-date">{formatDayDate(displayDay.date)}</span>
                      <span className="github-readout-sep" aria-hidden="true">·</span>
                      <strong className="github-readout-count">{formatContributionCount(displayDay.count)}</strong>
                      {isPinned && <span className="github-readout-pin">Pinned</span>}
                    </div>
                  )}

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

            <div className="github-highlights" aria-label="Contribution highlights">
              <span className="github-highlights-label" aria-hidden="true">
                {selectedYear === 'last' ? 'Highlights' : `Highlights · ${selectedYear}`}
              </span>
              {[
                { key: 'month', icon: <SunIcon />, ...activeHighlights.mostActiveMonth },
                { key: 'weekday', icon: <CalendarIcon />, ...activeHighlights.mostActiveWeekday },
                { key: 'weeks', icon: <TrophyIcon />, ...activeHighlights.activeWeeks },
              ].map((highlight) => (
                <article key={highlight.key} className="github-highlight">
                  <span className="github-highlight-icon" aria-hidden="true">{highlight.icon}</span>
                  <div className="github-highlight-copy">
                    <span className="github-highlight-label">{highlight.label}</span>
                    <strong className="github-highlight-value">{highlight.value}</strong>
                    <span className="github-highlight-detail">{highlight.detail}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default GitHubContributions;
