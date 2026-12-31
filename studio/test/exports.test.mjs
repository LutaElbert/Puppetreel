// Making videos from the studio: one at a time, stoppable, and never over your last good one until a new one is ready.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { spawn } from 'node:child_process';
import { copy, edit, read, write } from './helpers.mjs'; import { startServer } from '../server.mjs'; import { findTool, filmFor, makeVideo, Plain } from '../video.mjs'; import { ACTING, STORY } from '../files.mjs';
const FILM = '/api/confession-stories/films/the-voicemail', OTHER = '/api/confession-stories/films/the-empty-chair', nap = (n) => new Promise((r) => setTimeout(r, n));
const until = async (f) => { for (let i = 0; i < 200; i++) { const x = await f(); if (x) return x; await nap(25); } assert.fail('it never happened'); };

// A stand-in for the video tool that does what it is told, so these tests are about the studio and need neither Chrome nor ffmpeg.
const tool = (code) => { const started = []; return { started, start: (dir) => { started.push(dir); return spawn(process.execPath, ['-e', `const say = (x) => console.log(JSON.stringify(x)), dir = process.argv[1]; process.stdin.on('close', () => process.exit(1)).resume(); ${code}`, dir], { stdio: ['pipe', 'pipe', 'ignore'] }); } }; };
const SLOW = 'say({ done: 5, total: 100 }); setInterval(() => {}, 1000);', GOOD = 'require("fs").writeFileSync(dir + "/film.mp4", "0123456789"); say({ made: true }); process.exit(0);', BAD = 'say({ why: "The disk is full." }); process.exit(1);';
async function up(t, code) {
  const c = copy(t), T = tool(code), S = await startServer({ folder: c.projects, port: 0, startVideo: T.start }), own = `http://localhost:${S.port}`; t.after(() => S.close());
  const get = async (p, headers = {}) => { const r = await fetch(own + p, { headers }); return { status: r.status, headers: r.headers, text: await r.text() }; };
  const view = async (p = FILM) => JSON.parse((await get(p)).text), post = async (p, body = {}, headers = {}) => { const r = await fetch(own + p, { method: 'POST', headers: { origin: own, 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) }); return { status: r.status, json: await r.json() }; };
  return { c, S, T, d: c.dir('the-voicemail'), get, post, view };
}

test('it says how far it is, and ends with a video you can open', async (t) => {
  const { S, T, d, post, view, get } = await up(t, `say({ done: 5, total: 100 }); setTimeout(() => { ${GOOD} }, 300);`), told = [];
  http.get({ host: '127.0.0.1', port: S.port, path: '/api/events' }, (r) => r.on('data', (x) => told.push(String(x)))).on('error', () => {}); await nap(50);
  assert.equal((await view()).video, null); assert.equal((await get(FILM + '/film.mp4')).status, 404);
  const r = await post(FILM + '/export'); assert.equal(r.status, 200); assert.equal(r.json.view.job.state, 'making'); assert.deepEqual(T.started, [d]);
  await until(async () => (await view()).job?.done === 5); const v = await until(async () => { const x = await view(); return !x.job && x; });
  assert.equal(v.video.size, 10); assert.equal(v.video.old, false); assert.equal(v.steps.find((s) => s.id === 'video').done, true); assert.match(told.join(''), /event: export\ndata: .*"done":5/); assert.match(told.join(''), /"job":null/);
});
test('the video is sent whole or in the piece the browser asks for', async (t) => {
  const { d, get } = await up(t, GOOD); write(d + '/film.mp4', '0123456789'); const all = await get(FILM + '/film.mp4'); assert.equal(all.status, 200); assert.equal(all.text, '0123456789'); assert.equal(all.headers.get('content-type'), 'video/mp4');
  for (const [range, text, says] of [['bytes=2-4', '234', 'bytes 2-4/10'], ['bytes=7-', '789', 'bytes 7-9/10'], ['bytes=-2', '89', 'bytes 8-9/10'], ['bytes=5-99', '56789', 'bytes 5-9/10']]) { const r = await get(FILM + '/film.mp4', { range }); assert.equal(r.status, 206, range); assert.equal(r.text, text, range); assert.equal(r.headers.get('content-range'), says); }
  assert.equal((await get(FILM + '/film.mp4', { range: 'bytes=50-' })).status, 416);
});
test('only one video at a time; asking twice for the same one starts it once', async (t) => {
  const { T, post } = await up(t, SLOW); await post(FILM + '/export'); assert.equal((await post(FILM + '/export')).status, 200); assert.equal(T.started.length, 1);
  const r = await post(OTHER + '/export'); assert.equal(r.status, 409); assert.match(r.json.error, /The Voicemail/); await post(FILM + '/export-stop'); assert.equal((await post(OTHER + '/export')).status, 200);
});
test('stopping it leaves the last video as it was', async (t) => { const { d, post } = await up(t, SLOW); write(d + '/film.mp4', 'old one'); await post(FILM + '/export'); const r = await post(FILM + '/export-stop'); assert.equal(r.json.view.job, null); assert.equal(read(d + '/film.mp4'), 'old one'); });
test('when it fails it says why, and you can try again', async (t) => {
  const { post, view } = await up(t, BAD); await post(FILM + '/export'); assert.equal((await until(async () => { const j = (await view()).job; return j?.state === 'failed' && j; })).why, 'The disk is full.'); assert.equal((await post(FILM + '/export')).json.view.job.state, 'making');
  const { post: p2, view: v2 } = await up(t, 'process.exit(3)'); await p2(FILM + '/export'); assert.match((await until(async () => { const j = (await v2()).job; return j?.state === 'failed' && j; })).why, /stopped before/);
});
test('another website can\'t start one, stop one or fetch one', async (t) => { const { T, d, post, get } = await up(t, SLOW); write(d + '/film.mp4', 'x'); for (const a of ['export', 'export-stop']) assert.equal((await post(`${FILM}/${a}`, {}, { origin: 'https://evil.example' })).status, 403); assert.equal((await get(FILM + '/film.mp4', { 'sec-fetch-site': 'cross-site' })).status, 403); assert.equal((await get(FILM + '/export')).status, 405); assert.equal(T.started.length, 0); });
test('a video that is a shortcut to somewhere else is never sent', async (t) => { const { c, d, get, view } = await up(t, GOOD); write(c.root + '/secret', 'SECRET'); fs.symlinkSync(c.root + '/secret', d + '/film.mp4'); assert.equal((await get(FILM + '/film.mp4')).status, 404); assert.equal((await view()).video, null); });
test('a film with a broken file isn\'t made into a video', async (t) => { const { T, d, post } = await up(t, SLOW); write(`${d}/${ACTING}`, '[ broken'); const r = await post(FILM + '/export'); assert.equal(r.status, 409); assert.match(r.json.error, /can't be used/); assert.equal(T.started.length, 0); });
test('closing the studio stops the video tool', async (t) => { const c = copy(t), T = tool(SLOW); let p; const S = await startServer({ folder: c.projects, port: 0, startVideo: (d) => (p = T.start(d)) }); await fetch(`http://localhost:${S.port}${FILM}/export`, { method: 'POST', headers: { origin: `http://localhost:${S.port}`, 'content-type': 'application/json' }, body: '{}' }); await S.close(); assert.notEqual(p.exitCode ?? p.signalCode, null); });

// ---- the video tool itself, up to where Chrome is needed
test('a missing program is named, with how to get it', () => {
  const was = { ...process.env }; try { process.env.FFMPEG = '/no/such/ffmpeg'; assert.throws(() => findTool('ffmpeg'), (e) => e instanceof Plain && /ffmpeg isn't at/.test(e.message)); process.env.FFMPEG = process.execPath; assert.equal(findTool('ffmpeg'), process.execPath); } finally { process.env = was; }
});
test('a line without a fitting recording is silent in the video, not a failure', (t) => { const c = copy(t), d = c.dir('the-voicemail'); edit(`${d}/${STORY}`, 'What is it?', 'What was that?'); fs.rmSync(d + '/02_voices/l5.wav'); assert.deepEqual(filmFor(d).lines.filter((l) => l.mute).map((l) => l.id), ['l3', 'l5']); });
test('a failed video leaves nothing behind and keeps the last one', async (t) => {
  const c = copy(t), d = c.dir('the-voicemail'), broken = path.join(c.root, 'broken'); write(broken, '#!/bin/sh\nexit 1\n'); fs.chmodSync(broken, 0o755); write(d + '/film.mp4', 'old one');
  await assert.rejects(makeVideo(d, { chrome: broken, ffmpeg: broken })); assert.equal(read(d + '/film.mp4'), 'old one'); assert.deepEqual(fs.readdirSync(d).filter((f) => f.startsWith('.film')), []);
});
