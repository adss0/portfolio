import { CodeFlower } from './CodeFlower';
import { profile } from '../data/profile';
import { useLondonTime } from '../hooks/useLondonTime';

export const Hero = () => {
  const time = useLondonTime();

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="hero-grid" aria-hidden="true" />
      <div className="hero-glow" aria-hidden="true" />

      <div className="hero-inner">
        <div className="hero-meta enter" style={{ ['--d' as string]: '0ms' }}>
          <span className="label">{profile.name} — {profile.role}</span>
          <span className="label loc">
            <i aria-hidden="true" />
            {profile.location} · <time>{time}</time>
          </span>
        </div>

        <div className="hero-stage">
          <h1 id="hero-title" className="hero-title">
            <span className="line"><span style={{ ['--d' as string]: '80ms' }}>{profile.headline.first}</span></span>
            <span className="line">
              <span style={{ ['--d' as string]: '200ms' }}>
                {profile.headline.second && `${profile.headline.second} `}<em>{profile.headline.accent}</em>
              </span>
            </span>
          </h1>
          <CodeFlower />
        </div>

        <div className="hero-foot">
          <p className="hero-intro enter" style={{ ['--d' as string]: '420ms' }}>
            I'm {profile.firstName}, a software engineer in Manchester. By day I write backend code for scientific
            instruments; in my own time I build apps like a job-application assistant and a receipt keeper.
          </p>
          <dl className="hero-now enter" style={{ ['--d' as string]: '470ms' }}>
            {profile.now.map((item) => (
              <div key={item.label}><dt className="label">{item.label}</dt><dd>{item.text}</dd></div>
            ))}
          </dl>
          <div className="hero-ctas enter" style={{ ['--d' as string]: '520ms' }}>
            <a className="btn btn-primary" href="#work">
              Explore my work <span aria-hidden="true">↓</span>
            </a>
            <a className="btn btn-ghost" href="#contact">Get in touch</a>
          </div>
        </div>
      </div>
    </section>
  );
};
