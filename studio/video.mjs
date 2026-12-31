// Makes the finished video: draws every picture in a Chrome nobody sees, mixes the sound, and joins them with ffmpeg.
// Pictures go straight to ffmpeg, never to the disk. film.mp4 is replaced in one move at the end, so a failed try never harms the last good video.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { setMaxListeners } from 'node:events'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url'; import { build } from 'esbuild';
import { readFilm, forStage } from './files.mjs'; import { bed, heard, wav } from './mix.mjs';
const FPS = 30, RATE = 48000, need = createRequire(import.meta.url), HERE = path.dirname(fileURLToPath(import.meta.url));

// Something the person can act on. Everything else is a mistake in here.
export class Plain extends Error {}

// ---- the two programs it needs
const PLACES = {
  darwin: { chrome: ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'], ffmpeg: ['/opt/homebrew/bin/ffmpeg', '/usr/local/bin/ffmpeg'] },
  win32: { chrome: ['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'], ffmpeg: [] },
}[process.platform] ?? { chrome: [], ffmpeg: [] };
const NAMES = { chrome: ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'], ffmpeg: ['ffmpeg'] };
const HELP = { darwin: 'On a Mac with Homebrew, run "brew install ffmpeg" in Terminal.', win32: 'On Windows, run "winget install ffmpeg".' }[process.platform] ?? 'Install it with your package manager.';
const MISSING = { chrome: 'Making a video needs Chrome, and it wasn\'t found. Install it, or set CHROME to where it is.', ffmpeg: `Making a video needs ffmpeg, a free program, and it wasn't found. ${HELP}` };
// How Chrome draws 3D. Away from a Mac, let it draw without a graphics card: slower, but it works. Only for our own page.
export const DRAWING = process.platform === 'darwin' ? ['--use-angle=metal'] : ['--enable-unsafe-swiftshader'];
const works = (p) => { try { fs.accessSync(p, fs.constants.X_OK); return fs.statSync(p).isFile(); } catch { return false; } };
export function findTool(name, asked = process.env[name.toUpperCase()]) {
  if (asked) { if (works(asked)) return asked; throw new Plain(`${name === 'chrome' ? 'Chrome' : name} isn't at ${asked}.`); }
  const ends = process.platform === 'win32' ? ['.exe'] : [''], found = [...(process.env.PATH ?? '').split(path.delimiter).filter(path.isAbsolute).flatMap((d) => NAMES[name].flatMap((n) => ends.map((e) => path.join(d, n + e)))), ...PLACES[name]].find(works);
  if (!found) throw new Plain(MISSING[name]);
  return found;
}

// ---- running a program. Stopping the video stops it too.
const trouble = (e) => (e?.code === 'ENOSPC' || /No space left on device/i.test(e?.message ?? '') ? new Plain('The disk is full. Free some space, then make the video again.') : e);
function run(file, args, { signal, input } = {}) {
  const p = spawn(file, args, { signal, killSignal: 'SIGKILL', stdio: ['pipe', 'pipe', 'pipe'] }), out = []; // ffmpeg ignores a polite stop while it waits for pictures
  let said = '', dead;
  p.stdout.on('data', (d) => out.push(d)); p.stderr.on('data', (d) => { said = (said + d).slice(-20000); });
  p.stdin.on('error', () => {}); // it has stopped; "done" says why
  const done = new Promise((ok, no) => { p.on('error', (e) => { dead = e; if (!p.pid) no(e); }); p.on('close', (code) => { dead ??= Error(`${path.basename(file)} failed: ${said.slice(-600)}`); if (code === 0) ok({ out: Buffer.concat(out), said }); else no(trouble(dead)); }); });
  done.catch(() => {});
  if (input !== null) p.stdin.end(input);
  return { done, write: (data) => (dead ? done : p.stdin.write(data) ? undefined : Promise.race([new Promise((r) => p.stdin.once('drain', r)), done])), end: () => { p.stdin.end(); return done; } };
}

// ---- the sound: the recordings, with the same music, weather and effects the studio plays
export async function makeSound({ dir, film, to, ffmpeg, signal, voices = '02_voices' }) {
  const [L, R] = bed(heard(film), RATE), quick = ['-v', 'error', '-nostdin'];
  await Promise.all(film.lines.filter((l) => !l.mute).map(async (l) => {
    const how = l.phone ? 'highpass=f=420,lowpass=f=2900,acrusher=bits=9:mix=0.25,volume=1.35' : 'highpass=f=70,aecho=0.9:0.5:23|37:0.10|0.06', { out } = await run(ffmpeg, [...quick, '-i', path.join(dir, voices, l.id + '.wav'), '-ac', '1', '-ar', String(RATE), '-af', how, '-f', 'f32le', '-'], { signal }).done;
    const at = Math.round(l.at * RATE), loud = l.how === 'fast' ? 1.12 : 1;
    for (let i = 0; i < out.length >> 2 && at + i < L.length; i++) { const v = out.readFloatLE(i * 4) * loud; L[at + i] += v; R[at + i] += v; }
  }));
  let top = 1; for (const c of [L, R]) for (const v of c) top = Math.max(top, Math.abs(v)); for (const c of [L, R]) for (let i = 0; i < c.length; i++) c[i] /= top;
  // Turned up as a whole, so quiet moments stay quiet. A silent film stays silent.
  const raw = wav([L, R], RATE), { said } = await run(ffmpeg, ['-v', 'info', '-nostats', '-i', '-', '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], { signal, input: raw }).done, now = Number(JSON.parse(said.slice(said.lastIndexOf('{'), said.lastIndexOf('}') + 1)).input_i);
  const up = Number.isFinite(now) ? Math.min(40, -14 - now) : 0;
  await run(ffmpeg, ['-v', 'error', '-y', '-i', '-', '-af', `volume=${up}dB,alimiter=limit=0.74:attack=4:release=80:level=false`, '-ar', String(RATE), '-c:a', 'pcm_s16le', '-f', 'wav', to], { signal, input: raw }).done;
}

// ---- the pictures. Chrome is spoken to through a pipe, so no other program can reach it, and it closes by itself if this one dies.
const bundle = (page = path.join(HERE, 'video-page.js')) => build({ entryPoints: [page], bundle: true, minify: true, format: 'iife', target: 'es2022', write: false, legalComments: 'none', logLevel: 'silent' }).then((r) => r.outputFiles[0].text);
export async function openPage({ film, width, chrome, signal, code, page: from }) {
  code ??= await bundle(from); signal?.throwIfAborted();
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'puppetreel-video-')), c = spawn(chrome, ['--headless=new', '--remote-debugging-pipe', '--user-data-dir=' + home, '--no-first-run', '--disable-background-networking', '--disable-extensions', '--mute-audio', ...DRAWING, 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
  const waiting = new Map(); let n = 0, gone, chunks = [];
  const lost = (e) => { gone ??= e; for (const w of waiting.values()) w.no(gone); waiting.clear(); }, closed = new Promise((r) => { c.on('close', r); c.on('error', r); });
  c.on('error', lost); c.on('close', () => lost(Error('Chrome closed before the video was finished.'))); c.stdio[3].on('error', lost); c.stdio[4].on('error', lost);
  c.stdio[4].on('data', (d) => { for (let i; (i = d.indexOf(0)) >= 0; d = d.subarray(i + 1)) { const m = JSON.parse(Buffer.concat([...chunks, d.subarray(0, i)])); chunks = []; const w = waiting.get(m.id); if (w) { waiting.delete(m.id); if (m.error) w.no(Error(m.error.message)); else w.ok(m.result); } } if (d.length) chunks.push(d); });
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => { if (gone) return no(gone); waiting.set(++n, { ok, no }); c.stdio[3].write(JSON.stringify({ id: n, method, params, sessionId }) + '\0'); });
  const stop = () => { lost(signal.reason); c.kill('SIGKILL'); }; signal?.addEventListener('abort', stop, { once: true });
  const close = async () => { signal?.removeEventListener('abort', stop); c.kill(); const late = setTimeout(() => c.kill('SIGKILL'), 3000); await closed; clearTimeout(late); fs.rmSync(home, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); };
  try {
    const slow = setTimeout(() => lost(Error('Chrome did not start.')), 30000);
    const { targetInfos } = await send('Target.getTargets'), page = targetInfos.find((t) => t.type === 'page')?.targetId ?? (await send('Target.createTarget', { url: 'about:blank' })).targetId, { sessionId } = await send('Target.attachToTarget', { targetId: page, flatten: true }); clearTimeout(slow);
    const js = async (expression) => { const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, sessionId); if (r.exceptionDetails) throw Error('The film could not be drawn: ' + (r.exceptionDetails.exception?.description ?? r.exceptionDetails.text)); return r.result.value; };
    await js(code); await js(`openFilm(${JSON.stringify(film)}, ${width}, ${JSON.stringify(fs.readFileSync(need.resolve('@fontsource/gabarito/files/gabarito-latin-700-normal.woff2'), 'base64'))})`);
    return { jump: (i) => js(`void jump(${i})`), frames: async (from, to, quality) => (await js(`(()=>{const r=[];for(let i=${from};i<${to};i++)r.push(frame(i,${quality}));return r})()`)).map((x) => Buffer.from(x, 'base64')), close };
  } catch (e) { await close(); throw e; }
}

// ---- all of it. A flat clip gives its own film, page and voices folder; a 3D film needs none of them.
// The film as it is in the files now. A line without its recording is silent, as in the studio.
export function filmFor(dir, got = readFilm(dir)) {
  if (got.broken.length) throw new Plain('This film can\'t be used yet. ' + got.broken[0]);
  const there = (p) => { try { return fs.lstatSync(p); } catch { return null; } }, voices = there(path.join(dir, '02_voices'))?.isDirectory(), film = forStage(got);
  for (const l of film.lines) if (!voices || !there(path.join(dir, '02_voices', l.id + '.wav'))?.isFile()) { l.mute = 1; l.env = null; }
  return film;
}

const cores = os.availableParallelism(), LANES = cores >= 8 ? 3 : cores >= 4 ? 2 : 1, BATCH = 8;
export async function makeVideo(dir, { chrome, ffmpeg, signal, width = 1080, tell = () => {}, film = filmFor(dir), page, voices } = {}) {
  chrome = findTool('chrome', chrome); ffmpeg = findTool('ffmpeg', ffmpeg);
  const began = new Date(), total = Math.round(film.length * FPS), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'puppetreel-video-')), to = path.join(dir, 'film.mp4'), half = path.join(dir, `.film-${process.pid}.mp4`);
  // If one part fails, the others stop too.
  const own = new AbortController(), all = signal ? AbortSignal.any([signal, own.signal]) : own.signal; setMaxListeners(0, all); let done = 0;
  const lane = async (k, code) => {
    const from = Math.floor(total / LANES * k), end = Math.floor(total / LANES * (k + 1)), page = await openPage({ film, width, chrome, signal: all, code });
    let enc;
    try {
      enc = run(ffmpeg, ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '18', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-video_track_timescale', '15360', path.join(tmp, k + '.mp4')], { signal: all, input: null });
      await page.jump(from - 1);
      for (let i = from; i < end; i += BATCH) { const pics = await page.frames(i, Math.min(end, i + BATCH), .93); await enc.write(Buffer.concat(pics)); done += pics.length; tell({ done, total }); }
      await enc.end();
    } catch (e) { own.abort(e); await enc?.done.catch(() => {}); throw e; } finally { await page.close(); }
  };
  try {
    tell({ done: 0, total }); const code = await bundle(page), sound = path.join(tmp, 'sound.wav');
    const work = [makeSound({ dir, film, to: sound, ffmpeg, signal: all, voices }), ...Array.from({ length: LANES }, (_, k) => lane(k, code))].map((p) => p.catch((e) => { own.abort(e); throw e; }));
    const bad = (await Promise.allSettled(work)).some((r) => r.status === 'rejected'); if (bad) throw signal?.aborted ? signal.reason : own.signal.reason;
    fs.writeFileSync(path.join(tmp, 'parts.txt'), Array.from({ length: LANES }, (_, k) => `file '${k}.mp4'\n`).join(''));
    fs.rmSync(half, { force: true });
    await run(ffmpeg, ['-v', 'error', '-n', '-f', 'concat', '-i', path.join(tmp, 'parts.txt'), '-i', sound, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', half], { signal: all }).done;
    fs.utimesSync(half, began, began); // it shows the film as it was when this started, even if someone changed it since
    fs.renameSync(half, to);
    return { file: to, silent: film.lines.filter((l) => l.mute).length };
  } catch (e) { throw trouble(e); } finally { fs.rmSync(half, { force: true }); fs.rmSync(tmp, { recursive: true, force: true }); }
}
