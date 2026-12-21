'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PasswordInput } from '@/components/password-input';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('registered') === '1') {
      setNotice('Your supporter account has been created. Sign in to continue.');
    }
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(Array.isArray(data.message) ? data.message.join(', ') : data.message ?? 'Unable to sign in');
      const requested = new URLSearchParams(window.location.search).get('next');
      const safeNext = requested && requested.startsWith('/') && !requested.startsWith('//') && !['/login', '/register'].includes(requested) ? requested : null;
      router.push(data.user.role === 'ADMIN' ? '/admin' : data.user.role.startsWith('BUSINESS_') ? '/business/portal' : safeNext ?? '/dashboard');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Sign in failed');
    } finally {
      setBusy(false);
    }
  }

  const requestedNext = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('next') : null;
  const registerHref = requestedNext && requestedNext.startsWith('/') && !requestedNext.startsWith('//') ? '/register?next=' + encodeURIComponent(requestedNext) : '/register';

  return (
    <main className="auth-layout">
      <Link className="brand" href="/">FANLINK<span>AFRICA</span></Link>
      <section className="auth-card">
        <p className="eyebrow">WELCOME BACK</p>
        <h1>Good to see<br /><em>you again.</em></h1>
        <p className="auth-intro">Sign in to continue your FANLINK AFRICA experience.</p>
        <form onSubmit={submit}>
          <label>Email address<input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" /></label>
          <label>Password<PasswordInput value={password} onChange={setPassword} minLength={10} autoComplete="current-password" /></label>
          <div className="auth-forgot-row"><Link href="/forgot-password">Forgot password?</Link></div>
          <button className="primary-button" disabled={busy}>{busy ? 'Signing in…' : 'Sign in →'}</button>
        </form>
        {notice && <p className="form-message" role="status">{notice}</p>}
        {message && <p className="form-error" role="alert">{message}</p>}
        <p className="auth-switch">New to FANLINK? <Link href={registerHref}>Create an account</Link></p>
        <Link className="back-link" href="/">← Back to home</Link>
      </section>
      <small className="auth-foot">Your match. Your city. Your experience.</small>
    </main>
  );
}
