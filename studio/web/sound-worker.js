// Makes the music, weather and effects away from the page, so the page never stops moving while it works.
import { bed } from '../mix.mjs';
onmessage = ({ data: { id, film, rate } }) => { try { const [L, R] = bed(film, rate); postMessage({ id, L, R }, [L.buffer, R.buffer]); } catch (e) { postMessage({ id, bad: String(e) }); } };
