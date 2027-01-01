import { useMemo, useState } from 'react';
import CommentWidget from './CommentWidget.jsx';

const currency = new Intl.NumberFormat('el-GR', {
  style: 'currency',
  currency: 'EUR',
});

function Amount({ value }) {
  return <>{currency.format(value)}</>;
}

const toNumber = (value) => Number(String(value).replace(',', '.'));
// Επιτρέπει μόνο ένα δεκαδικό διαχωριστικό (η πρώτη τελεία ή κόμμα)
const cleanDecimal = (value) => {
  const cleaned = value.replace(/[^0-9.,]/g, '');
  const index = cleaned.search(/[.,]/);
  if (index === -1) return cleaned;
  return cleaned.slice(0, index + 1) + cleaned.slice(index + 1).replace(/[.,]/g, '');
};
const closeKeyboard = (event) => { if (event.key === 'Enter') event.currentTarget.blur(); };

const VAT_RATES = [6, 13, 24];

export default function App() {
  const [purchasePrice, setPurchasePrice] = useState('');
  const [profitRate, setProfitRate] = useState('40');
  const [vatRate, setVatRate] = useState(24);

  const results = useMemo(() => {
    const cost = Math.max(0, toNumber(purchasePrice) || 0);
    const profitPercent = Math.max(0, toNumber(profitRate) || 0);
    const vatPercent = vatRate;
    const profit = cost * (profitPercent / 100);
    const netSellingPrice = cost + profit;
    const vat = netSellingPrice * (vatPercent / 100);

    const exactPrice = netSellingPrice + vat;
    // Στρογγυλοποίηση προς τα πάνω στα 10 λεπτά (1,74 → 1,80)
    const finalPrice = Math.ceil(Math.round(exactPrice * 1000) / 10 / 10) / 10;
    const rounding = finalPrice - exactPrice;

    return { cost, profit, netSellingPrice, vat, rounding, finalPrice };
  }, [purchasePrice, profitRate, vatRate]);

  function reset() {
    setPurchasePrice('');
    setProfitRate('40');
    setVatRate(24);
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="Αρχική σελίδα">
          <span className="brand-mark" aria-hidden="true">€</span>
          <span>Τιμή<span className="brand-light">Τελική</span></span>
        </a>
        <span className="local-badge"><span className="status-dot" /> Υπολογισμός στη συσκευή σου</span>
      </header>

      <div className="mobile-total" aria-live="polite">
        <div><span>ΤΕΛΙΚΗ ΤΙΜΗ</span><small>Συμπεριλαμβανομένου ΦΠΑ</small></div>
        <strong><Amount value={results.finalPrice} /></strong>
      </div>

      <section className="intro" id="home">
        <div className="eyebrow"><span>✦</span> ΑΠΛΟΣ ΥΠΟΛΟΓΙΣΜΟΣ ΤΙΜΗΣ</div>
        <h1>Βρες την τελική<br /><span>τιμή πώλησης.</span></h1>
        <p>Πρόσθεσε το κέρδος και τον ΦΠΑ στην καθαρή τιμή αγοράς, εύκολα και γρήγορα.</p>
      </section>

      <section className="calculator" aria-label="Υπολογιστής τιμής πώλησης">
        <div className="form-panel">
          <div className="section-heading">
            <div className="step-number">01</div>
            <div><h2>Στοιχεία υπολογισμού</h2><p>Συμπλήρωσε τις τιμές παρακάτω</p></div>
          </div>

          <label className="field-label" htmlFor="purchase-price">Καθαρή τιμή αγοράς</label>
          <div className="input-wrap price-input">
            <input id="purchase-price" type="text" inputMode="decimal" enterKeyHint="done" autoComplete="off" onKeyDown={closeKeyboard} placeholder="0,00" value={purchasePrice} onChange={(event) => setPurchasePrice(cleanDecimal(event.target.value))} />
            <span className="input-suffix">€</span>
          </div>

          <div className="field-grid">
            <div>
              <label className="field-label" htmlFor="profit-rate">Ποσοστό κέρδους</label>
              <div className="input-wrap">
                <input id="profit-rate" type="text" inputMode="decimal" enterKeyHint="done" autoComplete="off" onKeyDown={closeKeyboard} value={profitRate} onChange={(event) => setProfitRate(cleanDecimal(event.target.value))} />
                <span className="input-suffix">%</span>
              </div>
              <p className="field-hint">Υπολογίζεται πάνω στην τιμή αγοράς</p>
            </div>
            <div>
              <span className="field-label" id="vat-label">ΦΠΑ</span>
              <div className="segmented" role="radiogroup" aria-labelledby="vat-label">
                {VAT_RATES.map((rate) => (
                  <button key={rate} type="button" role="radio" aria-checked={vatRate === rate} className={vatRate === rate ? 'active' : ''} onClick={() => setVatRate(rate)}>{rate}%</button>
                ))}
              </div>
              <p className="field-hint">Εφαρμόζεται στην τιμή πώλησης</p>
            </div>
          </div>

          <div className="formula-note"><span className="info-icon" aria-hidden="true">i</span><span>Το κέρδος υπολογίζεται ως ποσοστό πάνω στην καθαρή τιμή αγοράς.</span></div>
          <button className="reset-button" type="button" onClick={reset}><span aria-hidden="true">↻</span> Επαναφορά τιμών</button>
        </div>

        <aside className="result-panel" aria-live="polite" aria-label="Αποτελέσματα υπολογισμού">
          <div className="result-header"><div><div className="result-overline">ΑΝΑΛΥΣΗ ΤΙΜΗΣ</div><h2>Το αποτέλεσμα</h2></div><span className="chart-icon" aria-hidden="true">↗</span></div>

          <div className="total-card"><div><span>ΤΕΛΙΚΗ ΤΙΜΗ</span><small>Συμπεριλαμβανομένου ΦΠΑ</small></div><strong><Amount value={results.finalPrice} /></strong></div>

          <div className="breakdown">
            <div className="result-row"><span>Καθαρή τιμή αγοράς</span><strong><Amount value={results.cost} /></strong></div>
            <div className="result-row"><span>Κέρδος ({toNumber(profitRate) || 0}%)</span><strong className="positive">+ <Amount value={results.profit} /></strong></div>
            <div className="result-row subtotal"><span>Τιμή πώλησης χωρίς ΦΠΑ</span><strong><Amount value={results.netSellingPrice} /></strong></div>
            <div className="result-row"><span>ΦΠΑ ({vatRate}%)</span><strong><Amount value={results.vat} /></strong></div>
            <div className="result-row"><span>Στρογγυλοποίηση</span><strong><Amount value={results.rounding} /></strong></div>
          </div>

          <p className="privacy-note"><span aria-hidden="true">✓</span> Οι υπολογισμοί γίνονται άμεσα. Δεν αποθηκεύονται στοιχεία.</p>
        </aside>
      </section>

      <footer>Φτιαγμένο για γρήγορους και ξεκάθαρους υπολογισμούς <span aria-hidden="true">·</span> Όλα τα ποσά σε ευρώ (€)</footer>

      <CommentWidget />
    </main>
  );
}
