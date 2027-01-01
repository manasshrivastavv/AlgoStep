// The Java toolchain expects the standard dedicated worker interface.
// Map those few operations to the local npm package for offline regression tests.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const dir = path.resolve('node_modules/@live-codes/java-wasm/dist');
globalThis.self = globalThis;
globalThis.fetch = async (url) => {
  const file = path.resolve(String(url));
  if (!file.startsWith(dir + path.sep)) throw Error('Unexpected test asset');
  return new Response(fs.readFileSync(file), {
    headers: {
      'content-type': file.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream',
    },
  });
};
let message;
globalThis.postMessage = (v) => {
  message = v;
};
await import(pathToFileURL(path.join(dir, 'worker-java.js')).href);
await self.onmessage({ data: { cmd: 'init', baseUrl: path.join(dir, 'teavm') + path.sep } });
if (message.type !== 'initialized') throw Error(message.error);
export async function run(source) {
  await self.onmessage({ data: { cmd: 'run', source, mainClass: 'Main' } });
  return message;
}
