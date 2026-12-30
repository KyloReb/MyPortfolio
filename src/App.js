// App.js
import React from 'react';
import './App.css';

// Components
import Navbar from './components/Hero/Navbar';
import Hero from './components/Hero/Hero';
import Skills from './components/Skills/Skills';
import Projects from './components/Projects/Projects';
import WorkExperience from './components/WorkExperience/WorkExperience';
import GitHubContributions from './components/GitHubContributions/GitHubContributions';
import AwardsCertificates from './components/AwardsCertificates/AwardsCertificates';
import Contact from './components/Contact/Contact';
import Footer from './components/Footer/Footer';
import FloatingChat from './components/FloatingChat/FloatingChat';
import BackToTop from './components/shared/BackToTop';

// Hooks
import { useDarkMode } from './hooks/useDarkMode';
import { useGitHubContributions } from './hooks/useGitHubContributions';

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
        <Hero darkMode={darkMode} toggleDarkMode={toggleDarkMode} githubContributions={githubContributions} />
        <Projects />
        <WorkExperience />
        <Skills />
        <GitHubContributions github={githubContributions} />
        <AwardsCertificates />
        <Contact />
      </main>
      <Footer />
      <FloatingChat />
      <BackToTop />
    </div>
  );
}

export default App;
