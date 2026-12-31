# 05_check - find mistakes, then make the film

One job: make `films/<name>/film.mp4` and say honestly how good it is.

## Inputs
- This film: `films/<name>/01_story/story.md`, `films/<name>/05_check/look.jpg`

## Process
1. Run `node _tools/film.mjs check films/<name>`. Fix each problem in the step that owns it, not here.
2. Look at the start, middle and end of the strongest moment with `look`.
3. Run `node _tools/film.mjs render films/<name>`. It takes a minute or two.
4. Look at the video itself, not only the pictures: `ffmpeg -i film.mp4 -vf "fps=1/3,scale=230:-2,tile=6x3" -frames:v 1 05_check/look.jpg`, run in the film's folder.
5. Fill in `notes.md`: which lessons helped, which didn't, what you couldn't judge, and any lesson to suggest. Don't change `_shared/lessons.md` yourself.
6. Add the film to "What has happened" in `_shared/people.md`.

## Check
`check` says pass, and you have looked at the video. Then ask a person to watch `film.mp4` with sound to the end.
