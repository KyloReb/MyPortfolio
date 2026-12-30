const PRIMARY = 'var(--primary-color)';
const SECONDARY = 'var(--secondary-color)';
const DEVICON = 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons';

export const skillCategories = [
  {
    id: 'frontend',
    label: 'Frontend',
    color: PRIMARY,
    skills: [
      { name: 'JavaScript', icon: `${DEVICON}/javascript/javascript-original.svg` },
      { name: 'React.js', icon: `${DEVICON}/react/react-original.svg` },
      { name: 'HTML/CSS', icon: `${DEVICON}/html5/html5-original.svg` },
      { name: 'Flutter', icon: `${DEVICON}/flutter/flutter-original.svg` },
    ]
  },
  {
    id: 'backend',
    label: 'Backend',
    color: SECONDARY,
    skills: [
      { name: 'Node.js', icon: `${DEVICON}/nodejs/nodejs-original.svg` },
      { name: 'Python', icon: `${DEVICON}/python/python-original.svg` },
      { name: 'Java', icon: `${DEVICON}/java/java-original.svg` },
      { name: 'Django', icon: `${DEVICON}/django/django-plain.svg` },
      { name: 'PHP', icon: `${DEVICON}/php/php-original.svg` },
    ]
  },
  {
    id: 'dotnet',
    label: '.NET',
    color: PRIMARY,
    skills: [
      { name: 'C#', icon: `${DEVICON}/csharp/csharp-original.svg` },
      { name: 'ASP.NET', icon: `${DEVICON}/dot-net/dot-net-original.svg` },
      { name: 'ASP.NET MVC', icon: `${DEVICON}/dotnetcore/dotnetcore-original.svg` },
      { name: 'ASP.NET Web API', icon: `${DEVICON}/dotnetcore/dotnetcore-original.svg` },
      { name: 'Windows Forms', icon: `${DEVICON}/windows8/windows8-original.svg` },
      { name: 'Crystal Reports', icon: `${DEVICON}/crystal/crystal-original.svg` },
    ]
  },
  {
    id: 'database',
    label: 'Databases',
    color: SECONDARY,
    skills: [
      { name: 'MSSQL', icon: `${DEVICON}/microsoftsqlserver/microsoftsqlserver-plain.svg` },
      { name: 'MySQL', icon: `${DEVICON}/mysql/mysql-original.svg` },
    ]
  },
  {
    id: 'gamedev',
    label: 'Game Dev & AR',
    color: PRIMARY,
    skills: [
      { name: 'Unity', icon: `${DEVICON}/unity/unity-original.svg` },
      { name: 'Game Development', icon: `${DEVICON}/unity/unity-original.svg` },
      { name: 'Augmented Reality', icon: `${DEVICON}/unity/unity-original.svg` },
    ]
  },
  {
    id: 'design',
    label: 'Design & 3D',
    color: SECONDARY,
    skills: [
      { name: 'UI/UX Design', icon: `${DEVICON}/figma/figma-original.svg` },
      { name: 'Figma', icon: `${DEVICON}/figma/figma-original.svg` },
      { name: 'Adobe Photoshop', icon: `${DEVICON}/photoshop/photoshop-plain.svg` },
      { name: 'Blender', icon: `${DEVICON}/blender/blender-original.svg` },
      { name: '3D Rendering', icon: `${DEVICON}/blender/blender-original.svg` },
    ]
  },
  {
    id: 'tools',
    label: 'Tools',
    color: PRIMARY,
    skills: [
      { name: 'Git', icon: `${DEVICON}/git/git-original.svg` },
    ]
  },
];

export const skills = skillCategories.flatMap(cat => cat.skills);
