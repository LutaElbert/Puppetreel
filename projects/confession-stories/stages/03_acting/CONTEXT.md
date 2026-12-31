# 03_acting - decide what they feel and do

One job: write `films/<name>/03_acting/acting.json`.

## Inputs
- This film: `films/<name>/01_story/story.md`, `films/<name>/02_voices/lines.json`
- Every film: `_shared/lessons.md` (the acting rows)

## Process
Each row says that from second `at`, this person feels, looks and holds their hands like this, until their next row.

`{ "who": "leo", "at": 18.6, "mood": "furious", "look": "other", "hands": "slam" }`

| | Words you can use |
|---|---|
| `mood` | calm, worried, guilty, sad, shocked, hurt, angry, furious, crying, tender, hopeful |
| `look` | other (each other), phone, down, away, window (behind them, so the face turns from the camera) |
| `hands` | rest (at the sides), heart, table, cover (mouth and face), phone (tap it), slam (hit the table), hold (reach for the other's hand) |

- Rows have an `"id"`. Leave it out on a new row, then run `node _tools/film.mjs ids films/<name>`.
- Both `mara` and `leo` need a row at 0. Rows can be in any order.
- Feelings take about half a second to show; shocked and furious are instant. Tears take about a second: crying has the most, then sad, tender and hurt. Save them, so the strongest moment has somewhere to go.
- `sad` and `tender` already show tears. Where nobody should be crying yet, use worried or guilty.
- Change the listener too. A reaction starts just before the hard word ends, not after. If the camera cuts to that person, start it at the cut. The cuts come in the next step, so come back and line these up.
- `hold` needs both people at about the same time.
- `slam` adds a bang and shakes the camera, `phone` adds a tap. The table hit lands 0.3 seconds after `at`. One slam a film at most.
- To play a message, someone uses `phone` about a second before the voice starts.

## Check
Read only the acting, without the script. The story should still be clear. Someone who hasn't read the script judges this best. If there is nobody, say in `check.md` that you already knew the story. Pictures come in the next step, so check again if you change the acting there.
