import { BookOpen, BarChart3, LogOut, Droplet } from 'lucide-react';
import { Brand } from './Brand.jsx';

export function Shell({ user, view, onView, onLogout, busy, children }) {
  return <div className="app-shell">
    <a className="skip-link" href="#main">Skip to content</a>
    <aside className="sidebar">
      <Brand />
      <nav aria-label="Main navigation"><span className="nav-label">YOUR JOURNAL</span>
        <button className={`nav-item ${view === 'journal' ? 'active' : ''}`} aria-current={view === 'journal' ? 'page' : undefined} onClick={() => onView('journal')}><BookOpen size={19} />Daily journal</button>
        <button className={`nav-item ${view === 'reports' ? 'active' : ''}`} aria-current={view === 'reports' ? 'page' : undefined} onClick={() => onView('reports')}><BarChart3 size={19} />Reports</button>
      </nav>
      <div className="sidebar-bottom"><div className="sidebar-note"><Droplet size={20} /><p>A little consistency.<br /><strong>A clearer picture.</strong></p></div>
        <div className="user-info"><span className="avatar">{user.name.charAt(0).toUpperCase()}</span><div><strong>{user.name}</strong><span>Personal account</span></div><button className="icon-button" aria-label="Log out" title="Log out" onClick={onLogout} disabled={busy}><LogOut size={18} /></button></div>
      </div>
    </aside>
    <div className="workspace"><header className="topbar"><span>My workspace <span className="breadcrumb">/ {view === 'journal' ? 'Daily journal' : 'Reports'}</span></span><span className="topbar-note">One day at a time</span></header><main id="main" className="main-content">{children}</main></div>
  </div>;
}
