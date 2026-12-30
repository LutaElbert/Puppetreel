// Changes on their way to the project folder. This lives outside the screens, so leaving a page never drops one.
import { api, Offline } from './api.js';
const lines = new Map();
export function queueFor(project, film) { const key = project + '/' + film; if (!lines.has(key)) lines.set(key, make(project, film)); return lines.get(key); }
// The browser asks before closing while something isn't saved.
addEventListener('beforeunload', (e) => { if ([...lines.values()].some((q) => q.ops.length)) e.preventDefault(); });
function make(project, film) { let busy = false, waiting = []; const q = { ops: [], tell: null, stuck: null,
  add(row, field, value) { const same = q.ops.find((o) => o.row === row && o.field === field && !o.sent); if (same) same.value = value; else q.ops.push({ row, field, value }); q.tell?.({}); q.go(); },
  async go() { if (busy) return; busy = true; while (q.ops.length) { const op = q.ops[0]; op.sent = true; try { const r = await api.act(project, film, 'edit', { row: op.row, field: op.field, value: op.value }); q.ops.shift(); q.stuck = null; q.tell?.({ view: r.view, saved: true }); } catch (e) { if (e instanceof Offline) { op.sent = false; q.stuck = e.message + ' Your last change isn\'t saved yet. Keep this page open.'; q.tell?.({}); setTimeout(q.go, 1500); break; } q.ops.shift(); q.tell?.({ refused: e.message }); } } busy = false; if (!q.ops.length) waiting.splice(0).forEach((f) => f()); },
  empty: () => (q.ops.length ? new Promise((r) => waiting.push(r)) : Promise.resolve()) }; return q; }
