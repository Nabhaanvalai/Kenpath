import { useEffect, useRef, useState } from 'react';
import { CalendarDays, Check, ArrowRight } from 'lucide-react';
import { today, dateError, reportRange } from '../../../shared/readings.js';
import { api } from '../lib/api.js';
import { formatDate } from '../lib/dates.js';
import { ReadingForm } from './ReadingForm.jsx';
import { ReadingList } from './ReadingList.jsx';
import { ReportSummary } from './ReportSummary.jsx';

export function Dashboard({ user, view, onView }) {
  const [date, setDate] = useState(today);
  const [reportType, setReportType] = useState('mtd');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);
  const [editing, setEditing] = useState(null);
  const [prefill, setPrefill] = useState(null);
  const [notice, setNotice] = useState('');
  const formRef = useRef(null);
  const type = view === 'journal' ? 'daily' : reportType;
  const range = !dateError(date) ? reportRange(date, type) : null;

  useEffect(() => {
    const controller = new AbortController();
    const invalidDate = dateError(date);
    setLoading(true); setError(''); setData(null);
    if (invalidDate) { setError(invalidDate); setLoading(false); return () => controller.abort(); }
    Promise.all([
      api(`/reports?date=${date}&type=${type}`, { signal: controller.signal }),
      type === 'daily' ? api(`/readings?date=${date}`, { signal: controller.signal }) : Promise.resolve({ readings: [] }),
    ]).then(([report, result]) => { setData({ report, readings: result.readings }); })
      .catch((error) => { if (error.name !== 'AbortError') setError(error.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [date, type, revision]);

  useEffect(() => { if (!notice) return; const timer = setTimeout(() => setNotice(''), 5000); return () => clearTimeout(timer); }, [notice]);

  function focusForm() { requestAnimationFrame(() => { formRef.current?.scrollIntoView({ behavior: 'instant', block: 'nearest' }); formRef.current?.querySelector('input[name="value"]')?.focus(); }); }
  function saved(nextDate, message) { setDate(nextDate); setEditing(null); setPrefill(null); setRevision((value) => value + 1); setNotice(message); }

  return <>
    <div className="page-heading"><div><span className="eyebrow">{view === 'journal' ? 'YOUR DAILY CHECK-IN' : 'THE BIGGER PICTURE'}</span><h1>{view === 'journal' ? `Hello, ${user.name.split(' ')[0]}` : 'Your reports'}</h1><p>{view === 'journal' ? 'A simple record of your day, one reading at a time.' : 'A clear summary of the readings you’ve recorded.'}</p></div>
      <label className="date-picker"><span><CalendarDays size={16} />{view === 'journal' ? 'Journal date' : 'Report date'}</span><input aria-label="Selected date" type="date" min="1900-01-01" max={today()} value={date} onChange={(event) => { setDate(event.target.value); setEditing(null); setPrefill(null); setNotice(''); }} /></label>
    </div>
    {view === 'reports' && <div className="report-toolbar"><div className="segmented" role="group" aria-label="Report period">{[['daily', 'Daily'], ['mtd', 'Month-to-date'], ['monthly', 'Monthly']].map(([value, label]) => <button key={value} aria-pressed={reportType === value} className={reportType === value ? 'selected' : ''} onClick={() => setReportType(value)}>{label}</button>)}</div><span className="muted">{type === 'monthly' ? 'The whole previous month' : type === 'mtd' ? 'Month start through the selected date' : 'The selected date'}</span></div>}
    <div className="section-heading"><h2>{type === 'daily' ? 'Day at a glance' : type === 'mtd' ? 'Month so far' : 'Previous month'}</h2>{range && <span>{formatDate(range.start)}{range.start !== range.end && ` – ${formatDate(range.end)}`}</span>}</div>
    {notice && <div className="success-notice" role="status"><Check size={16} />{notice}</div>}
    {loading ? <div className="panel loading" role="status">Loading your journal…</div> : error ? <div className="panel error-state" role="alert"><p>{error}</p><button className="button" onClick={() => setRevision((value) => value + 1)}>Try again</button></div> : data && <>
      <ReportSummary report={data.report} type={type} />
      {view === 'journal' ? <div className="journal-grid"><div><ReadingList key={`${date}-${revision}`} readings={data.readings} onEdit={(reading) => { setEditing(reading); setPrefill(null); focusForm(); }} onAdd={(slot) => { setEditing(null); setPrefill(slot); focusForm(); }} onDeleted={() => saved(date, 'Reading deleted.')} /><button className="report-link" onClick={() => onView('reports')}><span>See how your month adds up</span><span>View reports <ArrowRight size={16} /></span></button></div><div ref={formRef}><ReadingForm key={`${date}-${editing?.id || prefill || 'new'}-${revision}`} date={date} reading={editing} initialSlot={prefill} onSaved={saved} onCancel={() => { setEditing(null); setPrefill(null); }} /></div></div>
        : type === 'daily' ? <ReadingList key={`${date}-${revision}`} readings={data.readings} onEdit={(reading) => { setEditing(reading); onView('journal'); focusForm(); }} onAdd={(slot) => { setPrefill(slot); onView('journal'); focusForm(); }} onDeleted={() => saved(date, 'Reading deleted.')} />
        : data.report.count > 0 && <section className="panel report-detail"><div><h2>{type === 'monthly' ? 'Your previous month, in one place.' : 'Every check-in adds to the picture.'}</h2><p>This summary includes all {data.report.count} readings recorded from {formatDate(data.report.start)} to {formatDate(data.report.end)}.</p></div><button className="button" onClick={() => onView('journal')}>Open daily journal<ArrowRight size={16} /></button></section>}
    </>}
    <footer className="page-footer"><span>Your personal blood glucose journal</span><span>Dates follow India Standard Time (IST).</span></footer>
  </>;
}
