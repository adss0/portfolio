// Everything personal lives here, so the site can be updated without touching components.
// Facts come from Adeel's CV and public GitHub repositories.

export const profile = {
  name: 'Adeel Chaudhry',
  firstName: 'Adeel',
  role: 'Software Engineer',
  location: 'United Kingdom',
  timeZone: 'Europe/London',
  email: 'adeelchaudhry447@gmail.com',
  github: 'https://github.com/adss0',
  githubHandle: 'adss0',
  // While this is empty, the site shows the LinkedIn link as "coming soon".
  linkedin: 'https://www.linkedin.com/in/adeel-chaudhry-/',
  // Hero headline: two lines; the `accent` part of line two is set in italic serif.
  headline: { first: 'Building ideas', second: 'into', accent: 'experiences.' },
  now: [
    { label: 'Working', text: 'Junior Software Engineer, Kratos Analytical' },
    { label: 'Studying', text: 'BSc Software Engineering, Manchester Met' },
  ],
};

export type SkillGroup = { title: string; note: string; items: string[] };

export const skills: SkillGroup[] = [
  {
    title: 'Languages',
    note: 'C# at work; Python and TypeScript in my projects',
    items: ['C#', 'Python', 'TypeScript', 'JavaScript', 'Java', 'SQL', 'C / C++'],
  },
  {
    title: 'Backend & APIs',
    note: '.NET at work; FastAPI and Spring Boot in projects',
    items: ['.NET', 'FastAPI', 'REST API design', 'Spring Boot', 'JPA / Hibernate', 'Node.js', 'Express', 'SQLModel', 'JWT auth'],
  },
  {
    title: 'Frontend, desktop & mobile',
    note: 'WPF at work; React for web and mobile',
    items: ['WPF', 'React', 'React Native', 'Expo', 'Vue 3', 'Tailwind CSS', 'TanStack Query', 'Tauri'],
  },
  {
    title: 'Data',
    note: 'MongoDB at work; Postgres and SQLite in projects',
    items: ['MongoDB', 'PostgreSQL', 'Supabase', 'SQLite', 'MySQL', 'Alembic'],
  },
  {
    title: 'Testing & delivery',
    note: 'xUnit at work; GitHub Actions CI on my main projects',
    items: ['xUnit', 'pytest', 'Jest', 'Vitest', 'Playwright', 'Mocha / Chai', 'Git', 'GitHub Actions', 'Azure DevOps', 'Vite'],
  },
  {
    title: 'AI tooling',
    note: 'Used in Keepr, CareerPilot and Plate VR',
    items: ['Google Gemini', 'Groq', 'Ollama', 'QVAC'],
  },
];

export type Entry = {
  title: string;
  where: string;
  dates?: string;
  detail?: string;
  points?: string[];
  link?: string;
  featured?: boolean;
};

export type EntryGroup = { title: string; entries: Entry[] };

// Each group becomes a block on the Experience section. Add, remove or reorder entries freely.
export const timeline: EntryGroup[] = [
  {
    title: 'Experience',
    entries: [
      {
        title: 'Junior Software Engineer',
        where: 'Kratos Analytical Ltd · Manchester',
        dates: 'Sep 2025 – present',
        detail: 'Placement year, then part-time.',
        featured: true,
        points: [
          'Built C# / .NET WPF modules for the company\u2019s mass spectrometry software, which runs 8 instruments.',
          'Delivered real-time monitoring, parameter configuration and system diagnostics, backed by MongoDB.',
          'Implemented camera–stage synchronisation for precise instrument movement and automated target acquisition.',
          'Resolved 500+ software and instrument-configuration issues through debugging and root-cause analysis.',
          'Wrote xUnit regression tests for fixed faults, preventing recurrence and improving software–hardware reliability.',
        ],
      },
      {
        title: 'IT Rovers Campus Support',
        where: 'Manchester Metropolitan University',
        dates: 'Oct 2026 – present',
        detail: 'Resolved 100+ hardware and software issues for staff and students, tracked in Freshservice, and look after campus printing, loan laptops and AV equipment.',
      },
      {
        title: 'Placement Ambassador & Student Ambassador',
        where: 'Manchester Metropolitan University',
        dates: 'Sep 2023 – present',
        detail: 'Represent the university at open days and outreach events, and give practical guidance on industrial placements from first-hand experience.',
      },
      {
        title: 'Door Supervisor',
        where: 'FGH Security · Manchester',
        dates: 'Jun 2024 – May 2026',
        detail: 'Managed access control and crowd safety at large events, resolving issues calmly under pressure.',
      },
    ],
  },
  {
    title: 'Education',
    entries: [
      {
        title: 'BSc (Hons) Software Engineering with Industrial Year',
        where: 'Manchester Metropolitan University',
        dates: 'Sep 2023 – Jun 2027',
        detail: 'Expected: First Class.',
        featured: true,
      },
      {
        title: 'International Foundation Year',
        where: 'INTO Manchester',
        dates: 'Sep 2022 – Jun 2023',
        detail: 'Chemistry A*, Physics A, Research and Communication Skills A, Mathematics B.',
      },
    ],
  },
  {
    title: 'Hackathons & projects',
    entries: [
      {
        title: 'Plate VR',
        where: 'GreatUniHack · The University of Manchester',
        detail: 'Team concept for a hands-free ticketing assistant: Meta smart glasses read a number plate and QVAC processes it on the device, with no connection needed.',
      },
      {
        title: 'CareerPilot',
        where: 'Personal project · version 1.10.4',
        detail: 'A full-stack AI job-application assistant: layered FastAPI backend, React / TypeScript MVVM front end and a Windows desktop installer.',
        link: 'https://github.com/adss0/CareerPilot',
      },
      {
        title: 'Eventitude',
        where: 'Coursework · Full Stack Web Development',
        detail: 'Events platform with RESTful APIs, JWT authentication and role-based access control, checked by 116 automated tests.',
        link: 'https://github.com/adss0/Eventitude',
      },
    ],
  },
  {
    title: 'Leadership & activities',
    entries: [
      { title: 'Treasurer', where: 'Manchester Met Asian Society', detail: 'Manage the budget for one of Manchester\u2019s largest student societies.' },
      { title: 'Operations Manager', where: 'Beacon Fest', detail: 'Led a team of 10 students, coordinating scheduling, logistics and venue setup.' },
      { title: 'GMCA Green Careers Week', where: 'With Thomas Kneales & Co', detail: 'Collaborated on sustainability issues.' },
      { title: 'Develop International Year Programme', where: 'Spain', detail: 'Designed science learning activities with educators.' },
      { title: 'Head Boy', where: 'Secondary school', detail: 'Led the student council, representing student interests to school leadership.' },
      { title: 'Training', where: 'St John Ambulance · Carbon Literacy', detail: 'Mental Health training; Carbon Literacy Programme.' },
    ],
  },
];

export const moreWork = [
  { name: 'E-commerce web service', stack: 'Java 21 · Spring Boot · JPA · layered architecture', link: 'https://github.com/adss0/-e-commerce-application-' },
  { name: 'Volcano Web Service', stack: 'Java · Spark · SQLite · JDBC', link: 'https://github.com/adss0/VolcanoWebService' },
  { name: 'CubeSnap', stack: 'React · TypeScript · three.js · Web Workers', link: 'https://github.com/adss0/CubeSnap' },
  { name: 'Eventitude', stack: 'Vue 3 · Node.js · Express · SQLite', link: 'https://github.com/adss0/Eventitude' },
  { name: 'Simple Frustration', stack: 'Java · design patterns', link: 'https://github.com/adss0/SimpleFrustration' },
];
