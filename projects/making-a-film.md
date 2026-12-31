# Making a film, from an idea to a video

The same for every series. The series folder's `AGENTS.md` says where things are and what is different there. Its rules come first. Read this page, then only what each step lists.

## 1. The idea
Start from what the person said. If they gave no idea, offer three, one sentence each, and let them pick. Read what has already happened in `_shared/people.md`, so nothing is told twice or contradicted.

## 2. The story, then stop
1. Run `node _tools/film.mjs new <name>` from the series folder. The name is the title in small letters with dashes, like `the-voicemail`. Never work in a film that already exists unless the person asked for a change to it.
2. Read the story shape in `_templates/stories/`. It lists the parts in order and what each one is for. Use its order, not its hints as words. Leave a part out or add a line when the story is better for it, and swap who says what if the story needs it.
3. Write `01_story/story.md`, following the series' story step. Don't open another film to copy how it goes; `people.md` says what has been told. A new film needs its own events, not the last one's.
4. **Show the person the script and ask if it's right. Wait for the answer.** In one sentence, say what is different at the end of the story from the start. Point out any new fact you made up about the people, because later films must keep to it. This is the only planned stop: words are cheap to change now, and the voices, faces and camera all depend on them. If they already said to go on without asking, go on.
5. Their yes passes the story step. Write it in that step's `check.md`, with who said it.

## 3. The film
Do voices, acting, camera and check in order, reading each step's own page first. Finish each step's check, and write its `check.md`, before the next one.

- Look at your own pictures. Run `look`, open `05_check/look.jpg`, fix what is wrong, and look again.
- If a tool is missing or fails, say which one and what still works. Without voices, the film still plays, with the words on screen.

## 4. Hand it over
Give them the video's place on disk and its length, and what you couldn't judge: you can't hear whether a voice feels right. Ask them to watch it with sound. Never write that a person has watched it unless they told you so. Then add the film, and any new facts, to `_shared/people.md`.

A later change goes to the step that owns it, then every step after it.
