import React, { useState } from 'react';
import { skillCategories } from '../../data/skillsData';
import './Skills.css';

const SkillIcon = ({ src }) => {
  const [failed, setFailed] = React.useState(false);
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

const CATEGORY_ORDER = ['dotnet', 'frontend', 'backend', 'database', 'tools', 'gamedev', 'design'];
const orderedCategories = [...skillCategories].sort(
  (a, b) => CATEGORY_ORDER.indexOf(a.id) - CATEGORY_ORDER.indexOf(b.id)
);

const Skills = () => {
  const [activeCategory, setActiveCategory] = useState(orderedCategories[0].id);

  return (
    <section id="skills" className="skills-section" aria-labelledby="skills-heading">
      <div className="skills-container">
        <h2 id="skills-heading" className="skills-section-title">Technical Skills</h2>

        <div className="skills-tabs" role="group" aria-label="Skill categories">
          {orderedCategories.map((category) => (
            <button
              key={category.id}
              type="button"
              className={`skills-tab ${activeCategory === category.id ? 'active' : ''}`}
              onClick={() => setActiveCategory(category.id)}
              aria-pressed={activeCategory === category.id}
            >
              {category.label}
            </button>
          ))}
        </div>

        <div className="skills-content">
          {orderedCategories.map((category) => (
            <div
              key={category.id}
              className={`skill-category-block ${activeCategory === category.id ? 'is-active' : ''}`}
            >
              <h3 className="skill-category-heading">
                <span className="skill-category-dot" style={{ background: category.color }} aria-hidden="true" />
                <span className="skill-category-name">{category.label}</span>
              </h3>
              <ul className="skill-chip-list">
                {category.skills.map((skill) => (
                  <li key={skill.name} className="skill-chip">
                    <SkillIcon src={skill.icon} />
                    <span>{skill.name}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Skills;
