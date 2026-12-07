// Screenshot staging behind ?shot=dock|cottage|lamp|ending. Each scene is
// the real game in a real mid-story state: the cover shows the painted
// dock, Wren, Bram mid-sentence, sparkling hotspots and two inventory
// objects; later shots show the cottage puzzle and the lamp room checklist
// nearly complete. The clock is frozen so the frame is always the same.
import { give } from './state.js';
import { startDialogue } from './dialogue.js';

export const SHOT_TIME = 2.4;

export function stageShot(name, state) {
  state.screen = 'play';
  if (name === 'cottage') {
    state.scene = 'cottage';
    state.player.x = 880;
    state.player.y = 516;
    state.player.facing = 1;
    state.flags = { met_bram: true, took_rope: true, took_hook: true, got_key: true, gate_open: true, met_elias: true, read_logbook: true, took_matches: true, took_shears: true };
    state.inventory = [];
    give(state, 'matches');
    give(state, 'shears');
    give(state, 'flask_empty');
    give(state, 'grapple');
    state.hoverId = 'oil_barrel';
    startDialogue(state, 'elias');
    state.dialogue.node = 'elias_order';
    state.dialogue.line = 0;
    state.dialogue.chars = 999;
    return state;
  }
  if (name === 'lamp') {
    state.scene = 'lamp';
    state.player.x = 760;
    state.player.y = 522;
    state.player.facing = 1;
    state.flags = { met_bram: true, took_rope: true, took_hook: true, got_key: true, gate_open: true, met_elias: true, read_logbook: true, took_matches: true, took_shears: true, took_wrench: true, gear_freed: true, wick_trimmed: true };
    state.inventory = [];
    give(state, 'flask_full');
    give(state, 'matches');
    give(state, 'wrench');
    give(state, 'shears');
    state.selected = 'flask_full';
    state.hoverId = 'reservoir';
    state.message = { text: 'Gear freed, wick trimmed. One thing left before the match: pour the oil into the reservoir. The ship\'s lights are close now.', t: 0 };
    return state;
  }
  if (name === 'ending') {
    state.screen = 'ending';
    state.scene = 'shore';
    state.won = true;
    state.flags = { lamp_lit: true, gear_freed: true, wick_trimmed: true, reservoir_filled: true };
    state.inventory = [];
    give(state, 'matches');
    give(state, 'brass_key');
    state.playSeconds = 754;
    return state;
  }
  // Default: the cover. Dock at dusk, Wren mid-conversation with Bram,
  // rope and hook already in the inventory, the boat hotspot glowing.
  state.scene = 'dock';
  state.player.x = 770;
  state.player.y = 512;
  state.player.facing = 1;
  state.flags = { took_rope: true, took_hook: true };
  state.inventory = [];
  give(state, 'rope');
  give(state, 'hook');
  state.hoverId = 'boat';
  startDialogue(state, 'bram');
  state.dialogue.node = 'bram_first';
  state.dialogue.line = 0;
  state.dialogue.chars = 999;
  return state;
}
