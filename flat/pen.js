// A pen with one thick, round, black line. Everything flat is drawn with it.
export const INK = '#1B1620';
export function pen(g, w = 7) {
  const path = (d) => (typeof d === 'string' ? new Path2D(d) : d), P = {
    g, w,
    line(d, o = {}) { g.lineCap = o.cap ?? 'round'; g.lineJoin = 'round'; g.lineWidth = o.w ?? w; g.strokeStyle = o.ink ?? INK; g.stroke(path(d)); },
    shape(d, fill, o = {}) { const q = path(d); g.fillStyle = fill; g.fill(q); if (o.w !== 0) P.line(q, o); },
    round(x, y, rx, ry, fill, o) { const q = new Path2D(); q.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); P.shape(q, fill, o); },
    box(x, y, wide, tall, fill, o = {}) { const q = new Path2D(); q.roundRect(x, y, wide, tall, o.r ?? 6); P.shape(q, fill, o); },
    limb(d, wide, fill) { P.line(d, { w: wide + 2 * w }); P.line(d, { w: wide, ink: fill }); },
    at(x, y, turn, sx, sy, f) { g.save(); g.translate(x, y); if (turn) g.rotate(turn * Math.PI / 180); if (sx !== 1 || sy !== 1) g.scale(sx, sy); f(); g.restore(); },
  }; return P; }
