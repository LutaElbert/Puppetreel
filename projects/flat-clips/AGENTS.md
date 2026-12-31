# Flat clips

Short 2D cartoons, 8 to 40 seconds, in one of two styles: ink or cut paper. The characters are drawn in code, so they always look the same, a new pose is free, and no picture AI is needed. One clip is one file: `clips/<name>/clip.json`. The skill `flat-clip` says how to make a good joke, and `paper-story` how to make a quiet story in paper. This page says what there is.

Original stories only: no known characters, no real people, no copied joke. A flat clip can't be opened in the studio yet. Change the file, then run the tool.

## Commands
Run them from this folder.

| Command | Does |
|---|---|
| `node _tools/clip.mjs new <name>` | starts a clip that already works. Add `paper` for the paper style, or the name of a template in `_templates/stories`, such as `small-disaster` |
| `node _tools/clip.mjs voices clips/<name>` | records new and changed lines with the free voices |
| `node _tools/clip.mjs check clips/<name>` | finds mistakes, and says where it doesn't move enough |
| `node _tools/clip.mjs look clips/<name> 1,2.5` | pictures of those seconds in `look.jpg`. No times: one for every pose |
| `node _tools/clip.mjs render clips/<name>` | makes `film.mp4`, in a few seconds |

## Two styles
`"style"` changes how everything is drawn. The people, things, places and acting stay the same.

- **ink** (used if left out): thick black outlines and lively movement. Best for jokes. About one new thought a second.
- **paper**: layers of cut paper with shadows, brass pins in the joints, and words on paper strips. People change only 8 times a second, like puppets moved by hand. Best for quiet, warm stories. Half as many poses is enough: let the light, the layers and the cuts do the work.

In paper, `"night": true` with something that glows is the strongest look. Darkness then falls everywhere except around the light.

## The picture
Places are measured in a space 1920 wide and 1080 tall. x goes right, y goes **down**. The floor is at y 940. A person is about 560 tall: head at y 510, shoulders at 630, hands at rest at 790. A table top is at y 700.

`"shape"`: wide (1920x1080) or tall (1080x1920). `"place"`: room, street, park, porch or plain. `"night": true` makes it dark. `"wall"` and `"ground"` change the two big colours. `"words": false` hides the captions.

## People
`"people": {"bo": {"x": 760}}`, 1 to 4 of them, at least 120 apart.

| Who | Looks like |
|---|---|
| bo | orange hat, blue sweater |
| kit | hair in two puffs, yellow top |
| nan | grey bun, glasses, purple top, a bit shorter |
| tim | brown mop, green top, a child |

For somebody new, change one of them: `"looks": {"top": "#D9654C", "hair": "#2A1B1E", "head": "mop", "size": 0.8}`. It can change skin, top, trim, legs, shoes, hair, hat, band and nose (colours), head (beanie, puffs, bun, mop), glasses (0 or 1) and size (0.5 to 1.4).

## Acting
One row is one thought: `{"at": 3.9, "who": "bo", "feel": "uhoh", "look": "house", "hands": "ready", "thought": "Oh no."}`. Everybody needs a row at 0. A row says **everything** about the pose: what it leaves out goes back to calm, ahead and rest. The way there is made for you: eyes first, a small pull back, the move, a little too far, settle. So are breathing, blinking and the mouth.

| Part | Choices |
|---|---|
| feel | calm, careful, happy, proud, laugh, smug, tender, uhoh, shock, worried, sad, crying, annoyed, angry, strain, sneezy, relief, breath, blow, deadpan, sleepy, confused |
| look | ahead, left, right, up, down, a person, a thing's id, or a point `[x, y]`. The head turns that way |
| turn | left, right or front, when the body should not follow the look |
| hands | rest, up, out, hips, cheeks, cover, fists, together, knees, ready, nose, chin, mouth, head, wave, point |
| left, right | a point `[x, y]` for one hand, seen from us. An arm reaches about 185 from the shoulder. `check` says how far it gets |
| how | quick (a fright), normal, slow (a careful move, a sinking feeling) |
| to, pace | walk to this x. pace: stroll, walk or run. Walking takes time: 250 a second, stroll 150, run 560 |
| jump | how high, such as 70 |
| x | puts them at this x at once, already in the new pose. Only for the moment of a cut |
| tune | changes single numbers of the face, such as `{"nr": 1}` for a red nose. The names are in `flat/poses.js` |

A pose needs half a second to be read, a slow one nearly a second, a big feeling more.

## Things
`{"id": "cake", "kind": "cake", "x": 900, "y": 700, "moves": [...]}`. y is where its foot stands; without it, the floor.

- **Can be held:** cup, cake, card, ball, box, gift, phone, book, letter, sandwich, balloon, bag, clock, umbrella, plant
- **Stand still:** cards (a card house), table, chair, armchair, blanket (goes in front of somebody in the armchair), door, bench, tree, switch
- **Can glow:** lamp, lantern, window. `"open": true` starts them lit, and at night they light up what's near

`size`, `colour`, and for a table `wide`. `"layer": "back"` puts it behind people; otherwise it's in front. `"open": true` starts a door, box or gift open. `"hidden": true` hides it until it appears.

| Move | Does |
|---|---|
| `{"at": 1, "in": "bo.right"}` | into that hand, and it stays there |
| `{"at": 3, "to": [900, 700], "take": 0.5, "arc": 120}` | goes there. arc: thrown that high. spin: how far it turns |
| `{"at": 5, "do": "fall", "onto": 700, "push": 200}` | falls, bounces and lies still. onto: how far down, the floor if left out. push: sideways |
| `{"at": 5, "do": "roll", "push": 300}` | rolls away |
| `"do"`: shake, tip, open, close, appear, pop | pop makes it vanish |
| `"do"`: on, off | for what glows, and for the switch |
| `"do": "collapse"` | only for cards |

## Effects
`{"at": 3.95, "do": "marks", "on": "bo"}`. `on` is a person, a thing or a point.

marks (surprise), sweat, puff (a breath), dust (feet and landings), steam, hearts, question, exclaim, sleep, speed, tears, and jolt, which shakes the whole picture and needs no `on`. steam, sleep and tears go on for `"for"` seconds.

## Camera
`{"at": 0, "on": "bo", "see": "face"}`. `see`: face, half or whole. `on` can be a list, and it follows people who walk. Add `x` and `y` to shift it. Or look at a place: `{"at": 0, "x": 860, "y": 490, "tall": 650}`, where tall is how much height fits in the picture.

A row is a cut. `"move": 0.8` glides there instead. `push` moves in slowly during the shot (0.05 if left out). Change the framing every 2 to 5 seconds.

A row can also have its own `"place"`, so a clip can cut between a porch and a room. Keep the two sets of people and things far apart, such as x 900 and x 3500. To sit in an armchair, give every row of that person `"tune": {"crouch": 62}`, and put their hands on the blanket with `left` and `right`.

## Tags
`{"at": 8.8, "text": "TUESDAY"}` hangs a small sign from the top, for a day, a place or "LATER". `for` is how long, 1.6 seconds if left out.

## Lines and sounds
`{"at": 1.9, "who": "bo", "text": "Nobody breathe."}`, with `"how"`: slow or fast. Few words: many good clips have one line, or none.

`{"at": 9.55, "play": "whoosh", "loud": 0.6}`. The names are in [In This Town](../in-this-town/AGENTS.md#sounds). There is no music, so every hit, step and fast move needs its own sound. Put a joke's sound just after the joke.
