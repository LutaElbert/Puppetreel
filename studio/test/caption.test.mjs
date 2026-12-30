// The words on screen. The studio and the video both use this, so they always agree.
import test from 'node:test'; import assert from 'node:assert/strict';
import { caption } from '../../stage/caption.js';
const film = (l, words) => ({ words, lines: [{ id: 'l1', at: 2, d: 3, text: 'Hello there, you.', ...l }] });

test('a line shows from just before it starts until just after it ends', () => {
  const F = film(); assert.equal(caption(F, 1.9), null); assert.equal(caption(F, 1.96).text, 'Hello there, you.'); assert.equal(caption(F, 5.4).text, 'Hello there, you.'); assert.equal(caption(F, 5.5), null);
});
test('a long line is split at its sentences', () => {
  const F = film({ text: 'I waited for you all night. You never called me back.' }); assert.equal(caption(F, 2).text, 'I waited for you all night.'); assert.equal(caption(F, 4.9).text, 'You never called me back.');
});
test('one word at a time also works for a line that was never recorded', () => {
  const F = film({ text: 'one two three' }, 'one'); assert.equal(caption(F, 1.96).text, 'one'); assert.equal(caption(F, 3.4).text, 'two'); assert.equal(caption(F, 4.9).text, 'three');
});
test('recorded word times win over estimates', () => { assert.equal(caption(film({ text: 'one two', captions: [[0, 'one'], [2.5, 'two']] }, 'one'), 4.4).text, 'one'); });
