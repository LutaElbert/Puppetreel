// What a person can change by hand. The server and the page share this, so both make exactly the same change.
import { SOUNDS, soundName } from './mix.mjs'; import { ENTERS } from '../stage/enter.js'; import { VIEWS, makeShot, talk, TAIL } from './pieces.mjs';
export class Refused extends Error { constructor(m) { super(m); this.name = 'Refused'; } }
const ACTORS = ['mara', 'leo'], names = { mara: 'Mara', leo: 'Leo', dad: 'Dad', me: 'The narrator', mayor: 'The mayor' }, whose = (r) => (names[r.who] ?? r.who) + '\'s', isNum = (v) => typeof v === 'number' && Number.isFinite(v), r3 = (v) => Math.round(v * 1000) / 1000;
// Everything a person can change by hand: [what the history says, how it changes the film].
const number = (f) => (r, v) => { if (!isNum(v)) throw new Refused('That needs a number.'); f(r, r3(v)); }, text = (k) => (r, v) => { if (typeof v !== 'string') throw new Refused('That needs words.'); r[k] = v.trim(); }, moved = (id) => 'moved ' + names[id];
const HAND = { film: { length: [() => 'changed how long the film is', number((F, v) => { F.length = v; })] }, lines: { text: [(id, v, r) => `rewrote ${whose(r)} line`, text('text')], at: [(id, v, r) => `moved ${whose(r)} line in time`, number((r, v) => { r.at = v; })] }, acts: { mood: [(id, v, r) => `changed ${whose(r)} feeling`, text('mood')], look: [(id, v, r) => `changed where ${names[r.who]} looks`, text('look')], hands: [(id, v, r) => `changed what ${whose(r)} hands do`, text('hands')], at: [(id, v, r) => `moved ${whose(r)} feeling in time`, number((r, v) => { r.at = v; })] },
  shots: { enter: [(id, v, r) => `changed how the shot "${r.name}" starts`, (r, v) => { if (v === 'cut') delete r.enter; else if (typeof v === 'string' && Object.hasOwn(ENTERS, v)) r.enter = v; else throw new Refused('There is no such transition.'); }], at: [(id, v, r) => `changed when the shot "${r.name}" starts`, number((r, v) => { r.at = v; })], close: [(id, v, r) => `changed how close the camera is in "${r.name}"`, number((r, v) => { r.zoom = v; })], height: [(id, v, r) => `changed the camera height in "${r.name}"`, number((r, v) => { r.p[1] = v; })], side: [(id, v, r) => `moved the camera sideways in "${r.name}"`, number((r, v) => { r.p[0] = v; })] },
  sounds: { play: [(id, v) => `changed a sound to "${soundName(v)}"`, text('play')], at: [(id, v, r) => `moved the sound "${soundName(r.play)}" in time`, number((r, v) => { r.at = v; })], loud: [(id, v, r) => `changed how loud "${soundName(r.play)}" is`, number((r, v) => { r.loud = v; })], pan: [(id, v, r) => `moved the sound "${soundName(r.play)}" left or right`, number((r, v) => { r.pan = v; })] },
  actors: { x: [moved, number((r, v) => { r.x = v; })], z: [moved, number((r, v) => { r.z = v; })] }, set: { on: [(id, v) => (v ? 'started the rain' : 'stopped the rain'), (r, v) => { if (typeof v !== 'boolean') throw new Refused('Rain is on or off.'); r.rain = v ? 1 : 0; }] } };
const target = (F, row) => { const [a, id, more] = row.split('|'); if (more !== undefined || !id) return; if (a === 'film') return id === 'whole' ? F : undefined; if (a === 'set') return id === 'rain' ? F.set : undefined; if (a === 'actors') return ACTORS.includes(id) ? F.actors[id] : undefined; return ['lines', 'acts', 'shots', 'sounds'].includes(a) ? F[a]?.find((r) => r.id === id) : undefined; };

// Lines, feelings and shots that a person adds or takes out. [the first letter of its ID, what to call it, how to make it, why one can't go]
const said = (r) => `${names[r.who] ?? r.who}'s`, PIECES = {
  lines: ['l', (r) => `${said(r)} line`, (F, v, id) => { if (typeof v.text !== 'string' || !v.text.trim() || typeof v.who !== 'string') return; const text = v.text.trim(); if (v.at + talk(text) + TAIL > F.length) F.length = Math.ceil(v.at + talk(text) + TAIL); return { id, who: v.who, text, at: r3(v.at) }; }, (F) => F.lines.length < 2 && 'A film needs at least one line. Change this one instead.'],
  // A new feeling starts as the one before it, so nothing changes until the person picks another.
  acts: ['a', (r) => `${said(r)} feeling`, (F, v, id) => { if (!ACTORS.includes(v.who)) return; const was = F.acts.filter((x) => x.who === v.who && x.at <= v.at).sort((x, y) => y.at - x.at)[0] ?? { mood: 'calm', look: 'other', hands: 'rest' }; return { id, who: v.who, at: r3(v.at), mood: was.mood, look: was.look, hands: was.hands }; }, (F, r) => r.at === 0 && 'The first feeling can\'t be removed. Change it instead.'],
  shots: ['s', (r) => `the shot "${r.name}"`, (F, v, id) => (Object.hasOwn(VIEWS, v.view) ? makeShot(F, v.view, r3(v.at), id) : undefined), (F, r) => r.at === 0 && 'The first shot can\'t be removed. Change it instead.'],
};
// Whether someone is heard on the phone, or tells the story, comes from _shared/cast.json.
const marks = (r, cast) => { for (const k of ['phone', 'over']) if (cast?.[r.who]?.[k]) r[k] = 1; };

// Makes one change to a film. "op" is { row: 'lines|l3', field: 'text', value: '...' }. Returns what the history calls it.
export function change(F, op, cast) {
  if (!op || typeof op.row !== 'string' || typeof op.field !== 'string') throw new Refused('That change can\'t be read.'); const [a, id, more] = op.row.split('|');
  // Sounds are the one thing that can be added and removed. The page picks the ID, so both sides mean the same sound.
  if (a === 'sounds' && op.field === 'add') { const v = op.value; if (more !== undefined || !/^x[a-z0-9]{5,10}$/.test(id) || F.sounds?.some((s) => s.id === id) || !v || !SOUNDS.includes(v.play) || !isNum(v.at)) throw new Refused('That sound can\'t be added.'); (F.sounds ??= []).push({ id, at: r3(v.at), play: v.play }); return `added the sound "${soundName(v.play)}"`; }
  if (a === 'sounds' && op.field === 'remove') { const s = target(F, op.row); if (!s) throw new Refused('That sound isn\'t in this film any more.'); F.sounds = F.sounds.filter((x) => x !== s); return `removed the sound "${soundName(s.play)}"`; }
  if (Object.hasOwn(PIECES, a) && (op.field === 'add' || op.field === 'remove')) {
    const [letter, call, make, stay] = PIECES[a], old = F[a].find((r) => r.id === id);
    if (op.field === 'remove') { if (!old || more !== undefined) throw new Refused('That isn\'t in this film any more.'); const why = stay(F, old); if (why) throw new Refused(why); F[a] = F[a].filter((r) => r !== old); return 'removed ' + call(old); }
    const row = !old && more === undefined && new RegExp(`^${letter}[a-z0-9]{5,10}$`).test(id) && op.value && isNum(op.value.at) && make(F, op.value, id); if (!row) throw new Refused('That can\'t be added.');
    if (a === 'lines') marks(row, cast); F[a].push(row); F[a].sort((x, y) => x.at - y.at); return 'added ' + call(row);
  }
  const hand = Object.hasOwn(HAND, a) && Object.hasOwn(HAND[a], op.field) && HAND[a][op.field], row = hand && target(F, op.row);
  if (!row) throw new Refused('There is no such thing to change in this film.'); const [label, make] = hand; make(row, op.value); return typeof label === 'function' ? label(id, op.value, row) : label; }
