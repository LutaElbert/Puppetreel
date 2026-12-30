// Ticket 6: a film as plain files, where every line, feeling and shot keeps its ID.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { copy, edit, golden, json, read, write, FILMS } from './helpers.mjs'; import { readFilm, forStage, forMix, writeTexts } from '../files.mjs';
const bare = (rows) => rows.map(({ id, ...r }) => r);
for (const f of FILMS) test(`${f}: the new files hold the same film as before`, (t) => {
  const got = readFilm(copy(t).dir(f)), was = golden(f); assert.deepEqual(got.broken, []);
  const F = forStage(got); assert.deepEqual({ ...F, acts: bare(F.acts), shots: bare(F.shots) }, { ...was.film, acts: [...was.film.acts].sort((a, b) => a.at - b.at) }); assert.deepEqual(forMix(got), was.mix);
});
for (const f of FILMS) test(`${f}: every line, feeling and shot has its own ID`, (t) => { const { film } = readFilm(copy(t).dir(f)); const ids = [...film.lines, ...film.acts, ...film.shots].map((r) => r.id); assert.ok(ids.every(Boolean)); assert.equal(new Set(ids).size, ids.length); });
for (const f of FILMS) test(`${f}: reading and writing back changes nothing`, (t) => { const got = readFilm(copy(t).dir(f)); assert.deepEqual(writeTexts(got.texts, got.film), got.texts); });
test('spoken words live in story.md only', (t) => { const c = copy(t); for (const f of FILMS) { const { film } = readFilm(c.dir(f)), others = fs.readdirSync(c.dir(f), { recursive: true }).filter((x) => /\.json$/.test(x)); assert.ok(others.length >= 4);
  for (const x of others) for (const l of film.lines) for (const part of l.text.split(/(?<=[.?!])\s+/)) if (part.length > 4) assert.ok(!read(`${c.dir(f)}/${x}`).includes(part), `"${part}" is also in ${x}`); } });
