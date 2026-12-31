---
name: paper-story
description: Makes a short, touching story in a cut paper style with Puppetreel, 25 to 45 seconds long, from a one-sentence idea to a finished video with voices and sound. Layered paper, jointed paper dolls, lamplight, very small movements, and a turn at the end that shows the other person's side. Drawn in code, so it's free and needs no picture AI. Use when someone wants a paper cutout animation, a stop motion look, a minimal movement story, an emotional family story, or a reel in the style of The Porch Light. For a quick joke with bold outlines, use flat-clip.
---

# Make a paper story

Work in `projects/flat-clips`. Read its `AGENTS.md` first: it lists every feeling, thing, place and command. Then look at [The Porch Light](../../../projects/flat-clips/clips/the-porch-light/clip.json), which was made this way. Learn from how it's built, and never reuse its story.

Paper people hardly move. The feeling comes from the **story, the light and the cuts**. If the story isn't strong, more movement won't save it.

## 1. Find the story
It needs four things:

1. **One small habit** at home that somebody finds annoying. It must be something you can see: a light, a second plate, a shoe, a phone call.
2. **It happens again.** Three times, on named days, a little shorter and more tired each time.
3. **One night something is different,** and the annoyed person looks properly for the first time.
4. **The other side.** The habit was love all along. We **see** the reason before anybody says it.

Test it in one sentence: "He thinks she ___. Really, she ___." If the second half isn't a small surprise, find another habit.

If the person gave no idea, offer three, each in that one sentence. The story must be your own: no known characters, no real people, and no copying of a video they show you. Take only how it's told.

## 2. Write it, then stop
Write the shots as a short list: the day, who we see, what they think, what they say. Keep to:

- **Two people, two places.** One is usually lit and the other dark.
- **At most ten lines, most under six words.** Nobody explains the lesson. "You never forgot" is enough.
- **One thing that carries the story,** close up, every time it's used.
- **An ending that repeats the habit,** now with love.

Show the person the list and ask if the story is right. **Wait for the answer.** If they already said to go on without asking, go on.

## 3. Build it
1. `node _tools/clip.mjs new <name> paper` starts a paper clip with two places, night and a light. If the story is a habit at home that turns out to be love, use `new <name> the-other-side` instead: it starts from `_templates/stories/the-other-side.json`, a whole story with its acting. Change more than the words, so it becomes a story of its own.
2. Write `clip.json`. Every acting row gets its thought in `"thought"`.
3. `node _tools/clip.mjs voices clips/<name>`, then move the poses to fit when each line really ends.
4. `node _tools/clip.mjs check clips/<name>`. Fix everything under "fail". Think about each "look at".

What makes it work:

- **Light tells the story.** Use `"night": true` and one or two things that glow. Let a light go on or off at the turn.
- **A new shot every 1.5 to 4 seconds.** Whole, half, the thing close up, then a face. Save the slowest push into a face for the moment somebody understands.
- **On every new day, start with a cut:** a camera row, a tag with the day, and an acting row with `"x"`, all at the same second. Without `"x"` people still finish yesterday's move.
- **Hold still after the turn.** Two seconds of one quiet face, with no words.
- **Every click, step and night sound** needs its own row. There's no music, so silence is part of it. Use it on purpose.

## 4. Look, fix, look again
Run `look` and open `look.jpg`. Do at least two rounds. Look for:

- **Can you follow it with the words covered?** Above all the turn.
- **Hands:** in front of a mouth, inside a thing, or not quite touching the switch?
- **The first picture of each shot:** the right pose already, and eyes open? Check 0.1 seconds after each cut.
- **Edges:** in a tall video only about 730 of the 1920 are seen at `"tall": 1300`. Is the important thing cut off?
- **Dark shots:** can you still read the face?

## 5. Fresh eyes
You know what it means, so you can't judge whether it shows. If you may start another agent, give it only `look.jpg` and ask what happens and why the ending matters. If it misses the turn, fix the clip and not the explanation. If you can't, say that nobody else has looked at it.

## 6. Hand it over
Run `render` and give them the place of `film.mp4` and its length. Say plainly what is still weak. You can't hear it or see it move, so ask them to watch it with sound.
