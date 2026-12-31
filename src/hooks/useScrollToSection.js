const SECTION_ORDER = [
  'projects',
  'experience',
  'skills',
  'github',
  'awards-certificates',
  'contact',
];

const HEADER_OFFSET = 76;
const MAX_WAIT_MS = 2500;

const waitForSections = (sectionIds) => new Promise((resolve) => {
  const startedAt = performance.now();

  const check = () => {
    const allReady = sectionIds.every((id) => {
      const element = document.getElementById(id);
      return element && !element.classList.contains('deferred-section-placeholder');
    });

    if (allReady || performance.now() - startedAt >= MAX_WAIT_MS) {
      resolve();
      return;
    }

    window.requestAnimationFrame(check);
  };

  check();
});

export const useScrollToSection = () => {
  const scrollToSection = (sectionId) => {
    if (typeof window === 'undefined') return;

    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const targetIndex = SECTION_ORDER.indexOf(sectionId);

    const performScroll = () => {
      const element = document.getElementById(sectionId);
      if (!element) return;
      const top = element.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
      window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    };

    if (targetIndex < 0) {
      performScroll();
      return;
    }

    // Navigation to a deferred section mounts the target and every earlier
    // deferred section first so placeholder heights cannot shift the scroll
    // destination while the smooth scroll is in progress.
    const requiredSections = SECTION_ORDER.slice(0, targetIndex + 1);
    requiredSections.forEach((id) => {
      window.dispatchEvent(new CustomEvent('portfolio:activate-section', { detail: { id } }));
    });

    waitForSections(requiredSections).then(performScroll);
  };

  return scrollToSection;
};
