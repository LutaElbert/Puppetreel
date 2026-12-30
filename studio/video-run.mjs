// Makes one video in a program of its own, so the studio stays quick. Started by studio/exports.mjs.
// It writes one JSON line for each step. It stops when asked, and also when the studio itself is gone.
import { makeVideo, Plain } from './video.mjs';
const stop = new AbortController(), say = (x) => process.stdout.write(JSON.stringify(x) + '\n');
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => stop.abort(new Plain('Stopped.')));
process.stdin.on('close', () => stop.abort(new Plain('Stopped.'))).resume(); process.stdout.on('error', () => stop.abort(new Plain('Stopped.')));
try { await makeVideo(process.argv[2], { signal: stop.signal, tell: say }); say({ made: true }); process.exit(0); } catch (e) { if (!(e instanceof Plain)) console.error(e); say({ why: e instanceof Plain ? e.message : 'Something went wrong while making the video. The window you started the studio from says more.' }); process.exitCode = 1; process.stdin.destroy(); }
