import { render } from 'preact'; import { useEffect, useRef, useState } from 'preact/hooks'; import { Start } from './start.jsx'; import { Project } from './project.jsx'; import { Studio } from './studio.jsx';
const where = () => { try { return location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent); } catch { return []; } };
function App() { const [at, go] = useState(where), first = useRef(true); useEffect(() => { const f = () => { go(where()); scrollTo(0, 0); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []); useEffect(() => { if (first.current) first.current = false; else document.getElementById('main')?.focus({ preventScroll: true }); }, [at.join('/')]);
  const [project, film] = at; return film ? <Studio key={at.join('/')} project={project} name={film} /> : project ? <Project key={project} name={project} /> : <Start />; }
render(<App />, document.getElementById('app'));
