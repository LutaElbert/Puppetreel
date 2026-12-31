// Makes one video in a program of its own, so the studio stays quick. Started by studio/exports.mjs.
// It writes one JSON line for each step. It stops when asked, and also when the studio itself is gone.
import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { makeVideo, Plain } from './video.mjs'; import { readClip, VOICES } from '../flat/files.mjs'; import { forSound } from '../flat/scene.js';
// A folder inside "clips" is a flat clip. It has its own page to draw it.
const dir = path.resolve(process.argv[2]), flat = () => { const { clip: C, broken } = readClip(dir); if (!C) throw new Plain(broken[0]); return { film: forSound(C), page: fileURLToPath(new URL('../flat/page.js', import.meta.url)), voices: VOICES, width: C.shape === 'tall' ? 1080 : 1920 }; };
const stop = new AbortController(), say = (x) => process.stdout.write(JSON.stringify(x) + '\n');
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => stop.abort(new Plain('Stopped.')));
process.stdin.on('close', () => stop.abort(new Plain('Stopped.'))).resume(); process.stdout.on('error', () => stop.abort(new Plain('Stopped.')));
try { await makeVideo(dir, { ...(path.basename(path.dirname(dir)) === 'clips' && flat()), signal: stop.signal, tell: say }); say({ made: true }); process.exit(0); } catch (e) { if (!(e instanceof Plain)) console.error(e); say({ why: e instanceof Plain ? e.message : 'Something went wrong while making the video. The window you started the studio from says more.' }); process.exitCode = 1; process.stdin.destroy(); }
