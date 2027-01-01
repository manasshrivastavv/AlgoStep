'use client';
import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  CloudUpload,
  ChevronRight,
  ListChecks,
  Play,
  Pause,
  Terminal,
  Lightbulb,
  LoaderCircle,
  Timer,
  RotateCcw,
  CircleCheck,
  TriangleAlert,
  X,
} from 'lucide-react';
import { type Problem, type Lang, display, inputs } from '@/lib/problems';
import { type RecordItem, type Change, type Attempt } from '@/lib/progress';
import { check, formatValue, template } from '@/lib/driver';
import { testProgram, type Trial } from '@/lib/judge';
import { Editor } from './editor';
import { Statement, type Pane } from './problem';
function Stopwatch() {
  const [running, start] = useState(false),
    [s, tick] = useState(0);
  useEffect(() => {
    if (!running) return;
    const base = Date.now();
    const t = setInterval(() => tick(s + Math.floor((Date.now() - base) / 1000)), 500);
    return () => clearInterval(t);
  }, [running]);
  const time = [Math.floor(s / 60), s % 60].map((i) => String(i).padStart(2, '0')).join(':');
  return (
    <div className="stopwatch">
      <button
        className="timerBtn"
        onClick={() => start(!running)}
        aria-label={running ? 'Pause timer' : 'Start timer'}
        title={running ? 'Pause timer' : 'Start timer'}
      >
        <Timer />
        {time}
        {running ? <Pause className="tiny" /> : <Play className="tiny" fill="currentColor" />}
      </button>
      {(running || s > 0) && (
        <button
          className="icon"
          aria-label="Reset timer"
          title="Reset timer"
          onClick={() => {
            start(false);
            tick(0);
          }}
        >
          <RotateCcw />
        </button>
      )}
    </div>
  );
}
type Props = {
  p: Problem;
  lang: Lang;
  record: RecordItem;
  change: Change;
  status: string;
  setLang: (l: Lang) => void;
  notify: (v: string) => void;
  next?: () => void;
};
type Result = Trial & {
  submit: boolean;
  ok: boolean;
  bad: number;
  passed: number;
  total: number;
  status: string;
  detail: string;
  source: string;
};
function normalized(v: string) {
  return v
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\n]*/g, '')
    .replace(/\s+/g, '');
}
export function Workspace({ p, lang, record, change, status, setLang, notify, next }: Props) {
  const initial = template(p, lang),
    code = record.drafts[lang] ?? initial;
  const [tab, pane] = useState<Pane>('Problem'),
    [expanded, expand] = useState(false),
    [collapsed, collapse] = useState(false);
  const [busy, stage] = useState(''),
    [result, setResult] = useState<Result | null>(null),
    [test, pick] = useState(0),
    [results, switchView] = useState(false);
  const cancel = useRef<(() => void) | undefined>(undefined);
  const put = (value: string) => change(p.id, (old) => ({ drafts: { ...old.drafts, [lang]: value } }));
  const showPane = (s: Pane) => {
    pane(s);
    expand(false);
    if (matchMedia('(max-width: 880px)').matches)
      requestAnimationFrame(() =>
        document.querySelector('.statement')?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
      );
  };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') expand(false);
    };
    window.addEventListener('keydown', key);
    return () => {
      cancel.current?.();
      window.removeEventListener('keydown', key);
    };
  }, []);
  useEffect(() => {
    document.body.classList.toggle('full', expanded);
    return () => document.body.classList.remove('full');
  }, [expanded]);
  const save = (a: Attempt, ok = false) =>
    change(
      p.id,
      (old) => {
        const tries = [a, ...old.tries];
        if (JSON.stringify(tries).length > 420000)
          for (let i = tries.length - 1; i >= 15 && JSON.stringify(tries).length > 375000; i--)
            tries[i] = { ...tries[i], code: '', detail: tries[i].detail.slice(0, 300) };
        return { tries, solved: old.solved || (ok ? a.at : undefined) };
      },
      true,
    );
  function judge(submit: boolean) {
    if (busy) return;
    const content = normalized(code);
    if (
      !content ||
      normalized(initial) === content ||
      (/\{\s*\}\s*(\};?)?\s*$/.test(content) && !content.includes('return'))
    ) {
      notify('Pehle editor mein apna attempt likho.');
      return;
    }
    if (code.length > 30000) {
      notify('Please keep each submission under 30,000 characters.');
      return;
    }
    setResult(null);
    collapse(false);
    switchView(true);
    cancel.current = testProgram(p, lang, code, submit, stage, (trial) => {
      stage('');
      const cases = p.tests.slice(0, submit ? p.tests.length : 3);
      const wins = cases.map((t, i) => check(p, t, trial.values?.[i])),
        bad = wins.indexOf(false);
      const ok = !trial.error && bad < 0,
        passed = wins.filter(Boolean).length,
        total = wins.length;
      const status = trial.error || (ok ? (submit ? 'Accepted' : 'Examples passed') : 'Wrong answer');
      const detail = trial.error
        ? trial.details || 'Run failed'
        : ok
          ? passed + ' / ' + total + ' tests passed'
          : inputs(p, cases[bad])
              .map(([a, b]) => a + ' = ' + b)
              .join(', ') +
            '\nExpected  ' +
            display(cases[bad][1]) +
            '\nYour output  ' +
            formatValue(p, trial.values?.[bad]);
      setResult({ ...trial, submit, ok, bad, passed, total, status, detail, source: code });
      if (submit)
        save(
          {
            at: Date.now(),
            lang,
            code,
            status: status === 'Compiler unavailable' ? 'Unverified' : status,
            detail,
          },
          ok,
        );
    });
  }
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        judge(e.shiftKey);
      }
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  });
  const star = () => {
    change(p.id, (o) => ({ star: !o.star }), true);
    notify(record.star ? 'Bookmark removed' : 'Bookmarked in History');
  };
  const t = p.tests[test],
    fields = inputs(p, t);
  const mark = !!result && result.source === code && !result.error;
  return (
    <div className={'workGrid ' + (expanded ? 'expanded' : '')}>
      <Statement {...{ p, lang, record, star, tab, setTab: pane, notify }} />
      <div className={'rightSide ' + (collapsed ? 'collapsed' : '')}>
        <Editor
          {...{ lang, setLang, code, put, initial, expanded, notify }}
          sync={status}
          expand={() => expand(!expanded)}
          disabled={!!busy}
        />
        <section className={'panel tests ' + (results ? 'showing' : '')}>
          <div className="panelNav">
            <div className="tabs">
              <button
                className={!results ? 'active' : ''}
                onClick={() => {
                  switchView(false);
                  collapse(false);
                }}
              >
                <ListChecks />
                Test cases
              </button>
              <button
                className={results ? 'active' : ''}
                onClick={() => {
                  switchView(true);
                  collapse(false);
                }}
              >
                <Terminal />
                Result
                {result && result.source === code && (
                  <span className={'dot ' + (result.ok ? 'green' : 'red')} />
                )}
              </button>
            </div>
            <button
              className="icon"
              onClick={() => collapse(!collapsed)}
              aria-label={collapsed ? 'Expand test cases' : 'Collapse test cases'}
            >
              {collapsed ? <ChevronUp /> : <ChevronDown />}
            </button>
          </div>
          {!collapsed && (
            <div className="testContent" key={String(results)}>
              {!results ? (
                <>
                  <div className="cases">
                    {[0, 1, 2].map((n) => (
                      <button
                        key={n}
                        aria-pressed={n === test}
                        className={n === test ? 'selected' : ''}
                        onClick={() => pick(n)}
                      >
                        {mark &&
                          (check(p, p.tests[n], result?.values?.[n]) ? (
                            <Check className="good" />
                          ) : (
                            <X className="bad" />
                          ))}
                        Case {n + 1}
                      </button>
                    ))}
                  </div>
                  <div className={'testInputs ' + (fields.length > 1 ? 'two' : '')}>
                    {fields.map(([label, value]) => (
                      <div key={label}>
                        <span>{label} =</span>
                        <code>{value}</code>
                      </div>
                    ))}
                    <div className="expected">
                      <span>Expected output</span>
                      <code>{display(t[1])}</code>
                    </div>
                  </div>
                </>
              ) : busy ? (
                <div className="waiting" role="status">
                  <LoaderCircle className="spin" />
                  <strong>{busy}…</strong>
                  <small>
                    {busy === 'Loading compiler'
                      ? 'First run par ' +
                        (lang === 'Java' ? '8' : '26') +
                        ' MB ka download ho sakta hai.'
                      : 'Tests tumhare browser mein run ho rahe hain.'}
                  </small>
                </div>
              ) : result ? (
                <div className="testReport" aria-live="polite">
                  <div className="resultHeader">
                    <strong className={result.ok ? 'good' : 'bad'}>
                      {result.ok ? <CircleCheck /> : <TriangleAlert />}
                      {result.status}
                    </strong>
                    {!result.error && (
                      <span>
                        {result.passed} / {result.total} passed
                      </span>
                    )}
                    {result.source !== code && <small>Previous code</small>}
                  </div>
                  {result.ok ? (
                    <p>
                      {result.submit
                        ? 'Shabaash! Ye question solved hai.'
                        : 'Examples pass ho gaye. Baaki tests ke liye Submit dabao.'}
                    </p>
                  ) : (
                    <>
                      <pre>{result.detail}</pre>
                      {result.status === 'Compiler unavailable' && (
                        <p>
                          {result.submit ? 'Attempt saved. ' : ''}Latest Chrome ya Edge mein dobara try
                          karo.
                        </p>
                      )}
                    </>
                  )}
                  {result.log && <pre>Console{'\n' + result.log}</pre>}
                  {result.submit ? (
                    <div className="resultActions">
                      <button onClick={() => showPane('Hints')}>
                        <Lightbulb />
                        View hint
                      </button>
                      {result.ok && next ? (
                        <button onClick={next}>
                          Next problem
                          <ChevronRight />
                        </button>
                      ) : !result.ok && result.status !== 'Compiler unavailable' ? (
                        <small>Saved in Mistakes</small>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="waiting">
                  <Terminal />
                  <strong>No results yet</strong>
                  <small>Examples check karne ke liye Run dabao.</small>
                </div>
              )}
            </div>
          )}
          <div className="actionBar">
            <Stopwatch />
            <div className="buttons">
              {busy ? (
                <button
                  className="btn"
                  onClick={() => {
                    cancel.current?.();
                    stage('');
                    switchView(false);
                  }}
                >
                  <X />
                  Stop
                </button>
              ) : (
                <>
                  <button
                    className="btn run"
                    onClick={() => judge(false)}
                    title="Run examples (Ctrl + Enter)"
                  >
                    <Play />
                    Run
                  </button>
                  <button
                    className="btn primary submit"
                    onClick={() => judge(true)}
                    title="Submit (Ctrl + Shift + Enter)"
                  >
                    <CloudUpload />
                    Submit
                  </button>
                </>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
