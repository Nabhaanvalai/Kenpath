import { ArrowUpRight, ArrowDownRight, Activity, Hash, BookOpen } from 'lucide-react';
import { formatDate } from '../lib/dates.js';

export function ReportSummary({ report, type }) {
  const metrics = [
    { label: 'Average reading', value: report.average?.toFixed(1), icon: Activity, detail: 'Across recorded readings' },
    { label: 'Highest reading', value: report.highest, icon: ArrowUpRight, detail: 'Highest recorded value' },
    { label: 'Lowest reading', value: report.lowest, icon: ArrowDownRight, detail: 'Lowest recorded value' },
    { label: 'Total readings', value: report.count, icon: Hash, detail: type === 'daily' ? 'Up to 4 readings per day' : 'In the selected period' },
  ];
  return <>
    <div className="stats-grid">{metrics.map(({ label, value, icon: Icon, detail }, index) => <section className={`panel stat-panel ${index === 0 ? 'stat-featured' : ''}`} key={label}><div className="stat-label">{label}<Icon size={17} strokeWidth={1.6} /></div><div className="stat-number">{value ?? '—'}{index < 3 && <small>mg/dl</small>}</div><p>{detail}</p></section>)}</div>
    {report.count === 0 && type !== 'daily' && <section className="panel empty-state"><BookOpen size={30} strokeWidth={1.3} /><h2>No readings in this period</h2><p>Your report will appear here when you record readings between<br />{formatDate(report.start)} and {formatDate(report.end)}.</p></section>}
  </>;
}
