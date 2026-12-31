# 04_camera - choose what we see

One job: write `films/<name>/04_camera/camera.json`.

## Inputs
- This film: `films/<name>/01_story/story.md` (who says what), `films/<name>/02_voices/lines.json`, `films/<name>/03_acting/acting.json`
- Every film: `_shared/look.md`, `_shared/lessons.md` (the camera rows)

## Process
1. Set `length` in seconds, and `phone` to the two short texts on the phone screen. The blank film shows a message from Dad, so change it. With no message in the story, use a time and a day, like `["23:40", "Tuesday"]`. Leave `light` and `actors` as they are. `rain` can be false.
2. Add shots. Each lasts until the next one starts:
   `{ "name": "Mara", "at": 3.4, "on": "mara", "p": [1.55, 1.42, 2.3], "l": [0.02, 1.26, 0], "push": 1.6 }`
   - `p` is where the camera is, `l` is what it looks at. With `on`, sideways numbers count from that person. Without it, from the middle of the room.
   - `push` moves in slowly. 1 is gentle, 3 is strong, below 0 moves out.
   - Starting points: whole room `p [0, 1.85, 8.4] l [0, 1.4, 0]`; both people `p [0, 1.6, 7.5] l [0, 1.2, 0]`, with a push of 0.6 at most or their heads are cut off; close on Mara `p [1.25, 1.36, 1.95] l [0.02, 1.3, 0]`; close on Leo `p [-1.3, 1.38, 1.95] l [-0.02, 1.31, 0]`; the phone from above `p [0.05, 2.3, 2.1] l [0.03, 0.9, 0.4]`.
3. 7 to 11 shots, 2 to 5 seconds each. Cut on a line or a reaction. Start wide, end on both people.
4. Only if the story needs one, add a sound: `"sounds": [{ "at": 12, "play": "creak", "loud": 0.4 }]`. Rain, piano, table hits and phone taps come by themselves. A wrong name gives you the list. Most of these films need none.
   A shot can also start with a transition: `"enter": "dark"` (time passes), or whip, punch, shake, flash. It brings its own sound. These films rarely need one.
5. Run `node _tools/film.mjs ids films/<name>` to give new shots and sounds their ID, then `node _tools/film.mjs look films/<name>` and open `05_check/look.jpg`. Add seconds to see exact moments: `look films/<name> 3.2,18.9`. Each run replaces the last pictures. Fix what's wrong and look again.

## Check
In every picture you can tell who feels what, the face that matters isn't hidden, and words don't cover it.
