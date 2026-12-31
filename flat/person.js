// Draws one character from its numbers.
import { spine, armOf, legOf, FLOOR, styleOf } from './moves.js';
import { INK } from './pen.js';
const { max, abs, PI } = Math;
const curve = (a, m, b) => `M${a[0]} ${a[1]} Q${2 * m[0] - (a[0] + b[0]) / 2} ${2 * m[1] - (a[1] + b[1]) / 2} ${b[0]} ${b[1]}`;
// The mouth for one letter, on top of the mouth of the feeling.
const SHAPES = { shut: [.8, 0, 0], bite: [.8, -4, 14], round: [.42, -26, 34], wide: [1.12, -2, 26], big: [.92, -14, 62], mid: [.8, -8, 34] };

export function drawPerson(p, C, S, holding) {
  const Q = styleOf(C, S.who), B = spine(S), g = p.g, t = S.turn, limb = 34;
  if (!S.y || S.y > -2) p.round(S.x, FLOOR + 4, 74 * S.size, 9, 'rgba(27,22,32,.16)', { w: 0 }); else p.round(S.x, FLOOR + 4, (74 + S.y * .15) * S.size, 7, 'rgba(27,22,32,.12)', { w: 0 });
  p.at(S.x, FLOOR + S.y, 0, S.size, S.size, () => {
    const arm = (s) => { const a = armOf(S, s); p.limb(curve(a.from, a.elbow, a.hand), limb, Q.top); return a; }, hand = (s, a) => p.at(a.hand[0], a.hand[1], a.angle, 1, 1, () => { if (S.point && s === S.point) p.limb('M6 -4 L38 -4', 10, Q.skin); if (S.open && a.hand[1] < -200 && !S.held2?.includes(s)) for (const k of [-34, 0, 34]) p.at(0, 0, k, 1, 1, () => p.limb('M10 0 L30 0', 10, Q.skin)); p.round(4, 0, 21, 21, Q.skin); });
    const legs = () => { for (const i of t < -.2 ? [1, 0] : [0, 1]) { const l = legOf(S, i), way = t < -.2 ? -1 : t > .2 ? 1 : i ? .5 : -.5; p.limb(curve(l.from, l.knee, l.foot), 38, Q.legs); p.at(l.foot[0], l.foot[1], l.toe, 1, 1, () => p.shape(`M${-22 * Math.sign(way)} 12 Q${-26 * Math.sign(way)} -12 0 -14 Q${40 * way} -12 ${44 * way} 12Z`, Q.shoes)); } };
    // The arm on the far side goes behind the body while it hangs or swings.
    const far = abs(t) > .35 && S.low ? Math.sign(t) : 0, order = far ? [-far] : [-1, 1]; if (far) hand(far, arm(far)); legs();
    const a = B.up(-56, -146 + S.sh * .5), b = B.up(56, -146 + S.sh * .5), c = B.up(0, -170 + S.sh * .5), w = 60, hip = B.hip; p.limb(`M${B.neck[0]} ${B.neck[1] + 12} L${B.head[0]} ${B.head[1] + 70}`, 30, Q.skin);
    p.shape(`M${hip[0] - w} ${hip[1] + 14} Q${(hip[0] - w + a[0]) / 2 - 8} ${(hip[1] + a[1]) / 2} ${a[0] - 8} ${a[1] + 18} Q${a[0]} ${c[1] - 2} ${c[0]} ${c[1]} Q${b[0]} ${c[1] - 2} ${b[0] + 8} ${b[1] + 18} Q${(hip[0] + w + b[0]) / 2 + 8} ${(hip[1] + b[1]) / 2} ${hip[0] + w} ${hip[1] + 14} Q${hip[0]} ${hip[1] + 26} ${hip[0] - w} ${hip[1] + 14}Z`, Q.top);
    const n = B.up(t * 16, -158 + S.sh * .5); p.limb(`M${n[0] - 27} ${n[1] - 2} Q${n[0]} ${n[1] + 16} ${n[0] + 27} ${n[1] - 2}`, 13, Q.trim);
    p.at(B.head[0], B.head[1], B.tilt, .45, .45, () => head(p, S, Q));
    const arms = order.map((s) => [s, arm(s)]); holding?.(); for (const [s, x] of arms) hand(s, x);
  });
}

function head(p, S, Q) {
  const g = p.g, w = 14, t = S.turn, dx = t * 72, o = { w }, squeeze = 1 - .16 * abs(t);
  const back = { puffs() { for (const s of [-1, 1]) p.round(s * 196 - t * 60, -150, 92, 92, Q.hair, o); }, bun() { p.round(-t * 130, -262, 74, 66, Q.hair, o); }, mop() {}, beanie() {} }; back[Q.head]?.();
  for (const s of [-1, 1]) { const x = s * (226 - (s * t > 0 ? 130 : 18) * abs(t)); p.round(x, 30, 38, 42, Q.skin, o); }
  p.shape('M-222 -20 Q-232 212 0 216 Q232 212 222 -20 Q214 -206 0 -210 Q-214 -206 -222 -20Z', Q.skin, o);
  if (S.blush > .02) for (const s of [-1, 1]) { g.globalAlpha = .5 * S.blush; p.round(s * 138 * squeeze + dx, 78, 36, 24, '#E5604F', { w: 0 }); g.globalAlpha = 1; }
  for (const s of [-1, 1]) { const x = s * 84 * squeeze + dx, r = 47 * S.eo, y = 2, rx = r * (1 - .14 * max(0, s * t)); if (S.lid > .74) p.line(`M${x - rx} ${y + 6} Q${x} ${y + 32} ${x + rx} ${y + 6}`, o); else { const q = new Path2D(); q.ellipse(x, y, rx, r, 0, 0, PI * 2); g.fillStyle = '#FFFFFF'; g.fill(q); g.save(); g.clip(q); p.round(x + S.px, y + S.py, 18, 19, INK, { w: 0 }); const cut = y - r - 8 + (2 * r + 10) * max(0, S.lid); if (S.lid > .02) { g.fillStyle = Q.skin; g.fillRect(x - 90, y - 100, 180, cut - y + 100); p.line(`M${x - 90} ${cut} H${x + 90}`, { w: 12 }); } g.restore(); p.line(q, o); }
    if (Q.glasses) p.round(x, y, 66, 62, 'rgba(255,255,255,.14)', { w: 11 });
    const by = -88 + S.by - (S.eo - 1) * 30, ba = S.ba; p.line(`M${x - 40} ${by + (s < 0 ? -ba : ba)} Q${x} ${by - 14} ${x + 40} ${by + (s < 0 ? ba : -ba)}`, { w: 17, ink: Q.head === 'bun' ? '#8C8592' : INK }); }
  if (Q.glasses) p.line(`M${-18 * squeeze + dx} -4 Q${dx} -14 ${18 * squeeze + dx} -4`, { w: 11 });
  // Mouth
  let { mw, up, lo } = S; const my = 128, mx = dx * .95, k = S.talk; if (k) { const [a, b, c] = SHAPES[k.kind], open = .35 + .65 * k.loud, mood = up + lo > 0 ? 6 : up + lo < -8 ? -10 : 0; mw = (48 + .25 * mw) * a; up = b * open + mood * .3; lo = k.kind === 'shut' || !k.loud ? up + 1 + mood : c * open + 6; if (k.kind === 'shut' || !k.loud) up = lo = mood; }
  if (lo - up > 12) { const d = `M${mx - mw} ${my} Q${mx} ${my + up * 1.6} ${mx + mw} ${my} Q${mx + mw * .92} ${my + lo} ${mx} ${my + lo} Q${mx - mw * .92} ${my + lo} ${mx - mw} ${my}Z`, q = new Path2D(d); g.fillStyle = '#3A1420'; g.fill(q); g.save(); g.clip(q); if (S.teeth > .5 && !k) { p.box(mx - mw, my - 50, 2 * mw, 120, '#FFFFFF', { w: 0, r: 0 }); p.line(`M${mx - mw} ${my + (lo + up) / 2} H${mx + mw} M${mx - mw * .45} ${my - 40} V${my + 80} M${mx} ${my - 40} V${my + 80} M${mx + mw * .45} ${my - 40} V${my + 80}`, { w: 7 }); } else { if (lo - up > 34) p.round(mx, my + lo + 6, mw * .62, (lo - up) * .42, '#D8604F', { w: 0 }); if (k?.kind === 'bite' || k?.kind === 'wide' || (!k && mw > 74)) p.box(mx - mw, my + up * .8 - 20, 2 * mw, 30, '#FFFFFF', { w: 0, r: 0 }); } g.restore(); p.line(q, { w: 12 }); }
  else p.line(`M${mx - mw} ${my} Q${mx} ${my + up + lo} ${mx + mw} ${my}`, o);
  const red = (h, k) => { const a = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), b = [216, 64, 44]; return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k))})`; }; p.round(dx * 1.32, 62, 41, 32, red(Q.nose, S.nr), o);
  // Hair and hats, over the forehead
  const top = { beanie() { p.shape('M-230 -150 Q-236 -342 0 -352 Q236 -342 230 -150Z', Q.hat, o); p.round(-t * 26, -370, 45, 45, Q.band, o); p.shape('M-236 -200 Q0 -220 236 -200 Q252 -164 236 -130 Q0 -150 -236 -130 Q-252 -164 -236 -200Z', Q.band, o); },
    puffs() { p.shape(`M-228 -40 Q-236 -236 0 -240 Q236 -236 228 -40 Q212 -112 ${120 + dx * .5} -140 Q${dx} -166 ${-120 + dx * .5} -140 Q-212 -112 -228 -40Z`, Q.hair, o); for (const s of [-1, 1]) p.round(s * 160 - t * 50, -186, 22, 22, Q.band, o); },
    bun() { p.shape(`M-230 0 Q-240 -230 0 -236 Q240 -230 230 0 Q214 -84 ${92 + dx * .6} -128 Q${20 + dx} -146 ${-30 + dx * .6} -160 Q-190 -120 -230 0Z`, Q.hair, o); },
    mop() { p.shape(`M-236 -20 Q-262 -196 -120 -238 Q-70 -300 30 -262 Q150 -282 200 -196 Q262 -130 232 -16 Q214 -70 186 -98 Q160 -84 ${118 + dx * .4} -116 Q${70 + dx * .5} -84 ${30 + dx * .5} -122 Q${-30 + dx * .5} -86 ${-72 + dx * .5} -120 Q-130 -84 -172 -104 Q-214 -74 -236 -20Z`, Q.hair, o); } }; top[Q.head]?.();
}
