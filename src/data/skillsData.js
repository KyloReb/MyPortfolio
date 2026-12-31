const DEVICON = 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons';

export const coreSkillGroups = [
  {
    id: 'backend',
    label: 'Backend',
    skills: [
      { name: 'C#', icon: `${DEVICON}/csharp/csharp-original.svg` },
      { name: 'Visual Basic', icon: `${DEVICON}/visualbasic/visualbasic-original.svg` },
      { name: 'ASP.NET', icon: `${DEVICON}/dot-net/dot-net-original.svg` },
      { name: 'ASP.NET MVC' },
      { name: 'ASP.NET Web API' },
    ],
  },
  {
    id: 'frontend',
    label: 'Frontend',
    skills: [
      { name: 'React.js', icon: `${DEVICON}/react/react-original.svg` },
      { name: 'Blazor', icon: `${DEVICON}/blazor/blazor-original.svg` },
      { name: 'Tailwind CSS', icon: `${DEVICON}/tailwindcss/tailwindcss-original.svg` },
      { name: 'JavaScript', icon: `${DEVICON}/javascript/javascript-original.svg` },
      { name: 'HTML/CSS', icon: `${DEVICON}/html5/html5-original.svg` },
    ],
  },
  {
    id: 'data-tools',
    label: 'Data & Tools',
    skills: [
      { name: 'MSSQL', icon: `${DEVICON}/microsoftsqlserver/microsoftsqlserver-plain.svg` },
      { name: 'Redis', icon: `${DEVICON}/redis/redis-original.svg` },
      { name: 'Git', icon: `${DEVICON}/git/git-original.svg` },
    ],
  },
];

export const capabilityGroups = [
  {
    id: 'backend-apis',
    label: 'Backend & APIs',
    skills: [
      { name: 'Node.js', icon: `${DEVICON}/nodejs/nodejs-original.svg` },
      { name: 'Python', icon: `${DEVICON}/python/python-original.svg` },
      { name: 'Java', icon: `${DEVICON}/java/java-original.svg` },
      { name: 'Django', icon: `${DEVICON}/django/django-plain.svg` },
      { name: 'PHP', icon: `${DEVICON}/php/php-original.svg` },
    ],
  },
  {
    id: 'desktop-data',
    label: 'Desktop & Data',
    skills: [
      { name: 'Windows Forms', icon: `${DEVICON}/windows8/windows8-original.svg` },
      { name: 'Crystal Reports', icon: `${DEVICON}/crystal/crystal-original.svg` },
      { name: 'MySQL', icon: `${DEVICON}/mysql/mysql-original.svg` },
    ],
  },
  {
    id: 'mobile-design',
    label: 'Mobile, Design & 3D',
    skills: [
      { name: 'Flutter', icon: `${DEVICON}/flutter/flutter-original.svg` },
      { name: 'UI/UX Design' },
      { name: 'Figma', icon: `${DEVICON}/figma/figma-original.svg` },
      { name: 'Adobe Photoshop', icon: `${DEVICON}/photoshop/photoshop-plain.svg` },
      { name: 'Blender', icon: `${DEVICON}/blender/blender-original.svg` },
      { name: '3D Rendering' },
    ],
  },
  {
    id: 'gamedev',
    label: 'Game Dev & AR',
    skills: [
      { name: 'Unity', icon: `${DEVICON}/unity/unity-original.svg` },
      { name: 'Game Development' },
      { name: 'Augmented Reality' },
    ],
  },
];
