'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { fetchBook, saveRecord, localOnly } from './platform';
import { problems, type Lang } from './problems';
export type Attempt = {
  at: number;
  lang: Lang;
  code: string;
  status: string;
  detail: string;
  reviewed?: boolean;
  note?: string;
};
export type RecordItem = {
  id: string;
  updated: number;
  seen: number;
  star?: boolean;
  solved?: number;
  tries: Attempt[];
  drafts: Partial<Record<Lang, string>>;
};
export type Book = Record<string, RecordItem>;
export function blank(id: string): RecordItem {
  return { id, updated: 0, seen: 0, tries: [], drafts: {} };
}
export const read = (key: string) => {
  try {
    return localStorage.getItem('as2:' + key);
  } catch {
    return null;
  }
};
export const keep = (key: string, value: string) => {
  try {
    localStorage.setItem('as2:' + key, value);
    return true;
  } catch {
    return false;
  }
};
export const date = (at: number) =>
  new Date(at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
function dayZero(at: number) {
  const d = new Date(at);
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
}
export function streakOf(book: Book) {
  const days = new Set(Object.values(book).flatMap((x) => x.tries.map((t) => dayZero(t.at))));
  let at = dayZero(Date.now());
  if (!days.has(at)) at -= 86400000;
  let n = 0;
  while (days.has(at)) {
    n++;
    at -= 86400000;
  }
  return n;
}
export function useBook() {
  const [book, setBook] = useState<Book>({}),
    [loaded, load] = useState(false),
    [status, setStatus] = useState('Syncing');
  const state = useRef<Book>({}),
    owner = useRef(''),
    timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const dirty = useRef(new Set<string>()),
    active = useRef(new Map<string, number>());
  const sync = useCallback(async (id: string, leaving = false) => {
    const row = state.current[id];
    if (!row || !dirty.current.has(id)) return;
    if (active.current.get(id) === row.updated && !leaving) return;
    active.current.set(id, row.updated);
    try {
      const payload = JSON.stringify(row);
      const res = await saveRecord(payload, leaving);
      if (row.updated !== state.current[id]?.updated) return;
      if (!res.ok) {
        setStatus(res.status === 409 ? 'Refresh to sync' : 'Saved locally');
        return;
      }
      dirty.current.delete(id);
      if (!dirty.current.size) setStatus('Saved');
    } catch {
      setStatus('Saved locally');
    } finally {
      if (active.current.get(id) === row.updated) active.current.delete(id);
    }
  }, []);
  useEffect(() => {
    let live = true;
    async function hydrate() {
      let remote: Book = {},
        online = false;
      try {
        const data = await fetchBook();
        if (!live) return;
        remote = data.records;
        owner.current = data.owner;
        online = true;
        keep('owner', data.owner);
      } catch {
        owner.current = read('owner') || 'offline';
      }
      if (!live) return;
      for (const p of problems) {
        const key = owner.current + ':' + p.id;
        try {
          const local = JSON.parse(read(key) || 'null');
          if (local?.updated > (remote[p.id]?.updated || 0)) {
            remote[p.id] = local;
            if (!localOnly) dirty.current.add(p.id);
          } else if (remote[p.id]) keep(key, JSON.stringify(remote[p.id]));
        } catch {}
      }
      state.current = remote;
      setBook(remote);
      load(true);
      setStatus(online ? 'Saved' : 'Saved locally');
      if (online) dirty.current.forEach((id) => sync(id));
    }
    hydrate();
    const flush = () => dirty.current.forEach((id) => sync(id, true));
    const retry = () => dirty.current.forEach((id) => sync(id));
    window.addEventListener('pagehide', flush);
    window.addEventListener('online', retry);
    return () => {
      live = false;
      window.removeEventListener('pagehide', flush);
      window.removeEventListener('online', retry);
    };
  }, [sync]);
  const change = useCallback(
    (id: string, fn: (s: RecordItem) => Partial<RecordItem>, urgent = false) => {
      const old = state.current[id] || blank(id),
        updated = Math.max(Date.now(), old.updated + 1);
      const row = { ...old, ...fn(old), updated };
      state.current = { ...state.current, [id]: row };
      setBook(state.current);
      const stored = keep(owner.current + ':' + id, JSON.stringify(row));
      if (localOnly) {
        setStatus(stored ? 'Saved' : 'Storage full');
        return;
      }
      dirty.current.add(id);
      setStatus('Saving…');
      clearTimeout(timers.current[id]);
      if (urgent) sync(id);
      else timers.current[id] = setTimeout(() => sync(id), 650);
    },
    [sync],
  );
  return { book, loaded, status, change };
}
export type Change = ReturnType<typeof useBook>['change'];
