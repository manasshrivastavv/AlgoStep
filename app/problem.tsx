'use client';
import { useState } from 'react';
import {
  FileText,
  Lightbulb,
  CodeXml,
  Bookmark,
  LockKeyhole,
  ChevronLeft,
  ChevronRight,
  Copy,
  LoaderCircle,
  BookOpen,
  CircleCheck,
  ListChecks,
  Eye,
  EyeOff,
} from 'lucide-react';
import { display, inputs, type Lang, type Problem, type Test } from '@/lib/problems';
import { fetchSolution } from '@/lib/platform';
import type { RecordItem } from '@/lib/progress';

export function Level({ level }: { level: string }) {
  return <span className={'level ' + level}>{level}</span>;
}
export function Rich({ s }: { s: string }) {
  return (
    <>
      {s.split('\n').map((t, i) => (
        <p key={i}>{t.split('`').map((v, j) => (j % 2 ? <code key={j}>{v}</code> : v))}</p>
      ))}
    </>
  );
}
function Pair({ test }: { test: Test }) {
  const nums = test[0] as number[],
    [a, b] = test[1] as number[];
  const w = 60,
    gap = 13,
    step = w + gap,
    width = nums.length * step - gap,
    x1 = a * step + w / 2,
    x2 = b * step + w / 2;
  return (
    <div
      className="pairboard"
      role="img"
      aria-label={
        'Indices ' +
        a +
        ' and ' +
        b +
        ' have the values ' +
        nums[a] +
        ' and ' +
        nums[b] +
        ' which add up to ' +
        test[2]
      }
    >
      <div style={{ maxWidth: width + 'px', width: '100%' }}>
        <svg
          width="100%"
          viewBox={`0 0 ${width} 151`}
          style={{ display: 'block', overflow: 'visible' }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="selected" x1="0" x2="0" y1="0" y2="1">
              <stop stopColor="#7765f7" />
              <stop offset="1" stopColor="#5e4bdb" />
            </linearGradient>
          </defs>
          <path
            d={`M${x1} 51 V31 Q${x1} 22 ${x1 + 9} 22 H${x2 - 9} Q${x2} 22 ${x2} 31 V51`}
            fill="none"
            stroke="#8b7bed"
            strokeWidth="1.8"
          />
          <rect x={(x1 + x2) / 2 - 52} y="4" width="104" height="34" rx="17" fill="var(--math)" />
          <text
            x={(x1 + x2) / 2}
            y="27"
            textAnchor="middle"
            fontFamily="var(--mono)"
            fontWeight="650"
            fontSize="16"
            fill="var(--accent)"
          >
            {nums[a]} + {nums[b]} = {test[2]}
          </text>
          {nums.map((n, i) => {
            const on = i === a || i === b;
            return (
              <g key={i} transform={`translate(${step * i},52)`}>
                <rect
                  x={1}
                  y={3}
                  width={w - 2}
                  height={w - 2}
                  fill={on ? '#6758e740' : '#868ba51e'}
                  rx="11"
                />
                <rect
                  x={1}
                  y={0}
                  width={w - 2}
                  height={w - 2}
                  fill={on ? 'url(#selected)' : 'var(--panel)'}
                  stroke={on ? '#6553e6' : 'var(--boxLine)'}
                  strokeWidth="1.4"
                  rx="11"
                />
                <text
                  x={w / 2}
                  y={36}
                  fill={on ? 'white' : 'var(--ink)'}
                  textAnchor="middle"
                  style={{ fontSize: 21, fontWeight: 650 }}
                >
                  {n}
                </text>
                <text
                  x={w / 2}
                  y={84}
                  textAnchor="middle"
                  fill={on ? 'var(--accent)' : 'var(--mute)'}
                  fontFamily="var(--mono)"
                  style={{ fontSize: 15, fontWeight: on ? 650 : 500 }}
                >
                  {i}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
function Diagram({ p, test }: { p: Problem; test: Test }) {
  const a = test[0];
  if (p.id === 'twoSum') return <Pair test={test} />;
  if (p.shape === 'tree' || p.shape === 'graph') {
    if (!a.length) return <div className="pairboard">Empty tree</div>;
    const tree = p.shape === 'tree';
    const pts = Array.from({ length: a.length }, (_, i) => {
      const d = Math.floor(Math.log2(i + 1)),
        pos = i + 1 - (1 << d);
      return tree
        ? [(400 * (pos + 0.5)) / (1 << d), 22 + d * 52]
        : [
            200 + 106 * Math.sin((2 * Math.PI * i) / a.length),
            85 - 60 * Math.cos((2 * Math.PI * i) / a.length),
          ];
    });
    const edges: number[][] = [];
    for (let i = 0; i < a.length; i++) {
      if (tree) {
        if (i && a[i] != null) edges.push([Math.floor((i - 1) / 2), i]);
      } else
        for (let j = 0; j < a.length; j++)
          if ((a as number[][])[i][j] && (p.id === 'longestDAG' || i < j)) edges.push([i, j]);
    }
    return (
      <div className="pairboard">
        <svg
          style={{ width: '100%', maxWidth: 400 }}
          viewBox={'0 0 400 ' + (tree ? 45 + 52 * Math.floor(Math.log2(a.length)) : 170)}
        >
          <defs>
            <marker
              id="tip"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 Z" fill="#8779d9" />
            </marker>
          </defs>
          {edges.map(([i, j], k) => {
            const [x, y] = pts[i],
              [xx, yy] = pts[j],
              len = Math.hypot(xx - x, yy - y);
            return (
              <line
                key={k}
                x1={x}
                y1={y}
                x2={xx + ((x - xx) * 20) / len}
                y2={yy + ((y - yy) * 20) / len}
                stroke="#9689da"
                strokeWidth={2}
                markerEnd={p.id === 'longestDAG' ? 'url(#tip)' : undefined}
              />
            );
          })}
          {pts.map(
            ([x, y], i) =>
              a[i] != null && (
                <g key={i}>
                  <circle
                    cx={x}
                    cy={y}
                    r={18}
                    fill={i ? 'var(--panel)' : '#6653e8'}
                    stroke="#8275df"
                    strokeWidth={1.5}
                  />
                  <text
                    x={x}
                    y={y + 5}
                    textAnchor="middle"
                    fontSize="15"
                    fontWeight={600}
                    fill={i ? 'var(--ink)' : '#fff'}
                  >
                    {tree ? String(a[i]) : i}
                  </text>
                </g>
              ),
          )}
        </svg>
      </div>
    );
  }
  const values = Array.from(a as ArrayLike<number | string>);
  return (
    <div className={'pairboard other ' + (p.shape === 'list' ? 'linked' : '')}>
      {values.length
        ? values.map((v, i) => (
            <span key={i}>
              {v}
              <small>{i}</small>
            </span>
          ))
        : 'Empty input'}
    </div>
  );
}
function Example({ p }: { p: Problem }) {
  const [n, pick] = useState(0),
    t = p.tests[n];
  return (
    <section className="example">
      <div className="exHead">
        <h3>Example {n + 1}</h3>
        <div>
          <button className="mini" aria-label="Previous example" onClick={() => pick((n + 2) % 3)}>
            <ChevronLeft />
          </button>
          <button className="mini" aria-label="Next example" onClick={() => pick((n + 1) % 3)}>
            <ChevronRight />
          </button>
        </div>
      </div>
      <Diagram p={p} test={t} />
      <div className="io">
        <div>
          <b>Input</b>
          <code>
            {inputs(p, t)
              .map(([k, v]) => k + ' = ' + v)
              .join(', ')}
          </code>
        </div>
        <div>
          <b>Output</b>
          <code>{display(t[1])}</code>
        </div>
      </div>
      {p.id === 'twoSum' && (
        <p className="why">
          <b>Explanation</b>{' '}
          <code>
            nums[{(t[1] as number[])[0]}] + nums[{(t[1] as number[])[1]}] = {t[2]}
          </code>
          , isliye answer <code>{display(t[1])}</code> hai.
        </p>
      )}
    </section>
  );
}
export type Pane = 'Problem' | 'Hints' | 'Solution';
export function Statement({
  p,
  record,
  lang,
  star,
  tab,
  setTab,
  notify,
}: {
  p: Problem;
  record: RecordItem;
  lang: Lang;
  star: () => void;
  tab: Pane;
  setTab: (s: Pane) => void;
  notify: (text: string) => void;
}) {
  const [logic, showLogic] = useState(false),
    [source, setSource] = useState(''),
    [busy, setBusy] = useState(false);
  const attempt = record.tries[0];
  const choose = (name: Pane) => {
    setSource('');
    setTab(name);
  };
  const reveal = async () => {
    if (!attempt) return;
    setBusy(true);
    try {
      setSource(await fetchSolution(p.id, lang, attempt));
    } catch {
      notify('Solution load nahi hua. Connection check karke phir try karo.');
    } finally {
      setBusy(false);
    }
  };
  const title = (
    <div className="titleRow">
      <h1>{p.title}</h1>
      {record.solved && (
        <span className="solved">
          <CircleCheck />
          Solved
        </span>
      )}
    </div>
  );
  const meta = (
    <div className="metadata">
      <Level level={p.level} />
      <span className="topicBadge">{p.topic}</span>
    </div>
  );
  return (
    <article className="panel statement">
      <div className="panelNav">
        <div className="tabs">
          {(['Problem', 'Hints', 'Solution'] as const).map((name, i) => {
            const Icon = [FileText, Lightbulb, CodeXml][i];
            return (
              <button
                key={name}
                className={tab === name ? 'active' : ''}
                aria-pressed={tab === name}
                onClick={() => choose(name)}
              >
                <Icon />
                {name}
                {i === 1 && !attempt && <LockKeyhole className="tiny" />}
              </button>
            );
          })}
        </div>
        <button
          className={'icon bookmark ' + (record.star ? 'marked' : '')}
          title={record.star ? 'Remove bookmark' : 'Bookmark question'}
          aria-label="Bookmark question"
          aria-pressed={!!record.star}
          onClick={star}
        >
          <Bookmark fill={record.star ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="statementBody" key={tab}>
        {title}
        {meta}
        {tab === 'Problem' && (
          <button
            className="jumpCode"
            onClick={() =>
              document
                .querySelector('.rightSide')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
          >
            <CodeXml />
            Go to editor
          </button>
        )}
        {tab === 'Problem' ? (
          <>
            <div className="description">
              <Rich s={p.text} />
            </div>
            <Example p={p} />
            <section className="constraints">
              <h3>Constraints</h3>
              <ul>
                {p.constraints.map((s) => (
                  <li key={s}>
                    <code>{s}</code>
                  </li>
                ))}
              </ul>
            </section>
            {p.output === 'array' && lang === 'C' && (
              <p className="footnote">
                C mein result array allocate karo aur uski length <code>*returnSize</code> mein set karo.
              </p>
            )}
            {p.shape === 'tree' && (
              <p className="footnote">
                Tree diagram ko follow karo. Array mein index i ke children 2i + 1 aur 2i + 2 par hain.
                Null ka matlab missing node hai.
              </p>
            )}
          </>
        ) : !attempt ? (
          <section className="locked">
            <span>
              <LockKeyhole />
            </span>
            <h2>Pehle khud try karo</h2>
            <p>
              Editor mein apna attempt likho aur <b>Submit</b> dabao. Uske baad{' '}
              {tab === 'Hints'
                ? 'hint aur logic dekh sakte ho.'
                : 'tumhare kehne par hi full code dikhega.'}
            </p>
            <button className="btn" onClick={() => choose('Problem')}>
              <FileText />
              Back to problem
            </button>
          </section>
        ) : tab === 'Hints' ? (
          <div className="help">
            <div className="hintBox">
              <h3>
                <Lightbulb />
                Hint
              </h3>
              <p>{p.hint}</p>
            </div>
            <button className="btn" onClick={() => showLogic(!logic)}>
              <ListChecks />
              {logic ? 'Hide logic' : 'Show logic'}
            </button>
            {logic && (
              <section>
                <h3>Approach</h3>
                <p>{p.logic}</p>
                <h3>Complexity</h3>
                <p>{p.complexity}</p>
              </section>
            )}
          </div>
        ) : (
          <div className="help">
            {!source ? (
              <>
                <h3>
                  <BookOpen />
                  Reference solution
                </h3>
                <p>
                  Poora {lang} code dekhne se pehle hint se ek aur try kar sakte ho. Tumhara draft safe
                  rahega.
                </p>
                <div className="buttons">
                  <button className="btn" onClick={() => choose('Hints')}>
                    <Lightbulb />
                    See hint
                  </button>
                  <button disabled={busy} className="btn primary" onClick={reveal}>
                    {busy ? <LoaderCircle className="spin" /> : <Eye />}Show full {lang} code
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="buttons">
                  <button className="btn" onClick={() => setSource('')}>
                    <EyeOff />
                    Hide code
                  </button>
                  <button
                    className="btn"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(source);
                        notify('Solution copied');
                      } catch {
                        notify('Select the text to copy it.');
                      }
                    }}
                  >
                    <Copy />
                    Copy {lang}
                  </button>
                </div>
                <pre className="solutionCode">{source}</pre>
                <p>{p.complexity}</p>
              </>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
