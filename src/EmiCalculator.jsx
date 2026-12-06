import { useMemo, useState } from 'react';
import { validate, calculateEmi, formatINR } from './emi.js';
import './styles.css';

const initial = { amount: '500000', rate: '10.5', tenure: '5', tenureUnit: 'years' };

export default function EmiCalculator() {
  const [form, setForm] = useState(initial);
  // Only show a field's error once the user has edited or left it.
  const [touched, setTouched] = useState({});

  const { values, errors } = useMemo(() => validate(form), [form]);
  const isValid = Object.keys(errors).length === 0;
  const result = isValid ? calculateEmi(values.amount, values.rate, values.tenure) : null;

  const update = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setTouched((t) => ({ ...t, [field]: true }));
  };
  const blur = (field) => () => setTouched((t) => ({ ...t, [field]: true }));
  const showError = (field) => touched[field] && errors[field];

  const interestShare = result && result.totalPayment > 0
    ? (result.totalInterest / result.totalPayment) * 100
    : 0;

  return (
    <section className="emi-card" aria-labelledby="emi-title">
      <h1 id="emi-title">Loan EMI Calculator</h1>

      <form className="emi-form" onSubmit={(e) => e.preventDefault()} noValidate>
        <Field label="Loan amount (₹)" id="amount" error={showError('amount')}>
          <input id="amount" type="number" inputMode="decimal" min="0" step="1000"
            value={form.amount} onChange={update('amount')} onBlur={blur('amount')}
            aria-invalid={!!showError('amount')} aria-describedby="amount-error" />
        </Field>

        <Field label="Interest rate (% per year)" id="rate" error={showError('rate')}>
          <input id="rate" type="number" inputMode="decimal" min="0" step="0.05"
            value={form.rate} onChange={update('rate')} onBlur={blur('rate')}
            aria-invalid={!!showError('rate')} aria-describedby="rate-error" />
        </Field>

        <Field label="Tenure" id="tenure" error={showError('tenure')}>
          <div className="tenure-row">
            <input id="tenure" type="number" inputMode="numeric" min="1" step="1"
              value={form.tenure} onChange={update('tenure')} onBlur={blur('tenure')}
              aria-invalid={!!showError('tenure')} aria-describedby="tenure-error" />
            <select aria-label="Tenure unit" value={form.tenureUnit} onChange={update('tenureUnit')}>
              <option value="years">Years</option>
              <option value="months">Months</option>
            </select>
          </div>
        </Field>
      </form>

      <div className="emi-result" aria-live="polite">
        {result ? (
          <>
            <div className="emi-main">
              <span>Monthly EMI</span>
              <strong>{formatINR(result.emi)}</strong>
            </div>
            <dl className="emi-breakdown">
              <div><dt>Principal</dt><dd>{formatINR(values.amount)}</dd></div>
              <div><dt>Total interest</dt><dd>{formatINR(result.totalInterest)}</dd></div>
              <div><dt>Total payable</dt><dd>{formatINR(result.totalPayment)}</dd></div>
            </dl>
            <div className="emi-bar" role="img"
              aria-label={`Interest is ${interestShare.toFixed(1)}% of total payable`}>
              <div className="emi-bar-interest" style={{ width: `${interestShare}%` }} />
            </div>
            <p className="emi-bar-legend">
              <span className="dot principal" /> Principal
              <span className="dot interest" /> Interest ({interestShare.toFixed(1)}%)
            </p>
          </>
        ) : (
          <p className="emi-empty">Fix the highlighted fields to see your EMI.</p>
        )}
      </div>
    </section>
  );
}

function Field({ label, id, error, children }) {
  return (
    <div className={`emi-field${error ? ' has-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      <p className="emi-error" id={`${id}-error`}>{error || ''}</p>
    </div>
  );
}
