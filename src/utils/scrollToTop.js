const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

export function animateScrollToTop() {
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const start = window.scrollY;

  if (reduce || start <= 0) {
    window.scrollTo(0, 0);
    return () => {};
  }

  const duration = Math.min(950, Math.max(500, start * 0.14));
  let startTime = null;
  let rafId = null;

  const step = (now) => {
    if (startTime === null) startTime = now;
    const progress = Math.min((now - startTime) / duration, 1);
    const next = Math.round(start * (1 - easeOutCubic(progress)));
    window.scrollTo(0, next);
    if (progress < 1) {
      rafId = requestAnimationFrame(step);
    } else {
      window.scrollTo(0, 0);
      rafId = null;
    }
  };

  rafId = requestAnimationFrame(step);

  return () => {
    if (rafId) cancelAnimationFrame(rafId);
  };
}
