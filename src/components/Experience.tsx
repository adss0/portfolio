import { milestones } from '../data/profile';

export const Experience = () => (
  <section className="section experience" id="experience" aria-labelledby="exp-title">
    <div className="container exp-grid">
      <header className="section-head exp-head" data-reveal>
        <span className="label">Experience & achievements</span>
        <h2 id="exp-title" className="section-title">
          Learning by <em>shipping.</em>
        </h2>
        <p className="section-lede">Hackathons, coursework and independent products.</p>
      </header>

      <ol className="timeline">
        {milestones.map((m) => (
          <li key={m.title} data-reveal>
            <span className="label tl-kind">{m.kind}</span>
            <div className="tl-body">
              <h3>
                {m.link ? (
                  <a href={m.link} target="_blank" rel="noreferrer">{m.title} <span aria-hidden="true">↗</span></a>
                ) : (
                  m.title
                )}
              </h3>
              <span className="tl-where">{m.where}</span>
              <p>{m.detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  </section>
);
