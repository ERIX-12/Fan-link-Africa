'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { PasswordInput } from '@/components/password-input';

export default function ResetPasswordPage() {
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setToken(new URLSearchParams(window.location.search).get('token') ?? '');
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    setError('');
    if (password !== confirmation) {
      setError('The passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      const response = await fetch('/api/auth/password/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword: password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(Array.isArray(data.message) ? data.message.join(', ') : data.message ?? 'Unable to reset password.');
      setMessage(data.message ?? 'Your password has been updated.');
      setPassword('');
      setConfirmation('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset password.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-layout">
      <Link className="brand" href="/">FANLINK<span>AFRICA</span></Link>
      <section className="auth-card">
        <p className="eyebrow">SECURE ACCOUNT RECOVERY</p>
        <h1>Create a new<br /><em>password.</em></h1>
        <p className="auth-intro">Choose a new password with at least 10 characters. Reset links expire after 30 minutes and can only be used once.</p>
        {!token ? <p className="form-error" role="alert">This reset link is missing or invalid. Request a new link to continue.</p> : (
          <form onSubmit={submit}>
            <label>New password<PasswordInput value={password} onChange={setPassword} minLength={10} autoComplete="new-password" /></label>
            <label>Confirm new password<PasswordInput value={confirmation} onChange={setConfirmation} minLength={10} autoComplete="new-password" /></label>
            <button className="primary-button" disabled={busy}>{busy ? 'Updating…' : 'Update password →'}</button>
          </form>
        )}
        {message && <p className="form-message" role="status">{message}</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <p className="auth-switch"><Link href="/login">Return to sign in</Link></p>
        <Link className="back-link" href="/forgot-password">Request another reset link</Link>
      </section>
      <small className="auth-foot">Your match. Your city. Your experience.</small>
    </main>
  );
}
