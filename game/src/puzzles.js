// What every click does: the puzzle chain, item uses, combinations and the
// hint ladder. The chain, end to end:
//   talk to Bram -> flask; take rope + hook -> tie a grapple; fish the brass
//   key off the cliff ledge; unlock the gate; in the cottage take matches,
//   shears and wrench, fill the flask, read the logbook; in the lamp room
//   free the gear, trim the wick, fill the reservoir, strike the match.
// Every step answers with story, never with "that does not work" alone:
// wrong uses explain what the thing in your hand is actually for.
import { give, has, take } from './state.js';
import { startDialogue } from './dialogue.js';

function say(state, text) {
  state.message = { text, t: 0 };
}

function cue(state, name) {
  state.cue = name;
}

export function applyEffect(state, effect) {
  if (!effect) return;
  if (effect === 'asked_ship') state.flags.asked_ship = true;
  if (effect === 'bram_gives_flask') {
    if (!has(state, 'flask_empty') && !has(state, 'flask_full')) {
      give(state, 'flask_empty');
      cue(state, 'pickup');
    }
  }
  if (effect === 'met_bram') state.flags.met_bram = true;
  if (effect === 'met_elias') state.flags.met_elias = true;
}

export function combineItems(state, a, b) {
  const pair = [a, b].sort().join('+');
  if (pair === 'hook+rope') {
    take(state, 'rope');
    take(state, 'hook');
    give(state, 'grapple');
    state.selected = 'grapple';
    cue(state, 'combine');
    say(state, 'Wren ties the rope fast to the cargo hook with a harbour knot. A hook on a rope — ready to throw, catch, and haul.');
    return true;
  }
  if (pair === 'flask_empty+matches' || pair === 'flask_full+matches') {
    say(state, 'Lighting the flask itself would be a short, bright mistake. The oil belongs in the lamp reservoir, up the stairs.');
    cue(state, 'no');
    return false;
  }
  if (pair === 'brass_key+grapple') {
    say(state, 'The key is already safe in hand. No need to fish for what you hold.');
    cue(state, 'no');
    return false;
  }
  // No recipe for this pair: the caller switches selection to the clicked
  // item instead, so the player is never stuck holding the wrong thing.
  return false;
}

export function interact(state, hotspot) {
  if (!hotspot) return;
  const id = hotspot.id;
  const f = state.flags;

  if (hotspot.exit) {
    if (id === 'gate') return; // handled below as a door with a lock
    state.scene = hotspot.exit;
    state.player.x = hotspot.exitX ?? 640;
    state.player.targetX = null;
    state.player.pending = null;
    state.focusIndex = -1;
    cue(state, 'door');
    return;
  }

  switch (id) {
    case 'bram':
      startDialogue(state, 'bram');
      cue(state, 'talk');
      break;
    case 'elias':
      startDialogue(state, 'elias');
      cue(state, 'talk');
      break;
    case 'rope_coil':
      f.took_rope = true;
      give(state, 'rope');
      cue(state, 'pickup');
      say(state, 'Taken: a coil of good harbour rope. Strong enough to haul something down from a height.');
      break;
    case 'hook_barrel':
      f.took_hook = true;
      give(state, 'hook');
      cue(state, 'pickup');
      say(state, 'Taken: a rusty cargo hook. On its own it reaches nothing — but tied to a rope, it could fish almost anything down.');
      break;
    case 'crates':
      say(state, 'Fish crates, stacked for the morning market that may not come if the storm wins. They smell of salt and herring.');
      break;
    case 'boat':
      say(state, "Bram's boat, tied fast and riding the swell. Her name is painted on the stern: PATIENCE. Tonight, patience is not enough — the ship out there needs light.");
      break;
    case 'lantern_post':
      say(state, 'The dock lantern burns steady and small. A brave little flame, but no ship steers by a dock lantern. That is the great lamp\'s job.');
      break;
    case 'dark_lighthouse':
      say(state, 'The lighthouse stands dark against the storm. Somewhere above those rocks, a great lens waits for oil, a trimmed wick, and a match.');
      break;
    case 'ledge':
      if (f.got_key) say(state, 'The ledge is empty now, just wet stone and a gull feather. The key is safe in Wren\'s pocket.');
      else say(state, 'High on the cliff ledge, something brass glints in the lantern light. Too high to reach by hand — but a hook on a rope could fish it down. Select the grapple, then click the ledge.');
      break;
    case 'tidepool':
      say(state, 'A tide pool mirrors the moon. A small crab waves one claw, entirely unbothered by storms, ships, or apprentices.');
      break;
    case 'gate':
      if (f.gate_open) {
        state.scene = 'cottage';
        state.player.x = 160;
        cue(state, 'door');
      } else {
        say(state, 'The iron gate is padlocked for the night. The lock is brass, old, and serious. It wants its key — select the Brass Key, then click the gate.');
        cue(state, 'locked');
      }
      break;
    case 'tower':
      say(state, 'The tower rises into the storm, its lamp room dark. Every window is a black eye. Wren climbs those stairs in her mind already: gear, wick, oil, match.');
      break;
    case 'ship':
    case 'ship_close':
      say(state, 'Out past the rocks, a ship\'s lights sway and search. She is steering by hope. Give her a light to steer by, Wren.');
      break;
    case 'mantel':
      f.took_matches = true;
      give(state, 'matches');
      cue(state, 'pickup');
      say(state, 'Taken: a dry box of matches. The last step of the lamp, kept safe by the fire.');
      break;
    case 'fireplace':
      say(state, 'The fire crackles low and kind. Elias always keeps it lit for whoever comes in from the storm. Tonight that is Wren.');
      break;
    case 'logbook':
      f.read_logbook = true;
      cue(state, 'read');
      say(state, 'Elias\'s logbook, last entry: "Lamp order, for whoever reads this: 1) Free the turning gear with the wrench. 2) Trim the wick with the shears. 3) Fill the reservoir with oil. 4) Only then, the match."');
      break;
    case 'drawer':
      if (!f.took_shears) {
        f.took_shears = true;
        give(state, 'shears');
        cue(state, 'pickup');
        say(state, 'In the drawer, wrapped in cloth: the trimming shears. Taken. A ragged wick smokes and dies; a trimmed one burns tall.');
      } else say(state, 'The drawer holds string, buttons, and a tin of peppermints. Wren leaves the peppermints. Mostly.');
      break;
    case 'oil_barrel':
      if (has(state, 'flask_full')) say(state, 'The barrel of lamp oil stands ready. Wren\'s flask is already full — up the stairs with it.');
      else if (has(state, 'flask_empty')) say(state, 'Golden lamp oil, filled to the brim of the barrel. Select the Empty Oil Flask, then click the barrel to fill it.');
      else say(state, 'A barrel of lamp oil. Wren needs a flask to carry it up the stairs. Bram, down at the dock, keeps one for his boat lantern.');
      break;
    case 'toolbox':
      if (!f.took_wrench) {
        f.took_wrench = true;
        give(state, 'wrench');
        cue(state, 'pickup');
        say(state, 'Under the stairs, the toolbox: taken, one iron wrench, oiled and ready. Just the thing for a seized turning gear.');
      } else say(state, 'The toolbox holds spare bolts and a rag that has seen things. The wrench is already in Wren\'s pocket.');
      break;
    case 'cat':
      f.petted_cat = true;
      cue(state, 'cat');
      say(state, 'Mackerel the cat accepts one ear-scratch with royal dignity, then closes her eyes. Storms come and go; rugs are forever.');
      break;
    case 'window':
      say(state, 'Rain runs down the glass in silver threads. Beyond it, the sea is all white teeth. The ship is out there somewhere, waiting for a light.');
      break;
    case 'lens':
      if (f.lamp_lit) say(state, 'The great lens turns, throwing its beam across the water in slow, sure sweeps. Beautiful. Wren did that.');
      else say(state, 'The great Fresnel lens, a cathedral of glass prisms, dark and patient. It needs three things before a match: a free gear, a trimmed wick, a full reservoir.');
      break;
    case 'reservoir':
      if (f.reservoir_filled) say(state, 'The reservoir gleams, full of golden oil. The lamp is thirsty no longer.');
      else if (has(state, 'flask_full')) say(state, 'The reservoir is dry as dust. Select the Flask of Lamp Oil, then click the reservoir to fill it.');
      else say(state, 'The oil reservoir is empty. Wren needs a flask of oil from the barrel in the cottage below.');
      break;
    case 'wick':
      if (f.wick_trimmed) say(state, 'The wick stands neat and even, trimmed to a clean edge. Ready to burn tall and steady.');
      else say(state, 'The wick is ragged and blackened, grown wild. Lit like this it would smoke and gutter. It needs the trimming shears — select them, then click the wick.');
      break;
    case 'gear':
      if (f.gear_freed) say(state, 'The turning gear moves smooth and sure now, ready to sweep the beam across the sea.');
      else say(state, 'The turning gear is seized with rust and salt. A lamp that cannot turn warns no one. It needs the wrench — select it, then click the gear.');
      break;
    case 'lamp_window':
      say(state, 'From here the rocks show their teeth at every wave. And there — the ship\'s lights, closer than before. Hurry, Wren.');
      break;
    default:
      say(state, 'Nothing to do there just now.');
  }
}

export function useItemOn(state, item, hotspot) {
  if (!hotspot) return false;
  const f = state.flags;
  const id = hotspot.id;

  if (item === 'grapple' && id === 'ledge' && !f.got_key) {
    f.got_key = true;
    give(state, 'brass_key');
    cue(state, 'unlock');
    say(state, 'Wren swings the hook on its rope, catches the brass ring, and hauls hand over hand. Down comes the spare gate key, green with sea air. Taken: Brass Key.');
    return true;
  }
  if (item === 'brass_key' && id === 'gate') {
    if (!f.gate_open) {
      f.gate_open = true;
      cue(state, 'unlock');
      say(state, 'The brass key turns with a deep, satisfying clunk. The padlock falls open and the gate swings wide. The lighthouse door is Wren\'s now.');
    } else say(state, 'The gate already stands open. In you go, apprentice.');
    return true;
  }
  if (item === 'flask_empty' && id === 'oil_barrel') {
    take(state, 'flask_empty');
    give(state, 'flask_full');
    state.selected = 'flask_full';
    cue(state, 'fill');
    say(state, 'Wren dips the flask deep and fills it to the brim with golden lamp oil. Careful now — up the stairs without spilling a drop.');
    return true;
  }
  if (item === 'wrench' && id === 'gear') {
    if (!f.gear_freed) {
      f.gear_freed = true;
      cue(state, 'gear');
      say(state, 'Wren sets the wrench, leans in, and heaves. Rust screams, salt cracks — and the great gear turns, smooth as a mill wheel. One of three.');
    } else say(state, 'The gear already turns freely. The wrench has done its work.');
    return true;
  }
  if (item === 'shears' && id === 'wick') {
    if (!f.wick_trimmed) {
      f.wick_trimmed = true;
      cue(state, 'trim');
      say(state, 'Snip, snip. Wren trims the ragged wick to a clean, even edge, the way Elias taught her. Two of three.');
    } else say(state, 'The wick is already trimmed neat. Any shorter and it would be a rumour.');
    return true;
  }
  if (item === 'flask_full' && id === 'reservoir') {
    if (!f.reservoir_filled) {
      f.reservoir_filled = true;
      take(state, 'flask_full');
      cue(state, 'fill');
      say(state, 'Wren pours slow and steady until the reservoir gleams full. Three of three. Now — the match.');
    } else say(state, 'The reservoir is already full to gleaming.');
    return true;
  }
  if (item === 'matches' && (id === 'lens' || id === 'wick')) {
    if (!f.gear_freed || !f.wick_trimmed || !f.reservoir_filled) {
      const missing = [];
      if (!f.gear_freed) missing.push('free the gear with the wrench');
      if (!f.wick_trimmed) missing.push('trim the wick with the shears');
      if (!f.reservoir_filled) missing.push('fill the reservoir with oil');
      say(state, `Not yet. Elias's order: ${missing.join('; ')} — then the match. A lamp lit in the wrong order is just a fire in a glass box.`);
      cue(state, 'no');
      return true;
    }
    f.lamp_lit = true;
    state.won = true;
    cue(state, 'ignite');
    say(state, 'The match flares. The wick catches, steadies, and blooms into light — and the great lens throws its first beam out over the rocks.');
    return true;
  }
  if (item === 'rope' && id === 'ledge') {
    say(state, 'Rope alone will not catch the key. It needs something to hook with — tie the rusty hook to it first. Click the rope, then click the hook in the inventory.');
    return true;
  }
  if (item === 'hook' && id === 'ledge') {
    say(state, 'The hook alone is far too short to reach the ledge. Tie it to the rope first — click the hook, then click the rope in the inventory.');
    return true;
  }
  if (item === 'flask_empty' && id === 'reservoir') {
    say(state, 'An empty flask fills nothing. The oil barrel is in the cottage below — fill the flask there first.');
    return true;
  }
  if (item === 'matches' && id === 'fireplace') {
    say(state, 'The fire is already lit and Elias is warm. Save the matches for the lamp, where they matter most.');
    return true;
  }
  if (item === 'grapple' && id === 'tidepool') {
    say(state, 'Wren dips the hook in the tide pool. The crab inspects it, finds it wanting, and waves her away. The brass glint is up on the ledge, not down here.');
    return true;
  }
  if (item === 'wrench' && id === 'gate') {
    say(state, 'The padlock is brass and unbothered by wrenches. It wants its key, which glints on the cliff ledge above the tide pools.');
    return true;
  }
  if (item === 'shears' && id === 'rope_coil') {
    say(state, 'Cutting good harbour rope to no purpose? Bram would feel it in his bones. The shears are for the lamp wick, up in the lamp room.');
    return true;
  }
  if (item === 'brass_key' && id === 'toolbox') {
    say(state, 'The toolbox is not locked — it never is. Elias trusts the harbour, and the harbour, mostly, deserves it.');
    return true;
  }
  return false;
}

export function hintFor(state) {
  const f = state.flags;
  if (state.won) return 'The lamp burns and the ship is safe. Wren did it — and so did you.';
  if (!f.met_bram) return 'Start by talking to Old Bram on the dock. He knows what the night needs.';
  if (!has(state, 'flask_empty') && !has(state, 'flask_full') && !f.reservoir_filled) return 'Bram has an oil flask for you. Talk to him and ask about the ship.';
  if (!f.took_rope) return 'Take the coil of rope on the dock, near the fish crates.';
  if (!f.took_hook) return 'Take the rusty cargo hook resting on the barrel at the dock.';
  if (!has(state, 'grapple') && !f.got_key) return 'Tie the rope to the hook: click one in the inventory, then click the other.';
  if (!f.got_key) return 'On the rocky shore, something brass glints on the cliff ledge. Use the hook on a rope on the ledge.';
  if (!f.gate_open) return 'Use the brass key on the padlocked iron gate on the shore.';
  if (!f.met_elias) return 'Inside the cottage, talk to Elias. He will tell you what the lamp needs.';
  if (!f.read_logbook) return 'Read Elias\'s logbook on the cottage table. It gives the lamp\'s order.';
  if (!f.took_matches) return 'Take the box of matches from the cottage mantel.';
  if (!f.took_shears) return 'Open the table drawer in the cottage for the trimming shears.';
  if (!f.took_wrench) return 'Open the toolbox under the cottage stairs for the wrench.';
  if (!has(state, 'flask_full') && !f.reservoir_filled) return 'Fill the empty flask at the barrel of lamp oil in the cottage.';
  if (has(state, 'flask_full') && state.scene === 'cottage') return 'Flask full. Up the stairs to the lamp room — the gear, wick and reservoir wait there.';
  if (has(state, 'flask_full') && state.scene !== 'lamp') return 'Carry the flask of oil to the lamp room, up the cottage stairs.';
  if (!f.gear_freed) return 'In the lamp room, use the wrench on the seized turning gear.';
  if (!f.wick_trimmed) return 'In the lamp room, use the trimming shears on the ragged wick.';
  if (!f.reservoir_filled) return 'In the lamp room, pour the flask of oil into the reservoir.';
  return 'Gear, wick, oil — all done. Select the matches and click the great lens. Light the lamp, Wren.';
}
