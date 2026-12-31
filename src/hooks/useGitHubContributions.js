import { useCallback, useEffect, useMemo, useState } from 'react';
import { GITHUB_USERNAME, GITHUB_PROFILE_URL } from '../data/siteConfig';

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const MONTHS_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const WEEKDAYS = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];

const API_BASE = `https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}`;
const CACHE_KEY = 'portfolio-github-contributions-v1';
const CACHE_TTL = 6 * 60 * 60 * 1000;

function isValidContributionsData(data) {
  return Boolean(
    data &&
    data.last &&
    Array.isArray(data.last.contributions) &&
    data.all &&
    Array.isArray(data.all.contributions)
  );
}

function readContributionsCache() {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.timestamp !== 'number' || !isValidContributionsData(parsed.data)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeContributionsCache(data) {
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify({
      timestamp: Date.now(),
      data,
    }));
  } catch {
    // Storage may be unavailable or full; the app still works without caching.
  }
}

function buildWeeks(contributions) {
  if (!contributions.length) return [];
  const weeks = [];
  const first = new Date(`${contributions[0].date}T00:00:00`);
  const offset = first.getDay();
  let week = new Array(offset).fill(null);
  contributions.forEach((day) => {
    week.push(day);
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  });
  if (week.length) {
    while (week.length < 7) week.push(null);
    weeks.push(week);
  }
  return weeks;
}

function computeStreaks(contributions) {
  let longest = 0;
  let current = 0;
  let activeDays = 0;
  contributions.forEach((day) => {
    if (day.count > 0) {
      activeDays += 1;
      current += 1;
      longest = Math.max(longest, current);
    } else {
      current = 0;
    }
  });
  return { longest, activeDays };
}

function getMonthLabels(weeks) {
  const labels = [];
  let lastMonth = -1;
  weeks.forEach((week, index) => {
    const firstDay = week.find(Boolean);
    if (!firstDay) return;
    const month = new Date(`${firstDay.date}T00:00:00`).getMonth();
    if (month !== lastMonth) {
      if (labels.length && index - labels[labels.length - 1].weekIndex < 3) {
        // Replace a cramped first partial-month label (e.g. Dec followed immediately by Jan).
        labels[labels.length - 1] = { weekIndex: index, label: MONTHS[month] };
      } else {
        labels.push({ weekIndex: index, label: MONTHS[month] });
      }
      lastMonth = month;
    }
  });
  return labels;
}

function sumContributions(contributions = []) {
  return contributions.reduce((sum, day) => sum + (Number(day?.count) || 0), 0);
}

function getYearKeys(total) {
  if (!total || typeof total !== 'object') return [];
  return Object.keys(total)
    .filter((key) => /^\d{4}$/.test(key))
    .sort();
}

function getOverallTotal(allPayload) {
  const yearKeys = getYearKeys(allPayload?.total);
  if (yearKeys.length) {
    return yearKeys.reduce((sum, year) => sum + (Number(allPayload.total[year]) || 0), 0);
  }
  return sumContributions(allPayload?.contributions || []);
}

function getFirstContributionYear(allPayload) {
  const yearKeys = getYearKeys(allPayload?.total);
  if (yearKeys.length) return Number(yearKeys[0]);

  const dated = (allPayload?.contributions || [])
    .map((day) => day?.date)
    .filter(Boolean)
    .sort();
  if (!dated.length) return null;
  const year = new Date(`${dated[0]}T00:00:00`).getFullYear();
  return Number.isNaN(year) ? null : year;
}

function buildHalves(days, calendarYear = false) {
  const sorted = [...days]
    .filter(Boolean)
    .sort((a, b) => a.date.localeCompare(b.date));
  if (!sorted.length) return [];

  let firstHalf;
  let secondHalf;
  if (calendarYear) {
    firstHalf = sorted.filter((day) => new Date(`${day.date}T00:00:00`).getMonth() < 6);
    secondHalf = sorted.filter((day) => new Date(`${day.date}T00:00:00`).getMonth() >= 6);
  } else {
    const midpoint = Math.ceil(sorted.length / 2);
    firstHalf = sorted.slice(0, midpoint);
    secondHalf = sorted.slice(midpoint);
  }

  const labels = calendarYear
    ? ['Jan – Jun', 'Jul – Dec']
    : ['Earlier 6 months', 'Recent 6 months'];

  return [firstHalf, secondHalf].map((halfDays, index) => {
    const halfWeeks = buildWeeks(halfDays);
    return {
      label: labels[index],
      weeks: halfWeeks,
      monthLabels: getMonthLabels(halfWeeks),
    };
  });
}

function getContributionHighlights(contributions, weeklyCounts) {
  const monthTotals = new Map();
  const weekdayTotals = new Array(7).fill(0);

  contributions.forEach((day) => {
    if (!day?.date) return;
    const date = new Date(`${day.date}T00:00:00`);
    if (Number.isNaN(date.getTime())) return;
    const count = Number(day.count) || 0;
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    monthTotals.set(monthKey, (monthTotals.get(monthKey) || 0) + count);
    weekdayTotals[date.getDay()] += count;
  });

  let topMonth = null;
  monthTotals.forEach((count, key) => {
    if (!topMonth || count > topMonth.count) {
      topMonth = { key, count };
    }
  });

  let topWeekdayIndex = -1;
  let topWeekdayCount = 0;
  weekdayTotals.forEach((count, index) => {
    if (count > topWeekdayCount) {
      topWeekdayCount = count;
      topWeekdayIndex = index;
    }
  });

  const totalWeeks = weeklyCounts.length;
  const activeWeeks = weeklyCounts.filter((count) => count > 0).length;

  return {
    mostActiveMonth: topMonth && topMonth.count > 0
      ? {
        label: 'Most active month',
        value: `${MONTHS_FULL[Number(topMonth.key.slice(5, 7)) - 1]} ${topMonth.key.slice(0, 4)}`,
        detail: `${topMonth.count.toLocaleString()} contributions`,
      }
      : { label: 'Most active month', value: '—', detail: 'No activity yet' },
    mostActiveWeekday: topWeekdayIndex >= 0 && topWeekdayCount > 0
      ? {
        label: 'Most active weekday',
        value: WEEKDAYS[topWeekdayIndex],
        detail: `${topWeekdayCount.toLocaleString()} contributions`,
      }
      : { label: 'Most active weekday', value: '—', detail: 'No activity yet' },
    activeWeeks: totalWeeks > 0
      ? {
        label: 'Active weeks',
        value: `${activeWeeks} of ${totalWeeks}`,
        detail: 'weeks with activity',
      }
      : { label: 'Active weeks', value: '—', detail: 'No activity yet' },
  };
}

export function useGitHubContributions() {
  const [state, setState] = useState(() => {
    const cached = readContributionsCache();
    if (cached) {
      return { status: 'success', data: cached.data, error: '' };
    }
    return { status: 'loading', data: null, error: '' };
  });
  const [requestKey, setRequestKey] = useState(0);

  const retry = useCallback(() => {
    setRequestKey((key) => key + 1);
  }, []);

  useEffect(() => {
    const cached = readContributionsCache();
    const hasCached = Boolean(cached);
    const fresh = requestKey === 0 &&
      hasCached &&
      (Date.now() - cached.timestamp) < CACHE_TTL;

    if (fresh) return undefined;

    const controller = new AbortController();
    if (!hasCached) {
      setState({ status: 'loading', data: null, error: '' });
    }

    const fetchPayload = (query) => fetch(`${API_BASE}?${query}`, {
      signal: controller.signal,
    }).then((res) => {
      if (!res.ok) throw new Error(`GitHub contributions request failed (${res.status})`);
      return res.json();
    });

    Promise.all([fetchPayload('y=last'), fetchPayload('y=all')])
      .then(([lastData, allData]) => {
        const data = { last: lastData, all: allData };
        if (!isValidContributionsData(data)) {
          throw new Error('Unexpected contributions response');
        }
        writeContributionsCache(data);
        setState({ status: 'success', data, error: '' });
      })
      .catch((error) => {
        if (error.name === 'AbortError') return;
        setState((prev) => {
          if (hasCached) {
            return { status: 'success', data: cached.data, error: '' };
          }
          if (isValidContributionsData(prev.data)) return prev;
          return { status: 'error', data: null, error: error.message };
        });
      });

    return () => controller.abort();
  }, [requestKey]);

  const contributions = state.data?.last?.contributions;
  const allContributions = useMemo(
    () => state.data?.all?.contributions || [],
    [state.data]
  );
  const weeks = useMemo(() => buildWeeks(contributions || []), [contributions]);
  const monthLabels = useMemo(() => getMonthLabels(weeks), [weeks]);
  const streaks = useMemo(() => computeStreaks(contributions || []), [contributions]);
  const weeklyCounts = useMemo(
    () => weeks.map((week) => week.reduce((sum, day) => sum + (day?.count || 0), 0)),
    [weeks]
  );
  const peakWeek = useMemo(() => Math.max(1, ...weeklyCounts), [weeklyCounts]);

  const total = state.data
    ? state.data.last.total?.lastYear ?? sumContributions(contributions || [])
    : 0;
  const allTimeTotal = state.data ? getOverallTotal(state.data.all) : 0;
  const firstContributionYear = state.data ? getFirstContributionYear(state.data.all) : null;
  const highlights = useMemo(
    () => getContributionHighlights(contributions || [], weeklyCounts),
    [contributions, weeklyCounts]
  );
  const halves = useMemo(
    () => buildHalves(contributions || [], false),
    [contributions]
  );

  const availableYears = useMemo(
    () => getYearKeys(state.data?.all?.total)
      .map(Number)
      .sort((a, b) => b - a),
    [state.data]
  );

  const yearActivity = useMemo(() => {
    const grouped = new Map();
    allContributions.forEach((day) => {
      const year = day?.date?.slice(0, 4);
      if (!/^\d{4}$/.test(year)) return;
      if (!grouped.has(year)) grouped.set(year, []);
      grouped.get(year).push(day);
    });

    const result = {};
    grouped.forEach((days, year) => {
      const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
      const yearWeeks = buildWeeks(sorted);
      const yearWeeklyCounts = yearWeeks.map((week) =>
        week.reduce((sum, day) => sum + (day?.count || 0), 0)
      );
      const yearStreaks = computeStreaks(sorted);
      result[year] = {
        total: sumContributions(sorted),
        weeks: yearWeeks,
        monthLabels: getMonthLabels(yearWeeks),
        weeklyCounts: yearWeeklyCounts,
        activeDays: yearStreaks.activeDays,
        longestStreak: yearStreaks.longest,
        highlights: getContributionHighlights(sorted, yearWeeklyCounts),
        halves: buildHalves(sorted, true),
      };
    });
    return result;
  }, [allContributions]);

  return {
    status: state.status,
    error: state.error,
    total,
    allTimeTotal,
    firstContributionYear,
    highlights,
    activeDays: streaks.activeDays,
    longestStreak: streaks.longest,
    weeks,
    weeklyCounts,
    peakWeek,
    monthLabels,
    halves,
    availableYears,
    yearActivity,
    retry,
    profileUrl: GITHUB_PROFILE_URL,
  };
}
