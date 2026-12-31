// Makes a clip from a template and somebody's own words. A template is a chain of moments ("beats"). Each has its own acting, camera, light and sound,
// with times counted from its own start. A beat gets longer when its words need it, and still plays when it has no words.
import fs from 'node:fs'; import path from 'node:path';
import { CLIP, faults } from './files.mjs'; import { PEOPLE } from './poses.js'; import { KINDS } from './things.js'; import { talk } from '../studio/pieces.mjs'; import { Refused } from '../studio/hand.mjs'; import { folderName } from '../studio/create.mjs';
const r2 = (v) => Math.round(v * 100) / 100, short = (s, most) => typeof s === 'string' && !!s.trim() && s.length <= most, obj = (v) => !!v && typeof v === 'object' && !Array.isArray(v), stat = (p) => { try { return fs.lstatSync(p); } catch { return null; } };
const PER_BEAT = ['acting', 'camera', 'effects', 'sounds'], MOST = 40;

// Puts the beats one after the other. "words" holds the text for each beat that has any.
export function stitch(T, title, words = {}, more = [], thing) {
  const C = { title, ...(T.about && { about: T.about }), length: 0, shape: T.shape, style: T.style, place: T.place, ...(T.night && { night: true }), people: T.people, lines: [], acting: [], things: structuredClone(T.things ?? []), effects: [], tags: [], camera: [], sounds: [] }; let t = 0;
  if (thing) for (const o of C.things) if (o.id === 'it') o.kind = thing;
  for (const [i, b] of [...T.beats, ...more].entries()) { const text = (b.text ?? words[i])?.trim(), at = (r) => ({ ...r, at: r2(t + r.at) }), say = b.say ?? .4; for (const k of PER_BEAT) C[k].push(...(b[k] ?? []).map(at)); if (b.tag) C.tags.push({ at: r2(t + .1), text: b.tag });
    for (const [id, moves] of Object.entries(b.moves ?? {})) { const o = C.things.find((x) => x.id === id); (o.moves ??= []).push(...moves.map(at)); }
    if (text) C.lines.push({ at: r2(t + say), who: b.who, text }); t = r2(t + Math.max(b.seconds, text ? say + talk(text) + .7 : 0)); }
  C.length = Math.max(3, Math.ceil(t * 10) / 10); for (const k of ['tags', 'effects', 'things']) if (!C[k].length) delete C[k]; return C; }

// The templates a project offers, for the New film window. One with a mistake in it is left out.
export function readTemplates(project) {
  const top = path.join(project, '_templates'), dir = path.join(top, 'stories'); if (!stat(top)?.isDirectory() || !stat(dir)?.isDirectory()) return [];
  return fs.readdirSync(dir).filter((f) => /^[a-z0-9-]+\.json$/.test(f)).sort().slice(0, 20).flatMap((f) => { const p = path.join(dir, f), s = stat(p); if (!s?.isFile() || s.size > 100000) return []; try {
    const T = JSON.parse(fs.readFileSync(p, 'utf8')); if (!short(T.name, 40) || !short(T.about, 200) || !Array.isArray(T.beats) || !T.beats.length || T.beats.length > MOST || !T.beats.every((b) => obj(b) && b.seconds > 0 && b.seconds <= 20 && (b.part === undefined || (short(b.part, 40) && short(b.hint, 120) && Object.hasOwn(T.people, b.who))))) return [];
    const swap = T.swap ?? []; if (!Array.isArray(swap) || !swap.every((k) => Object.hasOwn(KINDS, k) && !KINDS[k].stands)) return [];
    if (faults(stitch(T, 'x', Object.fromEntries(T.beats.map((b, i) => [i, b.part ? b.hint : undefined])))).length) return []; return [{ id: f.slice(0, -5), T, swap }]; } catch { return []; } }); }
export const forPage = ({ id, T, swap }) => ({ id, name: T.name, about: T.about, style: T.style, people: Object.keys(T.people), swap, lines: T.beats.flatMap((b, beat) => (b.part ? [{ who: b.who, part: b.part, hint: b.hint, beat }] : [])) });

// A line that belongs to no template: the camera goes to whoever talks, and the others look at them.
const plain = (people, who, text, first) => ({ who, text, seconds: 1.6, say: first ? .8 : .35, camera: [first ? { at: 0, on: people, see: 'whole' } : { at: 0, on: who, see: 'half' }], acting: people.map((p) => ({ at: 0, who: p, feel: 'calm', look: p === who ? people.find((x) => x !== who) ?? 'ahead' : who })) });

export function createClip(project, { title, lines, shape, thing } = {}) {
  const clean = (s) => typeof s === 'string' && !/[\u0000-\u001f\u007f\u2028\u2029]/.test(s); if (!clean(title) || !title.trim() || title.trim().length > 80) throw new Refused('A clip needs a title of 1 to 80 letters.');
  if (!Array.isArray(lines) || lines.length > MOST || !lines.every((l) => l && typeof l.who === 'string' && clean(l.text) && l.text.trim().length <= 200)) throw new Refused(`A clip can have up to ${MOST} lines, each with 1 to 200 letters.`); const said = lines.filter((l) => l.text.trim()); if (!said.length) throw new Refused('Write at least one line first.');
  let T, words = {}, more = [];
  if (shape) { const found = readTemplates(project).find((x) => x.id === shape); if (!found) throw new Refused('That template isn\'t there any more.'); T = found.T; if (thing !== undefined && !found.swap.includes(thing)) throw new Refused('That thing doesn\'t fit this template.'); const all = Object.keys(T.people);
    for (const l of said) { if (!all.includes(l.who)) throw new Refused(`${l.who} isn't in this template.`); const b = T.beats[l.beat]; if (b?.part && words[l.beat] === undefined && b.who === l.who) words[l.beat] = l.text; else more.push(plain(all, l.who, l.text)); } }
  else { const who = [...new Set(said.map((l) => l.who))]; if (!who.every((w) => Object.hasOwn(PEOPLE, w))) throw new Refused('Someone in these lines isn\'t in this project.'); T = { shape: 'tall', style: 'ink', place: 'room', people: Object.fromEntries(who.map((w, i) => [w, { x: 960 + (i - (who.length - 1) / 2) * 260 }])), beats: [] }; more = said.map((l, i) => plain(who, l.who, l.text, !i)); }
  const C = stitch(T, title.trim(), words, more, thing); if (C.length > 60) throw new Refused(`That would be ${Math.round(C.length)} seconds long, and a clip can be 60. Use fewer or shorter lines.`); const bad = faults(C); if (bad.length) throw new Refused(bad[0]);
  const clips = path.join(project, 'clips'), making = path.join(clips, `.new-${process.pid}-${Date.now()}`);
  try { fs.mkdirSync(making); fs.writeFileSync(path.join(making, CLIP), write(C)); const name = folderName(title); for (let n = 1; ; n++) { const to = n === 1 ? name : `${name}-${n}`; if (stat(path.join(clips, to))) continue; fs.renameSync(making, path.join(clips, to)); return to; } }
  catch (e) { fs.rmSync(making, { recursive: true, force: true }); if (['ENOSPC', 'EACCES', 'EPERM', 'EROFS'].includes(e.code)) throw new Refused(e.code === 'ENOSPC' ? 'The disk is full.' : 'This computer refused permission to write in the project folder.'); throw e; } }
// One row on each line, so a person or an AI can read it.
export const write = (C) => '{\n' + Object.entries(C).map(([k, v]) => `  ${JSON.stringify(k)}: ${Array.isArray(v) && v.length ? '[\n' + v.map((r) => '    ' + JSON.stringify(r)).join(',\n') + '\n  ]' : JSON.stringify(v)}`).join(',\n') + '\n}\n';
