# Puppetreel

**The 3D animation studio your AI can run.**

You describe a story. Your AI builds it as a short 3D film, with characters, voices, cameras and sound. You watch it work, and change anything by hand or by asking.

![The Puppetreel studio in Edit: 3D puppets with umbrellas on a rainy street, with a timeline of shots, voices, feelings and sounds below](docs/images/studio.png)

Home shows every film, and what each one needs next:

![The Home page: three film cards with a face from each film, how many steps are done, and the next step](docs/images/home.png)

> **Status: early.** The studio runs on your own computer: you can watch three sample films, change them by hand, and export them as videos. Your AI can make a film from the project folder, but it can't run the studio yet, and there is no app to install.

## Contents
- [Why](#why)
- [How it will work](#how-it-will-work)
- [Use cases](#use-cases)
- [What works today](#what-works-today)
- [Try it](#try-it)
- [Where things are](#where-things-are)
- [Questions](#questions)
- [Help and feedback](#help-and-feedback)

## Why
People have stories in their heads and no way to film them. An AI can already make a video by writing code, but it hands back a finished file. You can't see it work, and you can't reach in and fix it.

## How it will work
1. **Tell it your story.** Your own AI writes the plan, and you approve it before filming starts.
2. **Watch it build.** Every change shows on the stage, with a short reason.
3. **Change anything.** Drag it, type it, or ask: "make her look sadder here". Your AI can't undo your changes unless you allow it.
4. **Export the video.** The film and its project stay on your computer.

Version 1 is planned for Claude Code. Other AIs come later.

## Use cases
Puppetreel is for short 3D videos with characters, especially ones you make often. No real users have confirmed these yet.

| Use case | Who it's for | Example | What it still needs | Status |
|---|---|---|---|---|
| **Story videos** | People who post stories on Facebook, TikTok or Reels | A 30 to 60 second story about a missed call from Dad | More characters | **First.** Three samples made |
| **App and product films** | App makers and small teams | A character has a problem, then the real app solves it | App screens inside the 3D scene | **Second.** Planned |
| **A series with the same cast** | Creators who post every week | New episodes with characters people recognise | Easy character restyling | Two episodes made |
| **Explainers** | Teachers, creators and companies | "How does a loan work?" acted out by two characters | Charts, labels and simple props | Idea |
| **Lessons for children** | Teachers and parents | A maths problem told as a short story | Child-friendly characters, and a teacher to check the facts | Idea |
| **Small business ads** | Shop owners | A store owner and a customer, in Filipino | Local places, and voices tested in Filipino | Idea |
| **Training and safety** | Teams and community groups | How to handle an angry customer or spot a scam | Workplace scenes | Idea |
| **Personal videos** | Families and friends | A birthday message or a family story | Easy character restyling | Idea |
| **Planning a real shoot** | Filmmakers and students | Try camera angles and timing before filming | More camera control | Idea |
| **Music videos** | Musicians | Characters acting to an original song | Matching shots to the beat | Idea |

**It isn't for** realistic people, editing videos you've already filmed, long films, or copying real people or other people's stories.

## What works today

| Part | State |
|---|---|
| Studio on your own computer: Home, Project, Watch and Edit | Works, with the real sample films and their voices |
| Finding your way: recent films, search by title or spoken line, and what each film needs next | Works |
| New films from the studio | Works. Write who says what, on a blank page or with a template that guides you, and get a first version with timing and camera. Every series has one: One secret, One strange rule, The small disaster (ink) and The other side (cut paper) |
| Your AI making a whole film | Works in Claude Code, with a skill for each sample series. Open this folder and ask for one, like "make an In This Town film about pretending to be busy". It shows you the story first |
| Flat 2D clips | Works. The studio starts them from a template, plays them and makes the video. Changing one by hand and recording its voices from the studio isn't built yet, so ask Claude Code or edit `clip.json`. Short cartoons in ink or cut paper, with characters drawn in code: ask for "a flat clip about someone who can't open a jar", or "a paper story about a grandfather who always buys too much bread" |
| Changing a film by hand | Works. Words, timing, feelings, camera, where people stand, rain, sounds and length. Lines, feelings and shots can be added and removed |
| Saving, undo and history | Works. Every change is saved to the project folder and is still there after a restart |
| 3D stage, characters, feelings, cameras | Works, with two places: a kitchen, and a street with weather |
| Transitions, sound effects, weather and music | Works. All made in code, so there is nothing to license |
| Sample films, *The Voicemail*, *The Empty Chair* and *I'm Fine* | Their project files are here; the finished videos are not |
| Video export from the studio | Works. A tall MP4, 1080 by 1920. Needs ffmpeg |
| Your AI running the studio itself | Not built yet |
| Recording voices from the studio | Not built yet. A new line is silent, and its words still show |
| Using your own sounds, pictures or video | Not built yet |

## Try it
You need [Node.js](https://nodejs.org) 22 or newer, and Chrome. To export a video you also need [ffmpeg](https://ffmpeg.org), which is free: `brew install ffmpeg` on a Mac. It is tested on a Mac, and by automatic checks on Linux without a graphics card, where making a video is much slower. Windows hasn't been tried.

```bash
npm ci
npm start
```

The studio opens at `http://localhost:4311`, or the next free number. After `npm ci` it needs no internet. Only your computer can open it.

- **Your changes go straight into the files** in `projects/`. To try things safely, copy that folder and open the copy: `npm start -- path/to/the/copy`.
- **If you change a line's words**, the line goes silent, because its voice was recorded with the old words. Put the old words back and the voice returns.
- **You can edit the files yourself** while the studio is open. It notices, and you can undo it there.

### Run the checks

```bash
npm test
npm run test:browser
npm run test:export
npm run test:flat
```

- `npm test` checks the files, saving, undo and safety. It also kills the program 500 times in the middle of a save. About 20 seconds on an M-series Mac.
- `npm run test:browser` uses the studio in Chrome like a person would. If Chrome is somewhere else, set `CHROME` to its path.
- `npm run test:export` and `npm run test:flat` make real, short videos. They need ffmpeg; set `FFMPEG` if it's somewhere unusual.

To check a sample film's files:

```bash
node projects/confession-stories/_tools/film.mjs check projects/confession-stories/films/the-voicemail
```

Making videos needs only Chrome and ffmpeg. Recording new voices also needs a Python with `kokoro`, `soundfile` and `numpy`. Put your own paths in `projects/confession-stories/_tools/local.mine.json`, such as `{ "python": "/path/to/python" }`. This hasn't been tried on another computer yet.

## Where things are

| Folder | What's inside |
|---|---|
| [`stage/`](stage) | The 3D set, puppets, town and transitions |
| [`studio/`](studio) | The studio that `npm start` opens, and its tests |
| [`projects/confession-stories/`](projects/confession-stories) | A sample series, made of plain files an AI can read |
| [`projects/in-this-town/`](projects/in-this-town) | A second series, in a town with weather |
| [`projects/flat-clips/`](projects/flat-clips) | Short flat 2D clips, with three samples |
| [`flat/`](flat) | The 2D characters, things, places and movement |
| [`.claude/skills/`](.claude/skills) | A guide for each series and for flat clips, so Claude Code can make a whole film |
| [`docs/`](docs) | How it works, and the design rules |

Start with [how it works](docs/how-it-works.md). To let an AI make a film today, open this folder in Claude Code and ask for one. With another AI, open a series folder: `AGENTS.md` tells it what to do.

To add your own story shape, put a small file next to [this one](projects/in-this-town/_templates/stories/one-strange-rule.json). The New film window and the skills both read it. A flat clip's template also holds the acting, camera and sounds: [here is one](projects/flat-clips/_templates/stories/small-disaster.json).

## What's next
1. Use your own sounds.
2. Let your own AI run the studio, through MCP.
3. Record voices from inside the studio.

## Questions

**Is it free?** The plan is free on your own computer, using your own AI plan. Some extras may be paid later.

**Do I need ElevenLabs or Blender?** No. The sample films use free voices, and the characters are built in.

**Does my story stay private?** Your project stays on your computer. The AI you choose will receive the story and pictures it needs to work.

**Is it open source?** Yes, under [Apache 2.0](LICENSE). You can use, change and sell it, but not use the Puppetreel name for your own product. Work by others is listed in [NOTICE](NOTICE).

## Help and feedback
Found a problem or have an idea? [Open a ticket](https://github.com/LutaElbert/Puppetreel/issues/new) and say what you did, what you expected and what happened.

Want to help? Read [CONTRIBUTING](CONTRIBUTING.md). Found a security problem? Follow [SECURITY](SECURITY.md) instead of opening a ticket.
