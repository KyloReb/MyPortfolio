import React, { useEffect, useRef, useState } from 'react';

const SkillHighlightIcon = ({ src }) => {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return null;
  return (
    <img
      src={src}
      alt=""
      className="skill-highlight-icon"
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
};

const MarqueeGroup = ({ skills, clone = false, groupRef }) => (
  <div
    ref={groupRef}
    className={`skill-highlight-group ${clone ? 'skill-highlight-group--clone' : ''}`.trim()}
    aria-hidden={clone ? 'true' : undefined}
  >
    {skills.map((skill) => (
      <div key={`${clone ? 'clone' : 'item'}-${skill.name}`} className="skill-highlight-item">
        <SkillHighlightIcon src={skill.icon} />
        <span className="skill-highlight-text">{skill.name}</span>
      </div>
    ))}
  </div>
);

const AUTO_SCROLL_SPEED = 28; // px per second

const CoreTechnologiesMarquee = ({ skills }) => {
  const containerRef = useRef(null);
  const primaryGroupRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const group = primaryGroupRef.current;
    if (!container || !group) return undefined;
    if (typeof window.matchMedia !== 'function') return undefined;

    const compactQuery = window.matchMedia('(max-width: 900px)');
    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    let position = container.scrollLeft;
    let rafId = null;
    let resumeTimer = null;
    let lastTime = 0;
    let paused = false;
    let interacting = false;
    let inView = true;
    let pageVisible = !document.hidden;
    let observer = null;

    const canAutoScroll = () => compactQuery.matches && !reduceQuery.matches;

    const getLoopWidth = () => {
      const styles = window.getComputedStyle(container);
      const gap = parseFloat(styles.columnGap || styles.gap) || 0;
      return group.getBoundingClientRect().width + gap;
    };

    const stop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTime = 0;
    };

    const tick = (now) => {
      rafId = null;
      if (!canAutoScroll() || paused || interacting || !inView || !pageVisible) {
        lastTime = 0;
        return;
      }

      if (!lastTime) lastTime = now;
      const delta = Math.min(now - lastTime, 64);
      lastTime = now;

      const loopWidth = getLoopWidth();
      if (loopWidth > container.clientWidth) {
        position += (AUTO_SCROLL_SPEED * delta) / 1000;
        if (position >= loopWidth) position %= loopWidth;
        container.scrollLeft = position;
      } else {
        position = container.scrollLeft;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (
        rafId === null &&
        canAutoScroll() &&
        !paused &&
        !interacting &&
        inView &&
        pageVisible
      ) {
        // Track the fractional position ourselves: some browsers round
        // scrollLeft to whole pixels, which would stall a slow loop.
        position = container.scrollLeft;
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const clearResumeTimer = () => {
      if (resumeTimer !== null) {
        window.clearTimeout(resumeTimer);
        resumeTimer = null;
      }
    };

    const scheduleResume = () => {
      clearResumeTimer();
      resumeTimer = window.setTimeout(() => {
        resumeTimer = null;
        interacting = false;
        start();
      }, 1200);
    };

    const onPointerDown = (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      interacting = true;
      clearResumeTimer();
      stop();
    };

    const onPointerUp = () => {
      if (interacting) scheduleResume();
    };

    const onPointerEnter = (event) => {
      if (event.pointerType !== 'mouse') return;
      paused = true;
      stop();
    };

    const onPointerLeave = (event) => {
      if (event.pointerType !== 'mouse') return;
      paused = false;
      start();
    };

    const onWheel = () => {
      interacting = true;
      stop();
      scheduleResume();
    };

    const onScroll = () => {
      if (Math.abs(container.scrollLeft - position) > 1.5) {
        position = container.scrollLeft;
      }
    };

    const onFocusIn = () => {
      if (container.matches?.(':focus-visible')) {
        paused = true;
        stop();
      }
    };

    const onFocusOut = () => {
      if (paused) {
        paused = false;
        start();
      }
    };

    const onVisibilityChange = () => {
      pageVisible = !document.hidden;
      if (!pageVisible) stop();
      else start();
    };

    const onModeChange = () => {
      if (!canAutoScroll()) {
        stop();
      } else {
        start();
      }
    };

    container.addEventListener('pointerdown', onPointerDown);
    container.addEventListener('pointerup', onPointerUp);
    container.addEventListener('pointercancel', onPointerUp);
    container.addEventListener('pointerenter', onPointerEnter);
    container.addEventListener('pointerleave', onPointerLeave);
    container.addEventListener('wheel', onWheel, { passive: true });
    container.addEventListener('scroll', onScroll, { passive: true });
    container.addEventListener('focusin', onFocusIn);
    container.addEventListener('focusout', onFocusOut);
    document.addEventListener('visibilitychange', onVisibilityChange);
    compactQuery.addEventListener?.('change', onModeChange);
    reduceQuery.addEventListener?.('change', onModeChange);

    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        ([entry]) => {
          inView = entry.isIntersecting;
          if (inView) start();
          else stop();
        },
        { threshold: 0.05 }
      );
      observer.observe(container);
    }

    start();

    return () => {
      stop();
      clearResumeTimer();
      observer?.disconnect();
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('pointercancel', onPointerUp);
      container.removeEventListener('pointerenter', onPointerEnter);
      container.removeEventListener('pointerleave', onPointerLeave);
      container.removeEventListener('wheel', onWheel);
      container.removeEventListener('scroll', onScroll);
      container.removeEventListener('focusin', onFocusIn);
      container.removeEventListener('focusout', onFocusOut);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      compactQuery.removeEventListener?.('change', onModeChange);
      reduceQuery.removeEventListener?.('change', onModeChange);
    };
  }, []);

  return (
    <>
      <h2 className="skills-highlights-title">Core Technologies</h2>
      <div
        ref={containerRef}
        className="skills-highlights-container"
        role="group"
        aria-label="Core technologies"
        tabIndex={0}
      >
        <MarqueeGroup skills={skills} groupRef={primaryGroupRef} />
        <MarqueeGroup skills={skills} clone />
      </div>
    </>
  );
};

export default CoreTechnologiesMarquee;
