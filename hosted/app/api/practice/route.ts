import { eq, sql } from 'drizzle-orm';
import { getDb } from '@/db';
import { practice } from '@/db/schema';
import { getChatGPTUser } from '../../chatgpt-auth';
import { problems } from '@/lib/problems';
export const dynamic = 'force-dynamic';
const json = (v: unknown, status = 200) =>
  Response.json(v, { status, headers: { 'Cache-Control': 'private, no-store' } });
async function ownerId() {
  const u = await getChatGPTUser();
  return u?.userId ?? (process.env.NODE_ENV === 'development' ? 'local-practice' : null);
}
export async function GET() {
  const owner = await ownerId();
  if (!owner) return json({}, 401);
  const rows = await getDb()
    .select({ id: practice.id, payload: practice.payload })
    .from(practice)
    .where(eq(practice.owner, owner));
  return json({ owner, records: Object.fromEntries(rows.map((r) => [r.id, JSON.parse(r.payload)])) });
}
export async function POST(req: Request) {
  const owner = await ownerId();
  if (!owner) return json({}, 401);
  if (
    !req.headers.get('content-type')?.startsWith('application/json') ||
    req.headers.get('sec-fetch-site') === 'cross-site'
  )
    return json({}, 403);
  const row = (await req.json().catch(() => null)) as import('@/lib/progress').RecordItem | null;
  if (
    !row ||
    !problems.some((p) => p.id === row.id) ||
    !Number.isSafeInteger(row.updated) ||
    row.updated > Date.now() + 86400000 ||
    !Array.isArray(row.tries) ||
    !row.drafts ||
    !row.tries.every(
      (a: any) =>
        a && typeof a.at === 'number' && typeof a.status === 'string' && typeof a.code === 'string',
    )
  )
    return json({}, 400);
  const payload = JSON.stringify(row);
  if (new TextEncoder().encode(payload).length > 1500000) return json({}, 413);
  const updated = row.updated;
  const response = await getDb()
    .insert(practice)
    .values({ owner, id: row.id, payload, updated })
    .onConflictDoUpdate({
      target: [practice.owner, practice.id],
      set: { payload, updated },
      setWhere: sql`${practice.updated} <= ${updated}`,
    })
    .returning({ updated: practice.updated });
  return json({ synced: response.length > 0 }, response.length ? 200 : 409);
}
