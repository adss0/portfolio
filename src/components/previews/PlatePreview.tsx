// Concept illustration: the view through the smart glasses while a plate is read on the device.
export const PlatePreview = ({ large = false }: { large?: boolean }) => (
  <div className={`pv ${large ? 'pv-large' : ''}`} role="img" aria-label="Concept illustration of Plate VR: the view through smart glasses with a number plate detected and read on the device while offline">
    <svg className="pv-scene" viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="pv-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a2020" />
          <stop offset="1" stopColor="#0c0f10" />
        </linearGradient>
        <linearGradient id="pv-car" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a4244" />
          <stop offset="1" stopColor="#1c2122" />
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#pv-sky)" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={40 + i * 130} y="60" width="4" height="250" fill="#ffffff08" />
      ))}
      <rect x="0" y="320" width="800" height="130" fill="#0a0c0d" />
      <path d="M0 380 L800 360" stroke="#d8f36a22" strokeWidth="3" strokeDasharray="30 22" />
      <path d="M210 300 Q230 190 330 175 L480 175 Q570 190 590 300 Z" fill="url(#pv-car)" />
      <path d="M270 240 Q290 200 340 195 L465 195 Q515 205 530 240 Z" fill="#11181a" />
      <rect x="180" y="290" width="440" height="80" rx="18" fill="#2b3234" />
      <circle cx="230" cy="318" r="16" fill="#f1f0eb" opacity=".85" />
      <circle cx="570" cy="318" r="16" fill="#f1f0eb" opacity=".85" />
      <rect x="320" y="318" width="160" height="40" rx="5" fill="#f2d21f" />
      <text x="400" y="347" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontWeight="700" fontSize="24" fill="#111">AB12 CDE</text>
      <rect x="170" y="370" width="40" height="40" rx="6" fill="#0d1011" />
      <rect x="590" y="370" width="40" height="40" rx="6" fill="#0d1011" />
    </svg>

    <div className="pv-lens" />
    <div className="pv-box">
      <span className="pv-corner tl" /><span className="pv-corner tr" /><span className="pv-corner bl" /><span className="pv-corner br" />
    </div>
    <div className="pv-hud pv-read">
      <span className="label">Plate read</span>
      <strong>AB12 CDE</strong>
      <span className="pv-conf">On device · no network</span>
    </div>
    <div className="pv-hud pv-status">
      <span><i />QVAC · local</span>
      <span className="off">Offline</span>
    </div>
    <div className="pv-hud pv-action">Add to ticket →</div>
  </div>
);
