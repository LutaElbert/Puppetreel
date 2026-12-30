# 05_check - find mistakes, then make the film

One job: make `films/<name>/film.mp4` and say honestly how good it is.

## Inputs
- This film: `films/<name>/01_story/story.md`, `films/<name>/05_check/look.jpg`

## Process
1. Run `node _tools/film.mjs check films/<name>`. Fix each problem in the step that owns it, not here.
2. Look at the start, middle and end of the strongest moment with `look`.
3. Run `node _tools/film.mjs render films/<name>`. It takes a minute or two.
4. Fill in `notes.md`: which lessons helped, which didn't, what you couldn't judge, and any lesson to suggest. Don't change `_shared/lessons.md` yourself.
5. Add the film to "What has happened" in `_shared/people.md`.

## Check
`check` says pass, and a person watches `film.mp4` with sound to the end.
