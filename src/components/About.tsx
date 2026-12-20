import { profile } from '../data/profile';

const principles = [
  { k: 'A test for every fix', v: 'When I fix a bug, I add a test that fails without the fix.' },
  { k: 'Rules before AI', v: 'In Keepr the legal rules are plain, tested code. The model only writes the explanation.' },
  { k: 'Ask before acting', v: 'CareerPilot never sends an email you haven\u2019t approved.' },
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
          <div><dt className="label">Studying</dt><dd>BSc Software Engineering, Manchester Met</dd></div>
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
            I'm a software engineer in Manchester. I study Software Engineering at Manchester Met and work as a Junior
            Software Engineer at Kratos Analytical, writing C# and .NET for the software that runs their mass spectrometry
            instruments.
          </p>
          <p>
            Most of what I do is backend work: APIs, databases and the logic underneath an interface. At Kratos that
            includes real-time monitoring, diagnostics backed by MongoDB, and keeping a camera in sync with a moving
            instrument stage. When I fix a fault there, I add an xUnit test so it stays fixed.
          </p>
          <p>
            Outside work I build my own products. CareerPilot is a FastAPI and React app that installs on Windows, and
            Keepr is a React Native app for receipts and consumer rights. Plate VR, from GreatUniHack, combined smart glasses with
            on-device AI.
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
