# Voices and sound. Started by film.mjs: `voices` records the script, `mix` joins voices, rain, table hits, phone taps and soft piano, and the sounds made by studio/mix.mjs.
import json, subprocess, sys, os, numpy as np
cmd, job = sys.argv[1], json.load(sys.stdin); R = 48000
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
else:
    N = int(job['length'] * R); out = np.zeros(N); rng = np.random.default_rng(4)
    def add(x, at, g=1):
        i = int(max(0, at) * R); x = x[:max(0, N - i)]; out[i:i + len(x)] += x * g
    def filt(x, f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-af', f, '-f', 'f32le', '-'], input=x.astype('f4').tobytes(), capture_output=True, check=True).stdout, 'f4').astype(float)
    town = job.get('place') == 'town'
    if job['rain'] and not town:
        rain = filt(rng.normal(0, .2, N), 'highpass=f=350,lowpass=f=3000')[:N]; add(rain * (.28 + .05 * np.sin(np.arange(len(rain)) / R * .7)), 0)
    for l in job['lines']:
        x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f"{job['dir']}/{l['id']}.wav", '-ar', str(R), '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4').astype(float)
        add(filt(x, 'highpass=f=420,lowpass=f=2900,acrusher=bits=9:mix=0.25,volume=1.35') if l.get('phone') else filt(x, 'highpass=f=70,aecho=0.9:0.5:23|37:0.10|0.06'), l['at'], 1.12 if l.get('how') == 'fast' else 1)
    t = np.arange(R // 2) / R
    if town: job['hits'] = job['taps'] = []  # studio/mix.mjs makes every sound in the town
    for at in job['hits']: add(np.sin(2 * np.pi * (70 - 40 * t) * t) * np.exp(-t * 14) * .9 + rng.normal(0, .3, len(t)) * np.exp(-t * 60), at)
    for at in job['taps']: add(np.sin(2 * np.pi * 880 * t) * np.exp(-t * 40) * .12, at)
    def note(m, at, g=.09, d=5):
        t = np.arange(d * R) / R; f = 440 * 2 ** ((m - 69) / 12); x = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (.7 + .8 * k)) / k ** 1.8 for k in (1, 2, 3, 4)); add(x * np.minimum(1, t / .012), at, g)
    if not town:
        C = [(45, 64), (41, 60), (48, 64), (43, 62)]
        for i, at in enumerate(job['cuts']):
            if any(abs(at - h) < 1.5 for h in job['hits']): continue  # silence around a shout
            for k, m in enumerate(C[i % 4] if i < len(job['cuts']) - 1 else (45, 60, 64)): note(m, at + k * .09)
    if not town: out[-R:] *= np.linspace(1, 0, R)
    if job.get('bed'):  # weather, music and effects from studio/mix.mjs, in stereo. Turned up as a whole, so quiet moments stay quiet
        bed = np.frombuffer(open(job['bed'], 'rb').read()[44:], 'f4').astype(float).reshape(-1, 2)[:N]; two = np.repeat(out[:, None], 2, axis=1); two[:len(bed)] += bed; raw = (two / max(1, np.abs(two).max())).astype('f4').tobytes(); pcm = ['ffmpeg', '-v', 'info', '-nostats', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '2', '-i', '-', '-af']
        said = subprocess.run(pcm + ['loudnorm=print_format=json', '-f', 'null', '-'], input=raw, capture_output=True, check=True).stderr.decode(); now = float(json.loads(said[said.rindex('{'):said.rindex('}') + 1])['input_i'])
        subprocess.run(pcm + [f'volume={-14 - now}dB,alimiter=limit=0.74:attack=4:release=80:level=false', '-ar', str(R), job['out']], input=raw, capture_output=True, check=True); sys.exit()
    out *= .9 / np.abs(out).max()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-af', 'loudnorm=I=-15:TP=-1.5:LRA=9', '-ar', str(R), '-ac', '2', job['out']], input=out.astype('f4').tobytes(), check=True)
