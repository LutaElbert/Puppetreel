// Draws a flat clip for the finished video, in a Chrome nobody sees. studio/video.mjs calls it, the same way as for a 3D film.
import { drawClip } from './scene.js';
window.openFilm = async (C, W, font) => {
  document.fonts.add(await new FontFace('Gabarito', Uint8Array.from(atob(font), (c) => c.charCodeAt(0)), { weight: '700' }).load());
  const H = Math.round(W * (C.shape === 'tall' ? 16 / 9 : 9 / 16)), out = document.body.appendChild(document.createElement('canvas')), g = out.getContext('2d'); out.width = W; out.height = H;
  window.jump = () => {}; window.frame = (i, quality) => { drawClip(g, C, i / 30, W, H); return out.toDataURL('image/jpeg', quality).split(',')[1]; };
};
