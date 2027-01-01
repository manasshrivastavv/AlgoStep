'use client';
import { useState, useEffect, useRef } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CodeXml,
  History,
  BookOpen,
  Layers,
  Flame,
  Moon,
  Sun,
  Shuffle,
  Bug,
  Bookmark,
  X,
  ChartColumn,
} from 'lucide-react';
import { problems, topics, levels, type Lang, type Problem } from '@/lib/problems';
import { blank, read, keep, streakOf, useBook } from '@/lib/progress';
import { profile as userProfile } from '@/lib/platform';
import { Workspace } from './workspace';
import { Progress, HistoryView, Mistakes, Notes } from './review';

const navigation = [
  ['Practice', CodeXml],
  ['Progress', ChartColumn],
  ['History', History],
  ['Mistakes', Bug],
  ['Exam Notes', BookOpen],
] as const;
type Page = (typeof navigation)[number][0];
const filter = (topic: string, level: string) =>
  problems.filter(
    (p) => (topic === 'All topics' || p.topic === topic) && (level === 'All' || p.level === level),
  );
function Logo() {
  return (
    <span className="logo">
      <svg width="38" height="38" viewBox="0 0 40 40" aria-hidden="true">
        <defs>
          <linearGradient x1="0" y1="0" x2="1" y2="1" id="violet">
            <stop stopColor="#8469ff" />
            <stop offset="1" stopColor="#5237de" />
          </linearGradient>
        </defs>
        <rect x="1" y="1" width="38" height="38" rx="11" fill="url(#violet)" />
        <path
          d="m13.5 13-7 7 7 7m13-14 7 7-7 7M22.7 9.8l-5.4 20.4"
          stroke="#fff"
          strokeWidth="3.25"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      AlgoStep
    </span>
  );
}
export default function Home() {
  const { book, loaded, change, status } = useBook();
  const [page, setPage] = useState<Page>('Practice'),
    [topic, setTopic] = useState('All topics'),
    [level, setLevel] = useState('All'),
    [lang, setLang] = useState<Lang>('C++'),
    [id, select] = useState(problems[0].id);
  const [dark, setDark] = useState(false),
    [profile, toggle] = useState(false),
    [notice, message] = useState(''),
    [historyMode, showHistory] = useState('All');
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const notify = (s: string) => {
    message(s);
    clearTimeout(timeout.current);
    timeout.current = setTimeout(() => message(''), 3000);
  };
  const list = filter(topic, level);
  const idx = Math.max(
      0,
      list.findIndex((x) => x.id === id),
    ),
    p = list[idx] || problems[0],
    record = book[p.id] || blank(p.id);
  useEffect(() => {
    setDark(read('theme') === 'dark');
    const saved = read('position');
    if (saved)
      try {
        const state = JSON.parse(saved);
        if (['C++', 'Java', 'C'].includes(state.lang)) setLang(state.lang);
        if (filter(state.topic, state.level).some((x) => x.id === state.id)) {
          setTopic(state.topic);
          setLevel(state.level);
          select(state.id);
        }
      } catch {}
    function esc(e: KeyboardEvent) {
      if (e.key === 'Escape') toggle(false);
    }
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, []);
  useEffect(() => {
    if (loaded) keep('position', JSON.stringify({ id: p.id, lang, level, topic }));
  }, [loaded, p.id, lang, level, topic]);
  useEffect(() => {
    if (loaded && page === 'Practice') change(p.id, () => ({ seen: Date.now() }));
  }, [loaded, p.id, page, change]);
  const navigate = (next: Page, mode = 'All') => {
    toggle(false);
    setPage(next);
    showHistory(mode);
    window.scrollTo(0, 0);
  };
  const open = (q: Problem, l?: Lang, t = 'All topics', d = 'All') => {
    select(q.id);
    setTopic(t);
    setLevel(d);
    if (l) setLang(l);
    navigate('Practice');
  };
  const choose = (t: string, d: string) => {
    const pool = filter(t, d);
    const candidate =
      pool.find((x) => x.id === p.id) || pool.find((x) => !book[x.id]?.solved) || pool[0];
    if (candidate) open(candidate, undefined, t, d);
  };
  const practiceTopic = (t: string, d = 'All') => {
    const pool = filter(t, d);
    open(pool.find((x) => !book[x.id]?.solved) || pool[0], undefined, t, d);
  };
  const go = (i: number) => open(list[(i + list.length) % list.length], undefined, topic, level);
  const streak = streakOf(book),
    solved = Object.values(book).filter((o) => o.solved).length;
  return (
    <div className={'app ' + (dark ? 'night' : '')}>
      <header className="top">
        <div className="wrap headInner">
          <button aria-label="AlgoStep home" onClick={() => navigate('Practice')}>
            <Logo />
          </button>
          <nav aria-label="Main navigation">
            {navigation.map(([name, Icon]) => (
              <button
                key={name}
                onClick={() => navigate(name)}
                className={page === name ? 'active' : ''}
                aria-current={page === name ? 'page' : undefined}
              >
                <Icon />
                {name}
              </button>
            ))}
          </nav>
          <div className="headRight">
            <button
              className="streak"
              onClick={() => navigate('Progress')}
              title="Daily submission streak"
            >
              <Flame strokeWidth={1.8} fill="#ff9234" stroke="#fc811d" />
              <strong>{streak}</strong>
              <span>day streak</span>
            </button>
            <i />
            <button
              className="icon"
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={dark ? 'Light mode' : 'Dark mode'}
              onClick={() => {
                setDark(!dark);
                keep('theme', dark ? 'light' : 'dark');
              }}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            <button
              className="avatar"
              aria-label="Practice profile"
              aria-expanded={profile}
              onClick={() => toggle(!profile)}
            >
              {userProfile.initials}
            </button>
            {profile && (
              <>
                <button className="dismiss" aria-label="Close menu" onClick={() => toggle(false)} />
                <div className="popover profile">
                  <strong>{userProfile.name}</strong>
                  <small>
                    {solved} of {problems.length} solved · {status}
                  </small>
                  <button onClick={() => navigate('Progress')}>
                    <ChartColumn />
                    My progress
                  </button>
                  <button onClick={() => navigate('History', 'Saved')}>
                    <Bookmark />
                    Bookmarks
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>
      <main className={'wrap ' + (page === 'Practice' ? 'practice' : 'innerPage')}>
        {page === 'Practice' ? (
          <>
            <div className="toolRow">
              <div className="filterRow">
                <label className="topicControl">
                  <Layers />
                  {topic}
                  <ChevronDown className="chev" />
                  <select
                    value={topic}
                    aria-label="Filter by topic"
                    onChange={(e) => choose(e.target.value, level)}
                  >
                    {['All topics', ...topics].map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
                <div className="levels" role="group" aria-label="Difficulty">
                  {['All', ...levels].map((d) => (
                    <button
                      key={d}
                      aria-pressed={level === d}
                      className={level === d ? 'chosen' : ''}
                      onClick={() => choose(topic, d)}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
              <div className="problemNav">
                <button
                  className="random"
                  disabled={list.length === 1}
                  aria-label="Random problem"
                  title="Random problem"
                  onClick={() => go(idx + 1 + Math.floor(Math.random() * (list.length - 1)))}
                >
                  <Shuffle />
                  <span>Random</span>
                </button>
                <i />
                <button
                  className="mini"
                  disabled={idx === 0}
                  title="Previous problem"
                  aria-label="Previous problem"
                  onClick={() => go(idx - 1)}
                >
                  <ChevronLeft />
                </button>
                <span className="counter">
                  <b>{idx + 1}</b>
                  <span>/</span>
                  {list.length}
                </span>
                <button
                  className="mini"
                  disabled={idx === list.length - 1}
                  title="Next problem"
                  aria-label="Next problem"
                  onClick={() => go(idx + 1)}
                >
                  <ChevronRight />
                </button>
              </div>
            </div>
            <div className="workspaceShell" inert={!loaded} aria-busy={!loaded}>
              <Workspace
                key={p.id + lang + (loaded ? 'ready' : 'wait')}
                {...{ p, lang, record, change, status, setLang, notify }}
                next={list.length > 1 ? () => go(idx + 1) : undefined}
              />
            </div>
          </>
        ) : page === 'Progress' ? (
          <Progress {...{ book, practiceTopic }} />
        ) : page === 'History' ? (
          <HistoryView {...{ book, open }} key={historyMode} initial={historyMode} />
        ) : page === 'Mistakes' ? (
          <Mistakes {...{ book, open, change }} practice={() => navigate('Practice')} />
        ) : (
          <Notes {...{ practiceTopic }} />
        )}
      </main>
      {notice && (
        <div className="toast" role="status">
          {notice}
          <button aria-label="Dismiss" onClick={() => message('')}>
            <X />
          </button>
        </div>
      )}
    </div>
  );
}
