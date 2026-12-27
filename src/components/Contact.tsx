import { profile } from '../data/profile';

export const Contact = () => {
  return (
    <section className="section contact" id="contact" aria-labelledby="contact-title">
      <div className="container">
        <span className="label" data-reveal>Contact</span>
        <h2 id="contact-title" className="contact-title" data-reveal>
          Have a good one <em>in mind?</em>
        </h2>
        <p className="contact-lede" data-reveal>
          I'm always interested in thoughtful teams, interesting engineering challenges and conversations about what
          could be built next.
        </p>

        <div className="contact-mail" data-reveal>
          <a className="mail-link" href={profile.linkedin} target="_blank" rel="noreferrer">
            Message me on LinkedIn
            <span aria-hidden="true">↗</span>
          </a>
        </div>

        <ul className="contact-links" data-reveal>
          <li>
            <a href={profile.github} target="_blank" rel="noreferrer">
              <span className="label">GitHub</span>
              <strong>@{profile.githubHandle}</strong>
              <span aria-hidden="true">↗</span>
            </a>
          </li>
          <li>
            <a href={profile.linkedin} target="_blank" rel="noreferrer">
              <span className="label">LinkedIn</span>
              <strong>Adeel Chaudhry</strong>
              <span aria-hidden="true">↗</span>
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
};
