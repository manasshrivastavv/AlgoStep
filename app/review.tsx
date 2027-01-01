'use client';
import { useState } from 'react';
import {
  Bookmark,
  Clock3,
  CodeXml,
  CircleCheck,
  Layers,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Flame,
  Search,
  RotateCcw,
  CheckCheck,
  NotebookPen,
  ListChecks,
} from 'lucide-react';
import { topics, levels, problems, type Problem, type Lang } from '@/lib/problems';
import { date, streakOf, type Change, type Book, type Attempt } from '@/lib/progress';
import { notes } from '@/lib/notes';
import { Level } from './problem';
type Open = (p: Problem, l?: Lang) => void;
type Practice = (topic: string, level?: string) => void;
function Empty({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: () => void;
}) {
  return (
    <div className="empty panel">
      <span>
        <ListChecks />
      </span>
      <h2>{title}</h2>
      <p>{description}</p>
      {action && (
        <button className="btn primary" onClick={action}>
          Practice
        </button>
      )}
    </div>
  );
}
function SearchBox({
  q,
  set,
  placeholder,
}: {
  q: string;
  set: (s: string) => void;
  placeholder: string;
}) {
  return (
    <label className="search">
      <Search />
      <input
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        value={q}
        onChange={(e) => set(e.target.value)}
      />
    </label>
  );
}
function PageTitle({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="pageTitle">
      <h1>{title}</h1>
      <p>{desc}</p>
    </div>
  );
}
export function Progress({ book, practiceTopic }: { book: Book; practiceTopic: Practice }) {
  const all = Object.values(book),
    submitted = all.flatMap((v) => v.tries),
    solved = all.filter((x) => x.solved).length;
  const byLevel = (d: string) => problems.filter((q) => q.level === d);
  const count = (qs: Problem[]) => qs.filter((q) => book[q.id]?.solved).length;
  return (
    <>
      <PageTitle
        title="Your progress"
        desc="Har question ek baar count hota hai, chahe kitni bhi languages mein solve karo."
      />
      <div className="summary">
        <div className="panel overall">
          <div
            className="ring"
            style={{
              background:
                'conic-gradient(var(--accent) ' +
                (100 * solved) / problems.length +
                '%, var(--subtle) 0)',
            }}
          >
            <div>
              <b>{solved}</b>
              <small>of {problems.length}</small>
            </div>
          </div>
          <div>
            <h2>Questions solved</h2>
            <p>{problems.length - solved} pending</p>
            <span>
              <Flame /> {streakOf(book)} day streak
            </span>
            <span>
              <CodeXml /> {submitted.length} submissions
            </span>
          </div>
        </div>
        <section className="panel difficulty">
          <h3>By difficulty</h3>
          {levels.map((d) => (
            <button key={d} onClick={() => practiceTopic('All topics', d)}>
              <Level level={d} />
              <progress value={count(byLevel(d))} max={byLevel(d).length} />
              <b>
                {count(byLevel(d))} / {byLevel(d).length}
              </b>
            </button>
          ))}
        </section>
      </div>
      <h2 className="sectionTitle">Topic-wise progress</h2>
      <div className="topicGrid">
        {topics.map((topic) => {
          const rows = problems.filter((q) => q.topic === topic),
            n = count(rows);
          return (
            <button className="panel topicTile" key={topic} onClick={() => practiceTopic(topic)}>
              <h3>
                {topic}
                <ChevronRight />
              </h3>
              <progress value={n} max={rows.length} />
              <div>
                <span>
                  {n} of {rows.length} solved
                </span>
                <strong>{Math.round((n * 100) / rows.length)}%</strong>
              </div>
            </button>
          );
        })}
      </div>
    </>
  );
}
function AttemptBody({ a }: { a: Attempt }) {
  return (
    <div className="attemptBody">
      <pre>{a.detail}</pre>
      {a.code && (
        <details>
          <summary>My {a.lang} submission</summary>
          <pre className="solutionCode">{a.code}</pre>
        </details>
      )}
    </div>
  );
}
export function HistoryView({ book, open, initial }: { book: Book; open: Open; initial: string }) {
  const [mode, pick] = useState(initial),
    [q, set] = useState(''),
    [lang, choose] = useState('All languages');
  const rows = problems
    .filter((p) => {
      const r = book[p.id];
      if (!(p.title + ' ' + p.topic + ' ' + p.level).toLowerCase().includes(q.toLowerCase().trim()))
        return false;
      if (
        lang !== 'All languages' &&
        !r?.tries.some((a) => a.lang === lang) &&
        r?.drafts[lang as Lang] === undefined
      )
        return false;
      return (
        mode === 'All' ||
        (mode === 'Solved' && r?.solved) ||
        (mode === 'Pending' && !r?.solved) ||
        (mode === 'Saved' && r?.star)
      );
    })
    .sort((a, b) => (book[b.id]?.seen || 0) - (book[a.id]?.seen || 0));
  return (
    <>
      <PageTitle
        title="History"
        desc="Apne attempts dekho, saved questions kholo ya pending question se continue karo."
      />
      <div className="reviewTools">
        <div className="levels">
          {['All', 'Solved', 'Pending', 'Saved'].map((m) => (
            <button
              key={m}
              aria-pressed={mode === m}
              className={mode === m ? 'chosen' : ''}
              onClick={() => pick(m)}
            >
              {m === 'Saved' && <Bookmark />}
              {m}
            </button>
          ))}
        </div>
        <label className="topicControl">
          {lang}
          <ChevronDown className="chev" />
          <select
            aria-label="Filter history by language"
            value={lang}
            onChange={(e) => choose(e.target.value)}
          >
            {['All languages', 'C++', 'C', 'Java'].map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </label>
        <SearchBox q={q} set={set} placeholder="Search questions" />
      </div>
      {!rows.length ? (
        <Empty
          title="No matching questions"
          description="Filter change karo ya practice mein question bookmark karo."
        />
      ) : (
        <div className="panel historyList">
          {rows.map((p) => {
            const r = book[p.id],
              tries = (r?.tries || []).filter((a) => lang === 'All languages' || a.lang === lang);
            return (
              <div className="historyItem" key={p.id}>
                <div className="historyRow">
                  <div className="histTitle">
                    <button
                      onClick={() => open(p, lang === 'All languages' ? tries[0]?.lang : (lang as Lang))}
                    >
                      {r?.star && <Bookmark fill="currentColor" />}
                      {p.title}
                    </button>
                    <small>
                      {p.topic}
                      {r?.seen ? ' · ' + date(r.seen) : ' · Not started'}
                    </small>
                  </div>
                  <Level level={p.level} />
                  <span className={r?.solved ? 'solved' : 'pending'}>
                    {r?.solved ? <CircleCheck /> : <Clock3 />}
                    {r?.solved ? 'Solved' : 'Pending'}
                  </span>
                  <button
                    className="btn"
                    onClick={() => open(p, lang === 'All languages' ? tries[0]?.lang : (lang as Lang))}
                  >
                    {r?.solved ? 'Practice again' : r?.seen ? 'Continue' : 'Start'}
                  </button>
                </div>
                {tries.length > 0 && (
                  <details className="subHistory">
                    <summary>
                      {tries.length} {tries.length === 1 ? 'attempt' : 'attempts'}
                    </summary>
                    {tries.map((t) => (
                      <div key={t.at}>
                        <strong>
                          {t.lang} · {t.status}
                        </strong>
                        <small>{date(t.at)}</small>
                        <AttemptBody a={t} />
                      </div>
                    ))}
                  </details>
                )}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
export function Mistakes({
  book,
  open,
  change,
  practice,
}: {
  book: Book;
  open: Open;
  change: Change;
  practice: () => void;
}) {
  const [mode, pick] = useState('To review'),
    [q, set] = useState('');
  const all = problems
    .flatMap((p) =>
      (book[p.id]?.tries || [])
        .filter((a) => !['Accepted', 'Unverified'].includes(a.status))
        .map((a) => ({ p, a })),
    )
    .sort((a, b) => b.a.at - a.a.at);
  const rows = all.filter(
    ({ p, a }) =>
      (mode === 'All' || (mode === 'Reviewed' ? a.reviewed : !a.reviewed)) &&
      (p.title + p.topic + a.lang + a.status + (a.note || ''))
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  const modify = (id: string, a: Attempt, patch: Partial<Attempt>) =>
    change(
      id,
      (r) => ({ tries: r.tries.map((x) => (x.at === a.at ? { ...x, ...patch } : x)) }),
      !('note' in patch),
    );
  return (
    <>
      <PageTitle
        title="Mistakes"
        desc="Failed submissions yahan save hote hain. Galti ka reason likho, retry karo aur review mark karo."
      />
      <div className="reviewTools">
        <div className="levels">
          {['To review', 'Reviewed', 'All'].map((m) => (
            <button key={m} className={mode === m ? 'chosen' : ''} onClick={() => pick(m)}>
              {m}
            </button>
          ))}
        </div>
        <SearchBox q={q} set={set} placeholder="Search mistakes" />
      </div>
      {!rows.length ? (
        <Empty
          title={all.length ? 'No matching mistakes' : 'No mistakes yet'}
          description={
            all.length
              ? 'Review filter ya search change karo.'
              : 'Wrong answers aur compile errors Submit karne ke baad yahan milenge.'
          }
          action={practice}
        />
      ) : (
        rows.map(({ p, a }) => (
          <article key={a.at} className="panel mistake">
            <div className="mistakeTop">
              <h2>{p.title}</h2>
              <Level level={p.level} />
              <span className="bad">{a.status}</span>
            </div>
            <small>
              {p.topic} · {a.lang} · {date(a.at)}
            </small>
            <AttemptBody a={a} />
            <label>
              <NotebookPen />
              My mistake
              <textarea
                value={a.note || ''}
                maxLength={1200}
                placeholder="Kahan galti hui? Next time kya check karna hai?"
                onChange={(e) => modify(p.id, a, { note: e.target.value })}
              />
            </label>
            <div className="buttons">
              <button className="btn" onClick={() => modify(p.id, a, { reviewed: !a.reviewed })}>
                <CheckCheck />
                {a.reviewed ? 'Reopen' : 'Mark reviewed'}
              </button>
              <button className="btn primary" onClick={() => open(p, a.lang)}>
                <RotateCcw />
                Retry
              </button>
            </div>
          </article>
        ))
      )}
    </>
  );
}
export function Notes({ practiceTopic }: { practiceTopic: Practice }) {
  const [q, set] = useState(''),
    [topic, pick] = useState('All topics');
  const rows = notes.filter(
    (a) =>
      (topic === 'All topics' || a[0] === topic) &&
      a.join(' ').toLowerCase().includes(q.toLowerCase().trim()),
  );
  return (
    <>
      <PageTitle
        title="Exam notes"
        desc="Quick revision ke liye definition, key steps, example aur complexity ek jagah padho."
      />
      <div className="reviewTools">
        <label className="topicControl">
          <Layers />
          {topic}
          <ChevronDown className="chev" />
          <select value={topic} aria-label="Notes topic" onChange={(e) => pick(e.target.value)}>
            {['All topics', ...topics].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <SearchBox q={q} set={set} placeholder="Search exam notes" />
      </div>
      {rows.length ? (
        rows.map(([category, title, definition, steps, example, cost], i) => (
          <details key={title + topic} className="panel note" open={i === 0 || undefined}>
            <summary>
              <BookOpen />
              <h3>{title}</h3>
              <span className="topicBadge">{category}</span>
              <ChevronDown />
            </summary>
            <div className="noteBody">
              <p>{definition}</p>
              <h4>Key points</h4>
              <p>{steps}</p>
              <div className="hintBox">
                <h4>Example</h4>
                <p>{example}</p>
              </div>
              <h4>Complexity</h4>
              <p>{cost}</p>
              <button className="btn" onClick={() => practiceTopic(category)}>
                <CodeXml />
                Practice {category}
              </button>
            </div>
          </details>
        ))
      ) : (
        <Empty title="No notes found" description="Try another topic or search term." />
      )}
    </>
  );
}
