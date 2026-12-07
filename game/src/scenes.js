// Scene definitions: where Wren can walk, what can be clicked, and where
// each hotspot sends her to stand. Art lives in art.js, what a click DOES
// lives in puzzles.js and dialogue.js; this file is only the map of places.
//
// Hotspot fields: id, label (hover text), verb (Take / Talk / Open ...),
// x,y,w,h (stage rect), standX (where Wren walks to), face (1 right, -1
// left), when(state) optional visibility gate, exit (scene id) for doors.

export const SCENES = {
  dock: {
    name: 'Harbour Dock',
    floorY: (x) => 500 + Math.max(0, (x - 700)) * 0.02,
    walkMin: 90,
    walkMax: 1190,
    hotspots: [
      { id: 'bram', label: 'Old Bram, the fisherman', verb: 'Talk to', x: 838, y: 330, w: 110, h: 190, standX: 800, face: 1 },
      { id: 'rope_coil', label: 'Coil of Rope', verb: 'Take', x: 196, y: 440, w: 120, h: 74, standX: 250, face: -1, when: (s) => !s.flags.took_rope },
      { id: 'hook_barrel', label: 'Rusty Hook on a Barrel', verb: 'Take', x: 470, y: 372, w: 96, h: 120, standX: 500, face: -1, when: (s) => !s.flags.took_hook },
      { id: 'crates', label: 'Fish Crates', verb: 'Look at', x: 96, y: 362, w: 150, h: 128, standX: 180, face: -1 },
      { id: 'boat', label: "Bram's Fishing Boat", verb: 'Look at', x: 560, y: 302, w: 210, h: 150, standX: 640, face: 1 },
      { id: 'lantern_post', label: 'Dock Lantern', verb: 'Look at', x: 1052, y: 250, w: 70, h: 210, standX: 1030, face: 1 },
      { id: 'dark_lighthouse', label: 'The Dark Lighthouse', verb: 'Look at', x: 1130, y: 120, w: 110, h: 220, standX: 1100, face: 1 },
      { id: 'to_shore', label: 'Path to the Lighthouse', verb: 'Walk to', x: 1180, y: 400, w: 92, h: 140, standX: 1175, face: 1, exit: 'shore', exitX: 140 },
    ],
  },
  shore: {
    name: 'Rocky Shore',
    floorY: (x) => 508 + Math.sin(x * 0.004) * 8,
    walkMin: 80,
    walkMax: 1200,
    hotspots: [
      { id: 'ledge', label: 'Cliff Ledge with Something Brass', verb: 'Look at', x: 300, y: 238, w: 170, h: 110, standX: 380, face: -1 },
      { id: 'tidepool', label: 'Tide Pool', verb: 'Look at', x: 150, y: 486, w: 190, h: 70, standX: 240, face: -1 },
      { id: 'gate', label: 'Iron Gate and Padlock', verb: 'Open', x: 700, y: 300, w: 150, h: 220, standX: 760, face: 1 },
      { id: 'tower', label: 'Lighthouse Tower', verb: 'Look at', x: 880, y: 90, w: 240, h: 380, standX: 900, face: 1 },
      { id: 'ship', label: 'Ship on the Horizon', verb: 'Look at', x: 60, y: 250, w: 200, h: 110, standX: 180, face: -1 },
      { id: 'to_dock', label: 'Path back to the Dock', verb: 'Walk to', x: 8, y: 400, w: 80, h: 140, standX: 90, face: -1, exit: 'dock', exitX: 1130 },
      { id: 'to_cottage', label: 'Lighthouse Door', verb: 'Enter', x: 1010, y: 380, w: 110, h: 150, standX: 1050, face: 1, exit: 'cottage', exitX: 160, when: (s) => s.flags.gate_open },
    ],
  },
  cottage: {
    name: "Keeper's Cottage",
    floorY: () => 516,
    walkMin: 90,
    walkMax: 1190,
    hotspots: [
      { id: 'elias', label: 'Elias, the Lighthouse Keeper', verb: 'Talk to', x: 930, y: 300, w: 140, h: 200, standX: 900, face: 1 },
      { id: 'mantel', label: 'Box of Matches on the Mantel', verb: 'Take', x: 150, y: 228, w: 110, h: 70, standX: 210, face: -1, when: (s) => !s.flags.took_matches },
      { id: 'fireplace', label: 'Fireplace', verb: 'Look at', x: 110, y: 286, w: 190, h: 210, standX: 220, face: -1 },
      { id: 'logbook', label: "Keeper's Logbook", verb: 'Read', x: 430, y: 384, w: 120, h: 80, standX: 480, face: -1 },
      { id: 'drawer', label: 'Table Drawer', verb: 'Open', x: 520, y: 420, w: 130, h: 80, standX: 570, face: 1 },
      { id: 'oil_barrel', label: 'Barrel of Lamp Oil', verb: 'Look at', x: 660, y: 372, w: 120, h: 140, standX: 700, face: 1 },
      { id: 'toolbox', label: 'Toolbox under the Stairs', verb: 'Open', x: 790, y: 444, w: 120, h: 76, standX: 830, face: 1 },
      { id: 'cat', label: 'Mackerel the Cat', verb: 'Look at', x: 330, y: 486, w: 110, h: 56, standX: 380, face: -1 },
      { id: 'window', label: 'Storm Window', verb: 'Look at', x: 1080, y: 170, w: 140, h: 170, standX: 1100, face: 1 },
      { id: 'to_lamp', label: 'Stairs to the Lamp Room', verb: 'Climb', x: 1130, y: 330, w: 120, h: 190, standX: 1140, face: 1, exit: 'lamp', exitX: 170 },
      { id: 'to_shore2', label: 'Door to the Shore', verb: 'Walk to', x: 8, y: 350, w: 80, h: 170, standX: 90, face: -1, exit: 'shore', exitX: 1040 },
    ],
  },
  lamp: {
    name: 'The Lamp Room',
    floorY: () => 522,
    walkMin: 100,
    walkMax: 1180,
    hotspots: [
      { id: 'lens', label: 'The Great Lens', verb: 'Look at', x: 500, y: 180, w: 280, h: 250, standX: 640, face: 1 },
      { id: 'reservoir', label: 'Oil Reservoir', verb: 'Look at', x: 560, y: 420, w: 160, h: 80, standX: 620, face: 1 },
      { id: 'wick', label: 'The Lamp Wick', verb: 'Look at', x: 600, y: 350, w: 90, h: 80, standX: 640, face: 1 },
      { id: 'gear', label: 'Turning Gear', verb: 'Look at', x: 825, y: 372, w: 140, h: 130, standX: 860, face: 1 },
      { id: 'lamp_window', label: 'Window over the Rocks', verb: 'Look at', x: 150, y: 150, w: 230, h: 220, standX: 250, face: -1 },
      { id: 'ship_close', label: 'The Approaching Ship', verb: 'Look at', x: 920, y: 150, w: 260, h: 200, standX: 1020, face: 1 },
      { id: 'to_cottage2', label: 'Stairs Down', verb: 'Climb down', x: 20, y: 360, w: 90, h: 170, standX: 110, face: -1, exit: 'cottage', exitX: 1120 },
    ],
  },
};

export function visibleHotspots(state) {
  const scene = SCENES[state.scene];
  if (!scene) return [];
  return scene.hotspots.filter((h) => !h.when || h.when(state));
}

export function hotspotAt(state, x, y) {
  const list = visibleHotspots(state);
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

export function findHotspot(state, id) {
  return visibleHotspots(state).find((h) => h.id === id) ?? null;
}
