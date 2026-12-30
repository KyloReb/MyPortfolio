import { useCallback, useEffect, useMemo, useState } from 'react';
import { GITHUB_USERNAME, GITHUB_PROFILE_URL } from '../data/siteConfig';

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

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
      labels.push({ weekIndex: index, label: MONTHS[month] });
      lastMonth = month;
    }
  });
  return labels;
}

export function useGitHubContributions() {
  const [state, setState] = useState({ status: 'loading', data: null, error: '' });
  const [requestKey, setRequestKey] = useState(0);

  const retry = useCallback(() => {
    setRequestKey((key) => key + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading', data: null, error: '' });

    fetch(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=last`, {
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error(`GitHub contributions request failed (${res.status})`);
        return res.json();
      })
      .then((data) => {
        if (!data || !Array.isArray(data.contributions)) {
          throw new Error('Unexpected contributions response');
        }
        setState({ status: 'success', data, error: '' });
      })
      .catch((error) => {
        if (error.name === 'AbortError') return;
        setState({ status: 'error', data: null, error: error.message });
      });

    return () => controller.abort();
  }, [requestKey]);

  const contributions = state.data?.contributions;
  const weeks = useMemo(() => buildWeeks(contributions || []), [contributions]);
  const monthLabels = useMemo(() => getMonthLabels(weeks), [weeks]);
  const streaks = useMemo(() => computeStreaks(contributions || []), [contributions]);
  const weeklyCounts = useMemo(
    () => weeks.map((week) => week.reduce((sum, day) => sum + (day?.count || 0), 0)),
    [weeks]
  );
  const peakWeek = useMemo(() => Math.max(1, ...weeklyCounts), [weeklyCounts]);
  const total = state.data
    ? state.data.total?.lastYear ?? contributions.reduce((sum, day) => sum + day.count, 0)
    : 0;

  return {
    status: state.status,
    error: state.error,
    total,
    activeDays: streaks.activeDays,
    longestStreak: streaks.longest,
    weeks,
    weeklyCounts,
    peakWeek,
    monthLabels,
    retry,
    profileUrl: GITHUB_PROFILE_URL,
  };
}
