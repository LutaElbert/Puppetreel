// What a film still needs, worked out from its files. It must never claim something that didn't happen.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { steps, next, nice } from '../progress.mjs'; import { copy, write, read } from './helpers.mjs'; import { startServer } from '../server.mjs'; import { STORY } from '../files.mjs';

const view = (more = {}, film = {}) => ({ trouble: null, watched: false, check: { bad: [], hint: [] }, film: { lines: [{ id: 'l1', text: 'Hello' }], acts: [{ id: 'a1' }], shots: [{ id: 's1' }], ...film }, ...more });
const todo = (v, video) => next(v, steps(v, video));

test('the steps come in the order the work is done', () => { assert.deepEqual(steps(view(), null).map((s) => s.name), ['Story', 'Acting', 'Camera', 'Review', 'Video']); });
test('the first thing that is missing comes next', () => {
  assert.equal(todo(view({}, { lines: [] })), 'Write the story');
  assert.equal(todo(view({}, { lines: [{ id: 'l1', mute: 1 }, { id: 'l2' }] })), 'Record 1 silent line');
  assert.equal(todo(view({}, { lines: [{ id: 'l1', mute: 1 }, { id: 'l2', mute: 1 }] })), 'Record 2 silent lines');
  assert.equal(todo(view({}, { acts: [] })), 'Add feelings');
  assert.equal(todo(view({}, { shots: [] })), 'Add shots');
  assert.equal(todo(view()), 'Watch it to the end');
  assert.equal(todo(view({ watched: true })), 'Make the video');
  assert.equal(todo(view({ watched: true }), 'old'), 'Make the video again');
  assert.equal(todo(view({ watched: true }), 'new'), null);
});
test('a mistake in the film comes before watching, and a silent line is not counted twice', () => {
  assert.equal(todo(view({ watched: true, check: { bad: ['l1 is still talking when l2 starts at 3.'], hint: [] } }), 'new'), 'Fix 1 mistake');
  assert.equal(todo(view({ watched: true, check: { bad: ['l1: the recording does not match story.md. Run voices again.'], hint: [] } }), 'new'), null);
});
test('a file that can\'t be used comes before everything', () => { assert.equal(todo(view({ trouble: { files: ['acting.json'], why: ['x'] } })), 'Fix a file'); assert.deepEqual(steps({ film: null, trouble: null }, null), []); });
test('folder names read like titles', () => { assert.equal(nice('in-this-town'), 'In This Town'); });

test('the server tells each film\'s steps and when it changed, and an old video is not called finished', async (t) => {
  const c = copy(t), S = await startServer({ folder: c.projects, port: 0 }); t.after(() => S.close());
  const get = async () => (await (await fetch(`http://localhost:${S.port}/api/projects`)).json()).projects[0].films.find((f) => f.name === 'the-voicemail'), video = async () => (await get()).steps.find((s) => s.name === 'Video');
  const f = await get(); assert.equal(f.next, 'Watch it to the end'); assert.ok(Math.abs(f.changed - Date.now()) < 6e5); assert.equal((await video()).done, false);
  const mp4 = c.dir('the-voicemail') + '/film.mp4', story = c.dir('the-voicemail') + '/' + STORY; write(mp4, 'x'); fs.utimesSync(mp4, new Date(Date.now() + 5000), new Date(Date.now() + 5000)); assert.equal((await video()).done, true);
  write(story, read(story)); fs.utimesSync(story, new Date(Date.now() + 9000), new Date(Date.now() + 9000)); assert.deepEqual([(await video()).done, (await video()).todo], [false, 'Make the video again']);
  const one = await (await fetch(`http://localhost:${S.port}/api/confession-stories/films/the-voicemail`)).json(); assert.equal(one.steps.length, 5);
});
