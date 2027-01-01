import type { Attempt, Book } from './progress';
import { problems, type Lang } from './problems';
// Standalone builds keep all attempts on this device. Answers are lazy-loaded
// only after a submission and an explicit request in the Solution tab.
export const localOnly = true;
export const profile = { name: 'My practice', initials: 'AS' };
export async function fetchBook(): Promise<{ records: Book; owner: string }> {
  return { records: {}, owner: 'local' };
}
export async function saveRecord(_payload: string, _leaving: boolean): Promise<Response> {
  throw Error('The static app has no remote record store.');
}
export async function fetchSolution(id: string, lang: Lang, attempt: Attempt) {
  const question = problems.find((p) => p.id === id);
  if (!question || !attempt?.code.trim()) throw Error('Submit an attempt first.');
  const { answer } = await import('./answers');
  return answer(question, lang);
}
