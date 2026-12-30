// Plays the real recordings at their own time, with the same music, weather and effects as the finished video. The film follows this clock, so mouth and voice stay together.
import { effect, heard } from '../mix.mjs';
const RATE = 48000; let ac, out, run, worker, count = 0; const kept = new Map(), beds = new Map(), asked = new Map(), playing = new Set();
const start = () => { if (ac) return; ac = new AudioContext(); out = ac.createGain(); out.gain.value = .85; out.connect(ac.destination); };
const recording = (url, l) => { const key = url + '|' + l.id + '|' + l.d + '|' + l.text; if (!kept.has(key)) kept.set(key, (async () => { const r = await fetch(`${url}/${l.id}.wav`); if (!r.ok) throw Error('missing'); return ac.decodeAudioData(await r.arrayBuffer()); })().catch((e) => { kept.delete(key); throw e; })); return kept.get(key); };
const filter = (type, hz) => { const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = hz; return f; };
// Everything but the voices. Made once for each version of the film, and only when something you can hear has changed.
const bedOf = (film) => { const F = heard(film), key = JSON.stringify(F); if (!beds.has(key)) { if (!worker) { worker = new Worker('/sound-worker.js'); worker.onmessage = ({ data }) => { asked.get(data.id)?.(data); asked.delete(data.id); }; worker.onerror = () => { for (const f of asked.values()) f({ bad: 'worker' }); asked.clear(); }; }
  const id = ++count; beds.set(key, new Promise((done) => { asked.set(id, (d) => { if (d.bad) { beds.delete(key); return done(null); } const b = new AudioBuffer({ length: d.L.length, numberOfChannels: 2, sampleRate: RATE }); b.copyToChannel(d.L, 0); b.copyToChannel(d.R, 1); done(b); }); worker.postMessage({ id, film: F, rate: RATE }); })); for (const k of beds.keys()) { if (beds.size <= 3) break; beds.delete(k); } } return beds.get(key); };
const at = (buffer, node, t, my) => { const s = ac.createBufferSource(), w = my.at + t - my.t, from = Math.max(my.at, ac.currentTime + .01); s.buffer = buffer; s.connect(node); s.start(Math.max(from, w), Math.max(0, from - w)); playing.add(s); s.onended = () => playing.delete(s); };
export const sound = {
  // Starts making the sound early, so Play doesn't have to wait for it.
  ready(film) { bedOf(film); },
  // Resolves once everything needed is loaded and playing. "lost" gets the lines that couldn't be played.
  async play(film, t, url, lost) { this.stop(); start(); const my = (run = {}), made = bedOf(film); await ac.resume(); const lines = film.lines.filter((l) => !l.mute && l.at + l.d > t), got = await Promise.allSettled(lines.map((l) => recording(url, l))); let bed; await Promise.race([made.then((b) => { bed = b; }), new Promise((r) => setTimeout(r, 2500))]); if (run !== my) return false; const bad = lines.filter((_, i) => got[i].status === 'rejected'); if (bad.length) lost(bad);
    my.at = ac.currentTime + .06; my.t = t; if (bed) at(bed, out, 0, my); else made.then((b) => { if (b && run === my) at(b, out, 0, my); }); // a slow computer: the music joins when it's ready
    lines.forEach((l, i) => { if (got[i].status === 'rejected') return; let into = out; if (l.phone) { const g = ac.createGain(); g.gain.value = 1.5; into = filter('highpass', 420); into.connect(filter('lowpass', 2900)).connect(g).connect(out); } at(got[i].value, into, l.at, my); }); return true; },
  // One effect by itself, to hear what it is.
  async hear({ play, loud = 1, pan = 0 }) { start(); await ac.resume(); const a = effect(play, RATE), b = new AudioBuffer({ length: a.length, numberOfChannels: 1, sampleRate: RATE }), s = ac.createBufferSource(), g = ac.createGain(), p = ac.createStereoPanner(); b.copyToChannel(a, 0); s.buffer = b; g.gain.value = .5 * loud; p.pan.value = pan; s.connect(g).connect(p).connect(out); s.start(); },
  now() { return run?.at === undefined ? null : Math.max(run.t, run.t + ac.currentTime - run.at); },
  stop() { run = null; for (const s of playing) { try { s.stop(); } catch {} } playing.clear(); } };
