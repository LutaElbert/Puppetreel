// What Home and Project share: the sidebar, the list of projects, and a card for each film.
import { useEffect, useState } from 'preact/hooks';
import { api, listen } from './api.js';
import { pictures } from './stage-view.js';
import { useLook, plural, link, linkTo } from './parts.jsx';
import { clipPicture } from './clip-view.js';

const STOPPED = 'The studio has stopped. Start it again with "npm start".';

// The last list is kept, so the sidebar never goes empty while the next page asks for it again.
let last;
export function useProjects() {
  const [projects, setProjects] = useState(last), [error, setError] = useState();
  useEffect(() => {
    const load = () => api.projects().then((d) => { last = d.projects; setProjects(last); setError(null); }, (e) => setError(e.message));
    load();
    return listen(load, load, () => setError(STOPPED), (e) => { if (e.job?.state !== 'making') load(); });
  }, []);
  return { projects, error, setError };
}

export function Shell({ projects, at, error, children }) {
  const look = useLook();
  return <div class="shell">
    <aside class="side">
      <a class="brand" href="#/">Puppetreel</a>
      <nav aria-label="Projects">
        <a href="#/" aria-current={at ? undefined : 'page'}>Home</a>
        <h2>Projects</h2>
        <ul>{projects?.map((p) => <li key={p.name}><a href={link(p.name)} aria-current={at === p.name ? 'page' : undefined}><span>{p.title}</span><span class="soft count" aria-label={plural(p.films.length, 'film')}>{p.films.length}</span></a></li>)}</ul>
      </nav>
      <div class="foot">{look.select}<p class="soft">Your films stay in a folder on this computer.</p></div>
    </aside>
    <main id="main" tabindex="-1">{error && <p role="alert" class="warn">{error}</p>}{children}</main>
  </div>;
}

// ---- when a film was last opened here, kept by the browser
const OPENED = 'puppetreel-opened', opened = () => { try { return JSON.parse(localStorage.getItem(OPENED)) ?? {}; } catch { return {}; } };
export const justOpened = (project, film) => { try { localStorage.setItem(OPENED, JSON.stringify({ ...opened(), [project + '/' + film]: Date.now() })); } catch {} };

const ago = (ms) => {
  const min = Math.max(0, Date.now() - ms) / 6e4, say = (n, unit) => new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(-Math.floor(n), unit);
  return min < 1 ? 'just now' : min < 60 ? say(min, 'minute') : min < 1440 ? say(min / 60, 'hour') : say(min / 1440, 'day');
};

// Every film of these projects, the one you used last first.
export function recent(projects) {
  const seen = opened();
  return projects.flatMap((p) => p.films.map((f) => {
    const key = p.name + (f.flat ? '/clip/' : '/') + f.name, at = seen[key] ?? 0;
    return { ...f, project: p, key, used: Math.max(at, f.changed), when: at >= f.changed ? 'Opened ' + ago(at) : 'Changed ' + ago(f.changed) };
  })).sort((a, b) => b.used - a.used || a.title.localeCompare(b.title));
}

export function Films({ films, showProject }) {
  const [pics, setPics] = useState({}), scenes = JSON.stringify(films.map((f) => [f.key, f.film ?? f.clip]).sort((a, b) => (a[0] < b[0] ? -1 : 1)));
  useEffect(() => {
    const stops = films.filter((f) => f.film).map((f) => pictures(f.film, [[f.key, f.film.length * .6]], 240, 320, (k, src) => setPics((x) => ({ ...x, [k]: src }))));
    stops.push(...films.filter((f) => f.clip).map((f) => clipPicture(f.clip, f.clip.length * .6, 240, 320, (src) => setPics((x) => ({ ...x, [f.key]: src })))));
    return () => stops.forEach((stop) => stop());
  }, [scenes]);
  return <ul class="film-grid">{films.map((f) => <li class="film-card" key={f.key}>
    <div class="pic">{pics[f.key] && <img src={pics[f.key]} alt="" width="240" height="320" />}</div>
    <h3><a href={linkTo(f.project.name, f)}>{f.title}</a></h3>
    <p class="soft">{[showProject && f.project.title, f.seconds && `${f.seconds} seconds`].filter(Boolean).join(', ')}</p>
    {f.steps.length > 0 && <p class="dots" role="img" aria-label={`${f.steps.filter((s) => s.done).length} of ${f.steps.length} steps done`}>{f.steps.map((s) => <i key={s.id} class={s.done ? 'done' : ''}></i>)}</p>}
    <p class={f.trouble ? 'warn' : ''}>{f.next ? <><strong>Next:</strong> {f.next}</> : 'Finished'}</p>
    {f.trouble && <p class="warn">{f.trouble.why[0]}</p>}
    <p class="soft">{f.when}</p>
  </li>)}</ul>;
}
