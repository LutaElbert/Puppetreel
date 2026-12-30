// The 3D stage on the page. A browser allows only a few 3D pictures at once, so each one made is kept and used again.
import { makeStage } from '../../stage/stage.js';
const made = new Map(); export const FRAME = .92; // how much of the stage's height the film fills
export function stageFor(kind, phone, place) { const key = kind + JSON.stringify([phone, place]); if (!made.has(key)) { const canvas = document.createElement('canvas'); made.set(key, { canvas, stage: makeStage(canvas, { ...(phone && { phone }), place }) }); } return made.get(key); }
export const fitFor = (w, h) => Math.min(FRAME, w / (h * 9 / 16));

// Small pictures of moments in a film, drawn one at a time so the page never freezes. Returns a way to stop.
export function pictures(film, moments, w, h, give) { let stop = false; const todo = [...moments], one = () => { if (stop || !todo.length) return; const [key, t] = todo.shift(); try { const { canvas, stage } = stageFor('small', film.phone, film.place); stage.backdrop('#161616'); stage.resize(w, h); stage.seek(film, t, { view: 'camera', fit: 1 }); const c = document.createElement('canvas'); c.width = canvas.width; c.height = canvas.height; c.getContext('2d').drawImage(canvas, 0, 0); give(key, c.toDataURL('image/jpeg', .85)); } catch { return; } setTimeout(one, 30); }; setTimeout(one, 30); return () => { stop = true; }; }

// Splits a line into the words shown at one time, exactly as the finished video does.
const parts = (l, one) => { if (l.captions) return l.captions; if (one) { let k = 0; return l.text.split(' ').map((w) => { const a = [k / l.text.length * l.d, w]; k += w.length + 1; return a; }); } if (l.text.length < 34) return [[0, l.text]]; const b = []; for (const x of l.text.match(/[^.?!]+[.?!]*\s*/g) ?? [l.text]) if (b.length && (b.at(-1).length < 12 || x.trim().length < 8)) b[b.length - 1] += x; else b.push(x); let n = 0; return b.map((x) => { const a = [n / l.text.length * l.d, x.trim()]; n += x.length; return a; }); };
export function caption(film, t) { const l = film.lines.find((x) => t >= x.at - .05 && t < x.at + x.d + .45); return l ? { line: l, text: parts(l, film.words).findLast((p) => t >= l.at + p[0] - .06)?.[1] ?? parts(l, film.words)[0][1] } : null; }
