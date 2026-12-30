// Tests never touch the real projects: each one gets its own copy.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
export const REPO = fileURLToPath(new URL('../..', import.meta.url)).replace(/\/$/, ''), FILMS = ['the-voicemail', 'the-empty-chair'];
export const golden = (film) => JSON.parse(fs.readFileSync(`${REPO}/studio/test/golden/${film}.json`, 'utf8'));
// Only the project a test is about is copied, so a new project never changes what the others count.
export function copy(t, also) {
  const root = fs.realpathSync(fs.mkdtempSync(os.tmpdir() + '/puppetreel-')), project = root + '/projects/confession-stories';
  for (const p of ['confession-stories', ...(also ? [also] : [])]) fs.cpSync(`${REPO}/projects/${p}`, `${root}/projects/${p}`, { recursive: true, filter: (f) => !/film\.mp4$|look\.jpg$|local\.mine\.json$|\/\.studio(\/|$)/.test(f) });
  const local = project + '/_tools/local.json', L = JSON.parse(fs.readFileSync(local, 'utf8')); L.studio = REPO + '/studio'; fs.writeFileSync(local, JSON.stringify(L));
  t?.after(() => fs.rmSync(root, { recursive: true, force: true }));
  return { root, projects: root + '/projects', project, dir: (film) => `${project}/films/${film}` };
}
export const read = (f) => fs.readFileSync(f, 'utf8'), write = (f, s) => fs.writeFileSync(f, s), json = (f) => JSON.parse(read(f));
export const edit = (f, a, b) => { const s = read(f); if (s.split(a).length !== 2) throw Error(`expected one "${a}" in ${path.basename(f)}`); write(f, s.replace(a, () => b)); };
