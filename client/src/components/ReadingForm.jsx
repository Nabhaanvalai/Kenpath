import { useState } from 'react';
import { Plus, Check, X } from 'lucide-react';
import { SLOTS, today, readingErrors } from '../../../shared/readings.js';
import { api } from '../lib/api.js';

export function ReadingForm({ date, reading, initialSlot, onSaved, onCancel }) {
  const [fields, setFields] = useState({ date: reading?.date || date, slot: reading?.slot || initialSlot || 'morning', value: reading?.value ?? '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  function change(event) { setFields({ ...fields, [event.target.name]: event.target.value }); setErrors({ ...errors, [event.target.name]: undefined }); setError(''); }

  async function submit(event) {
    event.preventDefault();
    const body = { ...fields, value: fields.value === '' ? '' : Number(fields.value) };
    const nextErrors = readingErrors(body);
    setErrors(nextErrors); setError('');
    if (Object.keys(nextErrors).length) return;
    setBusy(true);
    try {
      await api(`/readings${reading ? `/${reading.id}` : ''}`, { method: reading ? 'PUT' : 'POST', body });
      onSaved(body.date, reading ? 'Reading updated.' : 'Reading added.');
    } catch (error) { setErrors(error.fields || {}); setError(error.fields ? '' : error.message); }
    finally { setBusy(false); }
  }

  return <section className="panel form-panel" aria-labelledby="reading-form-title">
    <div className="panel-heading"><h2 id="reading-form-title">{reading ? 'Edit reading' : 'Add a reading'}</h2>{reading ? <button className="icon-button" aria-label="Cancel editing" onClick={onCancel} disabled={busy}><X size={18} /></button> : <Plus size={19} className="muted" />}</div>
    <p className="muted form-intro">{reading ? 'Update the details of this check-in.' : 'A quick check-in for your daily journal.'}</p>
    <form className="stack" noValidate onSubmit={submit}>
      <fieldset disabled={busy}>
        <label>Date<input name="date" type="date" min="1900-01-01" max={today()} value={fields.date} onChange={change} aria-invalid={!!errors.date} aria-describedby={errors.date ? 'date-error' : undefined} /></label>
        {errors.date && <p id="date-error" className="field-error" role="alert">{errors.date}</p>}
        <label>Time slot<select name="slot" value={fields.slot} onChange={change} aria-invalid={!!errors.slot} aria-describedby={errors.slot ? 'slot-error' : undefined}>{SLOTS.map((slot) => <option key={slot.value} value={slot.value}>{slot.label}</option>)}</select></label>
        {errors.slot && <p id="slot-error" className="field-error" role="alert">{errors.slot}</p>}
        <label>Glucose value<div className="value-input"><input name="value" type="number" inputMode="numeric" min="40" max="600" step="1" placeholder="e.g. 102" value={fields.value} onChange={change} aria-invalid={!!errors.value} aria-describedby={errors.value ? 'value-error' : 'value-help'} /><span>mg/dl</span></div></label>
        {errors.value ? <p id="value-error" className="field-error" role="alert">{errors.value}</p> : <p id="value-help" className="field-help">Whole numbers from 40 to 600 mg/dl.</p>}
      </fieldset>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="button primary full" disabled={busy}>{reading ? <Check size={17} /> : <Plus size={17} />}{busy ? 'Saving…' : reading ? 'Save changes' : 'Save reading'}</button>
      {reading && <button type="button" className="button full" onClick={onCancel} disabled={busy}>Cancel</button>}
    </form>
    <p className="form-foot">One reading per slot. Up to four each day.</p>
  </section>;
}
