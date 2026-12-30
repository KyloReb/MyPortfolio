import React from 'react';
import { socialLinks } from '../../data/socialLinks';
import { EMAIL, RESUME_URL } from '../../data/siteConfig';
import './Footer.css';

const Footer = () => (
  <footer className="site-footer">
    <div className="site-footer-inner">
      <div className="footer-brand">
        <p className="footer-name">David Rebancos II</p>
        <p className="footer-role">Full-Stack Developer</p>
      </div>
      <div className="footer-links">
        <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        <a href={socialLinks.github} target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href={socialLinks.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a href={RESUME_URL} target="_blank" rel="noopener noreferrer">Resume</a>
      </div>
      <p className="footer-copy">© {new Date().getFullYear()} David Rebancos II</p>
    </div>
  </footer>
);

export default Footer;
