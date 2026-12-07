// Mouse and keyboard, translated into game intentions. A click walks Wren
// to the hotspot first and only then interacts, the way the classics do;
// a right-click looks instead. The keyboard can do everything the mouse
// can: Tab cycles hotspots, Enter uses the focused one, arrows walk, and
// number keys answer dialogue choices.
import { DIALOGUE_BOX, STAGE } from './config.js';
import { SCENES, findHotspot, hotspotAt, visibleHotspots } from './scenes.js';
import { BUTTONS, slotRect, titleButtons } from './render.js';
import { advanceDialogue, pickChoice, visibleChoices } from './dialogue.js';
import { applyEffect, combineItems, hintFor, interact, useItemOn } from './puzzles.js';
import { ITEMS, saveGame } from './state.js';

export function createInput(canvas, renderer, hooks) {
  const { onCue, onNewGame, onContinue, onMenu, announce } = hooks;
  let keys = new Set();

  function stagePos(event) {
    return renderer.toStage(event.clientX, event.clientY);
  }

  function walkTo(state, x, pending) {
    const scene = SCENES[state.scene];
    const target = Math.min(scene.walkMax, Math.max(scene.walkMin, x));
    state.player.targetX = target;
    state.player.pending = pending;
    state.player.facing = target >= state.player.x ? 1 : -1;
    state.player.walking = true;
  }

  function arrive(state) {
    const pending = state.player.pending;
    state.player.pending = null;
    state.player.walking = false;
    if (!pending) return;
    const hotspot = findHotspot(state, pending.hotspotId);
    if (!hotspot) return;
    state.player.facing = hotspot.face ?? state.player.facing;
    if (pending.look) {
      lookAt(state, hotspot);
      return;
    }
    if (state.selected && useItemOn(state, state.selected, hotspot)) {
      onCue(state.cue);
      return;
    }
    interact(state, hotspot);
    onCue(state.cue);
    if (state.won && state.screen === 'play') {
      state.endingAt = 0;
      window.setTimeout(() => hooks.onWin(), 2600);
    }
  }

  function lookAt(state, hotspot) {
    const looks = {
      bram: 'Old Bram: sixty years of harbour weather in one face. He trusts Wren with his boat, his flask, and tonight, his hope.',
      elias: 'Elias, keeper of this light for forty years, ankle bandaged, pride intact. He is watching Wren the way teachers watch — hoping to be surpassed.',
      rope_coil: 'A coil of harbour rope. Every dock has one; every apprentice learns to tie one blindfolded.',
      hook_barrel: 'A cargo hook resting on a barrel. Rusty, keen, and — tied to a rope — able to fish things down from high places.',
      crates: 'Fish crates waiting for a morning that depends on tonight.',
      boat: 'The good boat PATIENCE, riding the swell at her mooring.',
      lantern_post: 'A dock lantern: brave, small, and not nearly enough for a ship.',
      dark_lighthouse: 'The lighthouse, dark. It should never be dark.',
      ledge: 'A cliff ledge above the tide pools. Something brass glints up there, kept safe from gulls and from hands.',
      tidepool: 'A tide pool holding a small, unbothered world.',
      gate: 'An iron gate with a brass padlock. Elias locks it against the night; tonight the night is the problem.',
      tower: 'The tower: 87 steps Wren has counted a hundred times.',
      ship: 'A ship feeling her way in through the storm, steering by hope.',
      ship_close: 'The ship, closer now. Her lights search the dark for a light that is not there. Yet.',
      mantel: 'The mantel: a clock, a photograph of a younger Elias, and the matches.',
      fireplace: 'A low, kind fire. Elias keeps it for whoever comes in from the storm.',
      logbook: 'The keeper\'s logbook, forty years of weather and lamp-light in careful handwriting.',
      drawer: 'The table drawer. Elias keeps the lamp tools here, each in its cloth.',
      oil_barrel: 'The oil barrel, full and golden. The lamp drinks from a flask, not a barrel.',
      toolbox: 'The toolbox under the stairs, smelling of oil and iron.',
      cat: 'Mackerel the cat, supervising the storm from the rug.',
      window: 'Rain on glass, and the sea showing its teeth beyond.',
      lens: 'The great lens: a cathedral of prisms that turns one flame into a road across the water.',
      reservoir: 'The oil reservoir beneath the burner. A sight glass shows its level.',
      wick: 'The wick. Ragged wicks smoke; trimmed wicks sing.',
      gear: 'The turning gear that sweeps the beam. Salt and rust have seized it.',
      lamp_window: 'The rocks below, and the ship beyond them.',
    };
    state.message = { text: looks[hotspot.id] ?? hotspot.label, t: 0 };
    onCue('click');
  }

  function pressButton(state, id) {
    if (id === 'hint') {
      state.message = { text: `Hint: ${hintFor(state)}`, t: 0 };
      onCue('click');
      announce(`Hint. ${hintFor(state)}`);
    } else if (id === 'sound') {
      state.sound = !state.sound;
      hooks.onSound(state.sound);
      onCue('click');
    } else if (id === 'save') {
      const ok = saveGame(state);
      state.message = { text: ok ? 'Saved. The storm will wait for you — Continue will bring you back to this exact moment.' : 'Saving is unavailable in this browser, but the game goes on.', t: 0 };
      onCue('click');
    } else if (id === 'menu') {
      saveGame(state);
      onMenu();
    }
  }

  function clickPlay(state, pos, isLook) {
    // Dialogue first: choices, then advance
    if (state.dialogue) {
      if (state.dialogue.choosing) {
        const choices = visibleChoices(state);
        for (let i = 0; i < choices.length; i += 1) {
          const cy = DIALOGUE_BOX.choiceY + i * DIALOGUE_BOX.choiceStep;
          if (pos.x >= 140 && pos.x <= 1180 && pos.y >= cy - 22 && pos.y <= cy + 8) {
            const effect = pickChoice(state, i);
            applyEffect(state, effect);
            onCue('click');
            return;
          }
        }
        return;
      }
      advanceDialogue(state);
      onCue('click');
      return;
    }
    // Buttons
    for (const b of BUTTONS) {
      if (pos.x >= b.x && pos.x <= b.x + b.w && pos.y >= b.y && pos.y <= b.y + b.h) {
        pressButton(state, b.id);
        return;
      }
    }
    // Inventory slots
    for (let i = 0; i < state.inventory.length; i += 1) {
      const r = slotRect(i);
      if (pos.x >= r.x && pos.x <= r.x + r.w && pos.y >= r.y && pos.y <= r.y + r.h) {
        const item = state.inventory[i];
        if (state.selected && state.selected !== item) {
          if (combineItems(state, state.selected, item)) {
            onCue(state.cue);
          } else {
            state.selected = item;
            onCue(state.cue ?? 'click');
          }
        } else if (state.selected === item) {
          state.selected = null;
          state.message = { text: `${ITEMS[item].name}: ${ITEMS[item].blurb}`, t: 0 };
          onCue('click');
        } else {
          state.selected = item;
          onCue('click');
        }
        return;
      }
    }
    if (pos.y > STAGE.sceneBottom) {
      state.selected = null;
      return;
    }
    // Hotspots, then plain walking
    const hotspot = hotspotAt(state, pos.x, pos.y);
    if (hotspot) {
      walkTo(state, hotspot.standX, { hotspotId: hotspot.id, look: isLook });
      onCue('click');
      return;
    }
    walkTo(state, pos.x, null);
  }

  canvas.addEventListener('pointermove', (event) => {
    const state = hooks.getState();
    const pos = stagePos(event);
    if (state.screen === 'title') {
      const buttons = titleButtons(hooks.canContinue());
      state.titleHover = buttons.findIndex((b) => pos.x >= b.x && pos.x <= b.x + b.w && pos.y >= b.y && pos.y <= b.y + b.h);
      canvas.style.cursor = state.titleHover >= 0 ? 'pointer' : 'default';
      return;
    }
    if (state.screen !== 'play') return;
    const hotspot = pos.y <= STAGE.sceneBottom ? hotspotAt(state, pos.x, pos.y) : null;
    state.hoverId = hotspot?.id ?? null;
    state.buttonHover = BUTTONS.find((b) => pos.x >= b.x && pos.x <= b.x + b.w && pos.y >= b.y && pos.y <= b.y + b.h)?.id ?? null;
    if (state.dialogue?.choosing) {
      const choices = visibleChoices(state);
      state.choiceHover = -1;
      for (let i = 0; i < choices.length; i += 1) {
        const cy = DIALOGUE_BOX.choiceY + i * DIALOGUE_BOX.choiceStep;
        if (pos.x >= 140 && pos.x <= 1180 && pos.y >= cy - 22 && pos.y <= cy + 8) state.choiceHover = i;
      }
    }
    canvas.style.cursor = hotspot || state.buttonHover ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerdown', (event) => {
    hooks.unlockAudio();
    const state = hooks.getState();
    const pos = stagePos(event);
    if (state.screen === 'title') {
      const buttons = titleButtons(hooks.canContinue());
      const hit = buttons.find((b) => pos.x >= b.x && pos.x <= b.x + b.w && pos.y >= b.y && pos.y <= b.y + b.h);
      if (hit?.id === 'new') onNewGame();
      else if (hit?.id === 'continue') onContinue();
      else if (hit?.id === 'how') hooks.onHow();
      return;
    }
    if (state.screen === 'ending') {
      onNewGame();
      return;
    }
    clickPlay(state, pos, event.button === 2);
  });

  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  window.addEventListener('keydown', (event) => {
    hooks.unlockAudio();
    const state = hooks.getState();
    keys.add(event.key.toLowerCase());
    if (['tab', 'arrowleft', 'arrowright', ' '].includes(event.key.toLowerCase())) event.preventDefault();
    if (state.screen === 'title') {
      if (event.key === 'Enter' || event.key === ' ') {
        if (hooks.canContinue()) onContinue();
        else onNewGame();
      }
      return;
    }
    if (state.screen === 'ending') {
      if (event.key === 'Enter' || event.key === ' ') onNewGame();
      return;
    }
    if (state.dialogue) {
      if (state.dialogue.choosing && ['1', '2', '3', '4'].includes(event.key)) {
        const effect = pickChoice(state, Number(event.key) - 1);
        applyEffect(state, effect);
        onCue('click');
      } else if (event.key === 'Enter' || event.key === ' ') {
        advanceDialogue(state);
        onCue('click');
      } else if (event.key === 'Escape') {
        state.dialogue = null;
      }
      return;
    }
    const list = visibleHotspots(state);
    if (event.key === 'Tab') {
      const dir = event.shiftKey ? -1 : 1;
      state.focusIndex = ((state.focusIndex + dir) % list.length + list.length) % list.length;
      state.hoverId = list[state.focusIndex]?.id ?? null;
      announce(list[state.focusIndex] ? `${list[state.focusIndex].verb} ${list[state.focusIndex].label}` : '');
    } else if (event.key === 'Enter' || event.key === ' ') {
      const hotspot = list[state.focusIndex] ?? findHotspot(state, state.hoverId);
      if (hotspot) walkTo(state, hotspot.standX, { hotspotId: hotspot.id, look: false });
    } else if (event.key.toLowerCase() === 'l') {
      const hotspot = list[state.focusIndex] ?? findHotspot(state, state.hoverId);
      if (hotspot) walkTo(state, hotspot.standX, { hotspotId: hotspot.id, look: true });
    } else if (event.key.toLowerCase() === 'h') {
      pressButton(state, 'hint');
    } else if (event.key.toLowerCase() === 'm') {
      pressButton(state, 'sound');
    } else if (event.key.toLowerCase() === 'i') {
      if (state.inventory.length) {
        const idx = state.selected ? state.inventory.indexOf(state.selected) : -1;
        state.selected = state.inventory[(idx + 1) % state.inventory.length];
        announce(`Selected ${ITEMS[state.selected].name}`);
      }
    } else if (event.key === 'Escape') {
      state.selected = null;
      state.focusIndex = -1;
    }
  });

  window.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));

  function stepWalk(state, dt) {
    const p = state.player;
    const scene = SCENES[state.scene];
    // Arrow-key walking overrides click targets
    const left = keys.has('arrowleft') || keys.has('a');
    const right = keys.has('arrowright') || keys.has('d');
    if (!state.dialogue && (left || right)) {
      p.targetX = null;
      p.pending = null;
      p.walking = true;
      p.facing = right ? 1 : -1;
      p.x = Math.min(scene.walkMax, Math.max(scene.walkMin, p.x + (right ? 1 : -1) * 280 * dt));
      p.walkPhase += dt * 10;
      p.y = scene.floorY(p.x);
      return;
    }
    if (p.targetX === null || p.targetX === undefined) {
      p.walking = false;
      p.y = scene.floorY(p.x);
      return;
    }
    const dx = p.targetX - p.x;
    if (Math.abs(dx) <= 5) {
      p.x = p.targetX;
      p.targetX = null;
      p.y = scene.floorY(p.x);
      arrive(state);
      return;
    }
    p.walking = true;
    p.facing = dx > 0 ? 1 : -1;
    p.x += Math.sign(dx) * Math.min(Math.abs(dx), 300 * dt);
    p.walkPhase += dt * 10;
    p.y = scene.floorY(p.x);
  }

  return { stepWalk };
}
