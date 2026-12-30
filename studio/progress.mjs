// What a film still needs, worked out from its files. The page and the server share it.
const count = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;

export const nice = (name) => name.replace(/[-_]/g, ' ').replace(/(^| )[a-z]/g, (c) => c.toUpperCase());

// `video` is null (none made), 'old' (the film changed after it was made) or 'new'.
export function steps({ film, check, watched }, video) {
  if (!film) return [];
  const silent = film.lines.filter((l) => l.mute).length;
  const wrong = check.bad.filter((x) => !x.includes('Run voices again')).length; // silent lines are counted in Story
  const step = (id, name, done, todo) => ({ id, name, done, todo: done ? null : todo });
  return [
    step('story', 'Story', film.lines.length > 0 && !silent, silent ? `Record ${count(silent, 'silent line')}` : 'Write the story'),
    step('acting', 'Acting', film.acts.length > 0, 'Add feelings'),
    step('camera', 'Camera', film.shots.length > 0, 'Add shots'),
    step('review', 'Review', watched && !wrong, wrong ? `Fix ${count(wrong, 'mistake')}` : 'Watch it to the end'),
    step('video', 'Video', video === 'new', video === 'old' ? 'Make the video again' : 'Make the video'),
  ];
}

// The one thing to do now, or null when the film is finished.
export const next = ({ trouble }, all) => (trouble ? 'Fix a file' : all.find((s) => !s.done)?.todo ?? null);
