'use client';

import Link from 'next/link';
import { useState } from 'react';
import { PasswordInput } from '@/components/password-input';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName: name, email, phone: phone || undefined, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(Array.isArray(data.message) ? data.message.join(', ') : data.message ?? 'Registration failed');
      setMessage('Your account request was received. Account activation and email verification must be completed before sign-in.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-layout">
      <Link className="brand" href="/">FANLINK<span>AFRICA</span></Link>
      <section className="auth-card">
        <p className="eyebrow">JOIN THE COMMUNITY</p>
        <h1>Be part of<br /><em>the journey.</em></h1>
        <p className="auth-intro">Create your free supporter account.</p>
        <form onSubmit={submit}>
          <label>Full name<input required minLength={2} value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" /></label>
          <label>Email address<input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" /></label>
          <label>Phone number <span className="optional">(optional, international format)</span><input type="tel" placeholder="+2567…" value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" /></label>
          <label>Password<PasswordInput value={password} onChange={setPassword} minLength={10} autoComplete="new-password" /><small>At least 10 characters.</small></label>
          <button className="primary-button" disabled={busy}>{busy ? 'Creating account…' : 'Create account →'}</button>
        </form>
        {message && <p className="form-message" role="status">{message}</p>}
        <p className="auth-switch">Already registered? <Link href="/login">Sign in</Link></p>
        <Link className="back-link" href="/">← Back to home</Link>
      </section>
      <small className="auth-foot">Your match. Your city. Your experience.</small>
    </main>
  );
}
