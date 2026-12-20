import { profile } from '../data/profile';
import { useLondonTime } from '../hooks/useLondonTime';

export const Footer = () => {
  const time = useLondonTime();
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <span className="footer-mark" aria-hidden="true">AC</span>
        <div className="footer-meta">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <span className="muted">Designed and built by hand · React & TypeScript</span>
        </div>
        <div className="footer-meta footer-right">
          <span className="label">{profile.location} · {time}</span>
          <a href="#top">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
};
