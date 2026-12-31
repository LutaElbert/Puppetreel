// Where every character is at one moment, worked out from the clip and the time alone. Nothing carries over, so any moment can be drawn by itself.
// A change of pose is never a plain slide. Eyes go first, the body pulls back a little, moves, goes slightly too far, and settles.
import { REST, FEELS, HANDS, LOOKS, PEOPLE } from './poses.js';
import { thingAt } from './things.js';
export const FLOOR = 940;
const { sin, cos, PI, min, max, abs, exp, hypot, sign, floor } = Math, ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u)), hash = (n) => { const v = sin(n * 127.1 + 11.7) * 43758.5453; return v - floor(v); };
export const SPEED = { quick: .17, normal: .34, slow: .8 }, PACE = { walk: 250, stroll: 150, run: 560 };
const FACE = ['by', 'ba', 'eo', 'lid', 'nr', 'blush', 'mw', 'up', 'lo', 'teeth'];

// How far a move has come, "s" seconds after it began: below 0 is the pull back, above 1 is going too far.
export function moved(s, how = 'normal', big = 1) { const d = SPEED[how], back = how === 'quick' ? .04 : how === 'slow' ? .16 : .11, over = (how === 'slow' ? .03 : how === 'quick' ? .13 : .09) * big; if (s <= 0) return 0; if (s < back) return -.09 * big * sin(PI / 2 * s / back) ** 2; const u = (s - back) / d, a = -.09 * big; if (u < 1) return a + (1 + over - a) * ease(u); return 1 + over * exp(-(u - 1) * d * 9) * cos((u - 1) * d * 15); }

const rowsOf = (C, who) => (C.acting ?? []).filter((a) => a.who === who).sort((a, b) => a.at - b.at);
// Walking. Each row with "to" goes there from wherever they were, and stops by itself.
const trip = (from, a, t) => { const how = a.pace ?? 'walk', far = abs(a.to - from), v = PACE[how], r = .22, time = far / v + r, u = min(time, max(0, t - a.at)), k = far < 1 ? 1 : u < r ? u * u / (2 * r) / (time - r) : u > time - r ? 1 - (time - u) ** 2 / (2 * r) / (time - r) : (u - r / 2) / (time - r); return { x: from + (a.to - from) * k, gone: far * k, far, go: far < 1 ? 0 : max(0, min(1, (t - a.at) / r, (a.at + time - t) / r)), way: sign(a.to - from), end: a.at + (far < 1 ? 0 : time), how }; };
// A row with "x" puts them there at once, already in the new pose, for a cut to another place.
export function placeOf(C, who, t) { const go = rowsOf(C, who).filter((a) => (a.to !== undefined || a.x !== undefined) && a.at <= t + 1e-6), still = { go: 0, gone: 0, way: 0, end: 0 }; let at = { x: C.people[who].x, ...still }; go.forEach((a, i) => { if (a.x !== undefined) at = { x: a.x, ...still }; if (a.to !== undefined) at = trip(at.x, a, Math.min(t, go[i + 1]?.at ?? t)); }); return at; }

// About where a hand is, for somebody who looks at what they hold. The exact place would depend on itself.
const near = (C, who, side, t) => ({ x: placeOf(C, who, t).x + (side === 'left' ? -80 : 80), y: FLOOR - 300 * sizeOf(C, who), turn: 0 });
// The point somebody looks at, or null when the look is a plain direction.
function target(C, who, look, t) { if (Array.isArray(look)) return look; if (Object.hasOwn(C.people, look)) return [placeOf(C, look, t).x, FLOOR - 435 * sizeOf(C, look)]; const o = C.things?.find((x) => x.id === look); if (o) { const s = thingAt(C, o, t, near); return [s.x, s.y - s.tall / 2]; } return null; }
export const styleOf = (C, who) => ({ ...PEOPLE[who], ...C.people[who].looks }), sizeOf = (C, who) => styleOf(C, who).size ?? 1;

// What one row of acting asks for, as numbers.
function want(C, who, a, t) {
  const size = sizeOf(C, who), me = placeOf(C, who, t).x, h = HANDS[a.hands ?? 'rest'], out = { ...FEELS[a.feel ?? 'calm'], ...a.tune }, flip = a.turn === 'left' && (h.point || h.wave) ? -1 : 1;
  const at = target(C, who, a.look ?? 'ahead', t); let turn = { left: -.8, right: .8, front: 0 }[a.turn];
  if (at) { const dx = at[0] - me, dy = at[1] - (FLOOR - 435 * size); out.px = 19 * max(-1, min(1, dx / 260)); out.py = 18 * max(-1, min(1, dy / 260)); turn ??= max(-.8, min(.8, dx / 420)); } else { const [x, y] = LOOKS[a.look ?? 'ahead']; out.px = x + out.px; out.py = y + out.py; turn ??= x / 40; }
  out.turn = turn; out.stick = h.stick ? 1 : 0; let hl = h.l, hr = h.r; if (flip < 0) [hl, hr] = [[-h.r[0], h.r[1]], [-h.l[0], h.l[1]]];
  // A hand can also go to a point in the picture.
  const reach = (q) => [(q[0] - me) / size, (q[1] - FLOOR) / size]; if (a.left) hl = reach(a.left); if (a.right) hr = reach(a.right); [out.lx, out.ly] = hl; [out.rx, out.ry] = hr; out.wave = h.wave ? 1 : 0; return { out, open: !!h.open, point: h.point ? flip : 0, low: !!h.low && !a.left && !a.right, free: { l: !a.left, r: !a.right } };
}
const START = { at: -9, feel: 'calm' };
// The numbers of one character at one moment, before walking, blinking and talking are added.
function blend(C, who, t) {
  const rows = rowsOf(C, who).filter((a) => a.at <= t + 1e-6), list = rows.length ? rows : [START]; let now = null, last = null, open = false, point = 0, low = true;
  // Only the last few can still be moving.
  list.slice(-4).forEach((a, i) => {
    const w = want(C, who, a, t), s = t - a.at, how = a.how ?? 'normal'; if (i === 0 || !now || a.x !== undefined) now = { ...w.out }; else {
      const from = now; now = {}; const body = moved(s, how), late = moved(s - .05, how), face = ease((s - .02) / (SPEED[how] * .6)), eyes = ease(s / .1), head = moved(s - .03, how, .7);
      for (const k in w.out) { const q = k === 'px' || k === 'py' ? eyes : FACE.includes(k) || k === 'stick' || k === 'wave' ? face : k === 'turn' ? ease((s - .06) / (SPEED[how] + .06)) : k === 'hx' || k === 'hy' || k === 'tilt' ? head : /^[lr][xy]$/.test(k) ? late : body; now[k] = from[k] + (w.out[k] - from[k]) * q; }
      // Hands travel on a curve, not on a ruler.
      const u = max(0, min(1, (s - .16) / SPEED[how])), arc = sin(PI * u); for (const k of ['l', 'r']) { const dx = w.out[k + 'x'] - from[k + 'x'], dy = w.out[k + 'y'] - from[k + 'y']; now[k + 'x'] += -dy * .1 * arc * (k === 'l' ? 1 : -1); now[k + 'y'] -= abs(dx) * .12 * arc; }
      // A big change dips the knees first.
      const much = min(1, (abs(w.out.hy - from.hy) + abs(w.out.ly - from.ly) / 6 + abs(w.out.ry - from.ry) / 6) / 60); now.crouch += 16 * much * (how === 'slow' ? .5 : 1) * sin(PI * max(0, min(1, s / .3)));
    }
    if (s > .12 || i === 0 || a.x !== undefined) { open = w.open; point = w.point; } low = w.low && s > .3; last = a;
  });
  return { now, last, open, point, low, held: t - last.at };
}

// Mouths. The letters say the shape, the recording says how wide it opens.
const LETTER = { m: 'shut', b: 'shut', p: 'shut', f: 'bite', v: 'bite', o: 'round', u: 'round', w: 'round', q: 'round', e: 'wide', i: 'wide', y: 'wide', s: 'wide', z: 'wide', a: 'big', h: 'big' };
export function speaking(l, t) { const s = t - l.at; if (s < 0 || s > l.d) return null; const env = l.env, loud = env ? min(1, env[floor(s * 20)] ?? 0) : .45 + .4 * sin(s * 22), sum = env?.reduce((a, b) => a + b, 0), said = env && sum ? env.slice(0, floor(s * 20)).reduce((a, b) => a + b, 0) / sum : s / l.d, text = l.text.toLowerCase().replace(/[^a-z ]/g, ''), kind = LETTER[text[min(text.length - 1, floor(said * text.length))]] ?? 'mid'; return { loud: loud < .06 ? 0 : loud, kind }; }

// Everything needed to draw one character. Figures change 15 times a second, like drawings; walking changes on every picture so feet stay put.
export function person(C, who, t) {
  const walk = placeOf(C, who, t), T = walk.go > 0 ? t : floor(t * 15 + 1e-6) / 15, { now: P, last, open, point, low, held } = blend(C, who, T), size = sizeOf(C, who), ph = [...who].reduce((n, c) => n + c.charCodeAt(0), 0);
  const S = { ...P, who, x: walk.x, y: 0, size, open, point, low, held, feel: last.feel ?? 'calm', feet: [[-34, 0, 0], [34, 0, 0]], stride: 0 };
  // Alive while still: breath, blinks, and eyes that wander a little during a long hold.
  const b = sin(T * 1.7 + ph); S.hy += b * 2.2; S.sh += b * 1.6; S.ly += b * .8; S.ry += b * .8;
  const turnBlink = rowsOf(C, who).some((a) => T - a.at > .02 && T - a.at < .16 && a.look !== undefined && a.x === undefined && a.how !== 'quick' && a.feel !== 'shock'), n = floor((T + ph) / 2.9), k = (T + ph) - n * 2.9 - hash(n + ph) * 1.6; if (S.feel !== 'shock' && ((k > 0 && k < .16) || turnBlink)) S.lid = max(S.lid, turnBlink || (k > .04 && k < .12) ? 1 : .6);
  if (held > 1.1 && last.feel !== 'deadpan') { const j = floor(T / .85); S.px += (hash(j + ph) - .5) * 7; S.py += (hash(j * 3 + ph) - .5) * 4; }
  if (S.wave > .01) S.rx += sin(T * 13) * 22 * S.wave; if (['sneezy', 'strain'].includes(S.feel)) { S.hx += sin(T * 47) * 3; S.sh += sin(T * 39) * 3; } if (S.feel === 'crying') S.sh += abs(sin(T * 7)) * -8; if (S.feel === 'laugh') { S.hy += sin(T * 16) * 7; S.sh += sin(T * 16) * 6; }
  if (walk.go > 0) { const run = walk.how === 'run', L = (run ? 190 : walk.how === 'stroll' ? 92 : 122) * size, c = walk.gone / (2 * L), g = walk.go; S.turn = S.turn * (1 - g) + walk.way * .85 * g; S.lean = S.lean * (1 - g * .5) + (run ? 13 : 4) * walk.way * g * (S.turn < 0 ? 1 : 1); S.leanDir = 1;
    S.feet = [0, .5].map((o, i) => { const u = (c + o) % 1, x = u < .5 ? L / 2 - L * u / .5 : -L / 2 + L * ease((u - .5) / .5), up = u < .5 ? 0 : sin(PI * (u - .5) / .5) * (run ? 60 : 26); return [(i ? 34 : -34) * (1 - g) + x / size * walk.way * g, -up * g, up * g * .5 * walk.way]; });
    const w = 2 * PI * c, bob = cos(2 * w); S.crouch += (run ? 10 : 6) * (1 + bob) * g; S.y = run ? -max(0, -bob) * 16 * g : 0; S.stride = sin(w + PI / 2) * g; if (low) { const a = S.stride * (run ? 74 : 44) * walk.way; S.lx += -a + 0; S.rx += a; S.ly -= abs(a) * .25 + (run ? 60 * g : 0); S.ry -= abs(a) * .25 + (run ? 60 * g : 0); S.lx *= 1 - .5 * g; S.rx *= 1 - .5 * g; } }
  const jump = rowsOf(C, who).findLast((a) => a.jump && a.at <= T); if (jump) { const s = T - jump.at - .16, d = .46; if (s > -.16 && s < 0) S.crouch += 34 * sin(PI / 2 * (s + .16) / .16); else if (s >= 0 && s < d) { S.y -= jump.jump * 4 * (s / d) * (1 - s / d); S.feet = S.feet.map(([x, y]) => [x * .8, y - 12, 14]); } else if (s >= d && s < d + .3) S.crouch += 32 * exp(-(s - d) * 14); }
  const line = (C.lines ?? []).find((l) => l.who === who && t >= l.at && t < l.at + l.d); if (line) { const m = speaking(line, T); if (m) { S.talk = m; S.hy -= m.loud * 5; S.by -= m.loud * 5; } }
  return S;
}
// Where a hand really is in the picture, so it can hold something.
export function handOf(C, who, side, t) { const S = person(C, who, t), k = side === 'left' ? 'l' : 'r', a = armOf(S, k === 'l' ? -1 : 1); return { x: S.x + a.hand[0] * S.size, y: FLOOR + S.y + a.hand[1] * S.size, turn: a.angle }; }

// The skeleton. All of it is measured from the feet, before the size of the person.
export const ARM = 84, LEG = 78.5, HEAD = .45;
const rot = ([x, y], d) => { const a = d * PI / 180; return [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)]; };
export function spine(S) { const hip = [0, -166 + S.crouch], face = S.turn < -.05 ? -1 : 1, lean = S.leanDir ? S.lean : S.lean * face, up = (x, y) => { const [a, b] = rot([x, y], lean); return [hip[0] + a, hip[1] + b]; }; const neck = up(0, -158 + S.sh * .12); return { hip, face, lean, up, neck, head: [neck[0] + S.hx * HEAD * face, neck[1] - 104 + S.hy * HEAD], tilt: S.tilt * face + lean * .4, shoulder: (s) => up(s * (60 - 8 * abs(S.turn)), -142 + S.sh * .45) }; }
const joint = (a, b, len, side) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = max(1, hypot(dx, dy)), h = Math.sqrt(max(0, len * len - (d / 2) ** 2)); return [(a[0] + b[0]) / 2 + -dy / d * h * side, (a[1] + b[1]) / 2 + dx / d * h * side]; };
export function armOf(S, s) { const B = spine(S), from = B.shoulder(s), k = s < 0 ? 'l' : 'r', hand = [S[k + 'x'] + S.stick * (B.head[0] - 0) + (S.stick ? 0 : B.neck[0] * .5), S[k + 'y'] + S.stick * (B.head[1] + 428)]; const d = hypot(hand[0] - from[0], hand[1] - from[1]), most = ARM * 2 * 1.12; if (d > most) { hand[0] = from[0] + (hand[0] - from[0]) * most / d; hand[1] = from[1] + (hand[1] - from[1]) * most / d; } // The elbow hangs down and out. When the hand crosses over, it swings through instead of jumping.
  const a = joint(from, hand, ARM, 1), b = joint(from, hand, ARM, -1), k2 = Math.tanh(((a[0] - b[0]) * s * .7 + (a[1] - b[1]) * 1.2) / 40), elbow = [(a[0] + b[0]) / 2 + (a[0] - b[0]) / 2 * k2, (a[1] + b[1]) / 2 + (a[1] - b[1]) / 2 * k2]; return { from, elbow, hand, far: d / (ARM * 2), angle: Math.atan2(hand[1] - elbow[1], hand[0] - elbow[0]) * 180 / PI }; }
export function legOf(S, i) { const B = spine(S), s = i ? 1 : -1, from = [B.hip[0] + s * 26 * (1 - .4 * abs(S.turn)), B.hip[1]], foot = [S.feet[i][0], S.feet[i][1] - 12]; return { from, knee: joint(from, foot, LEG, S.turn < -.2 ? 1 : S.turn > .2 ? -1 : s > 0 ? -1 : 1), foot, toe: S.feet[i][2] }; }
