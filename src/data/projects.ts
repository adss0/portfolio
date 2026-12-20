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
      'Keepr stores your receipts and works out when each return window and warranty ends. It reminds you before they close, tracks subscriptions, and when something breaks it tells you what UK consumer law says you can ask for.',
    problem: [
      'Receipts fade, get thrown away or sit in an inbox nobody searches.',
      'Return windows close without anyone noticing, and subscriptions renew before people remember to cancel.',
      'When a product breaks, most people do not know the law often gives them more than the shop\u2019s own policy.',
    ],
    approach: [
      'Scanning: you photograph or upload a receipt and Gemini returns the shop, items, price, date and payment method as structured fields, so there\u2019s no OCR text to parse afterwards.',
      'Deadlines: return windows, cancellation periods and warranty dates are calculated in TypeScript from the retailer\u2019s policy, or the legal minimum when there isn\u2019t one.',
      'Rights: the rules decide what you\u2019re owed. The language model only writes the plain-English explanation.',
    ],
    implementation: [
      { label: 'App', text: 'One React Native codebase with Expo and file-based routing (Expo Router) for iOS, Android and the web, including tabs for receipts, calendar, insights and subscriptions.' },
      { label: 'Backend', text: 'Supabase provides Postgres, authentication, image storage and Edge Functions; receipt extraction runs Google Gemini inside an Edge Function.' },
      { label: 'Rights engine', text: 'Consumer Rights Act 2015, Consumer Contracts Regulations 2013 and Section 75 rules encoded as plain TypeScript, so every entitlement is testable.' },
      { label: 'Export', text: 'PDF, CSV and Excel export of receipts, generated in the app with pdf-lib.' },
      { label: 'Quality', text: 'A Jest test suite covering deadlines, rights, reminders, search, exports and security, run by GitHub Actions on every push.' },
    ],
    challenges: [
      'I kept the legal rules out of the AI entirely. A model can phrase an answer well, but a wrong refund deadline is worse than no app, so every rule has unit tests.',
      'Real receipts are crumpled and faded. Asking the model for structured fields directly worked better than running OCR and then parsing the text myself.',
      'Shared spaces needed their own data model, activity history and sync on top of Supabase, which was the biggest backend change since the first version.',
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
      'CareerPilot handles the repetitive parts of applying for jobs: importing the job list, writing a letter and CV for each role from your real experience, sending emails you\u2019ve approved, and reminding you to follow up. The app and its database run on your own computer.',
    problem: [
      'Applying for jobs means copying details, rewriting a letter, attaching a CV and sending an email, over and over.',
      'Tracking who you applied to, and when to follow up, usually lives in a spreadsheet that drifts out of date.',
      'Automation tools that spam employers or run bots on job sites put accounts at risk.',
    ],
    approach: [
      'Free AI: Gemini or Groq on their free tiers, or Ollama if you want the model to run on your own machine.',
      'Nothing sends without approval. Test mode sends the first emails to you instead, and real sends are spaced out with a daily cap.',
      'Letters and tailored CVs are built only from facts in your own CV, reworded and reordered for the role, and each CV gets an ATS check.',
    ],
    implementation: [
      { label: 'Backend', text: 'FastAPI organised in layers: routers handle HTTP, services hold business logic, repositories talk to SQLite through SQLModel, and Alembic manages migrations.' },
      { label: 'Integrations', text: 'AI providers (Gemini, Groq, Ollama) and email (SMTP sending, IMAP reply detection) sit behind integration modules so each can be swapped.' },
      { label: 'Frontend', text: 'React, TypeScript and Vite in an MVVM structure: each feature has a model (API calls), a view-model hook and views, with TanStack Query and Table.' },
      { label: 'Desktop', text: 'The Python server is bundled with PyInstaller and shipped inside a Tauri app, built by a GitHub Actions workflow into a signed, self-updating Windows installer.' },
      { label: 'Quality', text: 'pytest and Ruff for the backend; lint, unit tests and Playwright end-to-end tests for the front end, using a fake AI and a local test mail server.' },
    ],
    challenges: [
      'Stopping the AI from inventing experience took both prompt rules and checks on the output, because a made-up skill in a cover letter is worse than a dull one.',
      'Sending email from someone\u2019s own account had to be hard to get wrong, which is where the approval step, test mode and daily limits came from.',
      'Packaging a FastAPI server and a React front end as one Windows installer, so users don\u2019t need Python or Node, meant bundling the server with PyInstaller inside Tauri.',
    ],
  },
  {
    id: 'platevr',
    name: 'Plate VR',
    kicker: 'Hackathon · Wearables & on-device AI',
    status: 'Hackathon concept',
    summary: 'Hands-free ticketing, processed on the device.',
    pitch:
      'A concept our team built at GreatUniHack at The University of Manchester: a parking enforcement officer looks at a vehicle, smart glasses capture the number plate, and QVAC reads it locally, with no internet connection needed.',
    stack: ['Meta smart glasses', 'QVAC', 'On-device AI', 'Computer vision'],
    highlights: ['Hands-free capture', 'Local plate recognition', 'Works offline', 'Less manual typing'],
    overview:
      'Plate VR was our team\u2019s GreatUniHack concept for parking enforcement: instead of typing a registration by hand, the officer looks at the car, the glasses capture the plate, and QVAC reads it on the device so it\u2019s ready for the ticket.',
    problem: [
      'Officers type registration plates by hand, outdoors and in a hurry, which is slow and easy to get wrong.',
      'Signal is poor in multi-storey and underground car parks, so anything that needs the cloud can stall.',
      'Uploading photos of people\u2019s cars to a server raises privacy questions.',
    ],
    approach: [
      'Capture with Meta smart glasses, so the officer doesn\u2019t need to hold a device.',
      'Run the recognition with QVAC on the device, so it works without a connection.',
      'Fill in the plate only. The officer still checks it and issues the ticket.',
    ],
    implementation: [
      { label: 'Capture', text: 'Meta smart glasses capture what the officer is looking at.' },
      { label: 'Recognition', text: 'QVAC processes the registration plate locally on the device.' },
      { label: 'Workflow', text: 'The recognised plate feeds the ticketing flow, cutting out manual typing.' },
    ],
    challenges: [
      'Working offline ruled out the usual approach of sending images to a cloud API, so the whole pipeline had to fit on the device.',
      'On glasses the result has to be readable at a glance, so our idea was to show the plate and a single next step.',
      'We had one weekend, so we scoped it to the core loop of look, read and fill in.',
    ],
    note: 'Plate VR is a hackathon concept, not a deployed production system.',
  },
];
