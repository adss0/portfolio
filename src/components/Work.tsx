import { projects, type ProjectId } from '../data/projects';
import { moreWork } from '../data/profile';
import { ProjectFeature } from './ProjectFeature';

const layouts = ['right', 'left', 'wide'] as const;

export const Work = ({ onOpen }: { onOpen: (id: ProjectId) => void }) => (
  <section className="section work" id="work" aria-labelledby="work-title">
    <div className="container">
      <header className="section-head" data-reveal>
        <span className="label">Selected work</span>
        <h2 id="work-title" className="section-title">
          Three products, <em>built end to end.</em>
        </h2>
        <p className="section-lede">
          A consumer app, a desktop tool and a hackathon experiment. Each one takes an everyday problem and turns it into
          something people can actually use.
        </p>
      </header>

      <div className="features">
        {projects.map((project, i) => (
          <ProjectFeature key={project.id} project={project} layout={layouts[i % layouts.length]} onOpen={onOpen} />
        ))}
      </div>

      <div className="more" data-reveal>
        <span className="label">More on GitHub</span>
        <ul>
          {moreWork.map((w) => (
            <li key={w.name}>
              <a href={w.link} target="_blank" rel="noreferrer">
                <span className="more-name">{w.name}</span>
                <span className="more-stack">{w.stack}</span>
                <span className="more-arrow" aria-hidden="true">↗</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);
