// Everything personal lives here, so the site can be updated without touching components.

export const profile = {
  name: 'Adeel Chaudhry',
  firstName: 'Adeel',
  role: 'Software Engineer',
  location: 'United Kingdom',
  timeZone: 'Europe/London',
  email: 'adeelchaudhry447@gmail.com',
  github: 'https://github.com/adss0',
  githubHandle: 'adss0',
  // Set this to your LinkedIn URL. While it is empty, the site shows the link as "coming soon".
  linkedin: '',
};

export type SkillGroup = { title: string; note: string; items: string[] };

// Only technologies that appear in the public repositories on github.com/adss0.
export const skills: SkillGroup[] = [
  {
    title: 'Languages',
    note: 'Used across the projects below',
    items: ['Python', 'TypeScript', 'JavaScript', 'Java', 'SQL'],
  },
  {
    title: 'Backend & APIs',
    note: 'Where I spend most of my time',
    items: ['FastAPI', 'REST API design', 'SQLModel', 'Alembic', 'Spring Boot', 'JPA / Hibernate', 'Node.js', 'Express'],
  },
  {
    title: 'Frontend & mobile',
    note: 'Interfaces people actually use',
    items: ['React', 'React Native', 'Expo', 'Vue 3', 'Vite', 'Tailwind CSS', 'TanStack Query'],
  },
  {
    title: 'Data & platform',
    note: 'Storage, auth and shipping',
    items: ['Supabase', 'PostgreSQL', 'SQLite', 'Tauri', 'GitHub Actions'],
  },
  {
    title: 'Testing',
    note: 'Checks that run on every push',
    items: ['pytest', 'Jest', 'Vitest', 'Playwright', 'Mocha / Chai'],
  },
  {
    title: 'AI tooling',
    note: 'Practical, swappable integrations',
    items: ['Google Gemini', 'Groq', 'Ollama', 'QVAC'],
  },
];

export type Milestone = {
  kind: 'Hackathon' | 'Project' | 'Coursework' | 'Education' | 'Experience' | 'Certification';
  title: string;
  where: string;
  detail: string;
  link?: string;
};

// Add education, roles and certifications here; each new entry appears on the timeline.
export const milestones: Milestone[] = [
  {
    kind: 'Hackathon',
    title: 'Plate VR',
    where: 'GreatUniHack · The University of Manchester',
    detail: 'Concept for a hands-free ticketing assistant: Meta smart glasses read a number plate and QVAC processes it on the device, with no connection needed.',
  },
  {
    kind: 'Project',
    title: 'CareerPilot',
    where: 'Independent · version 1.10.4',
    detail: 'A job-application assistant with a FastAPI backend, a React front end and a Windows desktop installer that updates itself.',
    link: 'https://github.com/adss0/CareerPilot',
  },
  {
    kind: 'Project',
    title: 'Keepr',
    where: 'Independent · in active development',
    detail: 'A UK receipt keeper for iPhone, Android and the web, built with Expo and Supabase, with its deadline rules covered by unit tests.',
    link: 'https://github.com/adss0/Keepr',
  },
  {
    kind: 'Coursework',
    title: 'Eventitude',
    where: 'Full Stack Web Development module · 2024/25',
    detail: 'An events platform with a Vue 3 front end and a Node.js / Express API, checked by 116 automated Mocha / Chai tests.',
    link: 'https://github.com/adss0/Eventitude',
  },
  {
    kind: 'Hackathon',
    title: 'Volcano Web Service',
    where: 'Advanced Programming hackathon',
    detail: 'A Java REST API over 1,604 volcanoes and 855 eruptions, built with Spark Java, SQLite and JDBC, returning JSON and XML.',
    link: 'https://github.com/adss0/VolcanoWebService',
  },
];

export const moreWork = [
  { name: 'E-commerce web service', stack: 'Java 21 · Spring Boot · Clean Architecture', link: 'https://github.com/adss0/-e-commerce-application-' },
  { name: 'CubeSnap', stack: 'React · TypeScript · three.js · Web Workers', link: 'https://github.com/adss0/CubeSnap' },
  { name: 'Eventitude', stack: 'Vue 3 · Node.js · Express · SQLite', link: 'https://github.com/adss0/Eventitude' },
  { name: 'Simple Frustration', stack: 'Java · design patterns', link: 'https://github.com/adss0/SimpleFrustration' },
];
