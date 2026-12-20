import { useState } from 'react';
import { profile } from '../data/profile';

export const Contact = () => {
  const [copied, setCopied] = useState<'idle' | 'done' | 'failed'>('idle');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied('done');
    } catch {
      setCopied('failed');
    }
    window.setTimeout(() => setCopied('idle'), 2200);
  };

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
          <a className="mail-link" href={`mailto:${profile.email}`}>
            {profile.email}
            <span aria-hidden="true">↗</span>
          </a>
          <button type="button" className="btn btn-ghost" onClick={copy}>
            {copied === 'done' ? 'Copied ✓' : copied === 'failed' ? 'Copy failed: select the address' : 'Copy email'}
          </button>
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
            {profile.linkedin ? (
              <a href={profile.linkedin} target="_blank" rel="noreferrer">
                <span className="label">LinkedIn</span>
                <strong>Adeel Chaudhry</strong>
                <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <div className="placeholder-link">
                <span className="label">LinkedIn</span>
                <strong>Profile link coming soon</strong>
              </div>
            )}
          </li>
          <li>
            <a href={`mailto:${profile.email}`}>
              <span className="label">Email</span>
              <strong>Write to me</strong>
              <span aria-hidden="true">↗</span>
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
};
