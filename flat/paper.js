// The paper style: everything is a cut-out sheet with a grain, a pale edge and a shadow on the sheet behind it. No lines.
// It has the same tools as the pen in pen.js, so every thing and effect can be drawn with either.
import { spine, armOf, legOf, FLOOR, styleOf } from './moves.js'; import { INK } from './pen.js';
const { max, min, abs, sin, cos, PI, floor } = Math, rnd = (n) => { const v = sin(n * 127.1 + 3.7) * 43758.5453; return v - floor(v); };
export const DARK = '#2A2233', STEP = 8; // paper people change 8 times a second, like puppets moved by hand
// Paper cut with scissors: many short straight cuts, never quite round.
const blob = (x, y, rx, ry, n = 20, seed = 1, rough = .018) => 'M' + Array.from({ length: n }, (_, i) => { const a = i / n * PI * 2, k = 1 + (rnd(seed * 31 + i) - .5) * 2 * rough; return `${(x + cos(a) * rx * k).toFixed(1)} ${(y + sin(a) * ry * k).toFixed(1)}`; }).join('L') + 'Z';
export const mix = (a, b, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

let tile; // the grain: specks and short fibres, the same every time
function grain(g) { if (!tile) { const c = document.createElement('canvas'); c.width = c.height = 384; const q = c.getContext('2d'); for (let i = 0; i < 9000; i++) { q.fillStyle = i % 2 ? `rgba(255,255,255,${.05 + .09 * rnd(i)})` : `rgba(30,15,35,${.04 + .08 * rnd(i + .5)})`; const s = 1 + rnd(i * 3) * 2.2; q.fillRect(rnd(i * 7) * 384, rnd(i * 11) * 384, s, s); } q.lineWidth = 1; for (let i = 0; i < 260; i++) { const x = rnd(i * 13 + 5) * 384, y = rnd(i * 17 + 5) * 384, a = rnd(i * 19) * 7; q.strokeStyle = i % 3 ? 'rgba(255,255,255,.13)' : 'rgba(30,15,35,.11)'; q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + cos(a) * 9, y + sin(a) * 9, x + cos(a + .6) * 17, y + sin(a + .6) * 17); q.stroke(); } tile = c; } return g.createPattern(tile, 'repeat'); }

export function paper(g, k) {
  const dots = grain(g), path = (d) => (typeof d === 'string' ? new Path2D(d) : d), see = (c) => c && c !== 'transparent';
  const under = (lift) => { g.shadowColor = 'rgba(24,12,34,.46)'; g.shadowBlur = lift * 1.5 * k; g.shadowOffsetX = lift * .45 * k; g.shadowOffsetY = lift * k; }, flat = () => { g.shadowColor = 'transparent'; g.shadowBlur = g.shadowOffsetX = g.shadowOffsetY = 0; };
  const P = { g, w: 0, paper: 1, lift: 7,
    sheet(d, fill, lift = P.lift) { if (!see(fill)) return; const q = path(d); g.fillStyle = fill; if (/^rgba/.test(fill)) { g.fill(q); return; } if (lift) under(lift); g.fill(q); flat(); g.fillStyle = dots; g.fill(q); g.lineWidth = 2; g.lineJoin = 'round'; g.strokeStyle = 'rgba(255,250,240,.3)'; g.stroke(q); },
    strip(d, wide, fill, lift = P.lift) { const q = path(d); g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = wide; g.strokeStyle = fill; if (lift) under(lift); g.stroke(q); flat(); g.strokeStyle = dots; g.stroke(q); },
    line(d, o = {}) { P.strip(d, o.w ?? 7, !o.ink || o.ink === INK ? DARK : o.ink, 2); },
    shape(d, fill, o) { P.sheet(d, fill === INK ? DARK : fill, o?.lift); }, round(x, y, rx, ry, fill, o) { if (/^rgba/.test(fill)) { const q = new Path2D(); q.ellipse(x, y, rx, ry, 0, 0, PI * 2); g.fillStyle = fill; g.fill(q); } else P.shape(blob(x, y, rx, ry, rx < 14 ? 12 : 22, Math.round(rx)), fill, o); },
    box(x, y, wide, tall, fill, o = {}) { const q = new Path2D(); q.roundRect(x, y, wide, tall, min(3, o.r ?? 2)); P.shape(q, fill, o); },
    limb(d, wide, fill) { P.strip(d, wide, fill); },
    at(x, y, turn, sx, sy, f) { g.save(); g.translate(x, y); if (turn) g.rotate(turn * PI / 180); if (sx !== 1 || sy !== 1) g.scale(sx, sy); f(); g.restore(); },
  }; return P; }

// ---- people: jointed paper dolls. Two-tone faces with a fold, half-closed lids, a folded nose, and brass pins in the joints.
const pin = (p, q) => { p.sheet(blob(q[0], q[1], 7, 7, 10, 3), '#D9A941', 2); };
export function paperPerson(p, C, S, holding) {
  const Q = styleOf(C, S.who), B = spine(S), t = S.turn, dim = mix(Q.top, '#1E1430', .24);
  p.at(S.x, FLOOR + S.y, 0, S.size, S.size, () => {
    const arm = (s) => { const a = armOf(S, s), c = s * t < -.1 ? dim : mix(Q.top, '#FFFFFF', .07); p.strip(`M${a.elbow} L${a.hand}`, 27, c); p.strip(`M${a.from} L${a.elbow}`, 33, c); pin(p, a.elbow); pin(p, a.from); return a; };
    const hand = (s, a) => p.at(a.hand[0], a.hand[1], a.angle, 1, 1, () => { if (S.point && s === S.point) p.strip('M8 -4 L40 -4', 11, Q.skin, 3); p.sheet(blob(8, 0, 23, 17, 12, 4), Q.skin, 5); p.strip('M4 -10 L18 -21', 10, Q.skin, 2); });
    const far = abs(t) > .35 && S.low ? Math.sign(t) : 0, order = far ? [-far] : [-1, 1]; if (far) hand(far, arm(far));
    for (const i of t < -.2 ? [1, 0] : [0, 1]) { const l = legOf(S, i), way = t < -.2 ? -1 : t > .2 ? 1 : i ? .5 : -.5; p.strip(`M${l.from} L${l.knee} L${l.foot}`, 30, i ? Q.legs : mix(Q.legs, '#1E1430', .25)); p.at(l.foot[0], l.foot[1], l.toe, 1, 1, () => p.sheet(`M${-20 * Math.sign(way)} 12 L${-20 * Math.sign(way)} -12 L${10 * way} -14 L${46 * way} 2 L${46 * way} 12Z`, Q.shoes)); }
    // A coat like a folded triangle, with a darker half and a row of cut-out diamonds along the hem.
    const top = B.up(0, -168 + S.sh * .5), a = B.up(-52, -150 + S.sh * .5), b = B.up(52, -150 + S.sh * .5), h = B.hip, w = 82; p.strip(`M${B.neck[0]} ${B.neck[1] + 14} L${B.head[0]} ${B.head[1] + 60}`, 30, mix(Q.skin, '#5A2A2A', .25), 3);
    p.sheet(`M${a} L${top} L${b} L${h[0] + w} ${h[1] + 26} L${h[0] + 4} ${h[1] + 34} L${h[0] - w} ${h[1] + 26}Z`, Q.top, 9); const f = t * 20; p.sheet(`M${top[0] + f} ${top[1] + 2} L${b} L${h[0] + w} ${h[1] + 26} L${h[0] + 4 + f} ${h[1] + 33}Z`, dim, 0);
    for (let i = -2; i <= 2; i++) p.at(h[0] + i * 29 + 2, h[1] + 10, 0, 1, 1, () => p.sheet('M0 -9 L7 0 L0 9 L-7 0Z', Q.trim, 0));
    const n = B.up(f * .5, -160 + S.sh * .5); for (const s of [-1, 1]) p.sheet(`M${n[0]} ${n[1] + 34} L${n[0]} ${n[1] + 4} L${n[0] + s * 30} ${n[1] - 12} L${n[0] + s * 44} ${n[1] + 12}Z`, Q.trim, 4);
    p.at(B.head[0], B.head[1], B.tilt, .42, .42, () => face(p, S, Q)); const arms = order.map((s) => [s, arm(s)]); holding?.(); for (const [s, x] of arms) hand(s, x);
  }); }

function face(p, S, Q) {
  const g = p.g, t = S.turn, dx = t * 66, sq = 1 - .14 * abs(t), shade = mix(Q.skin, '#5B2C3A', .2), hair2 = mix(Q.hair, '#FFFFFF', .14); p.lift = 12;
  ({ bun() { p.sheet(blob(-t * 120, -238, 88, 78, 14, 5), Q.hair); p.sheet(blob(-t * 120 + 8, -246, 50, 42, 12, 6), hair2, 6); }, puffs() { for (const s of [-1, 1]) p.sheet(blob(s * 190 - t * 60, -150, 96, 96, 16, 7), Q.hair); } })[Q.head]?.();
  for (const s of [-1, 1]) p.sheet(blob(s * (208 - (s * t > 0 ? 120 : 14) * abs(t)), 34, 36, 44, 12, 8), shade);
  // A head cut from one sheet: broad cheeks, a small flat chin.
  const head = 'M-196 -120 L-120 -196 L0 -214 L120 -196 L196 -120 L214 20 L186 128 L104 204 L0 220 L-104 204 L-186 128 L-214 20Z'; p.sheet(head, Q.skin); g.save(); g.clip(new Path2D(head)); p.sheet(`M${58 + dx * 1.5} -230 L${90 + dx * 1.5} 10 L${34 + dx * 1.5} 230 L260 230 L260 -230Z`, shade, 0); g.restore();
  for (const s of [-1, 1]) { g.globalAlpha = .55 + .4 * S.blush; p.sheet(blob(s * 132 * sq + dx, 92, 34, 28, 10, 9), '#E2725B', 0); g.globalAlpha = 1; }
  for (const s of [-1, 1]) { const x = s * 82 * sq + dx, r = 43 * S.eo, y = 6, lid = min(1, max(.1, S.lid)); if (S.lid > .74) p.strip(`M${x - r} ${y + 6} L${x - r * .4} ${y + 21} L${x + r * .4} ${y + 21} L${x + r} ${y + 6}`, 11, DARK, 0); else { const eye = blob(x, y, r * 1.04, r, 14, 10, .01); p.sheet(eye, '#FFF8EA', 4); g.save(); g.clip(new Path2D(eye)); p.sheet(blob(x + S.px * .95, y + S.py * .9 + 2, 20, 22, 10, 11), DARK, 0); p.sheet(blob(x + S.px * .95 + 6, y + S.py * .9 - 6, 6, 6, 7, 12), '#FFF8EA', 0); const cut = y - r + 2 * r * lid; p.sheet(`M${x - 80} ${y - 90} H${x + 80} V${cut} H${x - 80}Z`, shade, 5); g.restore(); }
    if (Q.glasses) { const q = new Path2D(); q.ellipse(x, y, 64, 60, 0, 0, PI * 2); p.strip(q, 11, '#6B3F55', 3); }
    const by = -82 + S.by - (S.eo - 1) * 26, ba = S.ba * 1.15, a = by + (s < 0 ? -ba : ba), b = by + (s < 0 ? ba : -ba); p.sheet(`M${x - 44} ${a - 7} L${x} ${(a + b) / 2 - 17} L${x + 44} ${b - 7} L${x + 42} ${b + 10} L${x} ${(a + b) / 2 + 3} L${x - 42} ${a + 10}Z`, Q.head === 'bun' ? '#8C8592' : mix(Q.hair, '#1E1430', .35), 3); }
  if (Q.glasses) p.strip(`M${-20 * sq + dx} 0 L${20 * sq + dx} 0`, 10, '#6B3F55', 2);
  // Mouths are a few cut pieces that get swapped, not one that stretches.
  let { mw, up, lo } = S; const my = 138, mx = dx * .95, k = S.talk; if (k) { const o = !k.loud || k.kind === 'shut' ? 0 : k.kind === 'big' || k.loud > .6 ? 2 : 1; mw = [44, 40, 46][o]; up = [0, -8, -14][o]; lo = [4, 20, 44][o]; }
  if (lo - up > 12) { const m = `M${mx - mw} ${my + up * .3} L${mx - mw * .5} ${my + up} L${mx + mw * .5} ${my + up} L${mx + mw} ${my + up * .3} L${mx + mw * .6} ${my + lo * .85} L${mx} ${my + lo} L${mx - mw * .6} ${my + lo * .85}Z`; p.sheet(m, '#4A1B2C', 0); g.save(); g.clip(new Path2D(m)); if (S.teeth > .5 && !k) p.sheet(`M${mx - mw} ${my + up - 6} H${mx + mw} V${my + (up + lo) / 2 + 4} H${mx - mw}Z`, '#FFF8EA', 0); if (lo - up > 34) p.sheet(blob(mx, my + lo + 4, mw * .6, (lo - up) * .4, 10, 13), '#D8604F', 0); g.restore(); }
  else { const c = (up + lo) * .55; p.strip(`M${mx - mw} ${my} L${mx - mw * .4} ${my + c * .8} L${mx + mw * .4} ${my + c * .8} L${mx + mw} ${my}`, 12, DARK, 0); }
  const nx = dx * 1.35, red = mix(Q.nose, '#D8402C', min(1, S.nr)); p.sheet(`M${nx - 6} 14 L${nx + 34} 84 L${nx - 32} 84Z`, red, 6); p.sheet(`M${nx - 6} 14 L${nx + 34} 84 L${nx} 84Z`, mix(red, '#5B2C3A', .25), 0);
  ({ beanie() { p.sheet('M-218 -112 L-200 -240 L-110 -322 L0 -344 L110 -322 L200 -240 L218 -112Z', Q.hat); p.sheet('M-236 -168 L0 -184 L236 -168 L240 -104 L0 -120 L-240 -104Z', Q.band); p.sheet(blob(-t * 26, -350, 48, 46, 11, 14), Q.band); },
    puffs() { p.sheet(`M-214 -30 L-216 -150 L-120 -226 L0 -240 L120 -226 L216 -150 L214 -30 L176 -110 L${dx} -142 L-176 -110Z`, Q.hair); for (const s of [-1, 1]) p.sheet(blob(s * 158 - t * 50, -182, 24, 24, 9, 15), Q.band, 4); },
    bun() { p.sheet(`M-222 40 L-220 -130 L-120 -224 L0 -240 L120 -224 L220 -130 L222 40 L190 -60 L${70 + dx} -132 L${-20 + dx} -150 L-150 -90Z`, Q.hair); p.sheet(`M-160 -160 L-20 -224 L${-20 + dx} -166 L-120 -118Z`, hair2, 3); },
    mop() { p.sheet('M-224 0 L-232 -150 L-160 -234 L-60 -276 L40 -262 L130 -270 L214 -176 L228 0 L190 -96 L60 -120 L-60 -100 L-186 -86Z', Q.hair); for (const [x, s] of [[-140, -1], [-52, 1], [44, -1], [132, 1]]) p.sheet(`M${x - 58} -196 L${x + 54} -204 L${x + s * 26 + dx * .5} ${-74 + abs(x) * .1}Z`, s > 0 ? hair2 : Q.hair, 7); } })[Q.head]?.(); p.lift = 7; }

// ---- places: sheets one behind the other, like a box theatre. far: 0 never moves, 1 moves with the people, more is in front.
const hill = (y, tall, seed, step = 260) => { let d = `M-4200 2600 L-4200 ${y}`; for (let x = -4200, i = 0; x <= 6400; x += step, i++) d += ` L${x} ${(y - tall * rnd(seed + i)).toFixed(0)}`; return d + ' L6400 2600Z'; };
const wide = (y, tall = 3000) => `M-4400 ${y} H6600 V${y + tall} H-4400Z`, every = (gap, f) => { for (let i = -9; i < 15; i++) f(i * gap, i + 9); };
const stars = (p, C) => { if (!C.night) return p.sheet(blob(1330, 60, 120, 120, 20, 2), '#F6D06B', 10); p.sheet(blob(1330, -40, 104, 104, 20, 2), '#FFF3CF', 10); every(330, (x, i) => { for (const j of [0, 1]) p.at(x + rnd(i * 5 + j) * 260, -620 + rnd(i * 9 + j) * 760, rnd(i + j) * 90, 1, 1, () => p.sheet('M0 -15 L4 -4 L15 0 L4 4 L0 15 L-4 4 L-15 0 L-4 -4Z', '#FFF3CF', 3)); }); };
const SKY = (C) => (C.night ? ['#2B3566', '#3B4A80', '#4A5B8E'] : ['#BFE0E2', '#9CCBC8', '#7FB5A6']);
export const LAYERS = {
  plain: (C) => [[0, (p) => p.sheet(wide(-3000, 7000), C.wall ?? '#EFE3CB', 0)], [1, (p) => p.sheet(wide(FLOOR - 40), C.ground ?? '#DDCBA8', 12)]],
  room: (C) => [[.86, (p) => { p.sheet(wide(-3000, 7000), C.wall ?? '#C9836B', 0); every(150, (x) => p.sheet(`M${x} -3000 h58 V${FLOOR} h-58Z`, mix(C.wall ?? '#C9836B', '#FFFFFF', .09), 0)); }], [1, (p) => { p.sheet(wide(FLOOR - 92, 60), '#F0DFC0', 6); p.sheet(wide(FLOOR - 40), C.ground ?? '#7B4B4A', 10); every(700, (x) => p.sheet(blob(x + 200, FLOOR + 62, 270, 44, 24, 3), '#D9A05B', 4)); }]],
  street: (C) => { const [sky, a, b] = SKY(C); return [[.1, (p) => { p.sheet(wide(-3000, 7000), C.wall ?? sky, 0); stars(p, C); }], [.35, (p) => p.sheet(hill(470, 190, 3, 180), a, 14)], [.65, (p) => every(420, (x, i) => { const y = 420 + rnd(i) * 190, c = mix(['#D98E73', '#D9B26F', '#8FA7A0', '#B78BA0'][i % 4], '#2B3566', C.night ? .35 : 0); p.sheet(`M${x} ${FLOOR} V${y} L${x + 185} ${y - 130} L${x + 370} ${y} V${FLOOR}Z`, c, 12); for (const [u, v] of [[70, 70], [220, 70], [70, 220], [220, 220]]) p.box(x + u, y + v, 80, 96, C.night ? (rnd(i * 7 + u + v) > .45 ? '#FFD98A' : '#26305C') : '#FFF3DC', { lift: 3 }); })], [1, (p) => p.sheet(wide(FLOOR - 40), C.ground ?? b, 14)]]; },
  park: (C) => { const [sky, a, b] = SKY(C); return [[.1, (p) => { p.sheet(wide(-3000, 7000), C.wall ?? sky, 0); stars(p, C); }], [.3, (p) => p.sheet(hill(560, 230, 5, 420), a, 14)], [.6, (p) => every(470, (x, i) => { p.strip(`M${x} ${FLOOR} V600`, 40, '#8A5E4C', 8); p.sheet(blob(x, 520 - rnd(i) * 80, 170, 200, 15, i, .06), mix('#5E9E7E', '#2B3566', C.night ? .4 : .05 * (i % 3)), 14); })], [1, (p) => p.sheet(hill(FLOOR - 40, 12, 9, 90), C.ground ?? b, 14)], [1.35, (p) => every(560, (x, i) => { for (const j of [-34, 0, 34]) p.sheet(`M${x + j - 16} 1330 L${x + j + (rnd(i + j) - .5) * 60} ${1080 - rnd(i * 3 + j) * 70} L${x + j + 16} 1330Z`, mix('#3F7A62', '#2B3566', C.night ? .4 : 0), 10); })]]; },
  porch: (C) => { const wall = C.wall ?? '#7E9C94'; return [[.1, (p) => { p.sheet(wide(-3000, 7000), SKY(C)[0], 0); }], [1, (p) => { for (let i = 0; i < 22; i++) p.sheet(wide(FLOOR - 40 - (i + 1) * 74, 80), mix(wall, i % 2 ? '#FFFFFF' : '#1E1430', .06), 4); p.sheet(wide(-820, 130), '#F0DFC0', 14); p.sheet(wide(FLOOR - 40, 60), '#C99A6B', 12); every(230, (x) => p.box(x, FLOOR - 36, 6, 54, '#9A6F4C', { lift: 0 })); p.sheet(wide(FLOOR + 22), '#5B4A5E', 14); }], [1.3, (p) => every(900, (x, i) => { for (const [j, s] of [[-70, .8], [0, 1.1], [80, .9]]) p.sheet(`M${x + j - 40} 1500 L${x + j - 26} ${1190 - s * 60} L${x + j} ${1130 - s * 80} L${x + j + 26} ${1190 - s * 60} L${x + j + 40} 1500Z`, mix('#3F7A62', '#2B3566', C.night ? .35 : 0), 12); })]]; },
};
// Light at night: the picture is multiplied by a dark blue sheet with warm holes in it.
let glow; export function lamps(g, W, H, lights) { glow ??= document.createElement('canvas'); if (glow.width !== W >> 2 || glow.height !== H >> 2) { glow.width = W >> 2; glow.height = H >> 2; } const q = glow.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.fillStyle = '#6C74B4'; q.fillRect(0, 0, glow.width, glow.height); q.globalCompositeOperation = 'lighter';
  for (const [x, y, r] of lights) { const a = q.createRadialGradient(x / 4, y / 4, 0, x / 4, y / 4, r / 4); a.addColorStop(0, 'rgba(255,196,110,1)'); a.addColorStop(.35, 'rgba(200,132,62,.62)'); a.addColorStop(1, 'rgba(120,60,20,0)'); q.fillStyle = a; q.fillRect(0, 0, glow.width, glow.height); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.imageSmoothingEnabled = true; g.drawImage(glow, 0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
// Words on a strip of paper, a little crooked.
export function note(g, k, rows, x, y, size, turn, colours = ['#FBF1DC', DARK]) { const p = paper(g, k); g.font = `700 ${size}px Gabarito, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; rows.forEach((r, i) => { const w = g.measureText(r).width + size * 1.1, h = size * 1.42, Y = y + (i - (rows.length - 1)) * size * 1.3; p.at(x + (rows.length > 1 ? (i % 2 ? 1 : -1) * size * .2 : 0), Y, turn * (i % 2 ? -1 : 1), 1, 1, () => { p.sheet(`M${-w / 2} ${-h / 2 + 3} L${w / 2 - 4} ${-h / 2} L${w / 2} ${h / 2 - 4} L${-w / 2 + 5} ${h / 2}Z`, colours[0], 9); g.fillStyle = colours[1]; g.fillText(r, 0, size * .04); }); }); g.textBaseline = 'alphabetic'; }
