// One project: its films, and what they all share.
import { useEffect, useState } from 'preact/hooks';
import { api } from './api.js';
import { Shell, Films, recent, useProjects } from './library.jsx';
import { Pick, Notes } from './parts.jsx';
import { NewFilm } from './new-film.jsx';

const VOICES = { af_heart: 'Heart', am_michael: 'Michael', bm_george: 'George' };
const Tree = ({ files }) => <ul class="tree">{files.map((f) => <li key={f.name}>{f.files ? <details><summary>{f.name}</summary>{f.files.length ? <Tree files={f.files} /> : <p class="soft">Empty</p>}</details> : f.name}</li>)}</ul>;
const readLessons = (md) => (md ?? '').split('\n').filter((l) => /^\|\s*\d+\s*\|/.test(l)).map((l) => l.split('|').slice(1, -1).map((c) => c.trim())).map(([n, step, what, proof, from, sure]) => ({ n, step, what, proof, from, sure }));

function Voices({ cast }) {
  return <><ul class="rows">{Object.entries(cast).map(([who, v]) => <li key={who}><strong class="cap">{who}</strong><span class="soft">{VOICES[v.voice] ?? v.voice}, {Math.round(v.speed * 100)}% speed{v.phone ? ', heard on the phone' : ''}</span></li>)}</ul>
    <p class="soft">Free voices from Kokoro, made on your computer. Paid voices aren't built yet.</p></>;
}

function Lessons({ lessons }) {
  const [more, setMore] = useState(false);
  if (!lessons.length) return <p>No lessons yet.</p>;
  return <><p class="soft">Early lessons. Your AI treats them as advice, not rules, until more films agree.</p>
    <ul class="rows">{(more ? lessons : lessons.slice(0, 3)).map((l) => <li key={l.n}><strong>{l.what}</strong><span class="soft">For the {l.step} step. From {l.from}. How sure: {l.sure.toLowerCase()}.</span></li>)}</ul>
    {lessons.length > 3 && <button type="button" aria-expanded={more} onClick={() => setMore(!more)}>{more ? 'Show fewer' : 'Show all ' + lessons.length}</button>}</>;
}

export function Project({ name }) {
  const { projects, error, setError } = useProjects(), [tab, setTab] = useState('films'), [files, setFiles] = useState(null), [making, setMaking] = useState(false), P = projects?.find((p) => p.name === name);
  useEffect(() => { document.title = (P?.title ?? 'Project') + ' - Puppetreel'; }, [P?.title]);
  useEffect(() => { if (tab === 'files') api.files(name).then(setFiles, (e) => setError(e.message)); }, [tab]);
  if (!P) return <Shell projects={projects} at={name} error={error}>{projects ? <h1>There is no project called {name}</h1> : !error && <h1>Opening the project…</h1>}</Shell>;
  const lessons = readLessons(P.lessons), shared = ['people', 'voices', 'look', 'lessons'].includes(tab);
  return <Shell projects={projects} at={name} error={error}>
    <div class="head"><h1>{P.title}</h1><button type="button" class="main" onClick={() => setMaking(true)}>New film</button></div>
    {making && <NewFilm projects={[P]} close={() => setMaking(false)} />}
    <Pick label="What to show" value={tab} set={setTab} options={[['films', 'Films ' + P.films.length], ['people', 'People'], ['voices', 'Voices'], ['look', 'Look'], ['lessons', 'Lessons ' + lessons.length], ['files', 'Files']]} />
    {tab === 'films' && (P.films.length ? <Films films={recent([P])} /> : <section class="card"><h2>No films in this project yet</h2><p>Press New film to write one. Your own AI can also make one by working in this folder. Its instructions are in <code>AGENTS.md</code>.</p><p class="soft path">{P.folder}</p></section>)}
    {shared && <section class="card"><p class="soft">Every film in this project shares this. Your AI reads it before it starts, so the next film matches the last.</p>
      {tab === 'people' && (P.people ? <Notes text={P.people} level={2} /> : <p>No people are described yet.</p>)}
      {tab === 'voices' && <Voices cast={P.cast} />}
      {tab === 'look' && (P.look ? <Notes text={P.look} level={2} /> : <p>The look isn't described yet.</p>)}
      {tab === 'lessons' && <Lessons lessons={lessons} />}
      <p class="soft">Changing these here isn't built yet. They're plain files in <code>_shared</code>.</p></section>}
    {tab === 'files' && <section class="card"><p class="soft path">{P.folder}</p><p>Everything but the films, pictures and voices is plain text.</p>{files && <Tree files={files} />}</section>}
  </Shell>;
}
