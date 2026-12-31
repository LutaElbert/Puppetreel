// Draws any moment of a film for the finished video, in a Chrome nobody sees. studio/video.mjs calls it.
// Call jump(i) first, then frame(i) in order: movement carries over from the picture before.
import { makeStage } from '../stage/stage.js';
import { caption } from '../stage/caption.js';

window.openFilm = async (film, W, font) => {
  document.fonts.add(await new FontFace('Gabarito', Uint8Array.from(atob(font), (c) => c.charCodeAt(0)), { weight: '700' }).load());
  document.body.style.margin = 0;
  const H = W * 16 / 9, F = 30, canvas = document.body.appendChild(document.createElement('canvas')), out = document.createElement('canvas');
  canvas.style.cssText = `display:block;width:${W}px`; out.width = W; out.height = H;
  const stage = makeStage(canvas, { phone: film.phone, place: film.place, signs: film.signs }), g = out.getContext('2d');
  stage.resize(W, H);
  const ui = (t) => ({ view: 'camera', fit: 1, playing: true, time: t + 20 });

  const wrap = (text, max) => { const rows = ['']; for (const w of text.split(' ')) { const n = (rows.at(-1) + ' ' + w).trim(); if (g.measureText(n).width > max && rows.at(-1)) rows.push(w); else rows[rows.length - 1] = n; } return rows; };
  const write = (text, y, size, edge, dark, colour) => { g.font = `700 ${W * size}px Gabarito`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = W * edge; g.strokeStyle = dark; g.strokeText(text, W / 2, y); g.fillStyle = colour; g.fillText(text, W / 2, y); };
  const words = (t) => {
    const c = caption(film, t); if (!c) return;
    if (film.words) return write(c.text, H * .71, .098, .024, 'rgba(10,6,14,.92)', '#fff');
    g.font = `700 ${W * .066}px Gabarito`;
    let rows = wrap(c.text, W * .8);
    if (rows.length === 2) for (let m = W * .4; m < W * .8; m += W * .02) { const even = wrap(c.text, m); if (even.length === 2) { rows = even; break; } }
    rows.forEach((row, i) => write(row, H * .8 + (i - (rows.length - 1) / 2) * W * .078, .066, .014, 'rgba(10,6,14,.8)', c.line.phone ? '#bfe6ff' : '#fff'));
  };

  window.jump = (i) => stage.seek(film, Math.max(0, i) / F, ui(i / F));
  window.frame = (i, quality) => {
    const t = i / F; stage.draw(film, t, 1 / F, ui(t));
    g.drawImage(canvas, 0, 0, W, H);
    const shade = g.createRadialGradient(W / 2, H * .46, H * .28, W / 2, H * .5, H * .66); shade.addColorStop(0, 'rgba(0,0,0,0)'); shade.addColorStop(1, 'rgba(6,4,14,.5)');
    g.fillStyle = shade; g.fillRect(0, 0, W, H);
    words(t);
    const dark = film.words ? 0 : Math.max(1 - t / .5, t - (film.length - 1));
    if (dark > 0) { g.fillStyle = `rgba(0,0,0,${Math.min(1, dark)})`; g.fillRect(0, 0, W, H); }
    return out.toDataURL('image/jpeg', quality).split(',')[1];
  };
};
