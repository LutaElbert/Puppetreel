# How it works

`npm start` runs a small Node.js server on your computer and opens the studio in your browser. A film is a folder of plain files, and every change goes straight into them.

| Part | Where | What it does |
|---|---|---|
| Stage | `stage/` | The 3D set, the puppets, the town and the transitions (three.js) |
| Files | `studio/files.mjs` | The only code that knows the file format. Checks every film it reads |
| Keeper | `studio/keeper.js` | The one place that changes a film. Undo, history, and who changed what |
| Saving | `studio/store.mjs` | One open film: saving, outside changes, restarts |
| New films | `studio/create.mjs` | Turns a title and who says what into a film. Built in a hidden folder, then moved into place |
| Story shapes | `studio/shapes.mjs` | Reads `_templates/stories`. The New film window and the skills share those files |
| Pieces | `studio/pieces.mjs` | What can be added to a film, and where there is room for it |
| Hand edits | `studio/hand.mjs` | The list of things a person can change. The page and the server share it |
| Sound | `studio/mix.mjs` | Every effect, the weather and the music, made in code. The studio and the video share it |
| Server | `studio/server.mjs` | Shows the page, reads films, takes changes. Only for this computer |
| Video | `studio/video.mjs` | Draws every picture in a Chrome nobody sees, mixes the sound, and joins them with ffmpeg. The studio and the film tool share it |
| Next steps | `studio/progress.mjs` | Works out from the files what a film still needs |
| Screens | `studio/web/` | Home, Project, Watch and Edit |
| Film tool | `projects/confession-stories/_tools/` | Records voices, checks a film, and makes pictures and the video from the command line |

## A film's files

| File | Holds |
|---|---|
| `01_story/story.md` | The words, one line each: `- [l3] leo: What is it?` |
| `02_voices/` | The recordings, and when each line starts |
| `03_acting/acting.json` | Who feels what, when |
| `04_camera/camera.json` | Shots, transitions, light, weather and sounds |

Every line, feeling, shot and sound has an ID that never changes. If a line's words change, its recording no longer fits, so it goes silent until it's recorded again. A line you remove leaves its recording in the folder, so undo brings back its voice too.

## How a change is saved
1. Take a turn. If two studios are open on one folder, one waits for the other.
2. Read the files again and join in anything that changed outside, compared with what was last on disk.
3. Leave a note that a save has started.
4. Write `.studio/saved.json` to a temporary file, then swap it in. From here the change is safe.
5. Swap in each file that changed, then remove the note.

If the program dies halfway, the next start finishes the job. A test kills it 500 times in the middle of a save. A broken file is never used or written over: the studio keeps your last good version and tells you which file has the problem.

One gap is left. Another program that writes the same file in the same few milliseconds can still lose its change.

## Jumping must match playing
Movement carries over from one picture to the next, so jumping to a moment first plays the four seconds before it, without drawing. A test compares five moments of every sample film. The preview must never lie about the video.

## How a video is made
1. The studio starts a separate program, so it stays quick while the video is made. Only one video is made at a time.
2. The film's files are read once. If you change the film after that, the video says it is out of date.
3. Up to three hidden Chromes each draw a part, and the pictures go straight to ffmpeg, never to the disk.
4. The sound is made by the same code the studio plays. The video tool adds a little echo to the voices and sets the loudness.
5. `film.mp4` is swapped in at the very end. If it fails, or you press Stop, your last video is still there.

A line without its recording is silent in the video, and the Export window says so first.

## Who can reach it
- It listens on `127.0.0.1` only, and answers only to its own address.
- A change must come from the studio's own page. Other websites can't read films or voices.
- It never follows a path or shortcut out of the project folder.
- The studio loads nothing from the internet. Neither does making a video. Recording voices downloads the free voice the first time.

## Not tried yet
Windows, Linux with a graphics card, older Macs and Intel graphics.
