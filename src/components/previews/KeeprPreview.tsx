// Illustrative mock-up in Keepr's own "thermal print" style (sand paper, ink, tomato accent).
const receipts = [
  { shop: 'Northgate Electrical', item: 'Noise-cancelling headphones', price: '£199.00', pill: 'Return closes in 3 days', tone: 'urgent' },
  { shop: 'Harlow & Co', item: 'Washing machine', price: '£449.00', pill: 'Warranty ends next month', tone: 'soon' },
  { shop: 'Homestead', item: 'Desk lamp', price: '£24.99', pill: 'Kept · proof of purchase', tone: 'calm' },
];

export const KeeprPreview = ({ large = false }: { large?: boolean }) => (
  <div className={`kp ${large ? 'kp-large' : ''}`} role="img" aria-label="Illustration of the Keepr app: a receipt list with return and warranty deadlines, next to a scanned receipt">
    <div className="kp-phone">
      <div className="kp-notch" />
      <div className="kp-screen">
        <div className="kp-top">
          <span className="kp-title">Receipts</span>
          <span className="kp-add">+ Scan</span>
        </div>
        <div className="kp-attn">
          <span className="kp-mono">Needs attention</span>
          <strong>1 return window closing</strong>
        </div>
        {receipts.map((r) => (
          <div className="kp-row" key={r.shop}>
            <div>
              <span className="kp-shop">{r.shop}</span>
              <span className="kp-item">{r.item}</span>
              <span className={`kp-pill ${r.tone}`}>{r.pill}</span>
            </div>
            <span className="kp-mono kp-price">{r.price}</span>
          </div>
        ))}
        <div className="kp-tabs">
          <span className="on">Receipts</span><span>Calendar</span><span>Insights</span><span>Subs</span>
        </div>
      </div>
    </div>

    <div className="kp-receipt">
      <div className="kp-scan" />
      <span className="kp-mono kp-center">NORTHGATE ELECTRICAL</span>
      <span className="kp-mono kp-center kp-dim">12/12 · 14:32</span>
      <hr />
      <span className="kp-mono kp-line"><span>Headphones</span><span>199.00</span></span>
      <span className="kp-mono kp-line kp-dim"><span>VAT incl.</span><span>33.17</span></span>
      <hr />
      <span className="kp-mono kp-line kp-total"><span>TOTAL</span><span>£199.00</span></span>
      <span className="kp-stamp">KEPT</span>
      <div className="kp-rights">
        <span className="kp-mono">Your rights</span>
        <p>Faulty within 30 days: full refund under the Consumer Rights Act 2015.</p>
      </div>
    </div>
  </div>
);
