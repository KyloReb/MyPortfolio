import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useScrollToSection } from '../../hooks/useScrollToSection';
import { EMAIL, RESUME_URL } from '../../data/siteConfig';
import { socialLinks } from '../../data/socialLinks';
import './Navbar.css';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'projects', label: 'Projects', icon: 'projects' },
  { id: 'experience', label: 'Experience', icon: 'experience' },
  { id: 'skills', label: 'Skills', icon: 'skills' },
  { id: 'awards-certificates', label: 'Awards', icon: 'awards' },
  { id: 'contact', label: 'Contact', icon: 'contact' },
];

const iconProps = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

const NavIcon = ({ name }) => {
  switch (name) {
    case 'home':
      return <svg {...iconProps}><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /></svg>;
    case 'projects':
      return <svg {...iconProps}><path d="m8 9-4 3 4 3" /><path d="m16 9 4 3-4 3" /><path d="m13.5 5-3 14" /></svg>;
    case 'experience':
      return <svg {...iconProps}><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M3 12h18" /></svg>;
    case 'skills':
      return <svg {...iconProps}><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 13 9 5 9-5" /></svg>;
    case 'awards':
      return <svg {...iconProps}><circle cx="12" cy="9" r="5" /><path d="m8.5 13.5-1.5 7 5-2.5 5 2.5-1.5-7" /></svg>;
    case 'contact':
      return <svg {...iconProps}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>;
    default:
      return null;
  }
};

const ChevronRight = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m9 6 6 6-6 6" />
  </svg>
);

const GithubIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 19c-4.5 1.5-4.5-2.5-6-3m12 6v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V22" />
  </svg>
);

const LinkedInIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6Z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

const ResumeIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
    <path d="M14 3v5h5M9 13h6M9 17h4" />
  </svg>
);

const Navbar = ({ darkMode }) => {
  const scrollToSection = useScrollToSection();
  const [isMobile, setIsMobile] = useState(() => (typeof window !== 'undefined' ? window.innerWidth <= 860 : false));
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  const [isTucked, setIsTucked] = useState(false);
  const reduceMotion = useReducedMotion();
  const navRef = useRef(null);
  const menuRef = useRef(null);
  const menuButtonRef = useRef(null);
  const lastScrollYRef = useRef(0);

  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth <= 860);
      if (window.innerWidth > 860) setIsMenuOpen(false);
    };
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Tuck the nav away while scrolling down through content; reveal on scroll up or focus.
  useEffect(() => {
    lastScrollYRef.current = window.scrollY;

    const onScroll = () => {
      const y = Math.max(0, window.scrollY);
      const delta = y - lastScrollYRef.current;
      lastScrollYRef.current = y;

      if (y < 140) {
        setIsTucked(false);
        return;
      }

      if (delta > 8) {
        setIsTucked(true);
      } else if (delta < -8) {
        setIsTucked(false);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (isMenuOpen) setIsTucked(false);
  }, [isMenuOpen]);

  useEffect(() => {
    let rafId = null;

    const updateActiveSection = () => {
      const sections = NAV_ITEMS
        .map((item) => {
          const el = document.getElementById(item.id);
          if (!el) return null;
          const top = el.getBoundingClientRect().top + window.scrollY;
          return { id: item.id, top };
        })
        .filter(Boolean)
        .sort((a, b) => a.top - b.top);

      if (!sections.length) return;

      const probeY = window.scrollY + window.innerHeight * 0.35;
      let current = sections[0].id;
      for (const section of sections) {
        if (probeY >= section.top - 1) current = section.id;
        else break;
      }

      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) {
        const last = sections[sections.length - 1];
        if (last?.id === 'contact') current = 'contact';
      }

      setActiveSection((prev) => (prev === current ? prev : current));
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        updateActiveSection();
      });
    };

    const main = document.getElementById('main-content');
    const mutationObserver =
      main && typeof MutationObserver !== 'undefined'
        ? new MutationObserver(scheduleUpdate)
        : null;
    mutationObserver?.observe(main, { childList: true });

    updateActiveSection();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    window.addEventListener('load', scheduleUpdate);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      mutationObserver?.disconnect();
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      window.removeEventListener('load', scheduleUpdate);
    };
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const handlePointerDown = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [isMenuOpen]);

  useEffect(() => {
    if (!isMenuOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      menuRef.current?.querySelector('.mobile-nav-item')?.focus();
    }, 0);

    const getFocusable = () =>
      Array.from(menuRef.current?.querySelectorAll('button, a[href]') || [])
        .filter((el) => el.getClientRects().length > 0);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = getFocusable();
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isMenuOpen, closeMenu]);

  const handleNavClick = (sectionId) => {
    setActiveSection(sectionId);
    scrollToSection(sectionId);
    setIsMenuOpen(false);
  };

  return (
    <nav
      className={`navbar ${darkMode ? 'dark-mode' : ''} ${scrolled ? 'is-scrolled' : ''} ${isTucked && !isMenuOpen ? 'is-tucked' : ''}`}
      aria-label="Primary"
      ref={navRef}
      onFocusCapture={() => setIsTucked(false)}
    >
      {isMobile ? (
        <>
          {isMenuOpen && (
            <div
              className="mobile-menu-backdrop"
              onClick={closeMenu}
              aria-hidden="true"
            />
          )}
          <div className="mobile-nav">
            <button
              type="button"
              ref={menuButtonRef}
              className={`menu-button ${isMenuOpen ? 'open' : ''}`}
              onClick={() => setIsMenuOpen((prev) => !prev)}
              aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-nav-menu"
            >
              <span className="menu-icon" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </button>

            {isMenuOpen && (
              <div
                id="mobile-nav-menu"
                ref={menuRef}
                className="mobile-menu"
                role="dialog"
                aria-modal="true"
                aria-label="Mobile navigation"
              >
                <div className="mobile-menu-links">
                  {NAV_ITEMS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`mobile-nav-item ${activeSection === item.id ? 'active' : ''}`}
                      onClick={() => handleNavClick(item.id)}
                      aria-current={activeSection === item.id ? 'location' : undefined}
                    >
                      <span className="mobile-nav-icon" aria-hidden="true">
                        <NavIcon name={item.icon} />
                      </span>
                      <span className="mobile-nav-label">{item.label}</span>
                      <span className="mobile-nav-chevron" aria-hidden="true">
                        <ChevronRight />
                      </span>
                    </button>
                  ))}
                </div>

                <div className="mobile-menu-footer">
                  <a
                    className="mobile-resume-link"
                    href={RESUME_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="View David Rebancos II resume (opens in new tab)"
                    onClick={closeMenu}
                  >
                    <span className="mobile-resume-icon" aria-hidden="true">
                      <ResumeIcon />
                    </span>
                    <span className="mobile-resume-copy">
                      <span className="mobile-resume-title">View Resume</span>
                      <span className="mobile-resume-sub">PDF · opens in a new tab</span>
                    </span>
                    <span className="mobile-nav-chevron" aria-hidden="true">
                      <ChevronRight />
                    </span>
                  </a>
                  <div className="mobile-quick-links">
                    <a
                      href={socialLinks.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="GitHub profile"
                    >
                      <GithubIcon />
                    </a>
                    <a
                      href={socialLinks.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn profile"
                    >
                      <LinkedInIcon />
                    </a>
                    <a href={`mailto:${EMAIL}`} aria-label="Email David Rebancos II">
                      <NavIcon name="contact" />
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="pill-nav">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-pill ${isActive ? 'active' : ''}`}
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? 'location' : undefined}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    className="nav-active-pill"
                    aria-hidden="true"
                    transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="nav-pill-label">{item.label}</span>
              </button>
            );
          })}
          <a
            className="nav-pill nav-resume-pill"
            href={RESUME_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View David Rebancos II resume (opens in new tab)"
          >
            <ResumeIcon />
            <span className="nav-pill-label">Resume</span>
          </a>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
