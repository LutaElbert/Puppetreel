// Making the video, watching it, and keeping a copy.
import { useState } from 'preact/hooks';
import { Dialog, plural } from './parts.jsx';

export const percent = ({ done, total }) => `${total ? Math.floor(done / total * 100) : 0}%`;
// A film fades in from black, so the picture to look at comes from a moment later. Playing still starts at the beginning.
const peek = (v) => { v.currentTime = Math.min(2, v.duration / 2); v.addEventListener('play', () => { v.currentTime = 0; }, { once: true }); };
const size = (n) => (n < 1e6 ? 'less than 1 MB' : `${Math.round(n / 1e6)} MB`);

export function ExportDialog({ view, silent, url, close, ask, stuck }) {
  const [wrong, setWrong] = useState(null), [busy, setBusy] = useState(false), { job, video } = view, making = job?.state === 'making';
  const go = async (what) => { setBusy(true); setWrong(null); try { if (stuck) throw Error(stuck); await ask(what); } catch (e) { setWrong(e.message); } setBusy(false); };
  const bad = wrong ?? (job?.state === 'failed' ? job.why : null);
  return <Dialog title="Export" close={close}>
    {bad && <p role="alert" class="warn">{bad}</p>}
    {making ? <>
      <p><strong>{job.total && job.done === job.total ? 'Putting it together…' : `Drawing the film: ${percent(job)}`}</strong></p>
      <progress aria-label="Pictures drawn" max={job.total || 1} value={job.done}></progress>
      <p class="soft">You can close this and keep working. Changes you make now won't be in this video.</p>
      <div class="row"><button type="button" disabled={busy} onClick={() => go('export-stop')}>Stop</button></div>
    </> : <>
      {video && <>
        <video key={video.id} class={'made' + (view.clip && view.clip.shape !== 'tall' ? ' wide' : '')} controls playsinline preload="metadata" onLoadedMetadata={(e) => peek(e.currentTarget)} src={`${url}/film.mp4?${video.id}`} aria-label={`The finished video of ${view.title}`}></video>
        {video.old && <p class="warn">The film changed after this video was made.</p>}
      </>}
      <p>{view.clip && view.clip.shape !== 'tall' ? 'A wide MP4, 1920 by 1080, for YouTube' : 'A tall MP4, 1080 by 1920, for TikTok, Reels and Shorts'}, with the sounds you hear here.{video ? '' : (view.clip ? '' : ' It can take a few minutes.')}</p>
      {silent > 0 && <p class="warn">{plural(silent, 'line')} will be silent, because no voice is recorded for the words yet.</p>}
      <div class="row">
        {video && <a class="btn main" href={`${url}/film.mp4`} download={`${view.title}.mp4`}>Download, {size(video.size)}</a>}
        <button type="button" class={video ? '' : 'main'} disabled={busy} onClick={() => go('export')}>{video ? 'Make it again' : 'Make the video'}</button>
      </div>
      {video && <p class="soft path">Also saved at {video.file}</p>}
    </>}
  </Dialog>;
}
