// Host the pinned, unmodified YoWASP toolchain locally. Keep individual assets
// below hosting size limits and leave the entire compiler off the initial path.
import fs from 'node:fs';
import { gzipSync } from 'node:zlib';
fs.mkdirSync('public/licenses', { recursive: true });
for (const [name, target] of [
  ['inter', 'inter'],
  ['jetbrains-mono', 'mono'],
]) {
  const dir = 'node_modules/@fontsource-variable/' + name;
  fs.copyFileSync(dir + '/files/' + name + '-latin-wght-normal.woff2', 'public/' + target + '.woff2');
  fs.copyFileSync(
    dir + '/LICENSE',
    'public/licenses/' + (name === 'inter' ? 'Inter' : 'JetBrainsMono') + '.txt',
  );
}
const java = 'node_modules/@live-codes/java-wasm';
if (!fs.existsSync('public/java/worker-java.js')) {
  fs.cpSync(java + '/dist', 'public/java', { recursive: true });
  fs.copyFileSync(java + '/THIRD-PARTY-NOTICES.md', 'public/licenses/Java-notices.txt');
}
const from = 'node_modules/@yowasp/clang/gen',
  to = 'public/compiler21';
if (fs.existsSync(to + '/parts.json')) process.exit(0);
fs.mkdirSync(to, { recursive: true });
const parts = {};
for (const file of fs.readdirSync(from)) {
  if (file.endsWith('.js')) {
    fs.copyFileSync(from + '/' + file, to + '/' + file);
    continue;
  }
  const plain = fs.readFileSync(from + '/' + file);
  const data = gzipSync(plain, { level: 7 });
  const size = 5 * 1024 * 1024;
  const files = [];
  for (let i = 0; i < data.length; i += size) {
    const name = file + '.' + i / size + '.bin';
    fs.writeFileSync(to + '/' + name, data.subarray(i, i + size));
    files.push(name);
  }
  parts[file] = { files, size: plain.length };
}
fs.writeFileSync(to + '/parts.json', JSON.stringify(parts));
