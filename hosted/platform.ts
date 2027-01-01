import type { Attempt, Book } from './progress';
import type { Lang } from './problems';
export const localOnly = false;
export const profile = { name: 'My practice', initials: 'AS' };
export async function fetchBook(): Promise<{ records: Book; owner: string }> {
  const response = await fetch('/api/practice', {
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw Error('Practice history unavailable');
  return (await response.json()) as { records: Book; owner: string };
}
export async function saveRecord(payload: string, leaving: boolean) {
  return fetch('/api/practice', {
    method: 'POST',
    body: payload,
    headers: { 'Content-Type': 'application/json' },
    keepalive: leaving && payload.length < 48000,
  });
}
export async function fetchSolution(id: string, lang: Lang, attempt: Attempt) {
  const r = await fetch('/api/solution', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, lang, reveal: true, attempt: attempt.code, attemptLang: attempt.lang }),
  });
  if (!r.ok) throw Error('Solution unavailable');
  return r.text();
}
