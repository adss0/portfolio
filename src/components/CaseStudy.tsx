import { useEffect, useRef } from 'react';
import { projects, type ProjectId } from '../data/projects';
import { ProjectPreview } from './ProjectPreview';

type Props = { openId: ProjectId | null; onClose: () => void; onOpen: (id: ProjectId) => void };

const sections = [
  ['overview', 'Overview'],
  ['problem', 'Problem'],
  ['approach', 'Approach'],
  ['build', 'Implementation'],
  ['stack', 'Technologies'],
  ['learning', 'Challenges & learning'],
  ['interface', 'Interface'],
  ['repo', 'Repository'],
] as const;

export const CaseStudy = ({ openId, onClose, onOpen }: Props) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const index = projects.findIndex((p) => p.id === openId);
  const project = index >= 0 ? projects[index] : null;
  const next = projects[(index + 1) % projects.length];

  useEffect(() => {
    if (!project) return;
    returnFocus.current ??= document.activeElement as HTMLElement | null;
    document.body.classList.add('case-open');
    panelRef.current?.scrollTo({ top: 0 });
    closeRef.current?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key !== 'Tab' || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>('a[href], button');
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  useEffect(() => {
    if (project) return;
    document.body.classList.remove('case-open');
    returnFocus.current?.focus({ preventScroll: true });
    returnFocus.current = null;
  }, [project]);

  if (!project) return null;

  const jump = (id: string) => {
    const target = panelRef.current?.querySelector<HTMLElement>(`#cs-${id}`);
    target?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  return (
    <div className="case" role="dialog" aria-modal="true" aria-labelledby="case-title">
      <div className="case-backdrop" onClick={onClose} />
      <div className="case-panel" ref={panelRef} key={project.id}>
        <div className="case-top">
          <span className="label">Case study · {project.kicker}</span>
          <button type="button" className="case-close" ref={closeRef} onClick={onClose}>
            Close <span aria-hidden="true">✕</span>
          </button>
        </div>

        <header className="case-hero">
          <h2 id="case-title" className="case-title">{project.name}</h2>
          <p className="case-summary"><em>{project.summary}</em></p>
          <div className="case-facts">
            <div><span className="label">Status</span><strong>{project.status}</strong></div>
            <div><span className="label">Focus</span><strong>{project.highlights[0]}</strong></div>
            <div><span className="label">Stack</span><strong>{project.stack.slice(0, 3).join(', ')}</strong></div>
          </div>
          {project.note && <p className="case-note">{project.note}</p>}
        </header>

        <div className="case-visual">
          <ProjectPreview id={project.id} large />
        </div>

        <div className="case-layout">
          <nav className="case-index" aria-label="Case study sections">
            {sections.map(([id, label]) => (
              <button type="button" key={id} onClick={() => jump(id)}>{label}</button>
            ))}
          </nav>

          <div className="case-body">
            <section id="cs-overview">
              <h3>Overview</h3>
              <p className="case-lead">{project.overview}</p>
            </section>
            <section id="cs-problem">
              <h3>Problem</h3>
              <ul className="case-list">{project.problem.map((p) => <li key={p}>{p}</li>)}</ul>
            </section>
            <section id="cs-approach">
              <h3>Approach</h3>
              <ol className="case-steps">{project.approach.map((p) => <li key={p}>{p}</li>)}</ol>
            </section>
            <section id="cs-build">
              <h3>Technical implementation</h3>
              <dl className="case-impl">
                {project.implementation.map((row) => (
                  <div key={row.label}><dt className="label">{row.label}</dt><dd>{row.text}</dd></div>
                ))}
              </dl>
            </section>
            <section id="cs-stack">
              <h3>Technologies</h3>
              <ul className="chips">{project.stack.map((s) => <li key={s}>{s}</li>)}</ul>
            </section>
            <section id="cs-learning">
              <h3>Challenges & learning</h3>
              <ul className="case-list">{project.challenges.map((p) => <li key={p}>{p}</li>)}</ul>
            </section>
            <section id="cs-interface">
              <h3>Interface</h3>
              <div className="case-visual case-visual-inline"><ProjectPreview id={project.id} large /></div>
              <p className="label muted">
                {project.id === 'platevr'
                  ? 'Concept illustration of the glasses view, not a screenshot.'
                  : 'Illustrative interface drawn in the app\u2019s own colours and type, with sample data.'}
              </p>
            </section>
            <section id="cs-repo" className="case-repo">
              <h3>Repository</h3>
              {project.github ? (
                <a className="btn btn-primary" href={project.github} target="_blank" rel="noreferrer">
                  View {project.name} on GitHub <span aria-hidden="true">↗</span>
                </a>
              ) : (
                <p>No public repository is linked for Plate VR yet.</p>
              )}
            </section>
          </div>
        </div>

        <button type="button" className="case-next" onClick={() => onOpen(next.id)}>
          <span className="label">Next case study</span>
          <strong>{next.name} <span aria-hidden="true">→</span></strong>
        </button>
      </div>
    </div>
  );
};
