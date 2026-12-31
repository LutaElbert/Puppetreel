// The story shapes a project offers: its parts in order, with a hint for each. They are files in _templates/stories, and the skills read the same ones.
import fs from 'node:fs'; import path from 'node:path';
const kind = (p) => { try { return fs.lstatSync(p); } catch { return null; } }, short = (s, most) => typeof s === 'string' && !!s.trim() && s.length <= most;
// A shape with a mistake in it is left out, so one bad file never stops the page.
export function readShapes(project, cast) {
  const top = path.join(project, '_templates'), dir = path.join(top, 'stories'); if (!kind(top)?.isDirectory() || !kind(dir)?.isDirectory()) return [];
  let files; try { files = fs.readdirSync(dir).filter((f) => /^[a-z0-9-]+\.json$/.test(f)).sort().slice(0, 20); } catch { return []; }
  return files.flatMap((f) => { const p = path.join(dir, f), s = kind(p); if (!s?.isFile() || s.size > 50000) return []; try {
    const { name, about, lines } = JSON.parse(fs.readFileSync(p, 'utf8')); if (!short(name, 40) || !short(about, 200) || !Array.isArray(lines) || !lines.length || lines.length > 60) return [];
    if (!lines.every((l) => l && typeof l.who === 'string' && Object.hasOwn(cast, l.who) && short(l.part, 40) && short(l.hint, 120))) return [];
    return [{ id: f.slice(0, -5), name, about, lines: lines.map(({ who, part, hint }) => ({ who, part, hint })) }];
  } catch { return []; } });
}
