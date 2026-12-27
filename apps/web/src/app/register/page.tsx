'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PasswordInput } from '@/components/password-input';
import { normalizePhone, postAuth, safeNextPath } from '@/lib/auth';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [next, setNext] = useState<string | null>(null);

  useEffect(() => setNext(safeNextPath(window.location.search)), []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      await postAuth('register', { fullName: name.trim(), email: email.trim(), phone: normalizePhone(phone), password });
      router.push('/login?registered=1' + (next ? '&next=' + encodeURIComponent(next) : ''));
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setBusy(false);
    }
  }

  const loginHref = next ? '/login?next=' + encodeURIComponent(next) : '/login';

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
          <label>Phone number <span className="optional">(optional)</span><input type="tel" placeholder="07… or +2567…" value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" /></label>
          <label>Password<PasswordInput value={password} onChange={setPassword} minLength={10} autoComplete="new-password" /><small>At least 10 characters.</small></label>
          <button className="primary-button" disabled={busy}>{busy ? 'Creating account…' : 'Create account →'}</button>
        </form>
        {message && <p className="form-error" role="alert">{message}</p>}
        <p className="auth-switch">Already registered? <Link href={loginHref}>Sign in</Link></p>
        <Link className="back-link" href="/">← Back to home</Link>
      </section>
      <small className="auth-foot">Your match. Your city. Your experience.</small>
    </main>
  );
}
