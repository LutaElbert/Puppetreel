// Flat clips in the studio: it lists them, plays them, starts new ones and makes their videos. Changing one by hand isn't built yet, so nothing here writes to a clip that exists.
import fs from 'node:fs'; import path from 'node:path'; import { readClip, check, CLIP, HEARD, VOICES } from '../flat/files.mjs'; import { nice, next } from './progress.mjs';
const time = (p) => { try { return fs.lstatSync(p).mtimeMs; } catch { return 0; } }, link = (p) => { try { return fs.lstatSync(p).isSymbolicLink(); } catch { return false; } }, count = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;
export const clipChanged = (dir) => Math.max(time(path.join(dir, CLIP)), time(path.join(dir, HEARD)));
// Everything the page needs to know about one clip. "video" is null, 'old' or 'new'.
export function clipView(dir, video) {
  const name = path.basename(dir), odd = [CLIP, VOICES].find((f) => link(path.join(dir, f))), { clip, broken } = odd ? { clip: null, broken: [`${odd} is a shortcut to somewhere else, so it isn't used.`] } : readClip(dir), trouble = clip ? null : { files: [CLIP], why: broken }; if (!clip) return { name, flat: true, title: nice(name), clip: null, trouble, check: { bad: [], hint: [] }, steps: [], next: next({ trouble }, []) };
  const { bad, hint } = check(clip), silent = clip.lines.filter((l) => l.mute).length, step = (id, label, done, todo) => ({ id, name: label, done, todo: done ? null : todo });
  const steps = [step('story', 'Story', !silent, `Record ${count(silent, 'silent line')}`), step('acting', 'Movement', !bad.length, `Fix ${count(bad.length, 'mistake')}`), step('video', 'Video', video === 'new', video === 'old' ? 'Make the video again' : 'Make the video')];
  return { name, flat: true, title: clip.title, clip, trouble, check: { bad, hint: hint.filter((x) => !x.includes('has no voice yet')) }, steps, next: next({ trouble }, steps) }; }
