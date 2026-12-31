# Confession Stories

A series of short vertical 3D films. Two siblings, one kitchen, one hard truth each time. What leaves here is `films/<name>/film.mp4`.

## Where things live

| Folder | What it holds |
|---|---|
| `stages/` | how each step is done, in order |
| `films/` | one folder per film, with one folder per step |
| `_shared/` | true for every film: people, voices, look, lessons |
| `_templates/film/` | the blank film that every new one is copied from |
| `_templates/stories/` | the shape a story can follow, part by part. The studio's New film window shows it too |
| `_tools/film.mjs` | the one tool. Run `node _tools/film.mjs <command> films/<name>` with `voices`, `ids`, `check`, `look` or `render`. No need to read its code |

## Where to go

| If | Go to |
|---|---|
| making a new film | [making a film](../making-a-film.md), from the idea to the video |
| a step passed its check | the next numbered folder in `stages/` |
| asked for a change to a film | the step that owns it, then every step after it |
| asked how a film is going | first line of each `check.md` in `films/<name>/` |
| the person corrected something | [lessons](_shared/lessons.md), "Adding a lesson" |

Steps: [01_story](stages/01_story/CONTEXT.md), [02_voices](stages/02_voices/CONTEXT.md), [03_acting](stages/03_acting/CONTEXT.md), [04_camera](stages/04_camera/CONTEXT.md), [05_check](stages/05_check/CONTEXT.md).

## The rules

- Nothing moves to the next step until this step's check passes. Write the result in `check.md` in that step's folder: first line `pass` or `fail: <why>`, then who checked. The blank film has none, so make each one.
- An AI's `pass` lets the work go on. A film is finished only when a person has watched it with sound. Until then the last `check.md` says `pass`, then `No person has watched it yet.`
- If a later step changes an earlier step's file, do that step's check again and update its `check.md`.
- Run commands from this folder. Voices, pictures and video are made on this computer, free. The first voice you record needs the internet, to fetch the voice.
- Every line, feeling and shot has an ID, such as `[l3]` or `"id":"s4"`. Never change, reuse or invent one. Leave it out on anything new, and run `ids` to add it.
- The words are only in `story.md`. Never copy them into another file.
- Read only what a step lists.
