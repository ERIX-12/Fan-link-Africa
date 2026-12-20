'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    setError('');
    try {
      const response = await fetch('/api/auth/password/forgot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? 'Unable to request a password reset.');
      setMessage(data.message ?? 'If an eligible account exists, reset instructions will be sent shortly.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to request a password reset.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-layout">
      <Link className="brand" href="/">FANLINK<span>AFRICA</span></Link>
      <section className="auth-card">
        <p className="eyebrow">ACCOUNT RECOVERY</p>
        <h1>Forgot your<br /><em>password?</em></h1>
        <p className="auth-intro">Enter the email address linked to your account. If it is eligible, we will send a secure reset link that expires after 30 minutes.</p>
        <form onSubmit={submit}>
          <label>Email address<input type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
          <button className="primary-button" disabled={busy}>{busy ? 'Sending…' : 'Send reset link →'}</button>
        </form>
        {message && <p className="form-message" role="status">{message}</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <p className="auth-switch">Remembered your password? <Link href="/login">Sign in</Link></p>
        <Link className="back-link" href="/">← Back to home</Link>
      </section>
      <small className="auth-foot">Your match. Your city. Your experience.</small>
    </main>
  );
}
