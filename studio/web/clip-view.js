// Draws flat clips on the page, with the same code as the finished video.
import { drawClip } from '../../flat/scene.js';
const font = () => document.fonts.load('700 20px Gabarito').catch(() => {}); let small;
export const drawing = async (canvas) => { await font(); const g = canvas.getContext('2d'); return (clip, t) => drawClip(g, clip, Math.min(t, clip.length - 1e-3), canvas.width, canvas.height); };
// One small picture for a card. The words would be too small to read there, so they're left out.
export function clipPicture(clip, t, w, h, give) { let stop = false; setTimeout(async () => { small ??= document.createElement('canvas'); await font(); if (stop) return; try { small.width = w; small.height = h; drawClip(small.getContext('2d'), { ...clip, words: false, tags: [] }, t, w, h); give(small.toDataURL('image/jpeg', .85)); } catch {} }, 30); return () => { stop = true; }; }
