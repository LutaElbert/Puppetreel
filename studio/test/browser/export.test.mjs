// Export, for real: Chrome draws a short film, ffmpeg joins it, and the page shows it. Needs ffmpeg.
import { after, describe, test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { open, nap, FILM, edit } from './open.mjs'; import { json, read, write } from '../helpers.mjs'; import { LINES, ACTING, CAMERA, STORY } from '../../files.mjs';
import { FEELS, HANDS, PEOPLE } from '../../../flat/poses.js'; import { KINDS } from '../../../flat/things.js'; import { EFFECTS } from '../../../flat/scene.js';

// The first eight seconds of The Voicemail, so the test is quick.
function short(d) {
  const lines = json(`${d}/${LINES}`).filter((l) => l.at < 5), cam = json(`${d}/${CAMERA}`), before = (rows) => rows.filter((r) => r.at < 7);
  write(`${d}/${STORY}`, read(`${d}/${STORY}`).split('\n').filter((r) => !/^- \[/.test(r) || lines.some((l) => r.startsWith(`- [${l.id}]`))).join('\n'));
  write(`${d}/${LINES}`, JSON.stringify(lines)); write(`${d}/${ACTING}`, JSON.stringify(before(json(`${d}/${ACTING}`)))); write(`${d}/${CAMERA}`, JSON.stringify({ ...cam, length: 8, shots: before(cam.shots) }));
  return lines;
}
// Its own place for temporary files, so another export on this computer is never mistaken for one of these.
const MINE = process.env.TMPDIR = fs.mkdtempSync(os.tmpdir() + '/puppetreel-test-'); after(() => fs.rmSync(MINE, { recursive: true, force: true, maxRetries: 5 }));
const left = (d) => ({ files: fs.readdirSync(d).filter((f) => f.startsWith('.film')), folders: fs.readdirSync(os.tmpdir()).filter((f) => f.startsWith('puppetreel-video-')) });
const running = () => execFileSync('ps', ['-axo', 'command']).toString().split('\n').filter((l) => l.includes(MINE) && /puppetreel-video-\w{6}/.test(l) && !l.includes('--type='));

// Waits until the button says Export again. Asked from here, because Chrome's driver gives up on any single question after three minutes.
async function made(P, t) {
  const from = Date.now(), says = () => P.page.$eval('.top .right', (e) => e.innerText.replace(/\s+/g, ' ')); let now;
  while (/Exporting/.test(now = await says())) { assert.ok(Date.now() - from < 600000, `still not made after 10 minutes: ${now}`); await nap(250); }
  t.diagnostic(`made in ${Math.round((Date.now() - from) / 1000)} s`);
}
// Without a graphics card drawing takes minutes, so the limits are long.
describe('making the video', { concurrency: 1, timeout: 1500000 }, () => {
  test('from the page: make it, watch it, change the film, and make it again', async (t) => {
    const P = await open(t, null), d = P.dir(), lines = short(d), mp4 = d + '/film.mp4'; await P.go(FILM()); await P.see(' / 8.0');
    assert.ok(lines.length > 0); await P.press('Export'); await P.press('Make the video'); await P.see('Drawing the film'); await P.press('Close'); await P.see('Exporting'); await P.press('Watch');
    await made(P, t);
    await P.press('Export'); await P.page.waitForFunction(() => document.querySelector('video.made')?.readyState >= 1);
    assert.deepEqual(await P.page.$eval('video.made', (v) => [v.videoWidth, v.videoHeight, Math.round(v.duration * 10) / 10]), [1080, 1920, 8]);
    // Jump into it: the picture there is not black, and there is sound.
    const seen = await P.page.$eval('video.made', async (v) => { v.currentTime = 5; await new Promise((r) => { v.onseeked = r; }); const c = document.createElement('canvas'); c.width = 54; c.height = 96; const g = c.getContext('2d'); g.drawImage(v, 0, 0, 54, 96); const p = g.getImageData(0, 0, 54, 96).data; let n = 0; for (let i = 0; i < p.length; i += 4) n += p[i] + p[i + 1] + p[i + 2]; return n / (p.length / 4) / 3; }); assert.ok(seen > 15, `the picture is ${seen} bright`);
    const loud = await P.page.evaluate(async (u) => { const b = await new OfflineAudioContext(2, 48000, 48000).decodeAudioData(await (await fetch(u)).arrayBuffer()); return b.getChannelData(0).reduce((m, v) => Math.max(m, Math.abs(v)), 0); }, '/api/confession-stories/films/the-voicemail/film.mp4'); assert.ok(loud > .2 && loud < 1, `loudest is ${loud}`);
    assert.deepEqual(left(d), { files: [], folders: [] }); await P.see('Download'); await P.see('Also saved at'); await P.press('Close');
    await edit(P); await P.page.click('.who button'); await P.page.select('#mood', 'furious'); await P.saved(); await P.press('Export'); await P.see('The film changed after this video was made'); assert.deepEqual(P.outside, []);
  });
  test('a change made while it draws means the video is out of date', async (t) => {
    const P = await open(t, null), d = P.dir(); short(d); await P.go(FILM()); await P.see(' / 8.0'); await P.press('Export'); await P.press('Make the video'); await P.page.waitForFunction(() => document.querySelector('progress')?.value > 0, { timeout: 60000 }); await P.press('Close');
    await edit(P); await P.page.click('.who button'); await P.page.select('#mood', 'furious'); await P.saved(); await made(P, t); await P.press('Export'); await P.see('The film changed after this video was made'); P.fine();
  });
  test('Stop really stops it, and keeps the last video', async (t) => {
    const P = await open(t, FILM()), d = P.dir(); write(d + '/film.mp4', 'old one'); await P.press('Export'); await P.press('Make the video'); await P.page.waitForFunction(() => document.querySelector('progress')?.value > 0, { timeout: 60000 }); assert.ok(running().length > 0);
    await P.press('Stop'); await P.see('Make it again'); assert.equal(read(d + '/film.mp4'), 'old one'); assert.deepEqual(running(), []); assert.deepEqual(left(d), { files: [], folders: [] }); await P.see('Export');
  });
});

// Every person, thing, effect and feeling of a flat clip gets drawn, so a mistake in any of them stops this test.
test('a flat clip becomes a real video, in both shapes and both styles, with everything in it', { timeout: 900000 }, async (t) => {
  const ROOT = path.join(import.meta.dirname, '../../..'), d = MINE + '/flat-one', PLACE = ['room', 'street', 'park', 'plain'], who = Object.keys(PEOPLE), feels = Object.keys(FEELS), hands = Object.keys(HANDS); fs.mkdirSync(d);
  for (const [shape, style] of [['wide', 'ink'], ['tall', 'paper'], ['wide', 'paper']]) { const every = { title: 'Everything', length: 6, shape, style, tags: [{ at: 1, text: 'MONDAY' }], place: PLACE[shape === 'wide' ? 1 : 2], night: shape === 'wide', people: Object.fromEntries(who.map((w, i) => [w, { x: 300 + i * 400 }])), lines: [{ at: 1, who: 'bo', text: 'Look at all this.' }],
      acting: who.flatMap((w, i) => Array.from({ length: 6 }, (_, j) => ({ at: j, who: w, feel: feels[(i * 6 + j) % feels.length], hands: hands[(i * 6 + j) % hands.length] }))), things: Object.keys(KINDS).map((kind, i) => ({ id: 't' + i, kind, x: 100 + i * 80, open: true, moves: [{ at: 1, do: KINDS[kind].stands ? 'shake' : 'fall' }, { at: 3, do: 'open' }, { at: 4, do: 'tip' }] })),
      effects: EFFECTS.map((e, i) => ({ at: .2 + i * .4, do: e, on: who[i % 4] })), camera: [{ at: 0, on: who, see: 'whole' }, { at: 2, on: who, place: 'room' }, { at: 3, on: 'bo', see: 'face', place: 'porch' }, { at: 5, on: 'bo', place: 'plain' }], sounds: [{ at: .5, play: 'thud' }, { at: 2.5, play: 'whoosh' }] };
    write(d + '/clip.json', JSON.stringify(every)); execFileSync(process.execPath, ['projects/flat-clips/_tools/clip.mjs', 'render', d], { cwd: ROOT, stdio: 'pipe' });
    const about = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', d + '/film.mp4'])).streams, v = about.find((s) => s.codec_type === 'video'); assert.deepEqual([v.width, v.height, Math.round(v.duration)], shape === 'wide' ? [1920, 1080, 6] : [1080, 1920, 6]); assert.ok(about.some((s) => s.codec_type === 'audio'));
    // Two moments are pictures, and not the same one.
    const at = (s) => execFileSync('ffmpeg', ['-v', 'error', '-ss', String(s), '-i', d + '/film.mp4', '-frames:v', '1', '-vf', 'scale=32:32', '-f', 'rawvideo', '-pix_fmt', 'gray', '-']), a = at(1.5), b = at(4.5), mean = a.reduce((x, y) => x + y, 0) / a.length; assert.equal(a.length, 1024); assert.ok(mean > 25, `the picture is ${mean} bright`); assert.ok(a.reduce((x, y, i) => x + Math.abs(y - b[i]), 0) / a.length > 5);
  }
  assert.deepEqual(left(d), { files: [], folders: [] });
});
