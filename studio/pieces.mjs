// The pieces a person can add to a film or take out: lines, feelings and shots. The server and the page share this.
// The page picks the ID, so both sides mean the same piece.
export const round1 = (v) => Math.round(v * 10) / 10;
// How long a line takes to say, guessed from its letters until its voice is recorded.
export const talk = (text) => Math.max(.8, Math.round(text.length * .6) / 10);
export const newId = (kind) => kind + Array.from(crypto.getRandomValues(new Uint8Array(6)), (v) => (v % 36).toString(36)).join('');
// The shortest a shot or a feeling can be.
export const LEAST = { shots: (F) => (F.place === 'town' ? .8 : 1.2), acts: () => .5 };
export const TAIL = 1; // seconds kept free after the last line

// Where someone stands at a moment. In the town, a feeling can also move them.
const stands = (F, who, t) => { const at = { x: F.actors[who].x, z: F.actors[who].z }; for (const a of [...F.acts ?? []].sort((p, q) => p.at - q.at)) if (a.who === who && a.at <= t) { at.x = a.x ?? at.x; at.z = a.z ?? at.z; } return at; };
// The camera for a new shot. One person is seen from the side they face, which is where the other one stands. "on" follows them.
const near = (who, x, z) => (F, t) => { const side = stands(F, who === 'mara' ? 'leo' : 'mara', t).x >= stands(F, who, t).x ? 1 : -1; return { on: who, p: [side * x, 1.42, z], l: [side * .02, 1.28, 0] }; };
// Both people: far enough back that neither is cut off. In the town there are umbrellas to fit in too.
const both = (F, t) => { const m = stands(F, 'mara', t), l = stands(F, 'leo', t), x = Math.round((m.x + l.x) * 50) / 100, back = round1(Math.min(30, Math.max(8.4, (Math.abs(m.x - l.x) + (F.place === 'town' ? 1.7 : 1)) / .3))); return { p: [x, 1.85, back], l: [x, 1.4, 0] }; };
export const VIEWS = {
  both: { name: 'Both of them', shot: both },
  mara: { name: 'Mara', shot: near('mara', 1.55, 2.3) },
  leo: { name: 'Leo', shot: near('leo', 1.55, 2.3) },
  'mara-close': { name: 'Mara, close', shot: (F, t) => ({ ...near('mara', 1.2, 1.9)(F, t), push: 1.4 }) },
  'leo-close': { name: 'Leo, close', shot: (F, t) => ({ ...near('leo', 1.2, 1.9)(F, t), push: 1.4 }) },
};
export const makeShot = (F, view, at, id) => ({ id, name: VIEWS[view].name, at, ...VIEWS[view].shot(F, at) });

// The free moment nearest to `t` for a new piece, or null when there is no room. Lines may go past the end: the film grows.
export function freeAt(F, kind, t, { who, text = '' } = {}) {
  const gaps = [], up = (v) => Math.ceil(v * 10 - 1e-6) / 10, down = (v) => Math.floor(v * 10 + 1e-6) / 10;
  if (kind === 'lines') {
    const all = [...F.lines].sort((a, b) => a.at - b.at), d = talk(text); let from = 0;
    for (const l of all) { gaps.push([up(from), down(l.at - d - .1)]); from = Math.max(from, l.at + (l.d ?? talk(l.text)) + .2); }
    gaps.push([up(from), 600 - TAIL - d]);
  } else {
    const least = LEAST[kind](F), all = F[kind].filter((x) => kind === 'shots' || x.who === who).sort((a, b) => a.at - b.at);
    all.forEach((x, i) => gaps.push([up(x.at + least), down((all[i + 1]?.at ?? F.length) - least)]));
    if (!all.length) gaps.push([0, 0]);
  }
  let best = null; for (const [a, b] of gaps) { if (b < a) continue; const at = round1(Math.min(b, Math.max(a, t))); if (best === null || Math.abs(at - t) < Math.abs(best - t)) best = at; }
  return best;
}
// The film can't end before the last thing in it.
export const shortest = (F) => Math.max(5, Math.ceil(Math.max(0, ...F.lines.map((l) => l.at + (l.d ?? talk(l.text)) + .8), ...F.shots.map((s) => s.at + LEAST.shots(F)), ...F.acts.map((a) => a.at + .5), ...(F.sounds ?? []).map((s) => s.at + .1), ...(F.weather ?? []).map((w) => w.at + .1))));
