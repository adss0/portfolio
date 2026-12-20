// Case-study content. Every claim here is taken from the project's own repository
// (README, PLAN, package files, folder structure) or, for Plate VR, from Adeel's own description.

export type ProjectId = 'keepr' | 'careerpilot' | 'platevr';

export type Project = {
  id: ProjectId;
  name: string;
  kicker: string;
  status: string;
  summary: string;
  pitch: string;
  github?: string;
  stack: string[];
  highlights: string[];
  overview: string;
  problem: string[];
  approach: string[];
  implementation: { label: string; text: string }[];
  challenges: string[];
  note?: string;
};

export const projects: Project[] = [
  {
    id: 'keepr',
    name: 'Keepr',
    kicker: 'Mobile & web app · Consumer rights',
    status: 'In active development',
    summary: 'You keep your receipts. Keepr keeps your rights.',
    pitch:
      'A free UK receipt keeper for iPhone, Android and the web. Snap a receipt and AI fills in the details, then Keepr reminds you before return windows and warranties run out.',
    github: 'https://github.com/adss0/Keepr',
    stack: ['TypeScript', 'React Native', 'Expo', 'Expo Router', 'Supabase', 'PostgreSQL', 'Google Gemini', 'Jest', 'GitHub Actions'],
    highlights: ['AI receipt scanning', 'Return & warranty reminders', 'UK consumer-rights engine', 'Shared spaces & cloud sync'],
    overview:
      'Keepr turns a pile of fading paper receipts into a searchable vault of proof of purchase. It works out when each return window and warranty closes, reminds you in time, and explains what UK consumer law says you are owed when something breaks.',
    problem: [
      'Receipts fade, get thrown away or sit in an inbox nobody searches.',
      'Return windows close without anyone noticing, and subscriptions renew before people remember to cancel.',
      'When a product breaks, most people do not know the law often gives them more than the shop\u2019s own policy.',
    ],
    approach: [
      'Capture first: photograph or upload a receipt, and let a vision model return structured data rather than raw OCR text.',
      'Deadlines as rules, not guesses: return windows, cancellation periods and warranty dates are calculated in code from the retailer\u2019s policy or the legal minimum.',
      'Keep the AI in its lane: the model explains a result in plain English, but deterministic TypeScript decides it.',
    ],
    implementation: [
      { label: 'App', text: 'One React Native codebase with Expo and file-based routing (Expo Router) for iOS, Android and the web, including tabs for receipts, calendar, insights and subscriptions.' },
      { label: 'Backend', text: 'Supabase provides Postgres, authentication, image storage and Edge Functions; receipt extraction runs Google Gemini inside an Edge Function.' },
      { label: 'Rights engine', text: 'Consumer Rights Act 2015, Consumer Contracts Regulations 2013 and Section 75 rules encoded as plain TypeScript, so every entitlement is testable.' },
      { label: 'Export', text: 'PDF, CSV and Excel export of receipts, generated in the app with pdf-lib.' },
      { label: 'Quality', text: 'A Jest test suite covering deadlines, rights, reminders, search, exports and security, run by GitHub Actions on every push.' },
    ],
    challenges: [
      'Legal deadlines have to be right every time, which is why the rules sit in tested code and the AI only explains them.',
      'Receipts are messy: crumpled, faded and inconsistent. Asking the model for structured fields avoids a second, fragile parsing step.',
      'Sharing receipts with family meant designing spaces, activity history and sync on top of Supabase without losing offline use.',
    ],
    note: 'Still to come before an App Store release: claim tracking, account deletion and Sign in with Apple.',
  },
  {
    id: 'careerpilot',
    name: 'CareerPilot',
    kicker: 'Desktop app · Job applications',
    status: 'Version 1.10.4',
    summary: 'Your personal job-application assistant.',
    pitch:
      'CareerPilot reads your job list, writes a tailored cover letter and CV for every role using free AI, sends email applications only after you approve them, and tracks each one from sent to offer.',
    github: 'https://github.com/adss0/CareerPilot',
    stack: ['Python', 'FastAPI', 'SQLModel', 'Alembic', 'SQLite', 'React', 'TypeScript', 'Vite', 'Tailwind CSS', 'TanStack Query', 'Tauri', 'Playwright'],
    highlights: ['Tailored CVs & cover letters', 'Approve-then-send email', 'Kanban tracker & dashboard', 'Windows desktop installer'],
    overview:
      'CareerPilot does the repetitive parts of job hunting: importing jobs, matching your real experience to each role, writing the letter, sending it safely and remembering to follow up. Everything runs locally, so a CV never sits on someone else\u2019s server.',
    problem: [
      'Applying for jobs means copying details, rewriting a letter, attaching a CV and sending an email, over and over.',
      'Tracking who you applied to, and when to follow up, usually lives in a spreadsheet that drifts out of date.',
      'Automation tools that spam employers or run bots on job sites put accounts at risk.',
    ],
    approach: [
      'Local-first and free: Google Gemini or Groq on their free tiers, or Ollama running entirely offline.',
      'Safety by default: nothing is sent without approval, test mode sends the first emails to yourself, and sends are spaced and capped each day.',
      'Honest output: letters and tailored CVs reword and reorder facts from your own CV, never invent them, and each CV gets an ATS check.',
    ],
    implementation: [
      { label: 'Backend', text: 'FastAPI organised in layers: routers handle HTTP, services hold business logic, repositories talk to SQLite through SQLModel, and Alembic manages migrations.' },
      { label: 'Integrations', text: 'AI providers (Gemini, Groq, Ollama) and email (SMTP sending, IMAP reply detection) sit behind integration modules so each can be swapped.' },
      { label: 'Frontend', text: 'React, TypeScript and Vite in an MVVM structure: each feature has a model (API calls), a view-model hook and views, with TanStack Query and Table.' },
      { label: 'Desktop', text: 'The Python server is bundled with PyInstaller and shipped inside a Tauri app, built by a GitHub Actions workflow into a signed, self-updating Windows installer.' },
      { label: 'Quality', text: 'pytest and Ruff for the backend; lint, unit tests and Playwright end-to-end tests for the front end, using a fake AI and a local test mail server.' },
    ],
    challenges: [
      'Keeping AI output truthful: prompts and checks restrict letters to facts from the user\u2019s CV.',
      'Making automated email safe: approval gates, test mode, spacing and daily limits protect the user\u2019s own account.',
      'Shipping a Python and React app as one installable Windows program without asking users to install Python or Node.',
    ],
  },
  {
    id: 'platevr',
    name: 'Plate VR',
    kicker: 'Hackathon · Wearables & on-device AI',
    status: 'Hackathon concept',
    summary: 'Hands-free ticketing, processed on the device.',
    pitch:
      'A concept built at GreatUniHack at The University of Manchester: a parking enforcement officer looks at a vehicle, smart glasses capture the number plate, and QVAC reads it locally, with no internet connection needed.',
    stack: ['Meta smart glasses', 'QVAC', 'On-device AI', 'Computer vision'],
    highlights: ['Hands-free capture', 'Local plate recognition', 'Works offline', 'Less manual typing'],
    overview:
      'Plate VR explores what enforcement work could look like if the device did the typing. The officer simply looks at the vehicle; the glasses capture the registration plate and an on-device model processes it, ready for the ticketing workflow.',
    problem: [
      'Enforcement officers type registration plates by hand, often outdoors and in a hurry, where mistakes are easy.',
      'Mobile coverage is unreliable in car parks and basements, so a system that depends on the cloud can stall.',
      'Sending images of vehicles to remote servers raises privacy questions.',
    ],
    approach: [
      'Hands-free first: capture through Meta smart glasses, so the officer\u2019s hands stay free.',
      'Local by design: QVAC runs the processing on the device, so plates can be read without a connection.',
      'Assist, do not replace: the system fills in the plate, and the officer stays in control of the ticket.',
    ],
    implementation: [
      { label: 'Capture', text: 'Meta smart glasses capture what the officer is looking at.' },
      { label: 'Recognition', text: 'QVAC processes the registration plate locally on the device.' },
      { label: 'Workflow', text: 'The recognised plate feeds the ticketing flow, cutting out manual typing.' },
    ],
    challenges: [
      'Designing for no connectivity changes everything: the model, the data flow and the failure cases all have to work offline.',
      'A wearable interface has to be glanceable and calm, because the officer\u2019s attention belongs on the street.',
      'A hackathon weekend forces sharp scoping: proving the core loop matters more than polish.',
    ],
    note: 'Plate VR is a hackathon concept, not a deployed production system.',
  },
];
