// App.js
import React, { lazy, Suspense } from 'react';
import './App.css';

// Eager above-the-fold + lightweight chrome
import Navbar from './components/Hero/Navbar';
import Hero from './components/Hero/Hero';
import Footer from './components/Footer/Footer';
import FloatingChat from './components/FloatingChat/FloatingChat';
import BackToTop from './components/shared/BackToTop';
import DelayedSkeleton from './components/shared/DelayedSkeleton';
import {
  ProjectsSkeleton,
  ExperienceSkeleton,
  SkillsSkeleton,
  GitHubContributionsSkeleton,
  AwardsSkeleton,
  ContactSkeleton,
} from './components/shared/SectionSkeletons';

// Hooks
import { useDarkMode } from './hooks/useDarkMode';
import { useGitHubContributions } from './hooks/useGitHubContributions';

// Lazy below-the-fold sections
const Projects = lazy(() => import('./components/Projects/Projects'));
const WorkExperience = lazy(() => import('./components/WorkExperience/WorkExperience'));
const Skills = lazy(() => import('./components/Skills/Skills'));
const GitHubContributions = lazy(() => import('./components/GitHubContributions/GitHubContributions'));
const AwardsCertificates = lazy(() => import('./components/AwardsCertificates/AwardsCertificates'));
const Contact = lazy(() => import('./components/Contact/Contact'));

function App() {
  const { darkMode, toggleDarkMode } = useDarkMode();
  const githubContributions = useGitHubContributions();

  return (
    <div className={`App ${darkMode ? 'dark-mode' : ''}`}>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <header className="site-header">
        <Navbar darkMode={darkMode} />
      </header>
      <main id="main-content">
        <Hero
          darkMode={darkMode}
          toggleDarkMode={toggleDarkMode}
          githubContributions={githubContributions}
        />
        <Suspense fallback={<DelayedSkeleton><ProjectsSkeleton /></DelayedSkeleton>}>
          <Projects />
        </Suspense>
        <Suspense fallback={<DelayedSkeleton><ExperienceSkeleton /></DelayedSkeleton>}>
          <WorkExperience />
        </Suspense>
        <Suspense fallback={<DelayedSkeleton><SkillsSkeleton /></DelayedSkeleton>}>
          <Skills />
        </Suspense>
        <Suspense fallback={<DelayedSkeleton><GitHubContributionsSkeleton /></DelayedSkeleton>}>
          <GitHubContributions github={githubContributions} />
        </Suspense>
        <Suspense fallback={<DelayedSkeleton><AwardsSkeleton /></DelayedSkeleton>}>
          <AwardsCertificates />
        </Suspense>
        <Suspense fallback={<DelayedSkeleton><ContactSkeleton /></DelayedSkeleton>}>
          <Contact />
        </Suspense>
      </main>
      <Footer />
      <FloatingChat />
      <BackToTop />
    </div>
  );
}

export default App;
