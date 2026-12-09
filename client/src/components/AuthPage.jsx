import { useRef, useState } from 'react';
import { ArrowRight, Check, Eye, EyeOff } from 'lucide-react';
import { api } from '../lib/api.js';
import { Brand } from './Brand.jsx';

export function AuthPage({ onLogin, notice }) {
  const [register, setRegister] = useState(false);
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  function useDemoAccount() {
    if (emailRef.current) emailRef.current.value = 'demo@sweety.local';
    if (passwordRef.current) passwordRef.current.value = 'SweetyDemo123!';
    setError('');
  }

  async function submit(event) {
    event.preventDefault();
    setError(''); setBusy(true);
    const body = Object.fromEntries(new FormData(event.currentTarget));
    try { const { user } = await api(`/auth/${register ? 'register' : 'login'}`, { method: 'POST', body }); onLogin(user); }
    catch (error) { setError(error.message); }
    finally { setBusy(false); }
  }

  return <main className="auth-layout">
    <section className="auth-story">
      <Brand />
      <div className="auth-copy"><span className="eyebrow">A LITTLE EVERY DAY</span><h1>Your readings.<br />A clearer picture.</h1><p>A simple place to record your blood glucose and keep track of your daily and monthly readings.</p>
        <div className="sample-reading" aria-hidden="true"><span>Morning (fasting)</span><div>102 <small>mg/dl</small></div><span className="sample-foot"><Check size={14} /> One check-in, recorded.</span></div>
      </div>
      <p className="auth-foot">Small check-ins. One personal journal.</p>
    </section>
    <section className="auth-main"><div className="auth-form-wrap">
      <span className="eyebrow">WELCOME TO SWEETY</span>
      <h2>{register ? 'Start your journal' : 'Welcome back'}</h2>
      <p className="muted">{register ? 'Create an account to keep your readings in one place.' : 'Log in to pick up where you left off.'}</p>
      {notice && <p className="notice" role="status">{notice}</p>}
      <form onSubmit={submit} className="stack">
        {register && <label>Full name<input name="name" autoComplete="name" required maxLength={80} placeholder="Your name" /></label>}
        <label>Email address<input ref={emailRef} name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" /></label>
        <label>Password<div className="password-input"><input ref={passwordRef} name="password" type={visible ? 'text' : 'password'} autoComplete={register ? 'new-password' : 'current-password'} required minLength={8} placeholder={register ? 'At least 8 characters' : 'Enter your password'} /><button type="button" className="icon-button" aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="button primary full" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Log in'}<ArrowRight size={17} /></button>
      </form>
      {!register && <div className="demo-box"><p><strong>Demo account</strong> (sample data, no sign-up needed)</p><p>Email: <code>demo@sweety.local</code><br />Password: <code>SweetyDemo123!</code></p><button type="button" className="text-button" disabled={busy} onClick={useDemoAccount}>Fill demo credentials</button></div>}
      <p className="auth-switch">{register ? 'Already have an account?' : 'New to Sweety?'} <button className="text-button" disabled={busy} onClick={() => { setRegister(!register); setError(''); }}>{register ? 'Log in' : 'Create an account'}</button></p>
      <p className="private-note">Your journal is private. Only you can view your readings.</p>
    </div></section>
  </main>;
}
