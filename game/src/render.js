// Everything the player reads: the hotspot glow and hover label, the
// dialogue box with portraits and choices, the narration line, the
// inventory strip with hand-drawn item icons, the title screen and the
// ending. Scene painting lives in art.js; this file is the game's voice.
import { DIALOGUE_BOX, FONT, MESSAGE_BOX, PALETTE, STAGE } from './config.js';
import { drawSceneArt } from './art.js';
import { drawWren } from './characters.js';
import { visibleHotspots } from './scenes.js';
import { currentLine, visibleChoices } from './dialogue.js';
import { ITEMS } from './state.js';

export const SLOT = { size: 76, gap: 10, x0: 248, y: 612 };
export const BUTTONS = [
  { id: 'hint', label: 'Hint (H)', x: 1030, y: 612, w: 104, h: 40 },
  { id: 'sound', label: 'Sound (M)', x: 1144, y: 612, w: 104, h: 40 },
  { id: 'save', label: 'Save', x: 1030, y: 660, w: 104, h: 40 },
  { id: 'menu', label: 'Menu', x: 1144, y: 660, w: 104, h: 40 },
];

export function slotRect(index) {
  return { x: SLOT.x0 + index * (SLOT.size + SLOT.gap), y: SLOT.y, w: SLOT.size, h: SLOT.size };
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    scale = Math.min(canvas.width / STAGE.width, canvas.height / STAGE.height);
    offsetX = (canvas.width - STAGE.width * scale) / 2;
    offsetY = (canvas.height - STAGE.height * scale) / 2;
  }
  window.addEventListener('resize', resize);
  resize();

  function toStage(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const px = (clientX - rect.left) * (canvas.width / rect.width);
    const py = (clientY - rect.top) * (canvas.height / rect.height);
    return { x: (px - offsetX) / scale, y: (py - offsetY) / scale };
  }

  function panel(x, y, w, h, fill = PALETTE.panel) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function wrapText(text, x, y, maxWidth, lineHeight, maxLines = 4) {
    const words = text.split(' ');
    let line = '';
    let ly = y;
    let lines = 0;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, ly);
        ly += lineHeight;
        lines += 1;
        line = word;
        if (lines >= maxLines) return ly;
      } else line = test;
    }
    if (line) ctx.fillText(line, x, ly);
    return ly + lineHeight;
  }

  function drawHotspotGlow(state, t) {
    const list = visibleHotspots(state);
    const focusId = state.focusIndex >= 0 ? list[state.focusIndex]?.id : null;
    for (const h of list) {
      const active = h.id === state.hoverId || h.id === focusId;
      const pulse = 0.5 + 0.5 * Math.sin(t * 2.4 + h.x * 0.01);
      ctx.save();
      if (active) {
        ctx.strokeStyle = PALETTE.hotspot;
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 5]);
        ctx.beginPath();
        ctx.roundRect(h.x, h.y, h.w, h.h, 10);
        ctx.stroke();
        ctx.fillStyle = 'rgba(242,201,76,0.08)';
        ctx.fill();
      } else {
        // A gentle sparkle marks every usable thing, so the scene always
        // shows its three-plus hotspots at a glance
        ctx.fillStyle = `rgba(255,240,190,${0.35 + pulse * 0.4})`;
        const sx = h.x + h.w / 2;
        const sy = h.y + 14;
        ctx.beginPath();
        ctx.moveTo(sx, sy - 7);
        ctx.lineTo(sx + 2.5, sy - 2.5);
        ctx.lineTo(sx + 7, sy);
        ctx.lineTo(sx + 2.5, sy + 2.5);
        ctx.lineTo(sx, sy + 7);
        ctx.lineTo(sx - 2.5, sy + 2.5);
        ctx.lineTo(sx - 7, sy);
        ctx.lineTo(sx - 2.5, sy - 2.5);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    // Hover label pill at the top of the scene
    const hover = list.find((h) => h.id === (state.hoverId ?? focusId));
    if (hover && !state.dialogue) {
      const verb = state.selected ? `Use ${ITEMS[state.selected].name} on` : hover.verb;
      const label = `${verb} ${hover.label}`;
      ctx.font = `bold 17px ${FONT.body}`;
      const w = ctx.measureText(label).width + 34;
      const x = Math.min(Math.max(hover.x + hover.w / 2 - w / 2, 10), STAGE.width - w - 10);
      panel(x, 14, w, 38, 'rgba(13,18,36,0.94)');
      ctx.fillStyle = PALETTE.gold;
      ctx.textAlign = 'center';
      ctx.fillText(label, x + w / 2, 39);
      ctx.textAlign = 'left';
    }
  }

  function drawPortrait(who, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#26304a';
    ctx.beginPath();
    ctx.roundRect(-34, -34, 68, 68, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.clip();
    if (who === 'Wren') {
      ctx.fillStyle = '#eec39a';
      ctx.beginPath();
      ctx.arc(0, -4, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5b3a22';
      ctx.beginPath();
      ctx.arc(-3, -12, 17, Math.PI * 0.9, Math.PI * 2.1);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-16, -20, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e9b93c';
      ctx.beginPath();
      ctx.roundRect(-20, 12, 40, 24, 6);
      ctx.fill();
      ctx.fillStyle = '#2e7f86';
      ctx.fillRect(-13, 8, 26, 7);
    } else if (who === 'Bram') {
      ctx.fillStyle = '#dfb489';
      ctx.beginPath();
      ctx.arc(0, -6, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#cfd3d8';
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.quadraticCurveTo(0, 24, 14, 0);
      ctx.quadraticCurveTo(0, 8, -14, 0);
      ctx.fill();
      ctx.fillStyle = '#37424e';
      ctx.beginPath();
      ctx.roundRect(-18, -26, 36, 10, 4);
      ctx.fill();
      ctx.fillStyle = '#5c6e57';
      ctx.beginPath();
      ctx.roundRect(-20, 16, 40, 20, 6);
      ctx.fill();
    } else {
      ctx.fillStyle = '#e5bd92';
      ctx.beginPath();
      ctx.arc(0, -4, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8e8ec';
      ctx.beginPath();
      ctx.arc(-15, -10, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(15, -10, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2c2c34';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-7, -5, 5.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(7, -5, 5.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#3f5a78';
      ctx.beginPath();
      ctx.roundRect(-20, 14, 40, 22, 6);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawDialogue(state) {
    const line = currentLine(state);
    if (!line && !state.dialogue?.choosing) return;
    const box = DIALOGUE_BOX;
    panel(box.x, box.y, box.w, box.h);
    if (line) {
      drawPortrait(line.who, 92, box.y + 64);
      ctx.fillStyle = PALETTE.gold;
      ctx.font = `bold 18px ${FONT.body}`;
      ctx.fillText(line.who, 140, box.y + 34);
      ctx.fillStyle = PALETTE.paper;
      ctx.font = `17px ${FONT.body}`;
      const shown = line.text.slice(0, Math.floor(state.dialogue.chars));
      wrapText(shown, 140, box.y + 62, 1040, 24, 2);
      if (!state.dialogue.choosing) {
        ctx.fillStyle = PALETTE.paperDim;
        ctx.font = `13px ${FONT.body}`;
        ctx.fillText('Click or press Enter to continue', 140, box.y + 114);
      }
    }
    if (state.dialogue.choosing) {
      const choices = visibleChoices(state);
      ctx.font = `16px ${FONT.body}`;
      choices.forEach((choice, i) => {
        const cy = box.choiceY + i * box.choiceStep;
        const hovered = state.choiceHover === i;
        ctx.fillStyle = hovered ? 'rgba(242,201,76,0.22)' : 'rgba(255,255,255,0.05)';
        ctx.beginPath();
        ctx.roundRect(140, cy - 22, 1040, 30, 7);
        ctx.fill();
        ctx.fillStyle = hovered ? PALETTE.gold : PALETTE.paper;
        ctx.fillText(`${i + 1}. ${choice.label}`, 154, cy);
      });
    }
  }

  function drawMessage(state) {
    if (!state.message || state.dialogue) return;
    ctx.font = `16px ${FONT.body}`;
    panel(MESSAGE_BOX.x, MESSAGE_BOX.y, MESSAGE_BOX.w, MESSAGE_BOX.h);
    ctx.fillStyle = PALETTE.paper;
    wrapText(state.message.text, 64, MESSAGE_BOX.y + 32, 1150, 23, 3);
  }

  function drawItemIcon(id, cx, cy, s) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    if (id === 'flask_empty' || id === 'flask_full') {
      ctx.fillStyle = id === 'flask_full' ? '#e8a33d' : '#8a93a3';
      ctx.beginPath();
      ctx.roundRect(-11, -8, 22, 26, 5);
      ctx.fill();
      ctx.fillStyle = '#5a6274';
      ctx.fillRect(-5, -16, 10, 9);
      ctx.fillStyle = '#c9a34a';
      ctx.fillRect(-6, -19, 12, 4);
      if (id === 'flask_full') {
        ctx.fillStyle = 'rgba(255,240,190,0.8)';
        ctx.fillRect(-8, -4, 5, 18);
      }
    } else if (id === 'rope') {
      ctx.strokeStyle = '#c9a86a';
      ctx.lineWidth = 4;
      for (const r of [16, 11, 6]) {
        ctx.beginPath();
        ctx.arc(0, 2, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (id === 'hook') {
      ctx.strokeStyle = '#b9c2cc';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(-2, 4, 11, Math.PI * 0.4, Math.PI * 1.8);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(6, -6);
      ctx.lineTo(14, -16);
      ctx.stroke();
    } else if (id === 'grapple') {
      ctx.strokeStyle = '#c9a86a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-14, -16);
      ctx.quadraticCurveTo(-4, -2, 2, 2);
      ctx.stroke();
      ctx.strokeStyle = '#b9c2cc';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(4, 8, 10, Math.PI * 0.4, Math.PI * 1.8);
      ctx.stroke();
    } else if (id === 'brass_key') {
      ctx.strokeStyle = '#d9a83c';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(-9, 0, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-2, 0);
      ctx.lineTo(16, 0);
      ctx.moveTo(11, 0);
      ctx.lineTo(11, 7);
      ctx.moveTo(16, 0);
      ctx.lineTo(16, 9);
      ctx.stroke();
    } else if (id === 'matches') {
      ctx.fillStyle = '#b03a3a';
      ctx.beginPath();
      ctx.roundRect(-15, -4, 30, 16, 2);
      ctx.fill();
      ctx.fillStyle = '#f6ead2';
      ctx.fillRect(-10, 0, 20, 8);
      ctx.strokeStyle = '#e8c88a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(6, -4);
      ctx.lineTo(12, -16);
      ctx.stroke();
      ctx.fillStyle = '#ff9a3d';
      ctx.beginPath();
      ctx.arc(13, -17, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (id === 'shears') {
      ctx.strokeStyle = '#c9d2dc';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-12, 14);
      ctx.lineTo(12, -14);
      ctx.moveTo(12, 14);
      ctx.lineTo(-12, -14);
      ctx.stroke();
      ctx.strokeStyle = '#8a6d2b';
      ctx.beginPath();
      ctx.arc(-13, 15, 4.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(13, 15, 4.5, 0, Math.PI * 2);
      ctx.stroke();
    } else if (id === 'wrench') {
      ctx.strokeStyle = '#b9c2cc';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-8, 14);
      ctx.lineTo(8, -8);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(11, -12, 7, Math.PI * 0.6, Math.PI * 2.2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawBar(state) {
    ctx.fillStyle = '#0d1224';
    ctx.fillRect(0, STAGE.barTop, STAGE.width, STAGE.height - STAGE.barTop);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(0, STAGE.barTop, STAGE.width, 3);
    // Scene name and objective
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `bold 16px ${FONT.body}`;
    const sceneNames = { dock: 'Harbour Dock', shore: 'Rocky Shore', cottage: "Keeper's Cottage", lamp: 'The Lamp Room' };
    ctx.fillText(sceneNames[state.scene] ?? '', 24, 624);
    ctx.fillStyle = PALETTE.paperDim;
    ctx.font = `12px ${FONT.body}`;
    ctx.fillText(state.won ? 'The lamp burns!' : 'Light the lamp before the ship strikes', 24, 644);
    ctx.fillText('Tab: choose · Enter: use · H: hint', 24, 662);
    // Inventory slots
    ctx.fillStyle = PALETTE.paperDim;
    ctx.font = `bold 12px ${FONT.body}`;
    ctx.fillText('INVENTORY', SLOT.x0, 606);
    for (let i = 0; i < 8; i += 1) {
      const r = slotRect(i);
      const item = state.inventory[i];
      const selected = item && item === state.selected;
      ctx.fillStyle = selected ? '#3a2f14' : '#1a2138';
      ctx.beginPath();
      ctx.roundRect(r.x, r.y, r.w, r.h, 10);
      ctx.fill();
      ctx.strokeStyle = selected ? PALETTE.gold : '#39415a';
      ctx.lineWidth = selected ? 3 : 2;
      ctx.stroke();
      if (item) {
        drawItemIcon(item, r.x + r.w / 2, r.y + r.h / 2 - 4, 1.15);
        ctx.fillStyle = selected ? PALETTE.gold : PALETTE.paperDim;
        ctx.font = `bold 9px ${FONT.body}`;
        ctx.textAlign = 'center';
        const short = { flask_empty: 'FLASK', flask_full: 'OIL FLASK', rope: 'ROPE', hook: 'HOOK', grapple: 'GRAPPLE', brass_key: 'KEY', matches: 'MATCHES', shears: 'SHEARS', wrench: 'WRENCH' }[item];
        ctx.fillText(short, r.x + r.w / 2, r.y + r.h - 6);
        ctx.textAlign = 'left';
      }
    }
    // Selected item hint, one line under the slots
    if (state.selected) {
      ctx.fillStyle = PALETTE.paper;
      ctx.font = `12px ${FONT.body}`;
      ctx.fillText(`${ITEMS[state.selected].name} selected — click a hotspot to use it, or another item to combine.`, 24, 710);
    }
    // Buttons
    for (const b of BUTTONS) {
      const hovered = state.buttonHover === b.id;
      ctx.fillStyle = hovered ? '#2c3a5e' : '#1a2138';
      ctx.beginPath();
      ctx.roundRect(b.x, b.y, b.w, b.h, 9);
      ctx.fill();
      ctx.strokeStyle = '#39415a';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = PALETTE.paper;
      ctx.font = `bold 13px ${FONT.body}`;
      ctx.textAlign = 'center';
      const label = b.id === 'sound' ? (state.sound ? 'Sound: On' : 'Sound: Off') : b.label;
      ctx.fillText(label, b.x + b.w / 2, b.y + 25);
      ctx.textAlign = 'left';
    }
  }

  function drawTitle(state, t, canContinue) {
    drawSceneArt(ctx, { ...state, scene: 'dock' }, t);
    ctx.fillStyle = 'rgba(8,11,24,0.45)';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `bold 74px ${FONT.title}`;
    ctx.fillText('The Dark Lighthouse', 640, 170);
    ctx.fillStyle = PALETTE.paper;
    ctx.font = `italic 24px ${FONT.title}`;
    ctx.fillText('A point-and-click mystery in one stormy night', 640, 212);
    ctx.font = `17px ${FONT.body}`;
    wrapTextCentered('The lamp has gone out, the keeper is hurt, and a ship is feeling her way toward the rocks. You are Wren, the apprentice. Tonight, the light is yours.', 640, 252, 760, 25);
    const buttons = titleButtons(canContinue);
    buttons.forEach((b, i) => {
      const hovered = state.titleHover === i;
      ctx.fillStyle = hovered ? 'rgba(242,201,76,0.9)' : 'rgba(13,18,36,0.92)';
      ctx.beginPath();
      ctx.roundRect(b.x, b.y, b.w, b.h, 12);
      ctx.fill();
      ctx.strokeStyle = PALETTE.panelEdge;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = hovered ? '#141a2e' : PALETTE.paper;
      ctx.font = `bold 20px ${FONT.body}`;
      ctx.fillText(b.label, 640, b.y + 34);
    });
    ctx.fillStyle = PALETTE.paperDim;
    ctx.font = `14px ${FONT.body}`;
    ctx.fillText('Mouse: click to walk and interact · Right-click: look · Tab + Enter: keyboard play · H: hint · M: sound', 640, 640);
    ctx.fillText('An original story. Every picture and sound is drawn and synthesised by the game itself.', 640, 666);
    ctx.textAlign = 'left';
  }

  function wrapTextCentered(text, cx, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let ly = y;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, cx, ly);
        ly += lineHeight;
        line = word;
      } else line = test;
    }
    if (line) ctx.fillText(line, cx, ly);
  }

  function drawEnding(state, t) {
    drawSceneArt(ctx, { ...state, scene: 'shore' }, t);
    // Wren watches from the rocks as the ship turns safely away
    drawWren(ctx, 150, 522, { facing: 1, walking: false, phase: t, scale: 1.05 });
    ctx.fillStyle = 'rgba(8,11,24,0.16)';
    ctx.fillRect(0, 0, 1280, 720);
    panel(230, 292, 820, 292);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `bold 46px ${FONT.title}`;
    ctx.fillText('The Light Burns Again', 640, 352);
    ctx.fillStyle = PALETTE.paper;
    ctx.font = `18px ${FONT.body}`;
    wrapTextCentered('The great lens turns. Its beam finds the ship, and the ship answers with three short blasts of her horn as she swings wide of the rocks.', 640, 388, 720, 25);
    wrapTextCentered('Below, Bram waves his lantern. In the cottage, Elias hears the horn, smiles, and tells Mackerel the cat that his apprentice did it.', 640, 444, 720, 25);
    wrapTextCentered('Wren stays at the rail a while, watching the light sweep the water. Keeper of the light, for one whole night — and ready for the next.', 640, 496, 720, 25);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `bold 21px ${FONT.title}`;
    ctx.fillText('— The End —', 640, 550);
    ctx.fillStyle = PALETTE.paperDim;
    ctx.font = `14px ${FONT.body}`;
    const mins = Math.floor(state.playSeconds / 60);
    const secs = Math.floor(state.playSeconds % 60);
    ctx.fillText(`You lit the lamp in ${mins} min ${secs} s. Click or press Enter to play again.`, 640, 572);
    ctx.textAlign = 'left';
  }

  function draw(state, t, canContinue) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#070a16';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
    if (state.screen === 'title') {
      drawTitle(state, t, canContinue);
      return;
    }
    if (state.screen === 'ending') {
      drawEnding(state, t);
      drawBar(state);
      return;
    }
    drawSceneArt(ctx, state, t);
    drawHotspotGlow(state, t);
    const p = state.player;
    const scaleP = state.scene === 'dock' ? 0.98 : 1.05;
    drawWren(ctx, p.x, p.y, { facing: p.facing, walking: p.walking, phase: p.walkPhase, scale: scaleP, holding: state.selected });
    drawMessage(state);
    drawDialogue(state);
    drawBar(state);
  }

  return { draw, toStage };
}

export function titleButtons(canContinue) {
  const list = [{ id: 'new', label: 'New Game' }];
  if (canContinue) list.push({ id: 'continue', label: 'Continue' });
  list.push({ id: 'how', label: 'How to Play' });
  return list.map((b, i) => ({ ...b, x: 490, y: 330 + i * 72, w: 300, h: 54 }));
}

export const HOW_TEXT = [
  'Click the ground to walk. Click a sparkling hotspot to use it — Wren walks there first.',
  'Right-click (or press L) to look at things. Talk to people; they remember what you have done.',
  'Click an inventory item to select it, then click a hotspot to use it there.',
  'Click one item, then another, to combine them. Press H any time for a hint.',
  'Keyboard: Tab chooses a hotspot, Enter uses it, arrows walk, 1-3 answer in dialogue.',
];
