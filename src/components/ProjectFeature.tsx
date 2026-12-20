import type { Project, ProjectId } from '../data/projects';
import { ProjectPreview } from './ProjectPreview';
import { useTilt } from '../hooks/useTilt';

type Props = { project: Project; layout: 'right' | 'left' | 'wide'; onOpen: (id: ProjectId) => void };

export const ProjectFeature = ({ project, layout, onOpen }: Props) => {
  const tilt = useTilt(5);

  return (
    <article className={`feature feature-${layout} feature-${project.id}`} aria-labelledby={`${project.id}-title`}>
      <div className="feature-text" data-reveal>
        <div className="feature-kicker">
          <span className="label">{project.kicker}</span>
          <span className={`status ${project.id === 'platevr' ? 'status-concept' : ''}`}>{project.status}</span>
        </div>
        <h3 id={`${project.id}-title`} className="feature-name">{project.name}</h3>
        <p className="feature-summary"><em>{project.summary}</em></p>
        <p className="feature-pitch">{project.pitch}</p>
        <ul className="feature-highlights">
          {project.highlights.map((h) => <li key={h}>{h}</li>)}
        </ul>
        <p className="feature-stack label">{project.stack.slice(0, 6).join(' / ')}</p>
        <div className="feature-actions">
          <button type="button" className="btn btn-primary" onClick={() => onOpen(project.id)}>
            Read the case study <span aria-hidden="true">→</span>
          </button>
          {project.github ? (
            <a className="btn btn-ghost" href={project.github} target="_blank" rel="noreferrer">
              GitHub <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <span className="label muted">Built at GreatUniHack</span>
          )}
        </div>
      </div>

      <div className="feature-visual" data-reveal>
        <div
          className="stage"
          ref={tilt.ref}
          onPointerMove={tilt.onPointerMove}
          onPointerLeave={tilt.onPointerLeave}
          onClick={() => onOpen(project.id)}
        >
          <div className="stage-inner">
            <ProjectPreview id={project.id} />
          </div>
          <span className="stage-cta" aria-hidden="true">View case study</span>
        </div>
        <span className="label stage-caption">
          {project.id === 'platevr' ? 'Concept illustration' : 'Illustrative interface, sample data'}
        </span>
      </div>
    </article>
  );
};
