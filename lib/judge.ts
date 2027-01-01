import type { Lang, Problem } from './problems';
import { program } from './driver';
export type Trial = { error?: string; details?: string; values?: string[]; log?: string };
let worker: Worker | undefined,
  java = false,
  initialized = false,
  token = 0,
  timeout: ReturnType<typeof setTimeout>,
  using = false;
export function stopWorker() {
  token++;
  clearTimeout(timeout);
  worker?.terminate();
  worker = undefined;
  initialized = false;
  using = false;
}
export function testProgram(
  p: Problem,
  lang: Lang,
  code: string,
  submit: boolean,
  stage: (v: string) => void,
  done: (v: Trial) => void,
) {
  if (using || java !== (lang === 'Java')) stopWorker();
  const serial = ++token;
  java = lang === 'Java';
  using = true;
  const finish = (v: Trial) => {
    if (serial !== token) return;
    clearTimeout(timeout);
    using = false;
    if (v.error === 'Compiler unavailable' || v.error === 'Time limit') stopWorker();
    done(v);
  };
  const progress = (label: string) => {
    if (serial !== token) return;
    stage(label);
    clearTimeout(timeout);
    timeout = setTimeout(
      () =>
        finish(
          label === 'Running tests'
            ? {
                error: 'Time limit',
                details:
                  '5 seconds mein tests finish nahi hue. Loop aur recursion ki stopping condition check karo.',
              }
            : {
                error: 'Compiler unavailable',
                details: 'Compiler timeout. Connection check karke dobara try karo.',
              },
        ),
      label === 'Running tests' ? 5000 : label === 'Loading compiler' ? 120000 : 65000,
    );
  };
  const fail = (details: string) => finish({ error: 'Compiler unavailable', details });
  try {
    const src = program(p, lang, code, submit ? p.tests : p.tests.slice(0, 3));
    if (!worker)
      worker = java ? new Worker('/java/worker-java.js') : new Worker('/judge.js', { type: 'module' });
    worker.onerror = (e) => {
      e.preventDefault();
      fail(e.message || 'Browser worker load nahi hua.');
    };
    progress(initialized ? 'Compiling' : 'Loading compiler');
    if (java) {
      const start = () => {
        progress('Compiling');
        worker?.postMessage({ cmd: 'run', source: src, mainClass: 'Main', input: '' });
      };
      worker.onmessage = (e) => {
        const v = e.data;
        if (v.type === 'initialized') {
          initialized = true;
          start();
        }
        if (v.type === 'init-error') fail(v.error);
        if (v.type === 'result') {
          if (!v.ok) {
            finish({
              error: v.runMs != null ? 'Runtime error' : 'Compile error',
              details: (v.stderr || v.error || 'Java compilation failed').slice(0, 3000),
            });
            return;
          }
          const stdout = String(v.stdout || '');
          finish({
            values: [...stdout.matchAll(/@result@([^\n]*)/g)].map((m) => m[1].trim()),
            log: stdout
              .replace(/@result@[^\n]*/g, '')
              .trim()
              .slice(0, 1500),
          });
        }
      };
      if (initialized) start();
      else
        worker.postMessage({
          cmd: 'init',
          baseUrl: new URL('/java/teavm/', location.origin).href,
          persistFiles: false,
        });
    } else {
      worker.onmessage = (e) => {
        if (e.data.phase) progress(e.data.phase);
        else {
          initialized = true;
          finish(e.data);
        }
      };
      worker.postMessage({ src, lang });
    }
  } catch (e) {
    fail(String(e));
  }
  return () => {
    if (serial === token && using) stopWorker();
  };
}
