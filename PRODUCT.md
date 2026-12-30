# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: recruiters and hiring managers screening David Rebancos II for full-time software developer roles. They visit during candidate screening to quickly assess skills, experience, projects, awards, and certificates, and to decide whether to shortlist him.

## Product Purpose

Personal portfolio for David Rebancos II that gives recruiters and hiring managers a fast, credible read on his skills, experience, projects, awards, and certificates, and provides clear paths to view his resume, contact him, and verify credentials. Success means recruiting conversations, interviews, and job offers.

## Positioning

Full-stack developer with production fintech and network-operations experience at Infoserve Inc. (Nationlink) — building ASP.NET/React business intelligence and CRM applications while supporting 24/7 ATM, POS, and EMV network operations — plus a broad project range across web, desktop, mobile, AR/game, and 3D.

## Operating Context

Evaluated during recruiter screens and before interviews, alongside LinkedIn, GitHub, and resume files. Visitors browse projects, work experience, skills, awards, and certificates, and use the contact form, floating chat, copy-to-clipboard contact items, credential verification links, resume modal, and certificate PDFs.

## Capabilities and Constraints

Single-page React 19 application (Create React App 5) deployed to GitHub Pages. Sections: Hero/Intro, Skills, Projects, Work Experience, GitHub Contributions, Awards & Certificates, Contact, and Footer, with a light/dark theme toggle. Contact and chat forms send through EmailJS. The GitHub Contributions section reads public contribution activity for `KyloReb` from the public GitHub contributions API with loading, error, and retry states. Real content lives in `src/data/` and `public/assets/`.

- Preserve existing factual content and personal identity.
- Open to layout, typography, accessibility, interaction, and feedback improvements.
- Some project entries currently have placeholder GitHub URLs (`https://github.com/yourusername/...`); they are not verified links and must not be presented as real profiles.

## Brand Commitments

Preserve David Rebancos II's name, real experience/project/certificate content, the existing section set, and his personal identity. The existing visual design is the incumbent identity; improvements should refine it rather than replace it.

## Evidence on Hand

- Profile image: `public/assets/images/profile.png`.
- Project data and screenshots: `src/data/projectsData.js`, `public/assets/images/`.
- Experience: `src/data/experienceData.js`; skills: `src/data/skillsData.js`; social links: `src/data/socialLinks.js`.
- Eight certificates with credential IDs and verification URLs: `src/data/awardsCertificates.js`; certificate images/PDFs under `public/assets/certificates/`.
- Resumes: `public/assets/Rebancos_David_Resume.pdf` is the canonical site-wide resume (latest version supplied from Downloads); `public/assets/Rebancos_David - Resume (1).pdf`, `public/assets/Rebancos_David - Resume.docx`, and `public/assets/Resume.pdf` also exist.
- GitHub contributions: public profile `KyloReb`, rendered from `https://github-contributions-api.jogruber.de/v4/KyloReb?y=last`.

## Product Principles

1. Recruiter-first: answer role fit, proof, and contact paths within seconds.
2. Evidence over claims: lead with real projects, production experience, and verifiable credentials.
3. Preserve truth: never fabricate links, credentials, metrics, or testimonials.
4. Clear interaction feedback: every action confirms, errors explain recovery, and nothing dead-ends.

## Accessibility & Inclusion

No formal standard confirmed. Improve semantic HTML, keyboard access, focus handling, form error announcement, contrast, and reduced-motion support as part of UX improvements.
