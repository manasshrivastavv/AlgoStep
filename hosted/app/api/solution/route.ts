import { problems } from '@/lib/problems';
import { answer } from '@/lib/answers';
import { getChatGPTUser } from '../../chatgpt-auth';
import { template } from '@/lib/driver';
export async function POST(request: Request) {
  if (process.env.NODE_ENV !== 'development' && !(await getChatGPTUser()))
    return new Response(null, { status: 401 });
  const input = (await request.json().catch(() => null)) as {
    id: string;
    lang: import('@/lib/problems').Lang;
    attemptLang: import('@/lib/problems').Lang;
    attempt: string;
    reveal: boolean;
  } | null;
  const p = problems.find((p) => p.id === input?.id);
  if (
    !p ||
    input?.reveal !== true ||
    !['C', 'C++', 'Java'].includes(input.lang) ||
    !['C', 'C++', 'Java'].includes(input.attemptLang) ||
    typeof input.attempt !== 'string' ||
    !input.attempt.trim() ||
    input.attempt === template(p, input.attemptLang)
  )
    return new Response(null, { status: 400 });
  return new Response(answer(p, input.lang), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}
