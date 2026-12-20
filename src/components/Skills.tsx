import { useState } from 'react';
import { skills } from '../data/profile';

// Where each skill shows up, so the list is backed by real work.
const usedIn: Record<string, string> = {
  'C#': 'Kratos Analytical', '.NET': 'Kratos Analytical', WPF: 'Kratos Analytical', MongoDB: 'Kratos Analytical',
  xUnit: 'Kratos Analytical', 'Azure DevOps': 'my work and CV', 'C / C++': 'my coursework and CV', MySQL: 'my coursework and CV',
  'JWT auth': 'Eventitude', Git: 'every project', Supabase: 'Keepr',
  Python: 'CareerPilot', TypeScript: 'Keepr · CareerPilot · CubeSnap', JavaScript: 'Eventitude · BookVerse',
  Java: 'E-commerce service · Volcano API · Simple Frustration', SQL: 'Supabase · SQLite · H2',
  FastAPI: 'CareerPilot', 'REST API design': 'CareerPilot · E-commerce · Volcano API · Eventitude',
  SQLModel: 'CareerPilot', Alembic: 'CareerPilot', 'Spring Boot': 'E-commerce service',
  'JPA / Hibernate': 'E-commerce service', 'Node.js': 'Eventitude', Express: 'Eventitude',
  React: 'CareerPilot · CubeSnap', 'React Native': 'Keepr', Expo: 'Keepr', 'Vue 3': 'Eventitude',
  Vite: 'CareerPilot · CubeSnap · Eventitude', 'Tailwind CSS': 'CareerPilot', 'TanStack Query': 'CareerPilot',
  PostgreSQL: 'Keepr', SQLite: 'CareerPilot · Eventitude · Volcano API', Tauri: 'CareerPilot',
  'GitHub Actions': 'Keepr · CareerPilot · CubeSnap', pytest: 'CareerPilot', Jest: 'Keepr', Vitest: 'CareerPilot · CubeSnap',
  Playwright: 'CareerPilot', 'Mocha / Chai': 'Eventitude', 'Google Gemini': 'Keepr · CareerPilot',
  Groq: 'CareerPilot', Ollama: 'CareerPilot', QVAC: 'Plate VR',
};

export const Skills = () => {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <section className="section skills" aria-labelledby="skills-title">
      <div className="container">
        <header className="section-head skills-head" data-reveal>
          <span className="label">Toolkit</span>
          <h2 id="skills-title" className="section-title">
            Tools I reach for, <em>and where I've used them.</em>
          </h2>
          <p className="section-lede" aria-live="polite">
            {hovered ? (
              <><strong>{hovered}</strong> <span className="muted">— used in {usedIn[hovered]}</span></>
            ) : (
              'Everything here comes from my work, coursework or public repositories. Hover or tap a skill to see where.'
            )}
          </p>
        </header>

        <div className="skill-grid">
          {skills.map((group) => (
            <div className="skill-group" key={group.title} data-reveal>
              <div className="skill-group-head">
                <h3>{group.title}</h3>
                <span className="label muted">{group.note}</span>
              </div>
              <ul>
                {group.items.map((item) => (
                  <li key={item}>
                    <button
                      type="button"
                      className={hovered === item ? 'on' : ''}
                      onMouseEnter={() => setHovered(item)}
                      onFocus={() => setHovered(item)}
                      onClick={() => setHovered(item)}
                    >
                      {item}
                    </button>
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
