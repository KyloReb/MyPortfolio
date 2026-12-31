import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { coreSkillGroups, capabilityGroups } from '../../data/skillsData';
import './Skills.css';

const EASE_OUT = [0.16, 1, 0.3, 1];

const SkillIcon = ({ src }) => {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return null;
  return (
    <img
      src={src}
      alt=""
      className="skill-chip-icon"
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
};

const SkillChip = ({ skill, prominent = false, variants }) => (
  <motion.li
    className={`skill-chip ${prominent ? 'skill-chip--core' : ''} ${skill.icon ? '' : 'skill-chip--text'}`.trim()}
    variants={variants}
  >
    <SkillIcon src={skill.icon} />
    <span>{skill.name}</span>
  </motion.li>
);

const Skills = () => {
  const reduceMotion = Boolean(useReducedMotion());
  const coreCount = coreSkillGroups.reduce((total, group) => total + group.skills.length, 0);
  const additionalCount = capabilityGroups.reduce((total, group) => total + group.skills.length, 0);

  const bodyVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: reduceMotion ? 0 : 0.1,
        delayChildren: reduceMotion ? 0 : 0.02,
      },
    },
  };

  const blockVariants = {
    hidden: { opacity: reduceMotion ? 1 : 0, y: reduceMotion ? 0 : 14 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reduceMotion ? 0 : 0.45,
        ease: EASE_OUT,
        staggerChildren: reduceMotion ? 0 : 0.07,
        delayChildren: reduceMotion ? 0 : 0.04,
      },
    },
  };

  const fadeVariants = {
    hidden: { opacity: reduceMotion ? 1 : 0, y: reduceMotion ? 0 : 6 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduceMotion ? 0 : 0.32, ease: EASE_OUT },
    },
  };

  const groupVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: reduceMotion ? 0 : 0.05,
      },
    },
  };

  const coreGroupVariants = {
    hidden: { opacity: reduceMotion ? 1 : 0, y: reduceMotion ? 0 : 8 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reduceMotion ? 0 : 0.32,
        ease: EASE_OUT,
        staggerChildren: reduceMotion ? 0 : 0.03,
      },
    },
  };

  const cardVariants = {
    hidden: { opacity: reduceMotion ? 1 : 0, y: reduceMotion ? 0 : 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reduceMotion ? 0 : 0.38,
        ease: EASE_OUT,
        staggerChildren: reduceMotion ? 0 : 0.025,
      },
    },
  };

  const chipStaggerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: reduceMotion ? 0 : 0.028,
      },
    },
  };

  const chipVariants = {
    hidden: { opacity: reduceMotion ? 1 : 0, y: reduceMotion ? 0 : 6 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduceMotion ? 0 : 0.28, ease: EASE_OUT },
    },
  };

  return (
    <section id="skills" className="skills-section" aria-labelledby="skills-heading">
      <div className="skills-container">
        <div className="skills-header">
          <h2 id="skills-heading" className="skills-section-title">Technical Skills</h2>
          <p className="skills-subtitle">
            Primary stack I work in daily, plus supporting tools and capabilities.
          </p>
        </div>

        <motion.div
          className="skills-body"
          variants={bodyVariants}
          initial={reduceMotion ? false : 'hidden'}
          whileInView="visible"
          viewport={{ once: true, amount: 0.12, margin: '0px 0px -40px 0px' }}
        >
          <motion.section
            className="skills-core-band"
            variants={blockVariants}
            aria-labelledby="skills-core-heading"
          >
            <motion.div className="skills-core-head" variants={fadeVariants}>
              <div>
                <p className="skills-eyebrow">Primary focus</p>
                <h3 id="skills-core-heading" className="skills-core-title">Core stack</h3>
              </div>
              <span className="skills-core-note">{coreCount} core skills</span>
            </motion.div>

            <motion.div className="skills-core-grid" variants={groupVariants}>
              {coreSkillGroups.map((group) => (
                <motion.div
                  key={group.id}
                  className="skills-core-group"
                  variants={coreGroupVariants}
                >
                  <h4 className="skills-core-group-label">{group.label}</h4>
                  <motion.ul
                    className="skill-chip-list skill-chip-list--core"
                    variants={chipStaggerVariants}
                  >
                    {group.skills.map((skill) => (
                      <SkillChip
                        key={skill.name}
                        skill={skill}
                        prominent
                        variants={chipVariants}
                      />
                    ))}
                  </motion.ul>
                </motion.div>
              ))}
            </motion.div>
          </motion.section>

          <motion.div
            className="skills-additional"
            variants={blockVariants}
            aria-labelledby="skills-additional-heading"
          >
            <motion.div className="skills-additional-head" variants={fadeVariants}>
              <h3 id="skills-additional-heading" className="skills-additional-title">
                Additional capabilities
              </h3>
              <span className="skills-additional-count">{additionalCount} more skills</span>
            </motion.div>

            <motion.div className="skills-capability-grid" variants={groupVariants}>
              {capabilityGroups.map((group) => (
                <motion.article
                  key={group.id}
                  className="skill-capability-card"
                  variants={cardVariants}
                >
                  <h4 className="skill-capability-title">{group.label}</h4>
                  <motion.ul
                    className="skill-chip-list skill-chip-list--compact"
                    variants={chipStaggerVariants}
                  >
                    {group.skills.map((skill) => (
                      <SkillChip
                        key={skill.name}
                        skill={skill}
                        variants={chipVariants}
                      />
                    ))}
                  </motion.ul>
                </motion.article>
              ))}
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default Skills;
