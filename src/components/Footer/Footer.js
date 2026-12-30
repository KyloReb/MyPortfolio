import React from 'react';
import { useScrollToSection } from '../../hooks/useScrollToSection';
import { socialLinks } from '../../data/socialLinks';
import { EMAIL, PHONE_DISPLAY, PHONE_HREF, RESUME_URL } from '../../data/siteConfig';
import { animateScrollToTop } from '../../utils/scrollToTop';
import './Footer.css';

const EXPLORE_LINKS = [
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'awards-certificates', label: 'Awards' },
  { id: 'contact', label: 'Contact' },
];

const iconProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.9,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

const GithubIcon = () => (
  <svg {...iconProps} width="17" height="17">
    <path d="M9 19c-4.5 1.5-4.5-2.5-6-3m12 6v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V22" />
  </svg>
);

const LinkedInIcon = () => (
  <svg {...iconProps} width="17" height="17">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6Z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

const MailIcon = () => (
  <svg {...iconProps} width="17" height="17">
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </svg>
);

const PhoneIcon = () => (
  <svg {...iconProps} width="17" height="17">
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z" />
  </svg>
);

const ExternalIcon = () => (
  <svg {...iconProps} width="13" height="13" className="footer-external">
    <path d="M7 17 17 7" />
    <path d="M8 7h9v9" />
  </svg>
);

const DocIcon = () => (
  <svg {...iconProps} width="16" height="16">
    <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z" />
    <path d="M14 3v6h6" />
    <path d="M8 13h8M8 17h6" />
  </svg>
);

const ArrowUpIcon = () => (
  <svg {...iconProps} width="15" height="15">
    <path d="M12 19V5" />
    <path d="M5 12l7-7 7 7" />
  </svg>
);

const Footer = () => {
  const scrollToSection = useScrollToSection();

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="footer-grid">
          <div className="footer-brand">
            <p className="footer-name">David Rebancos II</p>
            <p className="footer-role">Full-Stack Developer</p>
            <p className="footer-tagline">
              Fintech systems · .NET / React · 24/7 network operations
            </p>
            <a
              className="footer-resume-btn"
              href={RESUME_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <DocIcon />
              View Resume
            </a>
          </div>

          <nav className="footer-col" aria-label="Footer navigation">
            <h2 className="footer-col-title">Explore</h2>
            <ul className="footer-list">
              {EXPLORE_LINKS.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className="footer-link footer-link--button"
                    onClick={() => scrollToSection(item.id)}
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="footer-col" aria-label="Contact links">
            <h2 className="footer-col-title">Connect</h2>
            <ul className="footer-list">
              <li>
                <a
                  className="footer-link"
                  href={socialLinks.github}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <GithubIcon />
                  <span>GitHub</span>
                  <ExternalIcon />
                </a>
              </li>
              <li>
                <a
                  className="footer-link"
                  href={socialLinks.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <LinkedInIcon />
                  <span>LinkedIn</span>
                  <ExternalIcon />
                </a>
              </li>
              <li>
                <a className="footer-link" href={`mailto:${EMAIL}`}>
                  <MailIcon />
                  <span>{EMAIL}</span>
                </a>
              </li>
              <li>
                <a className="footer-link" href={PHONE_HREF}>
                  <PhoneIcon />
                  <span>{PHONE_DISPLAY}</span>
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="footer-bottom">
          <p className="footer-copy">© {new Date().getFullYear()} David Rebancos II</p>
          <button
            type="button"
            className="footer-top-btn"
            onClick={() => animateScrollToTop()}
          >
            <span>Back to top</span>
            <ArrowUpIcon />
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
