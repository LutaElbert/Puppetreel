# In This Town

Short vertical 3D stories in the "In this town" format: one strange rule about a town, told by a deadpan narrator, that says something true about real life. Then the rule turns on the narrator. Original stories and our own puppets only: no Roblox characters, no real people, no story copied from a post.

The files, IDs and commands are the same as in [Confession Stories](../confession-stories/AGENTS.md). Read its steps, then use what is different here. Where the two disagree, this page wins, and its lengths and counts replace the ones there. `_shared/` in a step means this folder's own. For a new film, follow [making a film](../making-a-film.md). Run commands from this folder: `node _tools/film.mjs new|voices|ids|check|look|render films/<name>`.

## What is different
| Step | Here |
|---|---|
| story | The first line is the rule and starts at once. 12 to 16 short lines, 35 to 45 seconds, about 85 to 100 words. Show the rule's silly consequences, then the one time it matters, then catch the narrator. The last line should lead back to the first, so the film loops. The check asks about the rule instead of a secret. The parts in order: `_templates/stories/one-strange-rule.json` |
| voices | `me` is Leo telling the story: heard, but his mouth doesn't move. `leo` is Leo speaking in the scene. Same voice |
| acting | More `mood`: fine (a smile nobody believes). More `look`: camera, sky. More `hands`: umbrella, wave. There is no table, phone or window here, so leave out table, slam, phone and window. `"x"` and `"z"` move someone, and they stay there. Neighbours act by themselves: umbrellas in rain, wonder when it stops, tears in the sun |
| camera | `"place": "town"`, `"words": "one"` for one word at a time, `"weather"` and `"sounds"`. Shots can be as short as 0.8 seconds; change the picture every 1.5 to 3, so about 20 in all. Leave `phone` out |
| signs | `"signs": {"boat": "I'M FINE", "hall": "EVERYTHING IS FINE", "desk": "OK"}` in camera.json sets the words on Mara's boat, the town hall and the mayor's desk. Give each film its own. Left out, the boat and the desk are plain and the hall says TOWN HALL. If the studio is open, open the film again to see new signs |

## Weather
`"weather": [{"at": 0, "rain": 1, "sun": 0, "water": 0}, {"at": 16.8, "bolt": 1, "music": 0}]`. A row changes only what it names. `rain`, `sun` and `water` go from 0 to 1, where water 1 is a metre deep. `bolt` is lightning with thunder. `music` 0 stops the beat: use it just before a truth. A change exactly on a cut is there at once; anywhere else, water takes 2 to 3 seconds to rise or drain.

Neighbours cry as soon as `sun` is over 0.5. For a happy morning, use 0.5: it looks like early light. The boat, with Mara in it, and the bus show from about water 0.35, so keep them out of the picture until you want them.

## Transitions
A shot can say how it starts: `"enter": "whip"`. Each brings its own sound, already lined up with the cut, so don't add another one there.

| enter | Looks like | Use for |
|---|---|---|
| (leave it out) | a plain cut | almost every shot |
| whip | the camera swings across | going somewhere else |
| punch | a quick zoom in | a joke or a face |
| shake | the picture jolts | something breaks or goes wrong |
| flash | white, then the new picture | a new day, a big change. Never two within a second |
| dark | through black | time passes |

About one in three or four shots at most. Never on the one true moment.

## Sounds
Rain, thunder, birds, the beat and a soft low bump on cuts come by themselves from the weather and the shots. Add the rest in camera.json: `"sounds": [{"at": 12, "play": "splash", "loud": 0.7, "pan": -0.3}]`. `loud` is 0 to 2 (1 if left out), `pan` is -1 left to 1 right. Then run `ids`.

| For | Play |
|---|---|
| Moving, cutting | whoosh, swish, reverse, glitch, rise (1.4 seconds, so start it 1.4 before the hit), impact, drop, braam |
| Things people do | steps, typing, click, shutter, till, coin, gasp |
| Small and funny | boom, slide, stop, pop, boing, thud, ding, counter, honk, womp, scratch, crickets, mic, horn, boat, creak |
| Water and weather | splash, drip, umbrella, rumble, thunder |
| Feeling | heart, chime, sparkle, drone, sting, ring |

- Give a sound to what you can see or what was just said. If it does neither, leave it out.
- Put a joke's sound in the gap after the line, not on it.
- Stop the music and use almost nothing around the one true moment. The quiet is what makes it land.
- Usually 0.2 to 0.7 loud. Go over 1 only for one big joke.
- `node _tools/film.mjs mix films/<name>` makes only the sound, in a few seconds, as `05_check/sound.wav`.

## Where things are
Metres: x left to right, z towards the camera. The pavement is z 0 to 1.8. Leo's house is at x -3.3, Mara's at 3.3, the town hall and the mayor at 12.4. Three neighbours with a small, a normal and a huge umbrella stand at x -11.3, -9.9 and -8.2. The bus floats near x 12.6, z 9 and Mara's boat at x 3.3, both only when the water is up. 
For two people to talk, move one next to the other in acting.json: Mara at `"x": 3.2, "z": 0.6` and Leo at `"x": 1.7, "z": 0.6`.

Camera places that work. The picture is tall and narrow, so go far back to fit three people.

| Shows | Camera |
|---|---|
| the whole street | `p [-0.4, 5.6, 28] l [0.25, 3.5, -3]` |
| the three neighbours | `p [-9.7, 1.5, 13] l [-9.8, 1.5, 0.7]` |
| the mayor | `p [12.2, 1.75, 4.6] l [12.4, 1.2, 0.1]` |
| the bus, water 0.6 or more | `p [4, 2.4, 24] l [12.8, 1.5, 9]` |
| Mara's boat | `p [4.3, 1.9, 7.6] l [3.3, 1.2, 0.9]` |
| Leo and Mara talking, as above | `p [2.4, 1.6, 8] l [2.45, 1.3, 0.6]` |
| Leo close, looking at Mara | `"on": "leo", p [1.15, 1.42, 2.4] l [0, 1.32, 0]` |
| Mara close, looking at Leo | `"on": "mara", p [-1.2, 1.42, 2.6] l [0, 1.32, 0]` |
