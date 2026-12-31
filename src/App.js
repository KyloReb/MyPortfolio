// App.js
import React, { lazy, Suspense } from 'react';
import './App.css';

// Eager above-the-fold + lightweight chrome
import Navbar from './components/Hero/Navbar';
import Hero from './components/Hero/Hero';
import Footer from './components/Footer/Footer';
import FloatingChat from './components/FloatingChat/FloatingChat';
import BackToTop from './components/shared/BackToTop';
import DeferredSection from './components/shared/DeferredSection';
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
        <DeferredSection id="projects" placeholder={<ProjectsSkeleton />}>
          <Suspense fallback={<ProjectsSkeleton />}>
            <Projects />
          </Suspense>
        </DeferredSection>
        <DeferredSection id="experience" placeholder={<ExperienceSkeleton />}>
          <Suspense fallback={<ExperienceSkeleton />}>
            <WorkExperience />
          </Suspense>
        </DeferredSection>
        <DeferredSection id="skills" placeholder={<SkillsSkeleton />}>
          <Suspense fallback={<SkillsSkeleton />}>
            <Skills />
          </Suspense>
        </DeferredSection>
        <DeferredSection id="github" placeholder={<GitHubContributionsSkeleton />}>
          <Suspense fallback={<GitHubContributionsSkeleton />}>
            <GitHubContributions github={githubContributions} />
          </Suspense>
        </DeferredSection>
        <DeferredSection id="awards-certificates" placeholder={<AwardsSkeleton />}>
          <Suspense fallback={<AwardsSkeleton />}>
            <AwardsCertificates />
          </Suspense>
        </DeferredSection>
        <DeferredSection id="contact" placeholder={<ContactSkeleton />}>
          <Suspense fallback={<ContactSkeleton />}>
            <Contact />
          </Suspense>
        </DeferredSection>
      </main>
      <Footer />
      <FloatingChat />
      <BackToTop />
    </div>
  );
}

export default App;
