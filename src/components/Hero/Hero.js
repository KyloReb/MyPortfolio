import React, { useState, useRef, lazy, Suspense } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useScrollToSection } from '../../hooks/useScrollToSection';
import SmartImage from '../shared/SmartImage';
import DelayedSkeleton from '../shared/DelayedSkeleton';
import { ModalSkeleton } from '../shared/SectionSkeletons';
import CoreTechnologiesMarquee from './CoreTechnologiesMarquee';
import './Hero.css';

const ResumeModal = lazy(() => import('../shared/ResumeModal'));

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

const ContributionStrip = ({ github, onViewActivity }) => {
  const { status, total, allTimeTotal, activeDays, weeks, weeklyCounts, peakWeek } = github;
  const completeWeeks = weeks.filter((week) => week.every(Boolean));
  const sparkWeeks = weeklyCounts.slice(-52);

  return (
    <div
      className="hero-contributions"
      role="group"
      aria-label={
        status === 'success'
          ? `GitHub activity: ${allTimeTotal} all-time contributions, ${total} in the last year across ${activeDays} active days`
          : 'GitHub activity'
      }
    >
      <span className="hero-contrib-label">
        <span className="hero-contrib-label-full">
          GitHub Contributions<span className="hero-contrib-period"> · Last Year</span>
        </span>
        <span className="hero-contrib-label-short">GitHub Activity</span>
      </span>

      {status === 'loading' && (
        <span className="hero-contrib-loading-note">Loading GitHub activity…</span>
      )}
      {status === 'error' && (
        <span className="hero-contrib-error">GitHub activity unavailable right now.</span>
      )}
      {status === 'success' && (
        <div className="hero-contrib-stats">
          <span><strong>{total.toLocaleString()}</strong> last year</span>
          <span><strong>{allTimeTotal.toLocaleString()}</strong> all-time</span>
        </div>
      )}

      {status === 'success' && (
        <div className="hero-contrib-heatmap" aria-hidden="true">
          {completeWeeks.map((week, weekIndex) => (
            <div className="hero-contrib-week" key={weekIndex}>
              {week.map((day) => (
                <span
                  key={day.date}
                  className={`hero-contrib-day level-${day.level ?? 0}`}
                />
              ))}
            </div>
          ))}
        </div>
      )}

      {status === 'success' && (
        <div className="hero-contrib-sparkline" aria-hidden="true">
          {sparkWeeks.map((count, index) => (
            <span
              key={index}
              className={`hero-contrib-bar ${count === peakWeek ? 'is-peak' : ''} ${count === 0 ? 'is-empty' : ''}`}
              style={{ '--bar-h': `${Math.max(8, Math.round((count / peakWeek) * 100))}%` }}
            />
          ))}
        </div>
      )}

      {status === 'loading' && (
        <div className="hero-contrib-skeleton" aria-hidden="true">
          {Array.from({ length: 20 }).map((_, index) => (
            <span key={index} />
          ))}
        </div>
      )}

      <button type="button" className="hero-contrib-link" onClick={onViewActivity}>
        <span className="hero-contrib-link-full">View detailed activity</span>
        <span className="hero-contrib-link-short">Details</span>
        <span aria-hidden="true">→</span>
      </button>
    </div>
  );
};

const Hero = ({ darkMode, toggleDarkMode, githubContributions }) => {
  const scrollToSection = useScrollToSection();
  const [showResume, setShowResume] = useState(false);
  const heroRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const animationProps = reduceMotion ? {} : { initial: 'hidden', animate: 'visible' };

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
      <div className="hero-bg-element hero-bg-1" aria-hidden="true" />
      <div className="hero-bg-element hero-bg-2" aria-hidden="true" />
      <div className="hero-bg-element hero-bg-3" aria-hidden="true" />

      <div className="hero-container">
        <motion.div className="hero-grid" variants={containerVariants} {...animationProps}>
          <div className="hero-copy">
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

            <motion.p className="hero-role" variants={itemVariants}>
              <span className="hero-role-primary">Full-Stack Developer</span>
              <span className="hero-role-sep" aria-hidden="true">·</span>
              <span className="hero-role-secondary">
                .NET / React <span aria-hidden="true">·</span> Fintech &amp; 24/7 Network Operations
              </span>
            </motion.p>

            <motion.p className="hero-intro" variants={itemVariants}>
              I build and maintain production fintech systems at Nationlink/Infoserve Inc. —
              ASP.NET/React.js web apps, workflow automation, and 24/7 ATM/POS/EMV operations.
            </motion.p>

            <motion.div className="hero-actions" variants={itemVariants}>
              <button
                type="button"
                onClick={() => setShowResume(true)}
                className={`resume-chip-button ${darkMode ? 'dark-mode' : ''}`}
                aria-label="View my resume"
              >
                View Resume
              </button>
              <button
                type="button"
                className="hero-secondary-btn"
                onClick={() => scrollToSection('projects')}
              >
                View Projects
              </button>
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
