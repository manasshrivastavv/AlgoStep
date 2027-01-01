import assert from 'node:assert/strict';
import { problems, topics, levels, type Lang } from '../lib/problems';
import { answer } from '../lib/answers';
import { program, template, check } from '../lib/driver';
import { execute } from '../public/judge.js';
const languages: Lang[] = ['C', 'C++', 'Java'];
const full = process.argv.includes('--all');
assert.equal(new Set(problems.map((p) => p.id)).size, problems.length);
for (const topic of topics)
  for (const level of levels) {
    assert.ok(
      problems.some((p) => p.topic === topic && p.level === level),
      topic + ' ' + level,
    );
  }
let total = 0;
for (const lang of languages) {
  for (const p of problems) {
    assert.ok(p.tests.length >= 6);
    const ref = answer(p, lang);
    assert.notEqual(ref, template(p, lang));
    assert.ok(!ref.includes('// Write your code here'));
    assert.ok(ref.includes(p.id + '('));
    const source = program(p, lang, ref, p.tests);
    if (!full) continue;
    let stdout: string;
    if (lang === 'Java') {
      const { run } = await import('./java-runtime.mjs');
      const result = await run(source);
      assert.ok(result.ok, result.stderr || result.error);
      stdout = result.stdout;
    } else {
      const { runClang } = await import('@yowasp/clang');
      const cpp = lang === 'C++',
        file = cpp ? 'attempt.cpp' : 'attempt.c';
      const flags = [
        cpp ? 'clang++' : 'clang',
        cpp ? '-std=c++17' : '-std=c17',
        '-O0',
        '-fno-exceptions',
        '-Werror=return-type',
        '-ferror-limit=3',
        '-Wl,-z,stack-size=1048576',
        '-Wl,--max-memory=67108864',
        file,
        '-o',
        'answer.wasm',
      ];
      const output = await runClang(flags, { [file]: source });
      stdout = execute(await WebAssembly.compile(output['answer.wasm']));
    }
    const values = [...stdout.matchAll(/@result@([^\n]*)/g)].map((m) => m[1].trim());
    assert.equal(values.length, p.tests.length);
    p.tests.forEach((t, i) => {
      assert.ok(check(p, t, values[i]), lang + ' ' + p.id + ' test ' + (i + 1));
      total++;
    });
    console.log(lang, p.title, values.length, 'passed');
  }
}
console.log(
  problems.length +
    ' questions across ' +
    topics.length +
    ' topics. ' +
    (full ? total + ' test cases passed.' : 'All starter and solution checks passed.'),
);
