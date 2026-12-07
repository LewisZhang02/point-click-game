// Shared numbers and colours for The Dark Lighthouse. The stage is a fixed
// 1280x720 logical canvas; the renderer scales it to the window, so every
// scene, hotspot and walk target below is written in stage coordinates.

export const STAGE = { width: 1280, height: 720, sceneBottom: 592, barTop: 592 };

export const STEP = 1 / 60;

export const WALK = { speed: 300, arrive: 6, bobRate: 9 };

export const SAVE_KEY = 'dark-lighthouse.save.v1';

/** Dialogue and narration panel geometry, shared by render and input. */
export const DIALOGUE_BOX = { x: 36, y: 452, w: 1208, h: 128, choiceY: 492, choiceStep: 32 };
export const MESSAGE_BOX = { x: 36, y: 492, w: 1208, h: 88 };

export const FONT = {
  title: 'Georgia, "Times New Roman", serif',
  body: 'Verdana, Geneva, system-ui, sans-serif',
  small: 'Verdana, Geneva, system-ui, sans-serif',
};

export const PALETTE = {
  ink: '#10182b',
  paper: '#f6ead2',
  paperDim: '#d9c9a3',
  gold: '#f2c94c',
  amber: '#e8a33d',
  teal: '#2e7f86',
  coat: '#e9b93c',
  coatShade: '#c9922a',
  scarf: '#2e7f86',
  wood: '#6b4a2f',
  woodDark: '#4a3220',
  stone: '#5a6274',
  sea: '#173a5e',
  seaLight: '#2a5f8f',
  skyTop: '#141c3d',
  skyMid: '#2c3a6e',
  skyGlow: '#e8853d',
  panel: 'rgba(13, 18, 36, 0.92)',
  panelEdge: '#8a6d3b',
  hotspot: 'rgba(242, 201, 76, 0.9)',
  good: '#7fd08a',
};
