// The videos being made now. One at a time, because each one uses most of the computer.
import { spawn } from 'node:child_process'; import { createInterface } from 'node:readline'; import { fileURLToPath } from 'node:url';
const RUN = fileURLToPath(new URL('./video-run.mjs', import.meta.url));

export function makeExports({ changed = () => {}, start = (dir) => spawn(process.execPath, [RUN, dir], { stdio: ['pipe', 'pipe', 'inherit'] }) } = {}) {
  const jobs = new Map(); let busy = null;
  const set = (key, job) => { if (job) jobs.set(key, job); else jobs.delete(key); changed(key, job); };
  return {
    // null, { state: 'making', done, total } or { state: 'failed', why }
    of: (key) => jobs.get(key) ?? null,
    get busy() { return busy?.key ?? null; },
    start(key, dir) {
      const p = start(dir), mine = { key, p, stopped: false }; let why = 'The video tool stopped before it was finished.', made = false; busy = mine;
      set(key, { state: 'making', done: 0, total: 0 });
      createInterface({ input: p.stdout }).on('line', (line) => { let m; try { m = JSON.parse(line); } catch { return; } if (m.made) made = true; else if (m.why) why = m.why; else if (!mine.stopped) set(key, { state: 'making', done: m.done, total: m.total }); });
      p.stdin.on('error', () => {}); p.on('error', (e) => { why = 'The video tool could not start: ' + e.message; });
      mine.over = new Promise((r) => p.on('close', () => { busy = null; set(key, made || mine.stopped ? null : { state: 'failed', why }); r(); }));
    },
    // Resolves once it has really stopped and cleaned up after itself.
    async stop(key) { if (busy?.key === key) { const b = busy; b.stopped = true; b.p.stdin.end(); await b.over; } else if (jobs.has(key)) set(key, null); },
    async close() { if (busy) await this.stop(busy.key); },
  };
}
