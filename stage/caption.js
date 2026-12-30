// Which words of a line are on screen at one moment. The studio and the video share it, so the preview never lies.
const word = (l) => { let k = 0; return l.text.split(' ').map((w) => { const a = [k / l.text.length * l.d, w]; k += w.length + 1; return a; }); };

export function captionParts(l, one) {
  if (l.captions) return l.captions;
  if (one) return word(l); // no recording says when each word is spoken, so it's estimated
  if (l.text.length < 34) return [[0, l.text]];
  const parts = [];
  for (const x of l.text.match(/[^.?!]+[.?!]*\s*/g) ?? [l.text]) {
    if (parts.length && (parts.at(-1).length < 12 || x.trim().length < 8)) parts[parts.length - 1] += x; else parts.push(x);
  }
  let n = 0;
  return parts.map((x) => { const a = [n / l.text.length * l.d, x.trim()]; n += x.length; return a; });
}

export function caption(film, t) {
  const line = film.lines.find((x) => t >= x.at - .05 && t < x.at + x.d + .45);
  if (!line) return null;
  const parts = captionParts(line, film.words), early = film.words ? .03 : .06;
  return { line, text: (parts.findLast((p) => t >= line.at + p[0] - early) ?? parts[0])[1] };
}
