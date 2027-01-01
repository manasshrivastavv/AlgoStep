// The compiler and each submission run in this dedicated, disposable worker.
// Only WASI console and clock operations are supplied to the compiled program.
const decoder = new TextDecoder();
let compiler, lastCode, lastModule, lastLang;
async function boot() {
  const root = new URL('./compiler21/', self.location.href);
  const load = self.fetch.bind(self);
  const parts = await load(new URL('parts.json', root)).then((r) => r.json());
  const assets = {};
  for (const [key, entry] of Object.entries(parts)) {
    assets[key] = Promise.all(
      entry.files.map(async (file) => {
        const r = await load(new URL(file, root), { cache: 'force-cache' });
        if (!r.ok) throw Error('Could not download ' + file);
        return r.blob();
      }),
    );
    assets[key].catch(() => {});
  }
  // Supply locally compressed assets to the toolchain's standard fetch hook.
  self.fetch = async (url, options) => {
    const key = url.pathname?.split('/').pop();
    if (!Object.hasOwn(parts, key)) return load(url, options);
    const stream = new Blob(await assets[key]).stream().pipeThrough(new DecompressionStream('gzip'));
    delete assets[key];
    return new Response(stream, {
      headers: {
        'content-type': key.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream',
        'content-length': String(parts[key].size),
      },
    });
  };
  compiler = await import('./compiler21/bundle.js');
}
function execute(module) {
  let out = '',
    status = 0,
    inst;
  const view = () => new DataView(inst.exports.memory.buffer);
  const u8 = () => new Uint8Array(inst.exports.memory.buffer);
  const write32 = (at, v) => view().setUint32(at, v, true);
  const empty = (n, s) => {
    write32(n, 0);
    write32(s, 0);
    return 0;
  };
  const exit = {};
  const wasi = {
    fd_write(fd, p, len, ret) {
      const mem = view();
      let bytes = 0;
      for (let i = 0; i < len; i++) {
        const start = mem.getUint32(p + 8 * i, true),
          size = mem.getUint32(p + 8 * i + 4, true);
        if (size + out.length > 65536) throw Error('Too much console output');
        out += decoder.decode(u8().subarray(start, start + size));
        bytes += size;
      }
      write32(ret, bytes);
      return 0;
    },
    fd_read(fd, p, len, n) {
      write32(n, 0);
      return 0;
    },
    proc_exit(s) {
      status = s;
      throw exit;
    },
    args_get: () => 0,
    args_sizes_get: empty,
    environ_get: () => 0,
    environ_sizes_get: empty,
    fd_fdstat_get(fd, p) {
      if (fd > 2) return 8;
      u8().fill(0, p, p + 24);
      u8()[p] = 2;
      return 0;
    },
    fd_seek: () => 70,
    fd_close: () => 0,
    fd_prestat_get: () => 8,
    fd_prestat_dir_name: () => 8,
    random_get(p, l) {
      crypto.getRandomValues(u8().subarray(p, p + l));
      return 0;
    },
    clock_time_get(id, pr, p) {
      view().setBigUint64(p, BigInt(Date.now()) * 1000000n, true);
      return 0;
    },
  };
  for (const { name } of WebAssembly.Module.imports(module))
    if (!Object.hasOwn(wasi, name)) wasi[name] = () => 52;
  inst = new WebAssembly.Instance(module, { wasi_snapshot_preview1: wasi });
  try {
    inst.exports._start();
  } catch (e) {
    if (e !== exit) throw e;
  }
  if (status !== 0) throw Error('Exited with status ' + status);
  return out;
}
async function judge({ src, lang }, post) {
  let phase = 'Loading compiler',
    diagnostics = '';
  try {
    if (!compiler) {
      post({ phase });
      await boot();
    } else post({ phase: 'Compiling' });
    if (src !== lastCode || lastLang !== lang) {
      const cpp = lang === 'C++',
        name = cpp ? 'attempt.cpp' : 'attempt.c';
      const args = [
        cpp ? 'clang++' : 'clang',
        cpp ? '-std=c++17' : '-std=c17',
        '-O0',
        '-fno-exceptions',
        '-Werror=return-type',
        '-ferror-limit=3',
        '-Wl,-z,stack-size=1048576',
        '-Wl,--max-memory=67108864',
        name,
        '-o',
        'answer.wasm',
      ];
      let first = true;
      const result = await compiler.runClang(
        args,
        { [name]: src },
        {
          stdout: null,
          stderr: (buf) => {
            if (buf && diagnostics.length < 6000) diagnostics += decoder.decode(buf);
          },
          fetchProgress: ({ doneLength, totalLength }) => {
            const pct = Math.floor((100 * doneLength) / totalLength);
            if (pct >= 100 && first) {
              first = false;
              post({ phase: 'Compiling' });
            }
          },
        },
      );
      if (!result['answer.wasm']) throw Error('No program was produced.');
      lastModule = await WebAssembly.compile(result['answer.wasm']);
      lastLang = lang;
      lastCode = src;
    }
    phase = 'Running tests';
    post({ phase });
    const output = execute(lastModule);
    const values = [...output.matchAll(/@result@([^\n]*)/g)].map((m) => m[1].trim());
    post({
      values,
      log: output
        .replace(/@result@[^\n]*/g, '')
        .trim()
        .slice(0, 1500),
    });
  } catch (e) {
    const type =
      phase === 'Running tests'
        ? 'Runtime error'
        : diagnostics.trim()
          ? 'Compile error'
          : 'Compiler unavailable';
    post({ error: type, details: (diagnostics.trim() || e.message || String(e)).slice(0, 3000) });
  }
}
if (typeof self !== 'undefined') self.onmessage = (e) => judge(e.data, (r) => self.postMessage(r));
export { execute, judge };
