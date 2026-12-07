// Boot and the one loop for The Dark Lighthouse. The world advances in
// fixed steps, dialogue types itself out letter by letter, the message
// line fades on its own clock, and the renderer paints the scene, the
// people and the inventory strip. ?shot=dock|cottage|lamp|ending stages
// a frozen frame for screenshots instead of running the loop.
import { STEP } from './config.js';
import { clearSave, freshState, hasSave, loadGame, saveGame } from './state.js';
import { createRenderer, HOW_TEXT } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { currentLine } from './dialogue.js';
import { SHOT_TIME, stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);
const audio = createAudio();

let state = freshState();
let clock = 0;
let howIndex = -1;
let lastScene = state.scene;

const SCENE_NAMES = { dock: 'Harbour Dock', shore: 'Rocky Shore', cottage: "Keeper's Cottage", lamp: 'The Lamp Room' };

function announce(message) {
  status.textContent = message;
}

function newGame() {
  clearSave();
  state = freshState();
  state.screen = 'play';
  state.message = { text: 'Dusk, and the lighthouse is dark. A ship is coming in through the storm. Wren, the keeper\'s apprentice, stands on the harbour dock. Talk to Old Bram — click him, or press Tab then Enter.', t: 0 };
  announce('The Dark Lighthouse. Talk to Old Bram on the dock.');
  audio.cue('click');
}

function continueGame() {
  const loaded = loadGame();
  if (!loaded) {
    newGame();
    return;
  }
  state = loaded;
  state.message = { text: 'Welcome back, Wren. The storm waited for you. Press H if you need a hint.', t: 0 };
  announce('Game continued.');
  audio.cue('click');
}

const input = createInput(canvas, renderer, {
  getState: () => state,
  canContinue: () => hasSave(),
  unlockAudio: () => audio.unlock(),
  onCue: (name) => {
    if (name) audio.cue(name);
  },
  onNewGame: newGame,
  onContinue: continueGame,
  onMenu: () => {
    state.screen = 'title';
    announce('The Dark Lighthouse. New game or continue.');
  },
  onHow: () => {
    howIndex = 0;
    state.screen = 'play';
    state.scene = 'dock';
    state.message = { text: HOW_TEXT.join(' '), t: 0 };
    announce('How to play. ' + HOW_TEXT.join(' '));
  },
  onSound: (on) => audio.setEnabled(on),
  onWin: () => {
    state.screen = 'ending';
    saveGame(state);
    announce('The lamp burns again. The ship is safe. The end.');
  },
  announce,
});

function step(dt) {
  clock += dt;
  audio.tick(dt);
  if (state.screen !== 'play') return;
  state.playSeconds += dt;
  input.stepWalk(state, dt);
  // Dialogue typewriter
  if (state.dialogue) {
    const line = currentLine(state);
    if (line && state.dialogue.chars < line.text.length) {
      state.dialogue.chars = Math.min(line.text.length, state.dialogue.chars + dt * 55);
    }
  }
  // Narration line lifetime
  if (state.message) {
    state.message.t += dt;
    if (state.message.t > 14) state.message = null;
  }
  // Autosave at puzzle beats, quietly; the cue is cleared once read
  if (state.cue === 'pickup' || state.cue === 'unlock' || state.cue === 'ignite' || state.cue === 'combine') saveGame(state);
  state.cue = null;
  // Announce and autosave scene changes for screen-reader players
  if (state.scene !== lastScene) {
    lastScene = state.scene;
    announce(SCENE_NAMES[state.scene] ?? state.scene);
    saveGame(state);
  }
}

function runShot(name) {
  state = stageShot(name, freshState());
  let painted = 0;
  function paint() {
    renderer.draw(state, SHOT_TIME, false);
    painted += 1;
    if (painted < 3) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let last = performance.now();
  let accumulator = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, 0.25);
    last = now;
    while (accumulator >= STEP) {
      step(STEP);
      accumulator -= STEP;
    }
    renderer.draw(state, clock, hasSave());
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.screen === 'play') saveGame(state);
  });
  announce('The Dark Lighthouse. A point and click mystery. Press Enter to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
