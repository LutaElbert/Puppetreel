// One flat clip: watch it with its sound, see what it still needs, and make its video.
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { api, clipUrl, listen } from './api.js'; import { sound } from './sound.js'; import { drawing } from './clip-view.js'; import { justOpened } from './library.jsx'; import { ExportDialog, percent } from './export.jsx'; import { link, plural } from './parts.jsx'; import { nice } from '../progress.mjs'; import { forSound } from '../../flat/scene.js';

export function Clip({ project, name }) {
  const [view, setView] = useState(), [problem, setProblem] = useState(), [say, setSay] = useState(''), [playing, setPlaying] = useState(false), [box, setBox] = useState(false);
  const host = useRef(), canvas = useRef(), scrub = useRef(), clock = useRef(), time = useRef(0), dirty = useRef(true), now = useRef({}), C = view?.clip, film = useMemo(() => C && forSound(C), [C]); Object.assign(now.current, { C, film, playing });
  const load = () => api.clip(project, name).then((v) => { setView(v); setProblem(null); }, (e) => setProblem(e.message)), mine = (e) => e.flat && e.project === project && e.film === name;
  useEffect(() => { justOpened(project, 'clip/' + name); load(); return listen((e) => mine(e) && load(), load, () => setProblem('The studio has stopped. Start it again with "npm start".'), (e) => mine(e) && (e.job?.state === 'making' ? setView((v) => v && { ...v, job: e.job }) : load())); }, []);
  useEffect(() => { document.title = (view?.title ?? nice(name)) + ' - Puppetreel'; }, [view?.title]);

  // ---- time and playing. The picture follows the sound, so mouth and voice stay together.
  const show = (t) => { const { C: c } = now.current; time.current = t; dirty.current = true; if (scrub.current) { scrub.current.value = t; if (!now.current.playing) scrub.current.setAttribute('aria-valuetext', `${t.toFixed(1)} of ${c.length} seconds`); } if (clock.current) clock.current.textContent = `${t.toFixed(1)} / ${c.length.toFixed(1)}`; };
  const pause = () => { sound.stop(); now.current.playing = false; setPlaying(false); show(time.current); }, jump = (t) => { if (now.current.playing) pause(); show(t); };
  const play = async () => { const n = now.current; if (!n.C) return; if (time.current >= n.C.length - .05) show(0); n.playing = true; setPlaying(true); await sound.play(n.film, time.current, clipUrl(project, name) + '/voices', (bad) => setSay(`${plural(bad.length, 'recording')} couldn't be played.`)); }, toggle = () => (now.current.playing ? pause() : play());
  useEffect(() => { if (!C) return; sound.ready(film); if (now.current.playing) pause(); show(Math.min(time.current, C.length)); }, [C]);
  useEffect(() => { const key = (e) => { if (e.key !== ' ' || e.defaultPrevented || document.querySelector('dialog[open]') || e.target.matches?.('button, a, input:not([type=range]), summary, select')) return; e.preventDefault(); toggle(); }, hide = () => { if (document.hidden && now.current.playing) pause(); }; addEventListener('keydown', key); document.addEventListener('visibilitychange', hide); return () => { removeEventListener('keydown', key); document.removeEventListener('visibilitychange', hide); sound.stop(); }; }, []);

  // ---- the picture, as big as fits
  useEffect(() => { if (!C) return; let raf, over = false; const el = host.current, cv = canvas.current, ratio = C.shape === 'tall' ? 9 / 16 : 16 / 9;
    const size = () => { const h = Math.min(el.clientHeight - 16, (el.clientWidth - 16) / ratio), k = Math.min(2, devicePixelRatio || 1); if (h < 20) return; cv.style.setProperty('height', h + 'px', 'important'); cv.style.setProperty('width', h * ratio + 'px', 'important'); cv.width = Math.round(h * ratio * k); cv.height = Math.round(h * k); dirty.current = true; }, ro = new ResizeObserver(size); ro.observe(el); size();
    drawing(cv).then((draw) => { const loop = () => { if (over) return; raf = requestAnimationFrame(loop); if (now.current.playing) { const t = sound.now(); if (t === null) return; if (t >= C.length) { show(C.length); pause(); } else show(t); } if (dirty.current) { dirty.current = false; draw(C, time.current); } }; loop(); });
    return () => { over = true; cancelAnimationFrame(raf); ro.disconnect(); }; }, [C]);

  const title = view?.title ?? nice(name), silent = C?.lines.filter((l) => l.mute).length, notes = view ? [...view.check.bad, ...view.check.hint] : [], job = view?.job;
  return <div class="studio watch"><header class="top"><nav aria-label="Where you are"><a href="#/">Home</a><span aria-hidden="true">/</span><a href={link(project)}>{nice(project)}</a><span aria-hidden="true">/</span></nav><h1>{title}</h1>
      <div class="right"><button type="button" class="main" disabled={!C} onClick={() => setBox(true)}>{job?.state === 'making' ? `Exporting ${percent(job)}` : 'Export'}</button></div></header>
    {view?.steps.length > 0 && <div class="steps told"><ol aria-label="Steps">{view.steps.map((s) => <li key={s.id}><i class={'tick' + (s.done ? ' done' : '')} aria-hidden="true"></i>{s.name}<span class="unseen">{s.done ? ', done' : ', not done'}</span></li>)}</ol><p>{view.next ? <><strong>Next:</strong> {view.next}</> : 'Finished'}</p></div>}
    <main id="main" tabindex="-1">
      <div class="notes-top">{problem && <p role="alert" class="warn band">{problem}</p>}{view?.trouble && <div role="alert" class="warn band"><p><strong>clip.json can't be used.</strong> {view.trouble.why[0]}</p></div>}</div>
      {!view && !problem && <p class="band">Opening the clip…</p>}
      {C && <div class="work"><div class="stage clip-stage" ref={host}><canvas ref={canvas} role="img" aria-label={`The clip ${title}`}></canvas></div>
        <section class="panel bottom" aria-label="Player"><div class="controls"><button type="button" class="main play" onClick={toggle}>{playing ? 'Pause' : 'Play'}</button><span class="clock" ref={clock}>0.0 / {C.length.toFixed(1)}</span>{silent > 0 && <p class="soft">{plural(silent, 'line')} {silent === 1 ? 'is' : 'are'} silent: no voice is recorded for the words yet. Claude Code can record them.</p>}</div>
          <div class="scrubber"><input type="range" ref={scrub} class="scrub" name="moment" aria-label="Moment in the clip" min="0" max={C.length} step="0.1" defaultValue="0" onInput={(e) => jump(+e.target.value)} /></div>
          <p class="ask"><strong>Changing a clip by hand isn't built yet.</strong> <span class="soft">Ask Claude Code to change it, or edit <code>clip.json</code>. This page follows along.</span></p>
          {notes.length > 0 && <details><summary>{plural(notes.length, 'thing')} to look at</summary><ul>{notes.map((x) => <li key={x}>{x}</li>)}</ul></details>}</section></div>}
      <p class="say" role="status">{say}</p></main>
    {box && view && <ExportDialog view={view} silent={silent} url={clipUrl(project, name)} close={() => setBox(false)} ask={async (what) => { const r = await api.clipAct(project, name, what); setView(r.view); }} />}
  </div>;
}
