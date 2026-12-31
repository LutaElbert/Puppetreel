// The one tool. Run from the project folder:
//   node _tools/film.mjs new <name>            start a film from the template
//   node _tools/film.mjs voices films/<name>   record the script, write 02_voices/lines.json
//   node _tools/film.mjs ids films/<name>      give an ID to every new line, feeling and shot
//   node _tools/film.mjs check films/<name>    find mistakes in the files
//   node _tools/film.mjs look films/<name> 3.2,8   pictures of those seconds, in one sheet (no times: the middle of every shot)
//   node _tools/film.mjs mix films/<name>      make only the sound, as 05_check/sound.wav
//   node _tools/film.mjs render films/<name>   make film.mp4
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync, execFileSync } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';
const T = path.dirname(fileURLToPath(import.meta.url)), ROOT = process.env.PUPPETREEL_PROJECT ?? path.dirname(T), own = T + '/local.mine.json', L = { ...JSON.parse(fs.readFileSync(T + '/local.json')), ...(fs.existsSync(own) && JSON.parse(fs.readFileSync(own))) }, // local.mine.json is for this computer only
   [cmd, arg, times] = process.argv.slice(2), die = m => { console.error(m); process.exit(1); };
const load = (f) => import(pathToFileURL(path.resolve(T, '..', L.studio, f)).href), { readFilm, readScript, fillIds, check, said, STORY, LINES, MOUTHS, ACTING, CAMERA } = await load('files.mjs');
if (!cmd || !arg) die('Say what to do and which film. The commands are at the top of _tools/film.mjs.');
if (cmd === 'new') { const d = ROOT + '/films/' + arg; if (!/^[a-z0-9-]+$/.test(arg)) die('Use small letters, numbers and dashes.'); if (fs.existsSync(d)) die(d + ' already exists.'); fs.cpSync(ROOT + '/_templates/film', d, { recursive: true }); console.log('Made films/' + arg + '. Next: stages/01_story/CONTEXT.md'); process.exit(); }
const D = path.resolve(arg), name = path.basename(D); if (!fs.existsSync(D + '/' + STORY)) die('No 01_story/story.md in ' + arg);
const need = (f, none) => { if (fs.existsSync(D + '/' + f)) return fs.readFileSync(D + '/' + f, 'utf8'); if (none === undefined) die(f + ' is missing.'); return none; }, parse = (f, none) => { try { return JSON.parse(need(f, none)); } catch (e) { die(f + ": " + e.message); } };
if (cmd === 'ids' || cmd === 'voices') { parse(ACTING); parse(CAMERA); const was = Object.fromEntries([STORY, ACTING, CAMERA].map(f => [f, need(f)])), { texts, added } = fillIds(was); for (const f in texts) if (texts[f] !== was[f]) fs.writeFileSync(D + '/' + f, texts[f]); if (added.length || cmd === 'ids') console.log(added.length ? 'New IDs: ' + added.join(', ') : 'Everything has an ID already.'); if (cmd === 'ids') process.exit(); }
const py = (c, job) => { const r = spawnSync(L.python, [T + '/sound.py', c], { input: JSON.stringify(job), maxBuffer: 1e8 }); if (r.status) die('Sound tool failed. Check "python" in _tools/local.json.\n' + (r.error || String(r.stderr).slice(-600))); return String(r.stdout); };
// Records only what changed. A line that still fits its recording keeps it, and its place in time.
if (cmd === 'voices') { const cast = JSON.parse(fs.readFileSync(ROOT + '/_shared/cast.json')), { lines: script, broken } = readScript(need(STORY)); if (!script.length && !broken.length) broken.push('story.md needs a "## Script" part with lines like: - leo: What is it?'); for (const l of script) if (!cast[l.who]) broken.push('Not in _shared/cast.json: ' + l.who); if (new Set(script.map(l => l.id)).size !== script.length) broken.push('Two script lines have the same ID.'); if (broken.length) die(broken.join('\n'));
  const old = new Map(parse(LINES, '[]').map(l => [l.id, l])), env = parse(MOUTHS, '{}'), fits = l => old.get(l.id)?.said === said(l) && fs.existsSync(`${D}/02_voices/${l.id}.wav`), todo = script.filter(l => !fits(l)).map(({ row, ...l }) => l), got = new Map((todo.length ? JSON.parse(py('voices', { lines: todo, cast, dir: D + '/02_voices', one: parse(CAMERA).words === 'one' }).split('@@')[1]) : []).map(l => [l.id, l]));
  for (const l of parse(LINES, '[]')) if (old.has(l.id)) old.set(l.id, { ...old.get(l.id), at: l.at }); // moved in the studio while the voices were made
  let t = 1.2; const out = script.map(l => { const o = old.get(l.id), n = got.get(l.id), row = n ? { id: l.id, at: o?.at ?? Math.round(t * 10) / 10, d: n.d, said: said(l), ...(n.captions && { captions: n.captions }) } : o; if (n) env[l.id] = n.env; t = row.at + row.d + .9; return row; });
  fs.writeFileSync(D + '/' + MOUTHS, JSON.stringify(Object.fromEntries(out.map(l => [l.id, env[l.id]])))); fs.writeFileSync(D + '/' + LINES, '[\n' + out.map(l => '  ' + JSON.stringify(l)).join(',\n') + '\n]\n'); out.forEach((l, i) => console.log(l.id, script[i].who, 'starts', l.at, 'lasts', l.d, got.has(l.id) ? '(recorded now)' : '', '|', script[i].text)); process.exit(); }
const got = readFilm(D), { bad, hint } = got.broken.length ? { bad: got.broken, hint: [] } : check(got);
console.log(bad.length ? 'fail:\n- ' + bad.join('\n- ') : `pass: ${got.film.lines.length} lines, ${got.film.acts.length} feelings, ${got.film.shots.length} shots, ${got.film.length} seconds`); hint.forEach(h => console.log('look at: ' + h)); if (bad.length) process.exit(1); if (cmd === 'check') process.exit();
const { openPage, makeVideo, makeSound, filmFor, findTool, Plain } = await load('video.mjs');
try {
  const chrome = () => findTool('chrome', process.env.CHROME ?? L.chrome), ffmpeg = findTool('ffmpeg', process.env.FFMPEG ?? L.ffmpeg);
  if (cmd === 'look') {
    const film = filmFor(D, got), ts = (times ? times.split(',').map(Number) : film.shots.map((s, i) => ((film.shots[i + 1]?.at ?? film.length) + s.at) / 2)).sort((a, b) => a - b), page = await openPage({ film, width: 405, chrome: chrome() }), pics = [];
    try { for (const t of ts) { const f = Math.round(t * 30); await page.jump(f - 1); pics.push(...await page.frames(f, f + 1, .9)); } } finally { await page.close(); }
    const c = Math.min(5, ts.length); execFileSync(ffmpeg, ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '1', '-i', '-', '-vf', `scale=300:-2,tile=${c}x${Math.ceil(ts.length / c)}`, '-frames:v', '1', '-update', '1', D + '/05_check/look.jpg'], { input: Buffer.concat(pics) });
    console.log('See films/' + name + '/05_check/look.jpg, left to right: ' + ts.map((t) => t.toFixed(1)).join(', '));
  }
  if (cmd === 'mix') { await makeSound({ dir: D, film: filmFor(D, got), to: D + '/05_check/sound.wav', ffmpeg }); console.log('Made films/' + name + '/05_check/sound.wav'); }
  if (cmd === 'render') {
    const stop = new AbortController(); for (const s of ['SIGINT', 'SIGTERM']) process.once(s, () => stop.abort(new Plain('Stopped.')));
    let said = -1; await makeVideo(D, { chrome: chrome(), ffmpeg, signal: stop.signal, tell: ({ done, total }) => { const p = Math.floor(done / total * 10) * 10; if (p > said) { said = p; console.log(p + '%'); } } });
    console.log('Made films/' + name + '/film.mp4');
  }
} catch (e) { if (e instanceof Plain) die(e.message); throw e; }
