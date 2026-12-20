import { profile } from '../data/profile';

const principles = [
  { k: 'Rules in code', v: 'Where correctness matters, logic lives in tested code. AI explains; it doesn\u2019t decide.' },
  { k: 'Safe by default', v: 'Nothing irreversible happens without the user saying so.' },
  { k: 'Tested, then shipped', v: 'Checks run on every push, so changes stay cheap.' },
];

export const About = () => (
  <section className="section about" id="about" aria-labelledby="about-title">
    <div className="container about-grid">
      <div className="about-sign" data-reveal aria-hidden="true">
        <svg viewBox="0 0 400 400" className="sign-mark">
          <circle cx="200" cy="200" r="178" className="sign-ring" />
          <circle cx="200" cy="200" r="132" className="sign-ring faint" />
          <path className="sign-stroke" d="M96 268 L160 118 L224 268 M118 220 H202" />
          <path className="sign-stroke lime" d="M318 150 A70 70 0 1 0 318 250" />
        </svg>
        <span className="sign-name">{profile.firstName}</span>
        <dl className="sign-facts">
          <div><dt className="label">Based in</dt><dd>{profile.location}</dd></div>
          <div><dt className="label">Focus</dt><dd>Backend & product engineering</dd></div>
          <div><dt className="label">Currently</dt><dd>Junior Software Engineer, Kratos Analytical</dd></div>
        </dl>
      </div>

      <div className="about-text">
        <span className="label" data-reveal>About</span>
        <h2 id="about-title" className="section-title" data-reveal>
          Good software starts with <em>curiosity.</em>
        </h2>
        <div className="about-copy" data-reveal>
          <p className="about-lead">
            I'm a software engineer based in the UK, studying Software Engineering at Manchester Met and working as a
            Junior Software Engineer at Kratos Analytical. I like problems that look simple from the outside and turn out to
            be interesting underneath: an instrument stage that has to move exactly in step with its camera, legal deadlines
            that must be right every time, emails that must never send by accident.
          </p>
          <p>
            Backend engineering is where I'm most at home: designing APIs, layering services so they stay easy to change,
            and writing the tests that stop a fixed fault from coming back. At Kratos that means C# and .NET modules for
            mass spectrometry software; in my own time it means Python, TypeScript and whatever the problem needs. I also enjoy carrying an idea all the
            way to something people can install, whether that's a mobile app, a desktop program or a web service.
          </p>
          <p>
            Lately I've been exploring on-device AI, wearables and practical uses of language models, always asking
            whether the new thing makes a product genuinely more useful, not just newer.
          </p>
        </div>
        <ul className="principles" data-reveal>
          {principles.map((p) => (
            <li key={p.k}><span className="label">{p.k}</span><p>{p.v}</p></li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);
