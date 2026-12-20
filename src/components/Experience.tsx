import { timeline } from '../data/profile';

export const Experience = () => (
  <section className="section experience" id="experience" aria-labelledby="exp-title">
    <div className="container exp-grid">
      <header className="section-head exp-head" data-reveal>
        <span className="label">Experience & education</span>
        <h2 id="exp-title" className="section-title">
          Learning by <em>shipping.</em>
        </h2>
        <p className="section-lede">
          Industry work on scientific instrument software, a Software Engineering degree at Manchester Met, and the
          projects and roles around them.
        </p>
      </header>

      <div className="exp-groups">
        {timeline.map((group) => (
          <section key={group.title} className="exp-group" aria-label={group.title}>
            <h3 className="label exp-group-title" data-reveal>{group.title}</h3>
            <ol className={`timeline ${group.title.startsWith('Leadership') ? 'timeline-compact' : ''}`}>
              {group.entries.map((entry) => (
                <li key={entry.title + entry.where} className={entry.featured ? 'featured' : ''} data-reveal>
                  <span className="label tl-kind">{entry.dates ?? ''}</span>
                  <div className="tl-body">
                    <h4>
                      {entry.link ? (
                        <a href={entry.link} target="_blank" rel="noreferrer">{entry.title} <span aria-hidden="true">↗</span></a>
                      ) : (
                        entry.title
                      )}
                    </h4>
                    <span className="tl-where">{entry.where}</span>
                    {entry.detail && <p>{entry.detail}</p>}
                    {entry.points && (
                      <ul className="tl-points">{entry.points.map((p) => <li key={p}>{p}</li>)}</ul>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </div>
  </section>
);
