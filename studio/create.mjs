// Makes a new film from a title and who says what. It starts with sensible timing, calm faces and a camera that follows whoever talks.
// It is built in a hidden folder and moved into place in one go, so a failed try never leaves half a film.
import fs from 'node:fs'; import path from 'node:path';
import { STORY, LINES, ACTING, CAMERA, STEP_FILES, fillIds, fromTexts } from './files.mjs'; import { Refused } from './hand.mjs'; import { VIEWS, LEAST, TAIL, talk, round1, makeShot } from './pieces.mjs';

const r2 = (v) => Math.round(v * 100) / 100, isDir = (p) => { try { return fs.lstatSync(p).isDirectory(); } catch { return false; } }, there = (p) => { try { fs.lstatSync(p); return true; } catch { return false; } };
const KITCHEN = { length: 36, rain: true, phone: ['Dad', 'Voicemail  0:14'], light: { lamp: 1, key: .42 }, actors: { mara: { on: 1, x: -.74, z: .15 }, leo: { on: 1, x: .74, z: .15 } }, shots: [] };
const PLAIN_STORY = '# {Title}\n\n## Script\n', MOST = 60;
const rows = (list) => '[\n' + list.map((r) => '  ' + JSON.stringify(r)).join(',\n') + '\n]\n';
export const folderName = (title) => title.normalize('NFKD').replace(/[\u0300-\u036f'’]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '') || 'film';

// The first try at directing. Everything in it can be changed by hand afterwards.
function direct(base, lines) {
  let t = 1.2; const timed = lines.map((l) => { const at = round1(t); t = at + talk(l.text) + .9; return { ...l, at }; });
  // In the town they start far apart, so Leo starts next to Mara: a talk needs both of them.
  const town = base.place === 'town', { x, z } = base.actors.mara, acting = ['mara', 'leo'].map((who) => ({ who, at: 0, mood: 'calm', look: 'other', hands: town && base.rain !== false ? 'umbrella' : 'rest', ...(town && (who === 'mara' ? { x, z } : { x: r2(x + (x > 0 ? -1.6 : 1.6)), z })) }));
  const F = { ...base, acts: acting, length: Math.max(5, Math.ceil(t - .9 + TAIL)) }, shots = [makeShot(F, 'both', 0)]; let on = null;
  for (const l of timed) { const at = round1(l.at - .3); if (!Object.hasOwn(VIEWS, l.who) || l.who === on || at - shots.at(-1).at < LEAST.shots(F)) continue; shots.push(makeShot(F, l.who, at)); on = l.who; }
  return { timed, camera: { ...base, length: F.length, shots: shots.map(({ id, ...s }) => s) }, acting };
}

export function createFilm(project, { title, lines } = {}) {
  const clean = (s) => typeof s === 'string' && !/[\u0000-\u001f\u007f\u2028\u2029]/.test(s);
  if (!clean(title) || !title.trim() || title.trim().length > 80) throw new Refused('A film needs a title of 1 to 80 letters.');
  if (!Array.isArray(lines) || !lines.length || lines.length > MOST) throw new Refused(`A film starts with 1 to ${MOST} lines.`);
  if (!lines.every((l) => l && typeof l.who === 'string' && clean(l.text) && l.text.trim() && l.text.trim().length <= 300)) throw new Refused('Every line needs someone to say it, and 1 to 300 letters.');
  const films = path.join(project, 'films'), blank = path.join(project, '_templates/film'), own = isDir(path.join(project, '_templates')) && isDir(blank);
  const from = (f, none) => { const p = path.join(blank, f); try { return own && isDir(path.dirname(p)) && fs.lstatSync(p).isFile() ? fs.readFileSync(p, 'utf8') : none; } catch { return none; } };
  let cast, base; try { cast = JSON.parse(fs.readFileSync(path.join(project, '_shared/cast.json'), 'utf8')); } catch { throw new Refused('_shared/cast.json can\'t be read, so nobody can speak yet.'); }
  try { base = JSON.parse(from(CAMERA, JSON.stringify(KITCHEN))); } catch { throw new Refused('The blank film in _templates/film has a typing mistake in camera.json.'); }
  if (!base?.actors?.mara || !base.actors.leo) throw new Refused('The blank film in _templates/film doesn\'t say where Mara and Leo stand.');

  const { timed, camera, acting } = direct(base, lines.map((l) => ({ who: l.who, text: l.text.trim() }))), story = from(STORY, PLAIN_STORY).split('\n'), script = story.findIndex((r) => /^## Script\s*$/.test(r));
  if (script < 0) throw new Refused('The blank film in _templates/film has no "## Script" part in story.md.');
  let end = story.findIndex((r, i) => i > script && /^## /.test(r)); if (end < 0) end = story.length;
  const words = [...story.slice(0, script + 1).map((r) => (/^# /.test(r) ? `# ${title.trim()}` : r)), ...timed.map((l) => `- ${l.who}: ${l.text}`), '', ...story.slice(end)].join('\n').trimEnd() + '\n';
  const { texts } = fillIds({ [STORY]: words, [LINES]: '[]\n', [ACTING]: rows(acting), [CAMERA]: JSON.stringify(camera) });
  const ids = [...texts[STORY].matchAll(/^- \[([^\]]+)\]/gm)].map((m) => m[1]); if (ids.length !== timed.length) throw new Refused('Those lines can\'t be written in story.md.');
  texts[LINES] = rows(timed.map((l, i) => ({ id: ids[i], at: l.at })));
  const { broken } = fromTexts(texts, cast); if (broken.length) throw new Refused(broken[0]);

  const making = path.join(films, `.new-${process.pid}-${Date.now()}`);
  try {
    fs.mkdirSync(making); if (own) fs.cpSync(blank, making, { recursive: true, filter: (p) => !fs.lstatSync(p).isSymbolicLink() });
    for (const f of STEP_FILES) { fs.mkdirSync(path.dirname(path.join(making, f)), { recursive: true }); fs.writeFileSync(path.join(making, f), texts[f]); }
    const name = folderName(title); for (let n = 1; ; n++) { const film = n === 1 ? name : `${name}-${n}`; if (there(path.join(films, film))) continue; fs.renameSync(making, path.join(films, film)); return film; }
  } catch (e) { fs.rmSync(making, { recursive: true, force: true }); if (['ENOSPC', 'EACCES', 'EPERM', 'EROFS'].includes(e.code)) throw new Refused(e.code === 'ENOSPC' ? 'The disk is full.' : 'This computer refused permission to write in the project folder.'); throw e; }
}
