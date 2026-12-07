# The Dark Lighthouse — a point-and-click mystery

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/LewisZhang02/point-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/LewisZhang02/point-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

Entry for the make.fun bounty **Make the best point and click game**
(best-point-and-click-game-20261206-2000).

The lamp has gone out, the keeper is hurt, and a ship is feeling her way
toward the rocks. You are Wren, the keeper's apprentice. Talk to Old Bram
on the dock, fish the spare key off the cliff ledge with a hook on a rope,
unlock the gate, gather the lamp tools in the cottage, and light the great
lens before the ship strikes: free the gear, trim the wick, fill the oil,
then — and only then — the match.

## Play

`node serve.ts` serves `game/` on port 8080; open the printed local
address in a desktop browser. The game is plain static files with no build
step and no network requests: every picture is drawn with canvas paths and
every sound is synthesised with WebAudio.

- Mouse: click to walk and interact, right-click to look
- Inventory: click an item to select it, click a hotspot to use it, click
  another item to combine
- Keyboard: Tab chooses a hotspot, Enter uses it, arrows walk, 1-3 answer
  in dialogue, H for a hint, M for sound
- Save and Continue keep your place between visits

## The night, scene by scene

Four painted scenes carry one linked puzzle chain: the harbour dock,
where Bram trusts you with his oil flask; the rocky shore, where a hook
on a rope fishes the brass key off the cliff ledge; the keeper's
cottage, where Elias, his logbook and Mackerel the cat hold the lamp's
secrets; and the lamp room, where the gear, wick, oil and match come
together under the great lens. Both people you can talk to remember
what you have done, and the hint button always knows the next step.

## Structure

`game/src/` is split by job: `scenes.js` maps the places and hotspots,
`art.js` paints the four scenes, `characters.js` draws the people,
`dialogue.js` holds the two conversation trees, `puzzles.js` runs the
puzzle chain and the hint ladder, `render.js` draws the dialogue box and
inventory strip, `input.js` turns clicks and keys into intentions,
`audio.js` synthesises the harbour, and `shots.js` stages the screenshots.

`main.ts` (Node 22, built-ins only) copies `game/` and `screenshots/` to
the output directory and writes `dossier.json` with the vendored make.fun
library, as the kit requires.
