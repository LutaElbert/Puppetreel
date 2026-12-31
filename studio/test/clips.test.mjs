// Flat clips in the studio: the templates, starting one, and what the page is told.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { copy, read, write, json } from './helpers.mjs';
import { createClip, readTemplates, forPage } from '../../flat/create.mjs'; import { readClip, check, CLIP } from '../../flat/files.mjs'; import { startServer } from '../server.mjs'; import { Refused } from '../hand.mjs';
const at = (t) => { const c = copy(t, 'flat-clips'); return { ...c, flat: c.projects + '/flat-clips' }; }, lines = (s, f) => s.lines.map((l) => ({ who: l.who, beat: l.beat, text: f(l) }));
const good = (p, name) => { const { clip, broken } = readClip(`${p}/clips/${name}`); assert.deepEqual(broken, []); assert.deepEqual(check(clip).bad, []); return clip; };

test('both flat styles have a template, and it makes a good clip with all, few or long words', (t) => {
  const { flat } = at(t), all = readTemplates(flat).map(forPage); assert.deepEqual(all.map((s) => [s.id, s.style]), [['small-disaster', 'ink'], ['the-other-side', 'paper']]);
  for (const s of all) { const full = good(flat, createClip(flat, { title: s.name, shape: s.id, lines: lines(s, (l) => l.hint) })), one = good(flat, createClip(flat, { title: s.name, shape: s.id, lines: lines(s, (l) => l.hint).slice(0, 1) })), long = good(flat, createClip(flat, { title: s.name, shape: s.id, lines: lines(s, () => 'This is a rather longer thing to say than that.') }));
    assert.equal(full.lines.length, s.lines.length); assert.equal(one.lines.length, 1); assert.equal(one.acting.length, full.acting.length, 'a moment without words still plays'); assert.ok(long.length > full.length);
    for (const c of [full, long]) c.lines.forEach((l, i) => { const next = c.lines[i + 1]; assert.ok(!next || next.at >= l.at + l.d, 'nobody talks over somebody else'); }); } });

test('the thing can be swapped, and extra lines go at the end', (t) => {
  const { flat } = at(t), [s] = readTemplates(flat).map(forPage), c = good(flat, createClip(flat, { title: 'Plant', shape: s.id, thing: 'plant', lines: [...lines(s, (l) => l.hint), { who: 'bo', text: 'And one more thing.' }] })); assert.equal(c.things[0].kind, 'plant'); assert.equal(c.lines.at(-1).text, 'And one more thing.');
  assert.throws(() => createClip(flat, { title: 'x', shape: s.id, thing: 'balloon', lines: lines(s, (l) => l.hint) }), Refused); assert.equal(readTemplates(flat)[0].T.things[0].kind, 'cake', 'the template stays as it was'); });

test('a blank clip works for anyone, and a bad one leaves nothing behind', (t) => {
  const { flat } = at(t), before = fs.readdirSync(flat + '/clips').length; for (const who of [['tim'], ['tim', 'nan'], ['bo', 'kit', 'nan', 'tim']]) good(flat, createClip(flat, { title: 'Blank', lines: who.map((w) => ({ who: w, text: 'Hello there.' })) }));
  const hi = [{ who: 'bo', text: 'Hi.' }]; for (const bad of [{}, { title: '', lines: hi }, { title: 'x', lines: [] }, { title: 'x', lines: [{ who: 'bo', text: ' ' }] }, { title: 'x', lines: [null] }, { title: 'x', lines: [{ who: 'ghost', text: 'x' }] }, { title: 'x', lines: [{ who: 'constructor', text: 'x' }] }, { title: 'x', lines: hi, shape: '../../x' }, { title: 'x', lines: [{ who: 'nan', text: 'x' }], shape: 'small-disaster' }, { title: 'x', lines: Array(40).fill({ who: 'bo', text: 'word '.repeat(30).trim() }) }]) assert.throws(() => createClip(flat, bad), Refused, JSON.stringify(bad).slice(0, 80));
  assert.equal(fs.readdirSync(flat + '/clips').length, before + 3); });

test('a template with a mistake is left out, and a shortcut is not followed', (t) => {
  const c = at(t), dir = c.flat + '/_templates/stories', T = json(dir + '/small-disaster.json'), put = (f, x) => write(`${dir}/${f}.json`, typeof x === 'string' ? x : JSON.stringify(x));
  put('a', '{'); put('b', 'null'); put('c', { ...T, name: '' }); put('d', { ...T, beats: [] }); put('e', { ...T, beats: [null] }); put('f', { ...T, swap: ['door'] }); put('g', { ...T, beats: [{ seconds: 2, moves: { ghost: [] } }] }); put('h', { ...T, place: 'moon' }); put('i', { ...T, people: null }); assert.deepEqual(readTemplates(c.flat).map((s) => s.id), ['small-disaster', 'the-other-side']);
  fs.renameSync(dir, c.root + '/moved'); fs.symlinkSync(c.root + '/moved', dir); assert.deepEqual(readTemplates(c.flat), []); });

test('the studio lists clips, starts one, plays its voices, and follows its file', async (t) => {
  const c = at(t), S = await startServer({ folder: c.projects, port: 0 }); t.after(() => S.close()); const own = `http://localhost:${S.port}`, api = own + '/api/flat-clips/clips', post = (u, b, from = own) => fetch(u, { method: 'POST', headers: { 'content-type': 'application/json', origin: from }, body: JSON.stringify(b) });
  const { projects } = await (await fetch(own + '/api/projects')).json(), p = projects.find((x) => x.name === 'flat-clips'); assert.equal(p.flat, true); assert.equal(projects.find((x) => x.name === 'confession-stories').flat, false); assert.deepEqual(p.films.map((f) => f.title), ["Don't Let Go", 'The Card House', 'The Porch Light']); assert.equal(p.shapes.length, 2);
  const r = await post(api, { title: 'New One', lines: [{ who: 'bo', text: 'Hi.' }] }); assert.equal(r.status, 200); assert.deepEqual(await r.json(), { film: 'new-one' }); const get = async () => (await fetch(api + '/new-one')).json(), v = await get(); assert.equal(v.next, 'Record 1 silent line'); assert.equal(v.clip.lines[0].text, 'Hi.');
  assert.equal((await post(api, { title: '' })).ok, false); assert.equal((await post(api, { title: 'Evil', lines: [{ who: 'bo', text: 'Hi.' }] }, 'http://evil.example')).ok, false); assert.ok(!fs.existsSync(c.flat + '/clips/evil'));
  const wav = await fetch(api + '/the-card-house/voices/line1.wav'); assert.equal(wav.status, 200); assert.equal(wav.headers.get('content-type'), 'audio/wav'); for (const bad of ['/ghost', '/the-card-house/voices/voices.json', '/the-card-house/voices/..%2Fclip.json', '/..%2F_shared']) assert.equal((await fetch(api + bad)).ok, false, bad);
  const f = `${c.flat}/clips/new-one/${CLIP}`; write(f, read(f).replace('Hi.', 'Hello.')); assert.equal((await get()).clip.lines[0].text, 'Hello.'); write(f, '{'); const w = await get(); assert.equal(w.clip, null); assert.equal(w.next, 'Fix a file'); assert.equal((await post(api + '/new-one/export', {})).status, 409);
  fs.rmSync(f); fs.symlinkSync(c.flat + '/clips/the-card-house/' + CLIP, f); assert.equal((await fetch(api + '/new-one')).ok, false, 'a shortcut is not followed'); });
