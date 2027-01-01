'use client';
import { useEffect, useRef, useState } from 'react';
import type { Lang } from '@/lib/problems';
import {
  ChevronDown,
  RotateCcw,
  Maximize,
  Minimize,
  Settings,
  CloudCheck,
  CloudOff,
  Minus,
  Plus,
  X,
  Check,
  LoaderCircle,
  Copy,
} from 'lucide-react';
import { localOnly } from '@/lib/platform';
import { keep, read } from '@/lib/progress';
export function LanguageMark({ lang }: { lang: Lang }) {
  if (lang === 'Java')
    return (
      <svg width="20" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M14 1c-1 4-9 4-4 10m7-7c-1 2-7 3-4 7"
          stroke="#ff8e55"
          strokeWidth="1.8"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M3 12q8 3 15 0l-1 6q-5 4-12 0Zm15 1c6-2 6 4 0 4M2 21q8 3 18 0"
          stroke="#83c5ff"
          fill="none"
          strokeWidth="1.6"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
    );
  return (
    <svg width="20" height="22" viewBox="0 0 32 36" aria-hidden="true">
      <path
        d="M14 1q2-1 4 0l12 7q2 1 2 3v14q0 2-2 3l-12 7q-2 1-4 0L2 28q-2-1-2-3V11q0-2 2-3Z"
        fill="#729fe3"
      />
      <path d="M0 26 32 9v17l-16 9Z" fill="#3672ca" />
      <path d="m16 18 16-9v17Z" fill="#114484" />
      <path d="M21 12a8.3 8.3 0 1 0 0 12" fill="none" stroke="white" strokeWidth="4" />
      {lang === 'C++' && (
        <path d="M20 18h5m-2.5-2.5v5M26 18h5m-2.5-2.5v5" stroke="white" strokeWidth="1.3" />
      )}
    </svg>
  );
}
type Props = {
  lang: Lang;
  setLang: (v: Lang) => void;
  code: string;
  put: (v: string) => void;
  initial: string;
  sync: string;
  expanded: boolean;
  expand: () => void;
  notify: (v: string) => void;
  disabled: boolean;
};
export function Editor({
  lang,
  setLang,
  code,
  put,
  initial,
  sync,
  expanded,
  expand,
  notify,
  disabled,
}: Props) {
  const host = useRef<HTMLDivElement>(null),
    onChange = useRef(put),
    latest = useRef(code);
  latest.current = code;
  onChange.current = put;
  const [prefs, settings] = useState(false),
    [reset, ask] = useState(false),
    [serial, reload] = useState(0),
    [font, scale] = useState(15),
    [wrap, lines] = useState(false);
  const [pos, setPos] = useState('Ln 1, Col 1'),
    [ready, show] = useState(false);
  useEffect(() => {
    scale(Number(read('font')) || 15);
    lines(read('wrap') === null ? matchMedia('(max-width: 980px)').matches : read('wrap') === 'true');
  }, []);
  useEffect(() => {
    let cancelled = false,
      destroy = () => {};
    import('./mount').then(({ mount }) => {
      if (cancelled || !host.current) return;
      const view = mount(host.current, latest.current, (s) => onChange.current(s), setPos, wrap, lang);
      destroy = () => view.destroy();
      show(true);
    });
    return () => {
      cancelled = true;
      destroy();
    };
  }, [serial, wrap]);
  const setSize = (n: number) => {
    scale(n);
    keep('font', String(n));
  };
  return (
    <section className="editor panel" aria-label="Code workspace">
      <div className="editorHead">
        <label className="langSelect">
          <LanguageMark lang={lang} />
          {lang}
          <ChevronDown size={15} />
          <select
            aria-label="Programming language"
            disabled={disabled}
            value={lang}
            onChange={(e) => setLang(e.target.value as Lang)}
          >
            <option>C++</option>
            <option>C</option>
            <option>Java</option>
          </select>
        </label>
        <div className="editorTools">
          <button
            className="icon"
            title="Copy code"
            aria-label="Copy code"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(code);
                notify('Code copied');
              } catch {
                notify('Select the code and use Ctrl+C to copy.');
              }
            }}
          >
            <Copy />
          </button>
          <button
            disabled={disabled}
            className="icon"
            title="Reset code"
            aria-label="Reset code"
            onClick={() => ask(true)}
          >
            <RotateCcw />
          </button>
          <button
            className="icon"
            title="Editor settings"
            aria-label="Editor settings"
            onClick={() => settings(!prefs)}
          >
            <Settings />
          </button>
          <i />
          <button
            className="icon"
            title={expanded ? 'Exit full screen' : 'Full screen'}
            aria-label={expanded ? 'Exit full screen' : 'Full screen'}
            onClick={expand}
          >
            {expanded ? <Minimize /> : <Maximize />}
          </button>
        </div>
        {prefs && (
          <>
            <button className="dismiss" aria-label="Close settings" onClick={() => settings(false)} />
            <div className="popover editorPrefs">
              <strong>Editor settings</strong>
              <div>
                Font size{' '}
                <span>
                  <button
                    className="mini"
                    aria-label="Smaller font"
                    disabled={font <= 13}
                    onClick={() => setSize(font - 1)}
                  >
                    <Minus />
                  </button>
                  {font}
                  <button
                    className="mini"
                    aria-label="Larger font"
                    disabled={font >= 22}
                    onClick={() => setSize(font + 1)}
                  >
                    <Plus />
                  </button>
                </span>
              </div>
              <label>
                Wrap long lines
                <input
                  type="checkbox"
                  checked={wrap}
                  onChange={(e) => {
                    lines(e.target.checked);
                    keep('wrap', String(e.target.checked));
                  }}
                />
              </label>
              <small>
                {lang === 'Java'
                  ? 'Java · javac / TeaVM'
                  : (lang === 'C++' ? 'C++17' : 'C17') + ' · Clang / WebAssembly'}
              </small>
            </div>
          </>
        )}
      </div>
      <div className="codeArea" style={{ fontSize: font + 'px' }}>
        {!ready && (
          <pre className="preload">
            {code.split('\n').map((l, i) => (
              <span key={i}>
                <b>{i + 1}</b>
                {l + '\n'}
              </span>
            ))}
          </pre>
        )}
        <div className="cmHost" ref={host} />
      </div>
      <div className="editorFoot">
        <span
          title={
            sync === 'Saved'
              ? localOnly
                ? 'Saved in this browser'
                : 'Synced to your private practice history'
              : sync
          }
        >
          {sync === 'Saved' ? (
            <CloudCheck />
          ) : sync.startsWith('Sav') && sync !== 'Saving…' ? (
            <CloudOff />
          ) : (
            <LoaderCircle className="spin" />
          )}
          {sync === 'Saved' ? 'Auto-saved' : sync}
        </span>
        <span>{pos}</span>
      </div>
      {reset && (
        <div className="overlay" onMouseDown={() => ask(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Reset code"
            className="modal"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <button className="icon close" aria-label="Close" onClick={() => ask(false)}>
              <X />
            </button>
            <h2>Reset {lang} code?</h2>
            <p>
              Is question ka current draft starter code se replace hoga. Submitted attempts history mein
              safe rahenge.
            </p>
            <div className="buttons">
              <button className="btn" onClick={() => ask(false)}>
                Cancel
              </button>
              <button
                className="btn primary"
                onClick={() => {
                  put(initial);
                  reload((n) => n + 1);
                  ask(false);
                  notify('Starter code restored');
                }}
              >
                <Check />
                Reset code
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
