// Illustrative mock-up of CareerPilot's tracker, using the app's teal palette and real status names.
const columns = [
  { name: 'Drafted', cards: [['Northwind Labs', 'Backend Engineer'], ['Fernhill Health', 'Graduate SWE']] },
  { name: 'Sent', cards: [['Kestrel Data', 'Software Engineer'], ['Atlas Freight', 'Python Developer'], ['Brightwater', 'Graduate Engineer']] },
  { name: 'Interview', cards: [['Halcyon Pay', 'Backend Engineer']] },
  { name: 'Offer', cards: [] as string[][] },
];

const nav = ['Dashboard', 'Find jobs', 'Tracker', 'Apply', 'Documents', 'Settings'];

export const CareerPilotPreview = ({ large = false }: { large?: boolean }) => (
  <div className={`cp ${large ? 'cp-large' : ''}`} role="img" aria-label="Illustration of the CareerPilot desktop app: a kanban tracker of job applications with a tailored cover letter panel">
    <div className="cp-window">
      <div className="cp-bar"><i /><i /><i /><span>CareerPilot</span></div>
      <div className="cp-body">
        <aside className="cp-side">
          <span className="cp-brand">CareerPilot</span>
          {nav.map((n) => (
            <span key={n} className={n === 'Tracker' ? 'on' : ''}>{n}</span>
          ))}
          <span className="cp-online"><i />Backend: Online</span>
        </aside>
        <div className="cp-main">
          <div className="cp-head">
            <strong>Tracker</strong>
            <div className="cp-stats">
              <span><b>6</b> sent</span><span><b>1</b> interview</span><span><b>2</b> drafts</span>
            </div>
          </div>
          <div className="cp-board">
            {columns.map((col) => (
              <div className="cp-col" key={col.name}>
                <span className="cp-colname">{col.name} <em>{col.cards.length}</em></span>
                {col.cards.map(([co, role]) => (
                  <div className="cp-card" key={co}>
                    <b>{co}</b>
                    <span>{role}</span>
                  </div>
                ))}
                {col.cards.length === 0 && <div className="cp-empty">Drop here</div>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
    <div className="cp-letter">
      <span className="cp-tag">Cover letter · tailored</span>
      <p className="cp-lines"><i /><i /><i style={{ width: '70%' }} /><i /><i style={{ width: '55%' }} /></p>
      <div className="cp-ats"><span>ATS check</span><b>92</b></div>
      <div className="cp-approve">Approve & send</div>
    </div>
  </div>
);
