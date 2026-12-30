// The studio's own small server. It listens on this computer only, and only for its own page.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module'; import { build } from 'esbuild'; import { openFilm, Refused } from './store.mjs'; import { STORY, STEP_FILES } from './files.mjs'; import { steps, next, nice } from './progress.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), need = createRequire(import.meta.url), LIMIT = 64 * 1024, NAME = /^[A-Za-z0-9][A-Za-z0-9 _.-]{0,99}$/;
class Stop extends Error { constructor(status, message) { super(message); this.status = status; } }
const HEADERS = { 'content-security-policy': "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' blob: data:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'", 'x-content-type-options': 'nosniff', 'cross-origin-resource-policy': 'same-origin', 'cross-origin-opener-policy': 'same-origin', 'referrer-policy': 'no-referrer', 'cache-control': 'no-store' };

// ---- the project folder. Shortcuts (symlinks) are never followed, so nothing outside it is reached.
const isDir = (p) => { try { return fs.lstatSync(p).isDirectory(); } catch { return false; } }, isFile = (p) => { try { return fs.lstatSync(p).isFile(); } catch { return false; } }, list = (p) => { try { return isDir(p) ? fs.readdirSync(p, { withFileTypes: true }) : []; } catch { return []; } }, dirs = (p) => list(p).map((e) => e.name).filter((n) => NAME.test(n) && isDir(path.join(p, n))).sort(), text = (p) => (isFile(p) ? fs.readFileSync(p, 'utf8') : null);
export function findProjects(folder) { let real; try { real = fs.realpathSync(folder); } catch { return null; } if (isDir(path.join(real, 'films'))) return new Map([[path.basename(real), real]]); return new Map(dirs(real).filter((n) => isDir(path.join(real, n, 'films'))).map((n) => [n, path.join(real, n)])); }
const tree = (dir, depth = 0) => list(dir).filter((e) => !e.name.startsWith('.') && !e.isSymbolicLink()).sort((a, b) => b.isDirectory() - a.isDirectory() || a.name.localeCompare(b.name)).slice(0, 200).map((e) => (e.isDirectory() ? { name: e.name, files: depth < 4 ? tree(path.join(dir, e.name), depth + 1) : [] } : { name: e.name }));

export async function pageParts() {
  const out = await build({ entryPoints: [path.join(HERE, 'web/app.jsx')], bundle: true, write: false, format: 'esm', minify: true, target: 'es2022', jsx: 'automatic', jsxImportSource: 'preact', legalComments: 'none', logLevel: 'silent' });
  const worker = await build({ entryPoints: [path.join(HERE, 'web/sound-worker.js')], bundle: true, write: false, format: 'iife', minify: true, target: 'es2022', legalComments: 'none', logLevel: 'silent' });
  const font = (f) => fs.readFileSync(need.resolve(f)), page = (f, type) => ({ type, body: fs.readFileSync(path.join(HERE, 'web', f)) });
  return new Map([['/', page('index.html', 'text/html; charset=utf-8')], ['/studio.css', page('studio.css', 'text/css; charset=utf-8')], ['/look.js', page('look.js', 'text/javascript; charset=utf-8')], ['/icon.svg', page('icon.svg', 'image/svg+xml')], ['/studio.js', { type: 'text/javascript; charset=utf-8', body: out.outputFiles[0].contents }], ['/sound-worker.js', { type: 'text/javascript; charset=utf-8', body: worker.outputFiles[0].contents }], ['/fonts/inter.woff2', { type: 'font/woff2', body: font('@fontsource-variable/inter/files/inter-latin-wght-normal.woff2') }], ['/fonts/gabarito-700.woff2', { type: 'font/woff2', body: font('@fontsource/gabarito/files/gabarito-latin-700-normal.woff2') }]]);
}

export async function startServer({ folder, port = 4311, every = 1000 }) {
  const parts = await pageParts(), films = new Map(), listeners = new Set(); let own = [];
  const project = (name) => { const dir = findProjects(folder)?.get(name); if (!dir) throw new Stop(404, 'There is no such project.'); return dir; };
  const film = (p, name) => { const dir = path.join(project(p), 'films'); if (!dirs(dir).includes(name)) throw new Stop(404, 'There is no such film.'); const key = p + '/' + name; if (!films.has(key)) films.set(key, { project: p, film: name, dir: path.join(dir, name), store: openFilm(path.join(dir, name)) }); return films.get(key); };
  const tell = (f) => { const s = `data: ${JSON.stringify({ project: f.project, film: f.film, version: f.store.version })}\n\n`; for (const r of listeners) r.write(s); };
  // When a film's files last changed, and whether its video was made after that.
  const time = (p) => { try { return fs.lstatSync(p).mtimeMs; } catch { return 0; } }, changed = (dir) => Math.max(...STEP_FILES.map((s) => time(path.join(dir, s)))), video = (dir) => { const p = path.join(dir, 'film.mp4'); return !isFile(p) ? null : time(p) >= changed(dir) ? 'new' : 'old'; };
  const full = (f) => { const v = f.store.view(), s = steps(v, video(f.dir)); return { ...v, steps: s, next: next(v, s) }; };
  const sum = (p, name) => { const f = film(p, name); f.store.look(); const v = full(f); return { name, title: v.title ?? name, seconds: v.film?.length ?? null, lines: v.film?.lines.length ?? 0, watched: v.watched, changes: v.log.length, trouble: v.trouble, changed: changed(f.dir), steps: v.steps, next: v.next, film: v.film }; };
  const projects = () => ({ projects: [...(findProjects(folder) ?? [])].map(([name, dir]) => { const s = (f) => (isDir(path.join(dir, '_shared')) ? text(path.join(dir, '_shared', f)) : null); let cast = {}; try { cast = JSON.parse(s('cast.json')) ?? {}; } catch {} return { name, title: nice(name), folder: dir, films: dirs(path.join(dir, 'films')).filter((f) => isFile(path.join(dir, 'films', f, STORY))).map((f) => sum(name, f)), people: s('people.md'), look: s('look.md'), lessons: s('lessons.md'), cast }; }) });
  const ACT = { edit: (s, b) => s.edit(b), undo: (s) => s.undo(), 'undo-one': (s, b) => s.undoOne(b.id), back: (s, b) => s.back(b.id), watched: (s, b) => { if (typeof b.print !== 'string') throw new Stop(400, 'Which version was watched?'); return s.watched(b.print); }, 'use-mine': (s) => s.useMine() };
  const body = (req) => new Promise((ok, no) => { const got = []; let n = 0; req.on('data', (d) => { n += d.length; if (n > LIMIT) { no(new Stop(413, 'That is too much at once.')); req.removeAllListeners('data'); req.resume(); } else got.push(d); }); req.on('error', no); req.on('end', () => { try { const b = JSON.parse(Buffer.concat(got)); if (!b || typeof b !== 'object' || Array.isArray(b)) throw 0; ok(b); } catch { no(new Stop(400, 'That request can\'t be read.')); } }); });
  const json = (res, status, data) => { res.writeHead(status, { ...HEADERS, 'content-type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(data)); };

  async function answer(req, res) {
    if (!own.includes(req.headers.host)) throw new Stop(403, 'This studio only answers on its own address.');
    if (!['GET', 'HEAD', 'POST'].includes(req.method)) throw new Stop(405, 'That isn\'t possible here.');
    const url = req.url.split('?')[0]; let at; try { at = url.split('/').slice(1).map(decodeURIComponent); } catch { throw new Stop(400, 'That address can\'t be read.'); }
    const site = req.headers['sec-fetch-site']; if (at[0] === 'api' && site && site !== 'same-origin' && site !== 'none') throw new Stop(403, 'Another website can\'t use this studio.');
    if (req.method === 'POST') { if (!own.some((h) => req.headers.origin === 'http://' + h)) throw new Stop(403, 'Another website can\'t change this project.'); if (!/^application\/json\b/.test(req.headers['content-type'] ?? '')) throw new Stop(415, 'Changes are sent as JSON.'); }
    const part = parts.get(url); if (part && req.method !== 'POST') { res.writeHead(200, { ...HEADERS, 'content-type': part.type }); return res.end(req.method === 'HEAD' ? undefined : part.body); }
    if (at[0] !== 'api') throw new Stop(404, 'There is nothing here.');
    if (url === '/api/projects' && req.method !== 'POST') return json(res, 200, projects());
    if (url === '/api/events' && req.method === 'GET') { res.writeHead(200, { ...HEADERS, 'content-type': 'text/event-stream' }); res.write(':\n\n'); listeners.add(res); return res.on('close', () => listeners.delete(res)); }
    if (at.length === 3 && at[2] === 'files' && req.method !== 'POST') return json(res, 200, tree(project(at[1])));
    if (at[2] !== 'films' || !at[3] || at.length > 6) throw new Stop(404, 'There is nothing here.');
    const f = film(at[1], at[3]);
    if (at.length === 4 && req.method !== 'POST') { f.store.look(); return json(res, 200, full(f)); }
    if (at.length === 6 && at[4] === 'voices' && req.method !== 'POST') { const id = at[5].match(/^(.+)\.wav$/)?.[1], dir = path.join(f.dir, '02_voices'), file = path.join(dir, id + '.wav'); if (!id || !f.store.film?.lines.some((l) => l.id === id) || !isDir(dir) || !isFile(file)) throw new Stop(404, 'There is no such recording.'); const data = fs.readFileSync(file); res.writeHead(200, { ...HEADERS, 'content-type': 'audio/wav', 'content-length': data.length }); return res.end(req.method === 'HEAD' ? undefined : data); }
    if (at.length === 5 && Object.hasOwn(ACT, at[4])) { if (req.method !== 'POST') throw new Stop(405, 'That isn\'t possible here.'); const r = ACT[at[4]](f.store, await body(req)); tell(f); return json(res, 200, { ...r, view: full(f) }); }
    throw new Stop(404, 'There is nothing here.');
  }
  const server = http.createServer({ requestTimeout: 15000 }, (req, res) => { answer(req, res).catch((e) => { if (res.headersSent) return res.destroy(); const status = e instanceof Refused ? 400 : e instanceof Stop ? e.status : 500; if (status === 500) console.error('Something went wrong inside the studio:', e); json(res, status, { error: status === 500 ? 'Something went wrong in the studio. The window you started it from says more.' : e.message }); }); });
  await new Promise((ok, no) => { server.once('error', no); server.listen(port, '127.0.0.1', ok); }); port = server.address().port; own = [`localhost:${port}`, `127.0.0.1:${port}`];
  // Notices changes made outside, in films that are open.
  const timer = setInterval(() => { for (const f of films.values()) try { if (f.store.look()) tell(f); } catch (e) { console.error('Couldn\'t look at ' + f.film + ':', e.message); } }, every);
  return { port, address: server.address().address, close: () => { clearInterval(timer); for (const r of listeners) r.end(); server.closeAllConnections(); return new Promise((r) => server.close(r)); } };
}
