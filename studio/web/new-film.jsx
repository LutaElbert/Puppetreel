// The window that starts a new film: a title, and who says what.
import { useRef, useState } from 'preact/hooks';
import { api } from './api.js';
import { Dialog, linkTo } from './parts.jsx';

const NAMES = { mara: 'Mara', leo: 'Leo', dad: 'Dad', me: 'The narrator', mayor: 'The mayor' };
export const personName = (who) => NAMES[who] ?? who[0].toUpperCase() + who.slice(1);
// Mara and Leo are on the stage; the others are only heard.
const people = (project) => Object.keys(project?.cast ?? {}).sort((a, b) => (b === 'mara' || b === 'leo') - (a === 'mara' || a === 'leo'));

const blank = (cast) => [{ who: cast[0], text: '' }, { who: cast[1] ?? cast[0], text: '' }];

export function NewFilm({ projects, close }) {
  const [at, setAt] = useState(projects[0].name), project = projects.find((p) => p.name === at) ?? projects[0], cast = people(project), n = useRef(2);
  const [title, setTitle] = useState(''), [lines, setLines] = useState(() => blank(cast).map((l, key) => ({ key, ...l }))), [shape, setShape] = useState(''), [wrong, setWrong] = useState(null), [busy, setBusy] = useState(false), [thing, setThing] = useState('');
  const box = (id) => document.getElementById(id), focus = (id) => (box(id) ? box(id).focus() : setTimeout(() => box(id)?.focus(), 0)), put = (key, v) => setLines((all) => all.map((l) => (l.key === key ? { ...l, ...v } : l)));
  // Two people usually take turns, so the next line goes to whoever spoke before the last one.
  const add = () => { const key = n.current++; setLines((all) => [...all, { key, who: all.at(-2)?.who ?? (picked?.people ?? cast).find((c) => c !== all.at(-1)?.who) ?? cast[0], text: '' }]); focus('line-' + key); };
  const drop = (key) => { const i = lines.findIndex((l) => l.key === key), left = lines.filter((l) => l.key !== key); setLines(left); focus('line-' + left[Math.min(i, left.length - 1)].key); };
  // A story shape gives each line a part and a hint. Words already typed are kept, in order, with whoever says them.
  // In a flat clip each part belongs to one person, because the acting is made for them.
  const start = (id, from = project) => { const plan = from.shapes?.find((s) => s.id === id), who = plan?.people ?? people(from), rows = plan?.lines ?? blank(who); setShape(id); setThing(plan?.swap?.[0] ?? ''); setLines((all) => { const said = all.filter((l) => l.text.trim()).map((l) => ({ who: who.includes(l.who) ? l.who : who[0], text: l.text })); return [...rows.map((r, i) => ({ ...r, text: '', ...said[i], ...(plan?.people && { who: r.who }), key: n.current++ })), ...said.slice(rows.length).map((l) => ({ ...l, key: n.current++ }))]; }); };
  const move = (name) => { setAt(name); start('', projects.find((p) => p.name === name)); }, picked = project.shapes?.find((s) => s.id === shape);
  const make = async (e) => {
    e.preventDefault(); if (busy) return; const said = lines.filter((l) => l.text.trim());
    if (!title.trim()) { setWrong('Give the film a title first.'); return focus('title'); }
    if (!said.length) { setWrong('Write at least one line first.'); return focus('line-' + lines[0].key); }
    setBusy(true); setWrong(null);
    try { if (project.flat) { const { film } = await api.createClip(project.name, { title: title.trim(), lines: said.map(({ who, text, beat }) => ({ who, text: text.trim(), beat })), ...(shape && { shape }), ...(thing && { thing }) }); location.hash = linkTo(project.name, { flat: true, name: film }); return; }
      const { film } = await api.create(project.name, { title: title.trim(), lines: said.map(({ who, text }) => ({ who, text: text.trim() })) }); try { localStorage.setItem('puppetreel-layout', 'edit'); } catch {} location.hash = linkTo(project.name, { name: film }); }
    catch (x) { setWrong(x.message); setBusy(false); }
  };
  if (!cast.length) return <Dialog title="New film" close={close}><p>This project has no people yet. They are listed in <code>_shared/cast.json</code>.</p></Dialog>;
  return <Dialog title="New film" close={close} keep>
    <form class="new-film" onSubmit={make}>
      {wrong && <p role="alert" class="warn">{wrong}</p>}
      <div class="field"><label for="title">Title</label><input id="title" type="text" maxLength={80} autofocus autocomplete="off" value={title} onInput={(e) => { setTitle(e.target.value); setWrong(null); }} /></div>
      {projects.length > 1 && <div class="field"><label for="project">Project</label><select id="project" value={project.name} onChange={(e) => move(e.target.value)}>{projects.map((p) => <option key={p.name} value={p.name}>{p.title}</option>)}</select><p class="soft">The film gets this project's people, place and look.</p></div>}
      {project.shapes?.length > 0 && <div class="field"><label for="shape">Start from</label><select id="shape" value={shape} onChange={(e) => start(e.target.value)}><option value="">Blank</option>{project.shapes.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select><p class="soft">{picked ? picked.about + (project.flat ? ' Leave out any words you don\'t need. The moment still plays.' : ' Leave out any line you don\'t need.') : 'Or pick a story shape that guides you line by line.'}</p></div>}
      {picked?.swap?.length > 0 && <div class="field"><label for="thing">The thing</label><select id="thing" value={thing} onChange={(e) => setThing(e.target.value)}>{picked.swap.map((k) => <option key={k} value={k}>{k[0].toUpperCase() + k.slice(1)}</option>)}</select></div>}
      <fieldset><legend>Who says what</legend>
        <ol class="script">{lines.map((l, i) => <li key={l.key}>{l.part && <span class="part" id={'part-' + l.key}><strong>{l.part}.</strong> {project.flat ? `Such as “${l.hint}”` : l.hint}</span>}
          <select aria-label={`Who says line ${i + 1}`} value={l.who} disabled={picked?.people && l.beat !== undefined} onChange={(e) => put(l.key, { who: e.target.value })}>{(picked?.people ?? cast).map((c) => <option key={c} value={c}>{personName(c)}</option>)}</select>
          <input id={'line-' + l.key} type="text" aria-label={`Words of line ${i + 1}`} aria-describedby={l.part ? 'part-' + l.key : undefined} maxLength={300} autocomplete="off" value={l.text} onInput={(e) => { put(l.key, { text: e.target.value }); setWrong(null); }} onKeyDown={(e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); if (l.text.trim()) i === lines.length - 1 ? add() : focus('line-' + lines[i + 1].key); } }} />
          <button type="button" class="small" disabled={lines.length < 2} aria-label={`Remove line ${i + 1}`} onClick={() => drop(l.key)}>Remove</button></li>)}</ol>
        <button type="button" disabled={lines.length >= 60} onClick={add}>Add a line</button>
      </fieldset>
      <p class="soft">{project.flat ? 'You get a clip with acting, camera and sounds.' : 'You get a first version with timing and camera, ready to change by hand.'} The lines are silent for now, because recording voices from here isn't built yet. Their words still show in the film.</p>
      <div class="end row"><button type="button" onClick={close}>Cancel</button><button class="main" disabled={busy}>{busy ? 'Making it…' : 'Make the film'}</button></div>
    </form>
  </Dialog>;
}
