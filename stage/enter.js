// How one shot turns into the next. Worked out from the time alone, so jumping to a moment looks the same as playing up to it.
// before, after: how many seconds it takes on each side of the cut. sound: what goes with it, how loud, and where its peak is, so the peak lands on the cut.
export const ENTERS = {
  whip: { name: 'Whip across', before: .15, after: .22, sound: ['whoosh', .55, .27] },
  punch: { name: 'Zoom in', before: .13, after: .24, sound: ['swish', .5, .09] },
  shake: { name: 'Shake', before: 0, after: .6, sound: ['impact', .4, .02] },
  flash: { name: 'Flash', before: .04, after: .4, sound: ['reverse', .45, .88] },
  dark: { name: 'Through black', before: .3, after: .4, sound: ['drop', .5, .02] },
};
const { sin, exp, min, max } = Math;
export function enterAt(S, t) {
  const out = { turn: 0, zoom: 1, x: 0, y: 0, white: 0, black: 0 }, i = S.shots.findLastIndex((s) => t >= s.at - 1e-3), now = S.shots[i], next = S.shots[i + 1];
  // u runs from 0 at the edge of the move to 1 at the cut.
  const add = (kind, u, after, side, gone) => { const k = max(0, min(1, u)); if (kind === 'whip') out.turn = (after ? -1 : 1) * side * .85 * k ** 2.6; else if (kind === 'punch') out.zoom = after ? 1 + .32 * k ** 3 : 1 - .28 * k ** 2; else if (kind === 'flash') out.white = .8 * k ** 1.6; else if (kind === 'dark') out.black = k; else if (kind === 'shake' && after) { const d = exp(-gone * 7) * .055 * k ** .3; out.x = sin(gone * 71) * d * .7; out.y = sin(gone * 88 + .6) * d; } };
  const side = (a, b) => (a && b && b.p[0] < a.p[0] ? -1 : 1);
  if (now && ENTERS[now.enter]) { const e = ENTERS[now.enter], gone = max(0, t - now.at); if (gone < e.after) add(now.enter, 1 - gone / e.after, true, side(S.shots[i - 1], now), gone); }
  if (next && ENTERS[next.enter]) { const e = ENTERS[next.enter], left = next.at - t; if (left < e.before) add(next.enter, 1 - left / e.before, false, side(now, next), 0); }
  return out;
}
