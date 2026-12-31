---
name: flat-clip
description: Makes a short flat 2D cartoon clip with Puppetreel, 8 to 40 seconds long, from a one-sentence idea to a finished video with voices and sound. Two styles, bold ink outlines for jokes or layered cut paper for quiet stories, played by characters drawn in code, so no picture AI is needed and nothing costs money. Use when someone wants a 2D animation, a flat cartoon, a funny animated clip, a paper cutout or stop motion look, a short touching story, or a clip with Bo, Kit, Nan or Tim. Not for the 3D series; use confession-story or in-this-town for those.
---

# Make a flat clip

Work in `projects/flat-clips`. Read its `AGENTS.md` first: it lists every feeling, hand, thing, effect and command.

A clip works because of its **acting**. The usual failure is a slide show: right pictures, no thoughts. So decide what everybody thinks before you decide what anything looks like.

## 1. The idea
One person wants one small thing. Something gets in the way. The end must be **seen**, not only said. If the person gave no idea, offer three, one sentence each. The story must be your own: no known characters, no real people, no copied joke.

Then choose the style. **Ink** suits a joke. **Paper** suits something quiet and warm, with few movements.

A good paper story repeats one small thing on different days, and then shows it from the other person's side. [The Porch Light](../../../projects/flat-clips/clips/the-porch-light/clip.json) does this. Learn from how it's built, and write your own.

Good clips are small. Holding a balloon is enough. Two people are plenty.

## 2. The thoughts, then stop
Write what each person thinks, one thought after the other, in plain words: "Last one. Slowly." "I did it!" "Hm. My nose." "Oh no. Not now." Aim for one new thought a second in ink, and one every two seconds in paper. For the big moment, give each of these its own thought:

1. **Before.** They are sure of something. The surer they are, the funnier it gets.
2. **Notice.** Only the eyes and face change.
3. **The hit.** Fast and big.
4. **Let it land.** Hold it for a second. Add nothing.
5. **After.** What they make of it. The quietest face is often the best end.

Show the person the thoughts and the lines, and ask if the story is right. **Wait for the answer.** If they already said to go on without asking, go on.

## 3. Build it
1. `node _tools/clip.mjs new <name>`, then write `clip.json`. Every acting row gets its thought in `"thought"`.
2. `node _tools/clip.mjs voices clips/<name>` if anybody speaks. It prints when each line really ends: move the poses to fit the words.
3. `node _tools/clip.mjs check clips/<name>`. Fix everything under "fail". Think about each "look at".

## 4. Look, fix, look again
Run `look` and open `look.jpg`. Do at least two rounds. Look for:

- **Can you tell the thought without the words?** If not, choose a stronger feeling, a different look, or other hands.
- **Hands:** inside a thing, over the eyes, or holding nothing?
- **The big reaction:** close enough? Use `"see": "face"`.
- **The way between two poses:** take three pictures across the biggest move, such as `look clips/<name> 3.4,3.5,3.6`.
- **What people hold, drop and look at:** is it where their eyes go?

## 5. Fresh eyes
You know what it should show, so you can't judge whether it does. If you may start another agent, give it only `look.jpg` and ask: what happens, what does each person feel, and what looks wrong? If its story is not yours, fix the clip and not the explanation. If you can't, say that nobody else has looked at it.

## 6. Hand it over
Run `render` and give them the place of `film.mp4` and its length. Say plainly what is still weak. You can't hear it or see it move, so ask them to watch it with sound.
