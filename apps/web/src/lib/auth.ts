// Shared logic for the sign-in and registration pages.

const WAKING_MESSAGE = 'The server is starting up or unreachable. Wait a minute, then try again.';
// Render's free services sleep when idle and can take about a minute to wake.
const REQUEST_TIMEOUT_MS = 90_000;

export async function postAuth<T>(path: 'login' | 'register', body: unknown): Promise<T> {
  let response: Response;
  let data: unknown;
  try {
    response = await fetch(`/api/auth/${path}`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    // Gateway and "not found" pages are HTML or text, so parsing them throws.
    data = await response.json();
  } catch {
    throw new Error(WAKING_MESSAGE);
  }
  if (!response.ok) {
    if (response.status >= 500) throw new Error('Something went wrong on our side. Please try again shortly.');
    const { message } = data as { message?: string | string[] };
    throw new Error(Array.isArray(message) ? message.join(', ') : message ?? 'The request could not be completed.');
  }
  return data as T;
}

// Only allow same-site paths, so ?next= cannot send people to another website.
export function safeNextPath(search: string): string | null {
  const next = new URLSearchParams(search).get('next');
  if (!next) return null;
  const base = 'https://fanlink.invalid';
  const url = new URL(next, base);
  if (url.origin !== base || ['/login', '/register'].includes(url.pathname)) return null;
  const path = url.pathname + url.search + url.hash;
  return path.startsWith('//') ? null : path;
}

// Accepts 0765 517 725, 256765517725 or +256 765-517-725 and returns +256765517725.
export function normalizePhone(input: string): string | undefined {
  const compact = input.replace(/[\s().-]/g, '');
  if (!compact) return undefined;
  if (/^0\d{9}$/.test(compact)) return `+256${compact.slice(1)}`;
  if (/^256\d{9}$/.test(compact)) return `+${compact}`;
  return compact;
}
