// Dialogue trees for the two people Wren can talk to. Each node is a list
// of spoken lines followed by choices. Choices can carry a condition (only
// shown when true) and an effect name that puzzles.js applies, so Bram and
// Elias genuinely remember what Wren has done: ask about the ship and Bram
// trusts you with his flask; read the logbook and Elias talks about the
// wick like a colleague, not a child.

export const TREES = {
  bram: {
    start: (s) => (s.flags.met_bram ? 'bram_again' : 'bram_first'),
    nodes: {
      bram_first: {
        lines: [
          { who: 'Bram', text: "Wren! Thank the tide you're here. Look — the light's gone dark, and there's a ship feeling her way in through the storm." },
          { who: 'Wren', text: 'Dark? Elias never lets the lamp go out. What happened?' },
          { who: 'Bram', text: "No one's seen him since noon. If that ship strikes the rocks, it'll be on all of us. You're his apprentice — the lamp is yours tonight." },
        ],
        choices: [
          { label: 'How long before the ship reaches the rocks?', next: 'bram_ship', effect: 'asked_ship' },
          { label: 'What can I do? I have never lit the great lamp alone.', next: 'bram_help' },
          { label: 'I will get that light burning, Bram.', next: 'bram_promise' },
        ],
      },
      bram_ship: {
        lines: [
          { who: 'Bram', text: "An hour, maybe less. She'll steer by the light or not at all. My own boat's tied fast — I'd row out a warning, but these old arms..." },
          { who: 'Wren', text: 'Then I had better move fast. The lighthouse path starts past your lantern, yes?' },
          { who: 'Bram', text: 'Aye. And Wren — take my oil flask. Elias keeps the good oil in the cottage, but a flask is how you carry it up. Fill it there.' },
        ],
        choices: [{ label: 'Take the flask and go.', next: 'bram_gift', effect: 'bram_gives_flask' }],
      },
      bram_help: {
        lines: [
          { who: 'Bram', text: "You've trimmed that wick a hundred times watching him. Oil, a clean wick, a free-turning gear, and a match. That's the whole of it." },
          { who: 'Wren', text: 'Oil, wick, gear, match. Say it like a shopping list and it sounds easy.' },
          { who: 'Bram', text: "Then here's the first item, free of charge: my flask. Fill it from Elias's barrel in the cottage and carry it up." },
        ],
        choices: [{ label: 'Take the flask and go.', next: 'bram_gift', effect: 'bram_gives_flask' }],
      },
      bram_promise: {
        lines: [
          { who: 'Bram', text: "That's the spirit. One thing before you run: you'll need to carry oil up those stairs. Take my flask — fill it in the cottage." },
        ],
        choices: [{ label: 'Take the flask and go.', next: 'bram_gift', effect: 'bram_gives_flask' }],
      },
      bram_gift: {
        lines: [
          { who: 'Wren', text: 'Got it. Keep an eye on that ship for me, Bram.' },
          { who: 'Bram', text: "I'll be watching her lights — and yours, when it burns again. Mind the gate on the shore path, it's padlocked at night. Elias hides the spare key where gulls can't take it." },
        ],
        choices: [{ label: 'To the lighthouse, then.', next: null, effect: 'met_bram' }],
      },
      bram_again: {
        lines: [{ who: 'Bram', text: "Still dark, Wren. The ship's lights are closer. What do you need?" }],
        choices: [
          { label: 'Remind me about the spare key.', next: 'bram_key_hint' },
          { label: 'How is the ship doing?', next: 'bram_ship_now', when: (s) => s.flags.asked_ship },
          { label: 'The gate is open. I found Elias hurt in the cottage.', next: 'bram_gate_open', when: (s) => s.flags.gate_open },
          { label: 'Just passing. Keep watching.', next: null },
        ],
      },
      bram_gate_open: {
        lines: [
          { who: 'Bram', text: "Hurt? Then it's truly your lamp tonight, apprentice. Tell Elias the harbour owes him a warm fire and a week of my best herring. Now go — oil, wick, gear, match." },
          { who: 'Wren', text: 'Gear, wick, oil, match — his order. I have it, Bram. Watch for my light.' },
        ],
        choices: [{ label: 'Back to the lamp.', next: null }],
      },
      bram_key_hint: {
        lines: [
          { who: 'Bram', text: "Elias keeps the spare gate key on the cliff ledge by the tide pools, out of the gulls' reach — and out of yours, unless you've a hook on a rope to fish it down." },
          { who: 'Wren', text: 'A hook on a rope. There is cargo gear all over this dock...' },
        ],
        choices: [{ label: 'Right. Back to work.', next: null }],
      },
      bram_ship_now: {
        lines: [
          { who: 'Bram', text: "Closer, and the wind's pushing her in. Every minute that lamp stays dark, the rocks get hungrier. Go on, Wren — light it." },
        ],
        choices: [{ label: 'Going!', next: null }],
      },
    },
  },
  elias: {
    start: (s) => (s.flags.met_elias ? 'elias_again' : 'elias_first'),
    nodes: {
      elias_first: {
        lines: [
          { who: 'Elias', text: 'Wren... is that you? Mind the cat. I went over on the cottage step at noon and this ankle will not bear me. The lamp, child — tell me someone lit the lamp.' },
          { who: 'Wren', text: 'Not yet. Bram sent me. There is a ship coming in through the storm, Elias. I need to light it myself.' },
          { who: 'Elias', text: 'Then listen well, apprentice. The reservoir is dry — I meant to fill it at dusk. The wick has grown ragged. And the turning gear seized last week; I never got to it.' },
        ],
        choices: [
          { label: 'Oil, wick, gear. Bram said the same. Where is everything?', next: 'elias_where' },
          { label: 'Rest. I will handle the lamp.', next: 'elias_rest' },
        ],
      },
      elias_where: {
        lines: [
          { who: 'Elias', text: 'Oil barrel by the table — fill a flask there. Trimming shears in the table drawer. My wrench in the toolbox under the stairs. Matches on the mantel. And Wren... read my logbook. I wrote the order of it down.' },
          { who: 'Wren', text: 'Barrel, drawer, toolbox, mantel, logbook. I have it. Now — ankle up, keeper. That is an order from your apprentice.' },
          { who: 'Elias', text: 'Ha. Cheek. Good cheek, though. Go and be the light, Wren.' },
        ],
        choices: [{ label: 'On my way.', next: null, effect: 'met_elias' }],
      },
      elias_rest: {
        lines: [
          { who: 'Elias', text: 'Everything you need is in this room, and my logbook on the table says the order of it. Read it, Wren. Then make me proud and make that ship safe.' },
        ],
        choices: [{ label: 'I will.', next: null, effect: 'met_elias' }],
      },
      elias_again: {
        lines: [{ who: 'Elias', text: 'How goes the lamp, apprentice? Tell me truly.' }],
        choices: [
          { label: 'I read your logbook. Wick first, then oil, then the gear?', next: 'elias_order', when: (s) => s.flags.read_logbook },
          { label: 'What am I forgetting?', next: 'elias_forgot' },
          { label: 'The cat says you are a fine patient.', next: 'elias_cat', when: (s) => s.flags.petted_cat },
          { label: 'The gear turns and the wick is trimmed. Nearly there.', next: 'elias_nearly', when: (s) => s.flags.gear_freed && s.flags.wick_trimmed && !s.flags.lamp_lit },
          { label: 'Back to the lamp room.', next: null },
        ],
      },
      elias_nearly: {
        lines: [
          { who: 'Elias', text: 'Then it is oil and courage, in that order. Pour slow, strike the match like you mean it, and do not look away when it catches. A keeper never looks away.' },
          { who: 'Wren', text: 'Pour slow. Strike true. Never look away. See you in the light, Elias.' },
        ],
        choices: [{ label: 'Up the stairs.', next: null }],
      },
      elias_order: {
        lines: [
          { who: 'Elias', text: 'Close. Free the gear with the wrench, trim the wick with the shears, fill the reservoir, then — and only then — the match. A lamp lit in the wrong order is just a fire in a glass box.' },
          { who: 'Wren', text: 'Gear, wick, oil, match. Written on my heart, keeper.' },
        ],
        choices: [{ label: 'Thank you.', next: null }],
      },
      elias_forgot: {
        lines: [
          { who: 'Elias', text: 'Three things before the match: the gear must turn, the wick must be trimmed, the reservoir must hold oil. Matches are on the mantel, shears in the drawer, wrench in the toolbox, oil in the barrel.' },
        ],
        choices: [{ label: 'Gear, wick, oil, match.', next: null }],
      },
      elias_cat: {
        lines: [
          { who: 'Elias', text: 'Mackerel supervises us both, Wren. She has seen forty storms from that rug. Light the lamp and she will pretend she did it.' },
        ],
        choices: [{ label: 'For Mackerel, then.', next: null }],
      },
    },
  },
};

export function startDialogue(state, treeId) {
  const tree = TREES[treeId];
  if (!tree) return null;
  const nodeId = tree.start(state);
  state.dialogue = { tree: treeId, node: nodeId, line: 0, chars: 0, choosing: false };
  return state.dialogue;
}

export function currentLine(state) {
  if (!state.dialogue) return null;
  const node = TREES[state.dialogue.tree].nodes[state.dialogue.node];
  return node.lines[state.dialogue.line] ?? null;
}

export function visibleChoices(state) {
  if (!state.dialogue) return [];
  const node = TREES[state.dialogue.tree].nodes[state.dialogue.node];
  return (node.choices ?? []).filter((c) => !c.when || c.when(state));
}

/** Advance one line; returns 'line' | 'choices' | 'ended'. */
export function advanceDialogue(state) {
  const d = state.dialogue;
  if (!d) return 'ended';
  const node = TREES[d.tree].nodes[d.node];
  const line = node.lines[d.line];
  if (line && d.chars < line.text.length) {
    d.chars = line.text.length;
    return 'line';
  }
  if (d.line + 1 < node.lines.length) {
    d.line += 1;
    d.chars = 0;
    return 'line';
  }
  const choices = visibleChoices(state);
  if (choices.length > 0 && !d.choosing) {
    d.choosing = true;
    return 'choices';
  }
  return 'ended';
}

/** Pick choice i; returns the effect name to apply, or null. */
export function pickChoice(state, index) {
  const d = state.dialogue;
  if (!d || !d.choosing) return null;
  const choice = visibleChoices(state)[index];
  if (!choice) return null;
  if (choice.next === null || choice.next === undefined) {
    state.dialogue = null;
  } else {
    d.node = choice.next;
    d.line = 0;
    d.chars = 0;
    d.choosing = false;
  }
  return choice.effect ?? null;
}
