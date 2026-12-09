import { useState } from 'react';
import { Sunrise, Coffee, Sun, Moon, Pencil, Trash2, Plus } from 'lucide-react';
import { SLOTS } from '../../../shared/readings.js';
import { api } from '../lib/api.js';

const icons = [Sunrise, Coffee, Sun, Moon];

export function ReadingList({ readings, onEdit, onAdd, onDeleted }) {
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function remove(reading) {
    setBusy(true); setError('');
    try { await api(`/readings/${reading.id}`, { method: 'DELETE' }); setDeleting(null); onDeleted(); }
    catch (error) { setError(error.message); }
    finally { setBusy(false); }
  }
  return <section className="panel readings-panel" aria-labelledby="readings-title">
    <div className="panel-heading"><h2 id="readings-title">Daily readings</h2><span className="badge">{readings.length} of 4 recorded</span></div>
    {readings.length === 0 && <p className="empty-inline">A fresh page. Add your first reading for this day.</p>}
    <div className="reading-list">{SLOTS.map((slot, index) => {
      const reading = readings.find((item) => item.slot === slot.value);
      const Icon = icons[index];
      return <div className="reading-row" key={slot.value}>
        <span className={`slot-icon slot-${index}`}><Icon size={20} strokeWidth={1.6} /></span>
        <div className="slot-copy"><h3>{slot.label}</h3><p>{slot.hint}</p></div>
        {reading ? <><div className="reading-value">{reading.value}<small>mg/dl</small></div><div className="row-actions"><button className="icon-button" aria-label={`Edit ${slot.label} reading`} onClick={() => onEdit(reading)}><Pencil size={16} /></button><button className="icon-button danger" aria-label={`Delete ${slot.label} reading`} onClick={() => { setDeleting(reading.id); setError(''); }}><Trash2 size={16} /></button></div></> : <button className="add-slot" aria-label={`Add ${slot.label} reading`} onClick={() => onAdd(slot.value)}><Plus size={15} />Add reading</button>}
        {deleting === reading?.id && <div className="delete-confirm"><span>Delete this {slot.label.toLowerCase()} reading?</span><div><button className="button small" disabled={busy} onClick={() => setDeleting(null)}>Keep it</button><button className="button small destructive" disabled={busy} onClick={() => remove(reading)}>{busy ? 'Deleting…' : 'Delete reading'}</button></div>{error && <p className="field-error" role="alert">{error}</p>}</div>}
      </div>;
    })}</div>
    <p className="panel-foot">All readings are in mg/dl.</p>
  </section>;
}
