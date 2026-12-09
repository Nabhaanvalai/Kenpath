import { useEffect, useState } from 'react';
import { api } from './lib/api.js';
import { AuthPage } from './components/AuthPage.jsx';
import { Brand } from './components/Brand.jsx';
import { Dashboard } from './components/Dashboard.jsx';
import { Shell } from './components/Shell.jsx';

export function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [view, setView] = useState('journal');
  const [busy, setBusy] = useState(false);

  async function loadUser() {
    setLoading(true); setError('');
    try { const data = await api('/auth/me'); setUser(data.user); }
    catch (error) { if (error.status !== 401) setError(error.message); }
    finally { setLoading(false); }
  }
  useEffect(() => {
    loadUser();
    const expired = () => { setUser(null); setNotice('Your session has expired. Please log in again.'); };
    window.addEventListener('session-expired', expired);
    return () => window.removeEventListener('session-expired', expired);
  }, []);

  async function logout() {
    setBusy(true);
    try { await api('/auth/logout', { method: 'POST' }); setUser(null); setNotice(''); setView('journal'); }
    catch (error) { setError(error.message); }
    finally { setBusy(false); }
  }

  if (loading) return <div className="startup"><Brand /><p role="status">Opening your journal…</p></div>;
  if (error && !user) return <div className="startup"><Brand /><p role="alert">{error}</p><button className="button primary" onClick={loadUser}>Try again</button></div>;
  if (!user) return <AuthPage notice={notice} onLogin={(user) => { setUser(user); setNotice(''); setView('journal'); }} />;
  return <Shell user={user} view={view} onView={setView} onLogout={logout} busy={busy}>
    {error && <div className="error" role="alert">{error}<button className="text-button" onClick={() => setError('')}>Dismiss</button></div>}
    <Dashboard user={user} view={view} onView={setView} />
  </Shell>;
}
