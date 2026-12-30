# Voices. Started by film.mjs: `voices` records the script. Every other sound, and the finished mix, is made by the studio.
import json, sys, numpy as np
cmd, job = sys.argv[1], json.load(sys.stdin)
if cmd == 'voices':
    import soundfile as sf; from kokoro import KPipeline
    pipes, out = {}, []
    for l in job['lines']:
        c = job['cast'][l['who']]; k = c['voice'][0]; pipes[k] = pipes.get(k) or KPipeline(lang_code=k, repo_id='hexgrad/Kokoro-82M'); sp = c['speed'] * {'slow': .9, 'fast': 1.28}.get(l.get('how'), 1)
        got = list(pipes[k](l['text'], voice=c['voice'], speed=sp)); a = np.concatenate([r.audio.numpy() for r in got]); a = a * .8 / np.abs(a).max(); i = np.where(np.abs(a) > .02)[0]; first = max(0, i[0] - 600); a = a[first:i[-1] + 2400]
        sf.write(f"{job['dir']}/{l['id']}.wav", a, 24000); l['d'] = round(len(a) / 24000, 2); l['env'] = [round(float(np.sqrt((a[k:k + 1200] ** 2).mean())) * 4, 2) for k in range(0, len(a), 1200)]
        if job.get('one'):  # when each word is said, for captions of one word at a time
            starts, at, new = [], 0, True
            for r in got:
                for w in r.tokens or []:
                    if new: starts.append(None if w.start_ts is None else at + w.start_ts)
                    new = bool(w.whitespace)
                at += len(r.audio) / 24000; new = True
            words = l['text'].split(' '); ok = len(starts) == len(words) and None not in starts
            if not ok: print('Word times are estimated for', l['id'], file=sys.stderr); starts = [first / 24000 + l['d'] * len(' '.join(words[:n])) / len(l['text']) for n in range(len(words))]
            l['captions'] = [[round(max(0, x - first / 24000), 2), 1] for x in starts]
        out.append(l)
    print('@@' + json.dumps(out))
