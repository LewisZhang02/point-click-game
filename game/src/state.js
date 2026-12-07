// The whole game state in one plain object, plus save and load. Flags carry
// every puzzle fact (met Bram, gate unlocked, wick trimmed ...), inventory
// is a list of item ids, and dialogue progress lives here too so a saved
// game resumes mid-conversation exactly where it left off.
import { SAVE_KEY } from './config.js';

export const ITEMS = {
  flask_empty: { name: 'Empty Oil Flask', blurb: 'A tin flask, dry as a bone. It smells faintly of lamp oil.' },
  flask_full: { name: 'Flask of Lamp Oil', blurb: 'Full to the brim with golden lamp oil. Heavy and promising.' },
  rope: { name: 'Coil of Rope', blurb: 'Good harbour rope, salt-stiff but strong.' },
  hook: { name: 'Rusty Hook', blurb: 'A cargo hook, rusty at the tip. Still keen enough to catch.' },
  grapple: { name: 'Hook on a Rope', blurb: 'Rope tied fast to the cargo hook. Ready to throw and haul.' },
  brass_key: { name: 'Brass Key', blurb: 'A heavy brass key, green at the edges from sea air.' },
  matches: { name: 'Box of Matches', blurb: 'A dry box of matches from the cottage mantel.' },
  shears: { name: 'Trimming Shears', blurb: 'Small, sharp shears for trimming a lamp wick.' },
  wrench: { name: 'Iron Wrench', blurb: 'A solid wrench. Elias keeps it oiled and ready.' },
};

export function freshState() {
  return {
    screen: 'title', // title | play | ending
    scene: 'dock',
    player: { x: 330, y: 512, targetX: null, facing: 1, walking: false, walkPhase: 0, pending: null },
    inventory: [],
    selected: null,
    flags: {},
    dialogue: null, // { tree, node, lineIndex, chars }
    message: null, // { text, until } narration line
    hoverId: null,
    focusIndex: -1, // keyboard hotspot focus
    sound: true,
    startedAt: 0,
    playSeconds: 0,
    won: false,
    endingAt: 0,
  };
}

export function has(state, item) {
  return state.inventory.includes(item);
}

export function give(state, item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
}

export function take(state, item) {
  state.inventory = state.inventory.filter((id) => id !== item);
  if (state.selected === item) state.selected = null;
}

export function saveGame(state) {
  try {
    const data = {
      version: 1,
      scene: state.scene,
      player: { x: state.player.x, y: state.player.y, facing: state.player.facing },
      inventory: state.inventory,
      flags: state.flags,
      playSeconds: state.playSeconds,
      won: state.won,
    };
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function loadGame() {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || data.version !== 1 || typeof data.scene !== 'string' || !Array.isArray(data.inventory)) return null;
    const state = freshState();
    state.screen = data.won ? 'ending' : 'play';
    state.scene = data.scene;
    state.player.x = data.player?.x ?? state.player.x;
    state.player.y = data.player?.y ?? state.player.y;
    state.player.facing = data.player?.facing ?? 1;
    state.inventory = data.inventory.filter((id) => ITEMS[id]);
    state.flags = data.flags ?? {};
    state.playSeconds = data.playSeconds ?? 0;
    state.won = Boolean(data.won);
    return state;
  } catch {
    return null;
  }
}

export function hasSave() {
  try {
    return window.localStorage.getItem(SAVE_KEY) !== null;
  } catch {
    return false;
  }
}

export function clearSave() {
  try {
    window.localStorage.removeItem(SAVE_KEY);
  } catch {
    // Storage can be off; a fresh game simply starts over in memory.
  }
}
