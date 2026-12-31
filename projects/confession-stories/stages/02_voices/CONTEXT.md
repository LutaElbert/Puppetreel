# 02_voices - record the script and place the lines

One job: turn the script into voices with good pauses.

## Inputs
- This film: `films/<name>/01_story/story.md`
- Every film: `_shared/cast.json`

Do NOT load: `env.json` (mouth movement, for the tool only).

## Process
1. Run `node _tools/film.mjs voices films/<name>`. It gives new lines an ID, records only what changed, writes `lines.json`, and prints when each line starts and how long it lasts.
2. In `lines.json`, change only `at`, the second a line starts. The tool leaves the same gap after every line, so make the pauses yourself: short gaps in quick talk, 1.5 seconds or more after the secret and the turn, and 2 or more after the last line, because the picture fades to black at the end.
3. If a word sounds wrong, spell it differently in `story.md` and run the command again. Your `at` numbers are kept.
4. If it runs too long, suggest a line to cut. Don't squeeze the pauses: they are what makes it land.

Lines of 34 letters or more are split into captions by sentence, but very short sentences stay joined to the next one. To set them yourself, add `"captions": [[0, 3], [1.75, 3]]`: seconds from the start of the line, then how many words to show. The counts must add up to all the words in the line.

## Check
No line starts before the one before it ends, and each pause is there for a reason you can say. A person listening is best; an AI can't judge how a voice feels, so say so in `check.md`.
