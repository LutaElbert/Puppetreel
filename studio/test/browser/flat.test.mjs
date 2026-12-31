// Flat clips, for real: Chrome draws them and ffmpeg joins them. Needs ffmpeg.
import { after, test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { write } from '../helpers.mjs'; import { open, nap } from './open.mjs';
import { FEELS, HANDS, PEOPLE } from '../../../flat/poses.js'; import { KINDS } from '../../../flat/things.js'; import { EFFECTS } from '../../../flat/scene.js';
const MINE = process.env.TMPDIR = fs.mkdtempSync(os.tmpdir() + '/puppetreel-flat-'); after(() => fs.rmSync(MINE, { recursive: true, force: true, maxRetries: 5 }));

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
  assert.deepEqual([fs.readdirSync(d).filter((f) => f.startsWith('.film')), fs.readdirSync(MINE).filter((f) => f.startsWith('puppetreel-video-'))], [[], []], 'nothing is left behind');
});

test('the studio makes the video of a clip', { timeout: 600000 }, async (t) => {
  const P = await open(t, null, { also: 'flat-clips' }), d = P.c.projects + '/flat-clips/clips/short'; fs.mkdirSync(d); write(d + '/clip.json', JSON.stringify({ title: 'Short', length: 3, shape: 'wide', style: 'ink', place: 'room', people: { bo: { x: 960 } }, lines: [], acting: [{ at: 0, who: 'bo', feel: 'happy' }, { at: 1.5, who: 'bo', feel: 'shock', hands: 'up' }], camera: [{ at: 0, on: 'bo', see: 'whole' }], sounds: [{ at: 1, play: 'thud' }] }));
  await P.go('#/flat-clips/clip/short'); await P.see('0.0 / 3.0'); await P.press('Export'); await P.see('1920 by 1080'); await P.press('Make the video'); const from = Date.now(); while (!await P.page.evaluate(() => document.querySelector('video.made')?.readyState >= 1)) { assert.ok(Date.now() - from < 300000, 'not made: ' + (await P.text()).slice(0, 500)); await nap(250); }
  assert.deepEqual(await P.page.$eval('video.made', (v) => [v.videoWidth, v.videoHeight, Math.round(v.duration)]), [1920, 1080, 3]); await P.press('Close'); await P.see('Finished'); P.fine();
});
