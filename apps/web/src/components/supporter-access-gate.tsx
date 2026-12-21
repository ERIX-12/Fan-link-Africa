'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';

export function SupporterAccessGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/auth/me', { credentials: 'include', cache: 'no-store' })
      .then(async (response) => {
        if (response.status === 401 || response.status === 403) {
          const next = pathname || '/discover';
          router.replace('/login?next=' + encodeURIComponent(next));
          return false;
        }
        if (!response.ok) throw new Error('We could not verify your sign-in. Please try again.');
        return true;
      })
      .then((allowed) => { if (active && allowed) setChecking(false); })
      .catch((cause) => { if (active) { setError(cause instanceof Error ? cause.message : 'Unable to verify your account.'); setChecking(false); } });
    return () => { active = false; };
  }, [pathname, router]);

  if (checking) return <main className="auth-layout"><section className="auth-card"><p className="eyebrow">SUPPORTER ACCESS</p><h1>Checking your<br/><em>account…</em></h1><p className="auth-intro">Please wait while FANLINK verifies your sign-in.</p></section></main>;
  if (error) return <main className="auth-layout"><section className="auth-card"><p className="eyebrow">SIGN-IN CHECK</p><h1>Access could<br/><em>not be checked.</em></h1><p className="form-error" role="alert">{error}</p><button className="primary-button" onClick={() => window.location.reload()}>Try again →</button><a className="back-link" href="/login">Sign in</a></section></main>;
  return <>{children}</>;
}
