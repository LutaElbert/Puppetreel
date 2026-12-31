// Home: the films you used last, from every project.
import { useEffect, useState } from 'preact/hooks';
import { Shell, Films, recent, useProjects } from './library.jsx';
import { plural, link } from './parts.jsx';
import { NewFilm } from './new-film.jsx';

export function Start() {
  const { projects, error } = useProjects(), [find, setFind] = useState(''), [making, setMaking] = useState(false);
  useEffect(() => { document.title = 'Puppetreel'; }, []);
  const all = projects ? recent(projects) : [], want = find.trim().toLowerCase();
  const films = all.filter((f) => [f.title, f.project.title, ...((f.film ?? f.clip)?.lines ?? []).map((l) => l.text)].some((s) => s.toLowerCase().includes(want)));
  return <Shell projects={projects} error={error}>
    <div class="head"><h1>Your films</h1>{all.length > 0 && <input type="search" id="find" aria-label="Find a film" placeholder="Find a title or a spoken line" value={find} onInput={(e) => setFind(e.target.value)} />}{projects?.length > 0 && <button type="button" class="main" onClick={() => setMaking(true)}>New film</button>}</div>
    {making && <NewFilm projects={projects} close={() => setMaking(false)} />}
    {!projects && !error && <p>Looking for your projects…</p>}
    {projects && !all.length && <section class="card"><h2>No films yet</h2><p>A film you make shows up here. To see the sample films, start the studio with <code>npm start</code> and no folder name.</p></section>}
    {films.length > 0 && <Films films={films} showProject />}
    {all.length > 0 && !films.length && <div class="card"><p>No film matches "{find}".</p><button type="button" onClick={() => { setFind(''); document.getElementById('find').focus(); }}>Show all films</button></div>}
    {projects?.length > 0 && !want && <section class="group"><h2>Projects</h2><p class="soft">Films in a project share the same people, voices, look and lessons.</p>
      <ul class="project-grid">{projects.map((p) => <li key={p.name}><a class="card" href={link(p.name)}><strong>{p.title}</strong><span class="soft">{plural(p.films.length, 'film')}</span></a></li>)}</ul></section>}
    <details class="card"><summary>More ways to work</summary><p>Your own AI can also make a film by working in a project folder. Its instructions are in <code>AGENTS.md</code>.</p><p>To open another folder, start the studio with <code>npm start -- the/folder</code>.</p></details>
  </Shell>;
}
