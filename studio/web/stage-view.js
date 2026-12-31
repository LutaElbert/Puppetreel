// The 3D stage on the page. A browser allows only a few 3D pictures at once, so each one made is kept and used again.
import { makeStage } from '../../stage/stage.js';
const made = new Map(); export const FRAME = .92; // how much of the stage's height the film fills
export function stageFor(kind, { phone, place, signs }) { const key = kind + JSON.stringify([phone, place, signs]); if (!made.has(key)) { const canvas = document.createElement('canvas'); made.set(key, { canvas, stage: makeStage(canvas, { ...(phone && { phone }), place, signs }) }); } return made.get(key); }
export const fitFor = (w, h) => Math.min(FRAME, w / (h * 9 / 16));

// Small pictures of moments in a film, drawn one at a time so the page never freezes. Returns a way to stop.
export function pictures(film, moments, w, h, give) { let stop = false; const todo = [...moments], one = () => { if (stop || !todo.length) return; const [key, t] = todo.shift(); try { const { canvas, stage } = stageFor('small', film); stage.backdrop('#161616'); stage.resize(w, h); stage.seek(film, t, { view: 'camera', fit: 1 }); const c = document.createElement('canvas'); c.width = canvas.width; c.height = canvas.height; c.getContext('2d').drawImage(canvas, 0, 0); give(key, c.toDataURL('image/jpeg', .85)); } catch { return; } setTimeout(one, 30); }; setTimeout(one, 30); return () => { stop = true; }; }
