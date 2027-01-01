import React, { useState, useRef, useEffect, lazy, Suspense } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useScrollToSection } from '../../hooks/useScrollToSection';
import SmartImage from '../shared/SmartImage';
import DelayedSkeleton from '../shared/DelayedSkeleton';
import { ModalSkeleton } from '../shared/SectionSkeletons';
import CoreTechnologiesMarquee from './CoreTechnologiesMarquee';
import './Hero.css';

const ResumeModal = lazy(() => import('../shared/ResumeModal'));
const HeroScene = lazy(() => import('./HeroScene'));

/** Curated subset of skills shown as highlight chips */
const SKILL_HIGHLIGHTS = [
  { name: 'C#', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/csharp/csharp-original.svg' },
  { name: '.NET', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/dot-net/dot-net-original.svg' },
  { name: 'MSSQL', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/microsoftsqlserver/microsoftsqlserver-plain.svg' },
  { name: 'Blazor', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/blazor/blazor-original.svg' },
  { name: 'React.js', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg' },
  { name: 'Python', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg' },
  { name: 'ASP.NET', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/dotnetcore/dotnetcore-original.svg' },
  { name: 'Unity', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/unity/unity-original.svg' },
  { name: 'Blender', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/blender/blender-original.svg' },
  { name: 'Crystal Reports', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/crystal/crystal-original.svg' },
  { name: 'WinForms', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/windows8/windows8-original.svg' },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: [0.16, 1, 0.3, 1] },
  },
};

const portraitVariants = {
  hidden: { opacity: 0, x: 18, scale: 0.96, filter: 'blur(8px)' },
  visible: {
    opacity: 1,
    x: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: { duration: 0.85, ease: [0.16, 1, 0.3, 1] },
  },
};

const PinIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
    <circle cx="12" cy="10" r="2.6" />
  </svg>
);

const MonitorIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="4" width="18" height="12" rx="2" />
    <path d="M8 20h8M12 16v4" />
  </svg>
);

const ContributionStrip = ({ github, onViewActivity }) => {
  const { status, total, allTimeTotal, activeDays, weeklyCounts, peakWeek } = github;
  const sparkWeeks = weeklyCounts.slice(-28);

  return (
    <div
      className="hero-contributions hero-contributions--compact"
      role="group"
      aria-label={
        status === 'success'
          ? `GitHub activity: ${allTimeTotal} all-time contributions, ${total} in the last year across ${activeDays} active days`
          : 'GitHub activity'
      }
    >
      <div className="hero-contrib-top">
        <span className="hero-contrib-label">GitHub activity</span>
        <button type="button" className="hero-contrib-link" onClick={onViewActivity}>
          View activity
          <span aria-hidden="true">→</span>
        </button>
      </div>

      {status === 'loading' && (
        <span className="hero-contrib-loading-note">Loading GitHub activity…</span>
      )}
      {status === 'error' && (
        <span className="hero-contrib-error">GitHub activity unavailable right now.</span>
      )}
      {status === 'success' && (
        <div className="hero-contrib-body">
          <div className="hero-contrib-stats">
            <span><strong>{total.toLocaleString()}</strong> last year</span>
            <span><strong>{allTimeTotal.toLocaleString()}</strong> all-time</span>
          </div>
          <div className="hero-contrib-sparkline" aria-hidden="true">
            {sparkWeeks.map((count, index) => (
              <span
                key={index}
                className={`hero-contrib-bar ${count === peakWeek ? 'is-peak' : ''} ${count === 0 ? 'is-empty' : ''}`}
                style={{ '--bar-h': `${Math.max(8, Math.round((count / peakWeek) * 100))}%` }}
              />
            ))}
          </div>
        </div>
      )}

      {status === 'loading' && (
        <div className="hero-contrib-skeleton" aria-hidden="true">
          {Array.from({ length: 28 }).map((_, index) => (
            <span key={index} />
          ))}
        </div>
      )}
    </div>
  );
};

const MetricValue = ({ end, prefix = '', suffix = '', reduceMotion }) => {
  const valueRef = useRef(null);
  const [value, setValue] = useState(reduceMotion ? end : 0);

  useEffect(() => {
    if (reduceMotion) {
      setValue(end);
      return undefined;
    }

    if (typeof window.requestAnimationFrame !== 'function') {
      setValue(end);
      return undefined;
    }

    const node = valueRef.current;
    if (!node) return undefined;

    let rafId = null;
    let observer = null;
    let started = false;

    const run = () => {
      if (started) return;
      started = true;
      const duration = 900;
      const startTime = performance.now();

      const step = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setValue(Math.round(end * eased));
        if (progress < 1) {
          rafId = window.requestAnimationFrame(step);
        }
      };

      rafId = window.requestAnimationFrame(step);
    };

    if (typeof IntersectionObserver === 'undefined') {
      run();
    } else {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            run();
            observer?.disconnect();
          }
        },
        { threshold: 0.2 }
      );
      observer.observe(node);
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, [end, reduceMotion]);

  const finalText = `${prefix}${end}${suffix}`;

  return (
    <span className="hero-metric-number">
      <span className="sr-only">{finalText}</span>
      <span className="hero-metric-ghost" aria-hidden="true">{finalText}</span>
      <span ref={valueRef} className="hero-metric-animated" aria-hidden="true">
        {prefix}{value}{suffix}
      </span>
    </span>
  );
};

const Hero = ({ darkMode, toggleDarkMode, githubContributions }) => {
  const scrollToSection = useScrollToSection();
  const [showResume, setShowResume] = useState(false);
  const [showHeroScene, setShowHeroScene] = useState(false);
  const heroRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const animationProps = reduceMotion ? {} : { initial: 'hidden', animate: 'visible' };

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;

    const desktopQuery = window.matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)');
    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let idleId = null;
    let timeoutId = null;
    let scheduled = false;
    let cancelled = false;

    const isConstrained = () => {
      const connection = navigator.connection;
      return connection?.saveData === true ||
        ['slow-2g', '2g', '3g'].includes(connection?.effectiveType);
    };
    const canRender = () => desktopQuery.matches && !reduceQuery.matches && !isConstrained();
    const clearSchedule = () => {
      if (idleId !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (timeoutId !== null) window.clearTimeout(timeoutId);
      idleId = null;
      timeoutId = null;
      scheduled = false;
    };
    const enableScene = () => {
      if (!cancelled) setShowHeroScene(true);
    };
    const scheduleScene = () => {
      if (cancelled || scheduled || !canRender()) return;
      scheduled = true;
      if (typeof window.requestIdleCallback === 'function') {
        idleId = window.requestIdleCallback(() => {
          idleId = null;
          scheduled = false;
          enableScene();
        }, { timeout: 1800 });
      } else {
        timeoutId = window.setTimeout(() => {
          timeoutId = null;
          scheduled = false;
          enableScene();
        }, 900);
      }
    };
    const syncScene = () => {
      if (canRender()) {
        scheduleScene();
      } else {
        clearSchedule();
        setShowHeroScene(false);
      }
    };

    syncScene();
    desktopQuery.addEventListener?.('change', syncScene);
    reduceQuery.addEventListener?.('change', syncScene);

    return () => {
      cancelled = true;
      clearSchedule();
      desktopQuery.removeEventListener?.('change', syncScene);
      reduceQuery.removeEventListener?.('change', syncScene);
    };
  }, []);

  return (
    <section id="home" className="hero-section" ref={heroRef}>
      {/* ---- Theme Toggle ---- */}
      <div className="theme-toggle-container">
        <label className="theme-switch" htmlFor="theme-toggle">
          <input
            type="checkbox"
            id="theme-toggle"
            checked={darkMode}
            onChange={toggleDarkMode}
            role="switch"
            aria-checked={darkMode}
            aria-label="Dark theme"
          />
          <span className="slider" aria-hidden="true">
            <span className="sun">☀️</span>
            <span className="moon">🌙</span>
          </span>
        </label>
      </div>

      {/* ---- Ambient background ---- */}
      <div className="hero-bg-grid" aria-hidden="true" />
      <div className="hero-bg-element hero-bg-1" aria-hidden="true" />
      <div className="hero-bg-element hero-bg-2" aria-hidden="true" />
      <div className="hero-bg-element hero-bg-3" aria-hidden="true" />

      {showHeroScene && (
        <Suspense fallback={null}>
          <HeroScene darkMode={darkMode} />
        </Suspense>
      )}

      <div className="hero-container">
        <motion.div className="hero-grid" variants={containerVariants} {...animationProps}>
          <div className="hero-copy">
            <motion.div className="hero-topline" variants={itemVariants}>
              <p className="hero-eyebrow">
                Full-Stack .NET + React Developer
              </p>
              <span className="hero-status-pill">
                <span className="hero-status-dot" aria-hidden="true" />
                <span className="hero-status-text">
                  Currently at Nationlink <span aria-hidden="true">·</span> Open to full-time roles
                </span>
              </span>
            </motion.div>

            <motion.h1
              className="hero-greeting"
              variants={itemVariants}
              aria-label="Hi, I'm David Rebancos II"
            >
              <span aria-hidden="true" className="hero-greeting-text">
                <span className="hi-text">HI, </span>
                <span className="typed-text">I&apos;m David Rebancos II</span>
              </span>
            </motion.h1>

            <motion.p className="hero-intro" variants={itemVariants}>
              I build <strong>production fintech systems</strong> with .NET and React —
              workflow automation, reporting, and 24/7 ATM/POS/EMV operations at Nationlink.
            </motion.p>

            <motion.div
              className="hero-quick-facts"
              variants={itemVariants}
              aria-label="Location and work preference"
            >
              <span className="hero-quick-fact">
                <PinIcon />
                Philippines
              </span>
              <span className="hero-quick-fact-sep" aria-hidden="true">·</span>
              <span className="hero-quick-fact">
                <MonitorIcon />
                Remote-friendly
              </span>
            </motion.div>

            <motion.div className="hero-actions" variants={itemVariants}>
              <button
                type="button"
                className="hero-primary-btn"
                onClick={() => scrollToSection('projects')}
              >
                View Projects
                <span className="hero-btn-arrow" aria-hidden="true">→</span>
              </button>
              <button
                type="button"
                onClick={() => setShowResume(true)}
                className="hero-secondary-btn"
                aria-label="View my resume"
              >
                View Resume
              </button>
            </motion.div>

            <motion.div
              className="hero-metrics"
              variants={itemVariants}
              role="list"
              aria-label="Career highlights"
            >
              <div className="hero-metric" role="listitem">
                <span className="hero-metric-value">
                  <MetricValue end={2} suffix="+" reduceMotion={Boolean(reduceMotion)} />
                </span>
                <span className="hero-metric-label">Years in production fintech</span>
              </div>
              <div className="hero-metric" role="listitem">
                <span className="hero-metric-value">
                  <MetricValue end={24} suffix="/7" reduceMotion={Boolean(reduceMotion)} />
                </span>
                <span className="hero-metric-label">ATM · POS · EMV operations</span>
              </div>
              <div className="hero-metric" role="listitem">
                <span className="hero-metric-value">
                  <MetricValue end={19} suffix="K+" reduceMotion={Boolean(reduceMotion)} />
                </span>
                <span className="hero-metric-label">Report lines indexed</span>
              </div>
            </motion.div>

            <motion.div className="skills-highlights-section" variants={itemVariants}>
              <CoreTechnologiesMarquee skills={SKILL_HIGHLIGHTS} />
            </motion.div>

            <motion.div className="hero-contrib-wrap" variants={itemVariants}>
              <ContributionStrip
                github={githubContributions}
                onViewActivity={() => scrollToSection('github')}
              />
            </motion.div>
          </div>

          <motion.div className="hero-portrait" variants={portraitVariants}>
            <div className="hero-portrait-halo" aria-hidden="true" />
            <div className="hero-portrait-frame">
              <div className="hero-image-container">
                <SmartImage
                  src={`${process.env.PUBLIC_URL}/assets/images/profile-720.jpg`}
                  sources={[
                    {
                      type: 'image/webp',
                      srcSet: `${process.env.PUBLIC_URL}/assets/images/profile-360.webp 360w, ${process.env.PUBLIC_URL}/assets/images/profile-720.webp 720w`,
                    },
                    {
                      type: 'image/jpeg',
                      srcSet: `${process.env.PUBLIC_URL}/assets/images/profile-360.jpg 360w, ${process.env.PUBLIC_URL}/assets/images/profile-720.jpg 720w`,
                    },
                  ]}
                  sizes="(max-width: 480px) 104px, (max-width: 900px) 118px, 360px"
                  alt="David Rebancos II"
                  className="hero-profile-smart"
                  imgClassName="profile-image"
                  loading="eager"
                  fetchPriority="high"
                />
              </div>
            </div>

            <div className="hero-role-float">
              <div className="hero-role-float-top">
                <img
                  src={`${process.env.PUBLIC_URL}/assets/images/nlkLogo.png`}
                  alt=""
                  className="hero-role-float-logo"
                  loading="lazy"
                  decoding="async"
                />
                <span className="hero-role-float-eyebrow">Current role</span>
              </div>
              <strong className="hero-role-float-title">Digital Network Associate</strong>
              <span className="hero-role-float-company">Nationlink</span>
              <span className="hero-role-float-date">Jul 2024 – Present</span>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* ---- Scroll Indicator ---- */}
      <div className="scroll-indicator">
        <button
          type="button"
          onClick={() => scrollToSection('projects')}
          className="scroll-button"
          aria-label="Scroll to projects"
        >
          <div className="scroll-arrow" aria-hidden="true">↓</div>
          <span className="scroll-text">Scroll for more</span>
        </button>
      </div>

      {/* ---- Resume Modal ---- */}
      {showResume && (
        <Suspense fallback={<DelayedSkeleton><ModalSkeleton /></DelayedSkeleton>}>
          <ResumeModal open={showResume} onClose={() => setShowResume(false)} />
        </Suspense>
      )}
    </section>
  );
};

export default Hero;
