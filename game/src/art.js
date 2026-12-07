// Painted backgrounds for the four scenes. Everything is layered canvas
// art: gradient skies, animated sea and fire, lantern glows, rain on glass.
// Each scene paints its own focal point (the dark lighthouse, the glinting
// ledge, the warm hearth, the great lens) so a screenshot reads at a glance.
import { PALETTE } from './config.js';
import { drawBram, drawCat, drawElias } from './characters.js';

function sky(ctx, t, stormy) {
  const g = ctx.createLinearGradient(0, 0, 0, 420);
  g.addColorStop(0, '#101735');
  g.addColorStop(0.45, '#27335f');
  g.addColorStop(0.78, '#5a4a6e');
  g.addColorStop(1, '#c96f3a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 430);
  // Stars, thinning near the horizon glow
  ctx.fillStyle = 'rgba(240,244,255,0.85)';
  for (let i = 0; i < 90; i += 1) {
    const sx = (i * 173 + 41) % 1280;
    const sy = (i * 97 + 13) % 240;
    const tw = 0.5 + 0.5 * Math.sin(t * 1.7 + i * 1.3);
    ctx.globalAlpha = (0.25 + tw * 0.6) * (1 - sy / 300);
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
  // Moon with a halo
  const halo = ctx.createRadialGradient(1000, 88, 8, 1000, 88, 120);
  halo.addColorStop(0, 'rgba(245,240,210,0.5)');
  halo.addColorStop(1, 'rgba(245,240,210,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(860, 0, 280, 240);
  ctx.fillStyle = '#f4ecd2';
  ctx.beginPath();
  ctx.arc(1000, 88, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e2d5ae';
  ctx.beginPath();
  ctx.arc(990, 80, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(1010, 98, 4, 0, Math.PI * 2);
  ctx.fill();
  // Drifting storm clouds, soft and broken
  ctx.fillStyle = stormy ? 'rgba(22,28,52,0.5)' : 'rgba(30,38,66,0.38)';
  for (let i = 0; i < 5; i += 1) {
    const cx = ((i * 300 + t * (5 + i * 2)) % 1500) - 120;
    const cy = 26 + i * 30;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 130 - i * 10, 15, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 70, cy + 7, 90, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Gulls riding the wind home
  ctx.strokeStyle = 'rgba(230,238,250,0.65)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i += 1) {
    const gx = 180 + i * 130 + Math.sin(t * 0.7 + i * 2) * 16;
    const gy = 120 + i * 26 + Math.cos(t * 0.9 + i) * 6;
    const flap = Math.sin(t * 5 + i * 1.7) * 4;
    ctx.beginPath();
    ctx.moveTo(gx - 11, gy + flap);
    ctx.quadraticCurveTo(gx - 4, gy - 4, gx, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 4, gx + 11, gy + flap);
    ctx.stroke();
  }
}

function sea(ctx, t, top, lit) {
  const g = ctx.createLinearGradient(0, top, 0, 592);
  g.addColorStop(0, '#274b73');
  g.addColorStop(0.4, '#173a5e');
  g.addColorStop(1, '#0d2544');
  ctx.fillStyle = g;
  ctx.fillRect(0, top, 1280, 592 - top);
  // Moon path on the water
  ctx.fillStyle = 'rgba(244,236,210,0.16)';
  for (let i = 0; i < 26; i += 1) {
    const y = top + 8 + i * 7;
    const w = 30 + i * 4 + Math.sin(t * 2 + i) * 10;
    ctx.fillRect(1000 - w / 2 + Math.sin(t + i * 0.7) * 8, y, w, 2.5);
  }
  // Wave lines
  ctx.strokeStyle = 'rgba(150,195,235,0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 9; row += 1) {
    const y = top + 18 + row * 22;
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 32) {
      const yy = y + Math.sin(x * 0.02 + t * (1.4 + row * 0.12) + row) * 3;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  if (lit) {
    // The great beam sweeping the water from the shore tower's lamp
    const sweep = Math.sin(t * 0.45) * 0.32;
    ctx.save();
    ctx.translate(1060, 132);
    ctx.rotate(2.82 + sweep);
    const bg = ctx.createLinearGradient(0, 0, 980, 0);
    bg.addColorStop(0, 'rgba(255,240,180,0.55)');
    bg.addColorStop(1, 'rgba(255,240,180,0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(980, -95);
    ctx.lineTo(980, 95);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function lighthouseTower(ctx, x, baseY, h, lit, t) {
  const wBot = 120;
  const wTop = 82;
  // Tower body with red bands
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - wBot / 2, baseY);
  ctx.lineTo(x - wTop / 2, baseY - h);
  ctx.lineTo(x + wTop / 2, baseY - h);
  ctx.lineTo(x + wBot / 2, baseY);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = '#e8e2d2';
  ctx.fillRect(x - wBot / 2, baseY - h, wBot, h);
  ctx.fillStyle = '#b03a3a';
  ctx.fillRect(x - wBot / 2, baseY - h * 0.72, wBot, h * 0.16);
  ctx.fillRect(x - wBot / 2, baseY - h * 0.34, wBot, h * 0.16);
  // Shading on the sea side
  const sh = ctx.createLinearGradient(x - wBot / 2, 0, x + wBot / 2, 0);
  sh.addColorStop(0, 'rgba(10,14,30,0.35)');
  sh.addColorStop(0.5, 'rgba(10,14,30,0)');
  sh.addColorStop(1, 'rgba(255,210,140,0.12)');
  ctx.fillStyle = sh;
  ctx.fillRect(x - wBot / 2, baseY - h, wBot, h);
  ctx.restore();
  ctx.strokeStyle = 'rgba(16,20,38,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - wBot / 2, baseY);
  ctx.lineTo(x - wTop / 2, baseY - h);
  ctx.lineTo(x + wTop / 2, baseY - h);
  ctx.lineTo(x + wBot / 2, baseY);
  ctx.stroke();
  // Gallery and lamp room
  const gy = baseY - h;
  ctx.fillStyle = '#2c3247';
  ctx.fillRect(x - 56, gy - 8, 112, 10);
  for (let i = 0; i < 9; i += 1) ctx.fillRect(x - 54 + i * 13, gy - 22, 3, 14);
  ctx.fillRect(x - 56, gy - 24, 112, 3);
  const lampGlow = lit ? 0.85 + Math.sin(t * 3) * 0.08 : 0;
  if (lit) {
    const halo = ctx.createRadialGradient(x, gy - 44, 6, x, gy - 44, 130);
    halo.addColorStop(0, `rgba(255,238,170,${0.55 * lampGlow})`);
    halo.addColorStop(1, 'rgba(255,238,170,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(x - 140, gy - 180, 280, 280);
  }
  ctx.fillStyle = lit ? '#ffeeb0' : '#232a42';
  ctx.beginPath();
  ctx.roundRect(x - 26, gy - 64, 52, 42, 4);
  ctx.fill();
  ctx.strokeStyle = '#141a2e';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, gy - 64);
  ctx.lineTo(x, gy - 22);
  ctx.stroke();
  // Roof
  ctx.fillStyle = '#8c2f2f';
  ctx.beginPath();
  ctx.moveTo(x - 36, gy - 64);
  ctx.lineTo(x, gy - 92);
  ctx.lineTo(x + 36, gy - 64);
  ctx.closePath();
  ctx.fill();
  // Small windows down the tower
  ctx.fillStyle = lit ? '#ffd97a' : '#1c2440';
  for (const wy of [0.22, 0.5, 0.8]) {
    ctx.beginPath();
    ctx.roundRect(x - 7, baseY - h * wy - 10, 14, 20, 6);
    ctx.fill();
  }
  // Door at the base
  ctx.fillStyle = '#3a2c1e';
  ctx.beginPath();
  ctx.roundRect(x - 15, baseY - 52, 30, 52, 8);
  ctx.fill();
  ctx.fillStyle = '#c9a34a';
  ctx.beginPath();
  ctx.arc(x + 8, baseY - 26, 3, 0, Math.PI * 2);
  ctx.fill();
}

function dockScene(ctx, state, t) {
  sky(ctx, t, false);
  sea(ctx, t, 330, state.flags.lamp_lit);
  // Village lights on the far headland, left
  ctx.fillStyle = '#1a2440';
  ctx.beginPath();
  ctx.moveTo(0, 338);
  ctx.quadraticCurveTo(140, 306, 330, 334);
  ctx.lineTo(330, 352);
  ctx.lineTo(0, 352);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd97a';
  for (const [vx, vy] of [[60, 328], [110, 322], [165, 326], [215, 330], [260, 324]]) {
    ctx.globalAlpha = 0.7 + 0.3 * Math.sin(t * 2 + vx);
    ctx.fillRect(vx, vy, 4, 4);
  }
  ctx.globalAlpha = 1;
  // Distant headland and the dark lighthouse, small and far
  ctx.fillStyle = '#1a2440';
  ctx.beginPath();
  ctx.moveTo(900, 340);
  ctx.quadraticCurveTo(1050, 306, 1280, 336);
  ctx.lineTo(1280, 360);
  ctx.lineTo(900, 360);
  ctx.closePath();
  ctx.fill();
  lighthouseTower(ctx, 1182, 334, 116, state.flags.lamp_lit, t);
  // The ship's far lights
  drawShip(ctx, 240, 318, 0.55, t);
  // Dock planks in perspective
  const dockG = ctx.createLinearGradient(0, 430, 0, 592);
  dockG.addColorStop(0, '#5d422a');
  dockG.addColorStop(1, '#3c2a18');
  ctx.fillStyle = dockG;
  ctx.beginPath();
  ctx.moveTo(0, 452);
  ctx.lineTo(1280, 430);
  ctx.lineTo(1280, 592);
  ctx.lineTo(0, 592);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,12,6,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 16; i += 1) {
    const y = 452 + i * 10;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y - 18);
    ctx.stroke();
  }
  for (let i = 0; i < 12; i += 1) {
    const x = i * 118 + 30;
    ctx.beginPath();
    ctx.moveTo(x, 452);
    ctx.lineTo(x - 40, 592);
    ctx.stroke();
  }
  // Pilings in the water, with a mooring rope slung between two posts
  ctx.fillStyle = '#2e2013';
  for (const px of [120, 420, 760, 1010]) ctx.fillRect(px, 420, 14, 40);
  ctx.strokeStyle = 'rgba(201,168,106,0.7)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(127, 424);
  ctx.quadraticCurveTo(270, 444, 427, 424);
  ctx.stroke();
  // Crates, stacked where the panel never hides them
  drawCrate(ctx, 104, 418, 74);
  drawCrate(ctx, 164, 432, 60);
  drawCrate(ctx, 124, 368, 56);
  // A fishing net draped over the crate stack
  ctx.strokeStyle = 'rgba(190,205,220,0.4)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(112 + i * 16, 372);
    ctx.lineTo(104 + i * 18, 446);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(104, 384 + i * 14);
    ctx.lineTo(180, 378 + i * 14);
    ctx.stroke();
  }
  // Rope coil (gone once taken)
  if (!state.flags.took_rope) drawRopeCoil(ctx, 255, 492);
  // Barrel with the hook, plus a second plain barrel
  drawBarrel(ctx, 500, 492);
  drawBarrel(ctx, 548, 500);
  if (!state.flags.took_hook) drawHookOnBarrel(ctx, 518, 420);
  // Bram's boat bobbing at its mooring
  const bob = Math.sin(t * 1.3) * 4;
  drawBoat(ctx, 660, 430 + bob, t);
  // Lantern post with flickering glow
  drawLanternPost(ctx, 1085, 520, t);
  // Bram himself
  drawBram(ctx, 895, 520, t);
  // Path sign to the lighthouse
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(1226, 452, 8, 70);
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.roundRect(1196, 436, 84, 22, 3);
  ctx.fill();
  ctx.fillStyle = '#f6ead2';
  ctx.font = 'bold 12px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LIGHTHOUSE', 1238, 451);
  ctx.textAlign = 'left';
}

function drawCrate(ctx, x, y, s) {
  ctx.fillStyle = '#7a5a36';
  ctx.fillRect(x, y, s, s * 0.72);
  ctx.strokeStyle = '#4a3419';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, s, s * 0.72);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + s, y + s * 0.72);
  ctx.moveTo(x + s, y);
  ctx.lineTo(x, y + s * 0.72);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,220,160,0.12)';
  ctx.fillRect(x, y, s, 5);
}

function drawRopeCoil(ctx, x, y) {
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 5;
  for (const r of [26, 19, 12]) {
    ctx.beginPath();
    ctx.ellipse(x, y, r + 14, r * 0.55, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#a8874f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 30, y + 8);
  ctx.quadraticCurveTo(x + 55, y + 16, x + 66, y + 4);
  ctx.stroke();
}

function drawBarrel(ctx, x, y) {
  ctx.fillStyle = '#6e4f2c';
  ctx.beginPath();
  ctx.moveTo(x - 26, y);
  ctx.quadraticCurveTo(x - 32, y - 40, x - 24, y - 76);
  ctx.lineTo(x + 24, y - 76);
  ctx.quadraticCurveTo(x + 32, y - 40, x + 26, y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3d2c17';
  ctx.lineWidth = 3;
  for (const by of [-66, -40, -14]) {
    ctx.beginPath();
    ctx.moveTo(x - 28, y + by);
    ctx.quadraticCurveTo(x, y + by + 5, x + 28, y + by);
    ctx.stroke();
  }
  ctx.fillStyle = '#86633a';
  ctx.beginPath();
  ctx.ellipse(x, y - 76, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawHookOnBarrel(ctx, x, y) {
  ctx.strokeStyle = '#9aa3ad';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x, y, 14, Math.PI * 0.4, Math.PI * 1.7);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 10, y - 12);
  ctx.lineTo(x + 22, y - 26);
  ctx.stroke();
  ctx.fillStyle = '#c9d2dc';
  ctx.beginPath();
  ctx.arc(x + 23, y - 28, 4, 0, Math.PI * 2);
  ctx.fill();
  // A glint so the eye finds it
  ctx.strokeStyle = 'rgba(255,240,190,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 26, y - 34);
  ctx.lineTo(x + 26, y - 22);
  ctx.moveTo(x + 20, y - 28);
  ctx.lineTo(x + 32, y - 28);
  ctx.stroke();
}

function drawBoat(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(t * 1.1) * 0.02);
  // Hull
  ctx.fillStyle = '#7a3f2c';
  ctx.beginPath();
  ctx.moveTo(-95, -26);
  ctx.lineTo(95, -26);
  ctx.quadraticCurveTo(70, 14, 0, 18);
  ctx.quadraticCurveTo(-70, 14, -95, -26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#93512f';
  ctx.fillRect(-95, -30, 190, 7);
  ctx.fillStyle = '#f6ead2';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('PATIENCE', 0, -2);
  ctx.textAlign = 'left';
  // Mast, furled sail, lantern
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, -28);
  ctx.lineTo(0, -128);
  ctx.stroke();
  ctx.fillStyle = '#d8cdb2';
  ctx.beginPath();
  ctx.moveTo(2, -124);
  ctx.quadraticCurveTo(34, -84, 4, -40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath();
  ctx.arc(-58, -44, 5, 0, Math.PI * 2);
  ctx.fill();
  const halo = ctx.createRadialGradient(-58, -44, 2, -58, -44, 34);
  halo.addColorStop(0, 'rgba(255,217,122,0.4)');
  halo.addColorStop(1, 'rgba(255,217,122,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(-95, -80, 74, 74);
  ctx.restore();
}

function drawLanternPost(ctx, x, groundY, t) {
  ctx.fillStyle = '#26304a';
  ctx.fillRect(x - 4, groundY - 210, 8, 210);
  ctx.fillRect(x - 20, groundY - 6, 40, 6);
  const flicker = 0.85 + Math.sin(t * 9) * 0.06 + Math.sin(t * 23) * 0.04;
  const halo = ctx.createRadialGradient(x, groundY - 222, 4, x, groundY - 222, 95);
  halo.addColorStop(0, `rgba(255,214,120,${0.5 * flicker})`);
  halo.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(x - 100, groundY - 320, 200, 200);
  ctx.fillStyle = '#1c2440';
  ctx.beginPath();
  ctx.roundRect(x - 13, groundY - 240, 26, 34, 3);
  ctx.fill();
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath();
  ctx.roundRect(x - 8, groundY - 234, 16, 22, 2);
  ctx.fill();
  ctx.fillStyle = '#141a2e';
  ctx.beginPath();
  ctx.moveTo(x - 17, groundY - 240);
  ctx.lineTo(x, groundY - 256);
  ctx.lineTo(x + 17, groundY - 240);
  ctx.closePath();
  ctx.fill();
}

function drawShip(ctx, x, y, scale, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 0.9) * 2);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#141c30';
  ctx.beginPath();
  ctx.moveTo(-70, 0);
  ctx.lineTo(70, 0);
  ctx.lineTo(52, 18);
  ctx.lineTo(-52, 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-46, -18, 34, 18);
  ctx.fillRect(8, -26, 10, 26);
  ctx.fillStyle = '#ffd97a';
  for (const lx of [-38, -26, -14, 30, 44]) ctx.fillRect(lx, -8, 5, 5);
  ctx.fillStyle = '#ff6b5e';
  ctx.beginPath();
  ctx.arc(58, -14, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7fd08a';
  ctx.beginPath();
  ctx.arc(-58, -14, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function shoreScene(ctx, state, t) {
  sky(ctx, t, true);
  sea(ctx, t, 300, state.flags.lamp_lit);
  drawShip(ctx, 170, 292, 0.85, t);
  // Rocks and the cliff with the ledge
  ctx.fillStyle = '#39415a';
  ctx.beginPath();
  ctx.moveTo(0, 592);
  ctx.lineTo(0, 470);
  ctx.lineTo(180, 440);
  ctx.lineTo(300, 350);
  ctx.lineTo(330, 250);
  ctx.lineTo(470, 240);
  ctx.lineTo(520, 340);
  ctx.lineTo(600, 430);
  ctx.lineTo(1280, 450);
  ctx.lineTo(1280, 592);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c3350';
  ctx.beginPath();
  ctx.moveTo(0, 592);
  ctx.lineTo(0, 520);
  ctx.lineTo(400, 500);
  ctx.lineTo(900, 520);
  ctx.lineTo(1280, 510);
  ctx.lineTo(1280, 592);
  ctx.closePath();
  ctx.fill();
  // Wet rock highlights
  ctx.strokeStyle = 'rgba(170,200,235,0.25)';
  ctx.lineWidth = 3;
  for (const [rx, ry, rw] of [[120, 470, 90], [360, 420, 70], [620, 480, 110], [980, 500, 130]]) {
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.quadraticCurveTo(rx + rw / 2, ry - 10, rx + rw, ry);
    ctx.stroke();
  }
  // Tide pool mirror
  ctx.fillStyle = 'rgba(120,175,225,0.4)';
  ctx.beginPath();
  ctx.ellipse(245, 520, 92, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(244,236,210,0.35)';
  ctx.beginPath();
  ctx.ellipse(270, 516, 22, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // The ledge and the glinting key
  ctx.fillStyle = '#454f6e';
  ctx.beginPath();
  ctx.roundRect(316, 300, 150, 18, 6);
  ctx.fill();
  if (!state.flags.got_key) {
    const glint = 0.6 + 0.4 * Math.sin(t * 3.2);
    ctx.fillStyle = `rgba(255,224,130,${glint})`;
    ctx.beginPath();
    ctx.arc(392, 292, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(255,240,190,${glint})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(392, 278);
    ctx.lineTo(392, 306);
    ctx.moveTo(378, 292);
    ctx.lineTo(406, 292);
    ctx.stroke();
    // The little brass key itself
    ctx.strokeStyle = '#d9a83c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(386, 294, 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(391, 294);
    ctx.lineTo(402, 294);
    ctx.moveTo(399, 294);
    ctx.lineTo(399, 299);
    ctx.stroke();
  }
  // Foam where waves meet rock
  ctx.fillStyle = 'rgba(235,245,255,0.5)';
  for (let i = 0; i < 8; i += 1) {
    const fx = 40 + i * 160 + Math.sin(t * 1.6 + i) * 14;
    ctx.beginPath();
    ctx.ellipse(fx, 448 + (i % 3) * 8, 42, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // The great tower, close now
  lighthouseTower(ctx, 1060, 512, 340, state.flags.lamp_lit, t);
  // Iron gate and padlock
  drawGate(ctx, 775, 512, state.flags.gate_open);
  // Path stones
  ctx.fillStyle = '#4b5570';
  for (const [px, py] of [[150, 548], [320, 558], [500, 546], [680, 556], [900, 548]]) {
    ctx.beginPath();
    ctx.ellipse(px, py, 34, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGate(ctx, x, groundY, open) {
  ctx.save();
  ctx.translate(x, groundY);
  // Stone posts
  ctx.fillStyle = '#5a6274';
  ctx.fillRect(-78, -196, 22, 196);
  ctx.fillRect(56, -196, 22, 196);
  ctx.fillStyle = '#6b7488';
  ctx.fillRect(-82, -206, 30, 12);
  ctx.fillRect(52, -206, 30, 12);
  // Bars, swung open once unlocked
  ctx.save();
  if (open) {
    ctx.translate(-56, 0);
    ctx.rotate(-0.5);
    ctx.translate(56, 0);
  }
  ctx.strokeStyle = '#232a42';
  ctx.lineWidth = 5;
  for (let i = 0; i < 7; i += 1) {
    const bx = -48 + i * 16;
    ctx.beginPath();
    ctx.moveTo(bx, -186);
    ctx.lineTo(bx, -6);
    ctx.stroke();
    ctx.fillStyle = '#232a42';
    ctx.beginPath();
    ctx.moveTo(bx - 4, -186);
    ctx.lineTo(bx, -198);
    ctx.lineTo(bx + 4, -186);
    ctx.closePath();
    ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(-56, -150);
  ctx.lineTo(56, -150);
  ctx.moveTo(-56, -40);
  ctx.lineTo(56, -40);
  ctx.stroke();
  ctx.restore();
  if (!open) {
    // Brass padlock
    ctx.fillStyle = '#c9a34a';
    ctx.beginPath();
    ctx.roundRect(-11, -96, 22, 26, 4);
    ctx.fill();
    ctx.strokeStyle = '#8a6d2b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -98, 9, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#4a3a14';
    ctx.beginPath();
    ctx.arc(0, -86, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-1.5, -86, 3, 7);
  }
  ctx.restore();
}

function cottageScene(ctx, state, t) {
  // Warm interior walls
  const wall = ctx.createLinearGradient(0, 0, 0, 592);
  wall.addColorStop(0, '#4a3826');
  wall.addColorStop(0.6, '#5d4630');
  wall.addColorStop(1, '#3c2c1c');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 592);
  // Plaster panels and beams
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  for (const bx of [0, 320, 640, 960]) ctx.fillRect(bx, 0, 16, 470);
  ctx.fillRect(0, 118, 1280, 14);
  // Framed pictures and a ticking clock high on the wall
  drawPicture(ctx, 150, 66, 'ship');
  drawPicture(ctx, 800, 62, 'light');
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.arc(540, 66, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(540, 66);
  ctx.lineTo(540, 50);
  ctx.moveTo(540, 66);
  ctx.lineTo(552, 72);
  ctx.stroke();
  // Dried herbs hanging from the beam
  ctx.strokeStyle = '#5c7a4a';
  ctx.lineWidth = 3;
  for (const hx of [660, 690, 720]) {
    ctx.beginPath();
    ctx.moveTo(hx, 132);
    ctx.quadraticCurveTo(hx - 4, 160, hx, 178);
    ctx.stroke();
    ctx.fillStyle = '#6e8f57';
    ctx.beginPath();
    ctx.ellipse(hx, 184, 7, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Wooden floor
  ctx.fillStyle = '#4e3820';
  ctx.fillRect(0, 470, 1280, 122);
  ctx.strokeStyle = 'rgba(20,12,6,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 14; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 96, 470);
    ctx.lineTo(i * 96 - 30, 592);
    ctx.stroke();
  }
  // Woven rug
  ctx.fillStyle = '#7a3b3b';
  ctx.beginPath();
  ctx.roundRect(300, 500, 420, 64, 10);
  ctx.fill();
  ctx.strokeStyle = '#d9a83c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(314, 510, 392, 44, 8);
  ctx.stroke();
  // Fireplace with animated fire, tall enough to read over the panels
  drawFireplace(ctx, 205, 500, t);
  if (!state.flags.took_matches) drawMatches(ctx, 196, 262);
  // Table with logbook and drawer
  drawTable(ctx, 560, 492, state);
  // Oil barrel
  drawBarrel(ctx, 720, 512);
  ctx.fillStyle = '#d9a83c';
  ctx.beginPath();
  ctx.ellipse(720, 436, 16, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Stairs up to the lamp room, toolbox beneath
  drawStairs(ctx, 1200, 520);
  drawToolbox(ctx, 850, 528, state.flags.took_wrench);
  // Shelves with jars and a model ship
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(330, 196, 240, 8);
  for (const [jx, jc] of [[352, '#7a9e7e'], [386, '#c9a34a'], [420, '#8a5a7a'], [520, '#5a7a9e']]) {
    ctx.fillStyle = jc;
    ctx.beginPath();
    ctx.roundRect(jx, 166, 22, 30, 5);
    ctx.fill();
  }
  ctx.fillStyle = '#2c3247';
  ctx.beginPath();
  ctx.moveTo(458, 196);
  ctx.lineTo(510, 196);
  ctx.lineTo(500, 186);
  ctx.lineTo(468, 186);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(484, 186);
  ctx.lineTo(484, 160);
  ctx.stroke();
  ctx.fillStyle = '#e8e2d2';
  ctx.beginPath();
  ctx.moveTo(486, 162);
  ctx.lineTo(502, 178);
  ctx.lineTo(486, 178);
  ctx.closePath();
  ctx.fill();
  // Storm window with rain
  drawStormWindow(ctx, 1150, 260, t);
  // Hanging lantern
  const sway = Math.sin(t * 0.9) * 3;
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 0);
  ctx.lineTo(640 + sway, 64);
  ctx.stroke();
  const halo = ctx.createRadialGradient(640 + sway, 84, 4, 640 + sway, 84, 120);
  halo.addColorStop(0, 'rgba(255,214,120,0.35)');
  halo.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(500, 0, 280, 220);
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath();
  ctx.roundRect(628 + sway, 66, 24, 32, 4);
  ctx.fill();
  ctx.strokeStyle = '#2c2118';
  ctx.stroke();
  // Elias in his chair, Mackerel on the rug
  drawElias(ctx, 1000, 520, t);
  drawCat(ctx, 385, 540, t);
  // Door to the shore
  ctx.fillStyle = '#3a2c1e';
  ctx.beginPath();
  ctx.roundRect(18, 350, 64, 170, 8);
  ctx.fill();
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#c9a34a';
  ctx.beginPath();
  ctx.arc(70, 440, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawPicture(ctx, x, y, kind) {
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.roundRect(x - 46, y - 32, 92, 64, 4);
  ctx.fill();
  ctx.fillStyle = '#22335c';
  ctx.fillRect(x - 38, y - 24, 76, 48);
  if (kind === 'ship') {
    ctx.fillStyle = '#e8e2d2';
    ctx.beginPath();
    ctx.moveTo(x - 4, y - 16);
    ctx.lineTo(x + 14, y + 6);
    ctx.lineTo(x - 4, y + 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7a3f2c';
    ctx.fillRect(x - 18, y + 8, 38, 6);
    ctx.strokeStyle = 'rgba(150,195,235,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 34, y + 18);
    ctx.quadraticCurveTo(x, y + 12, x + 34, y + 18);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#e8e2d2';
    ctx.beginPath();
    ctx.moveTo(x - 8, y + 20);
    ctx.lineTo(x - 5, y - 8);
    ctx.lineTo(x + 5, y - 8);
    ctx.lineTo(x + 8, y + 20);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#b03a3a';
    ctx.fillRect(x - 6, y + 2, 12, 6);
    ctx.fillStyle = '#ffeeb0';
    ctx.beginPath();
    ctx.arc(x, y - 13, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,238,170,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y - 13);
    ctx.lineTo(x + 30, y - 20);
    ctx.moveTo(x, y - 13);
    ctx.lineTo(x - 30, y - 20);
    ctx.stroke();
  }
}

function drawFireplace(ctx, x, groundY, t) {
  ctx.fillStyle = '#6e6258';
  ctx.beginPath();
  ctx.roundRect(x - 95, groundY - 224, 190, 224, 8);
  ctx.fill();
  ctx.fillStyle = '#7d7166';
  for (let i = 0; i < 6; i += 1) ctx.fillRect(x - 90, groundY - 214 + i * 36, 180, 4);
  ctx.fillStyle = '#241a10';
  ctx.beginPath();
  ctx.roundRect(x - 55, groundY - 122, 110, 122, 20);
  ctx.fill();
  // Logs and flames
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.roundRect(x - 38, groundY - 26, 76, 12, 6);
  ctx.fill();
  const flicker = Math.sin(t * 11) * 4 + Math.sin(t * 23) * 2;
  const flame = ctx.createLinearGradient(0, groundY - 90, 0, groundY - 16);
  flame.addColorStop(0, 'rgba(255,120,40,0.95)');
  flame.addColorStop(0.6, 'rgba(255,180,60,0.95)');
  flame.addColorStop(1, 'rgba(255,230,150,0.95)');
  ctx.fillStyle = flame;
  ctx.beginPath();
  ctx.moveTo(x - 34, groundY - 20);
  ctx.quadraticCurveTo(x - 20, groundY - 62 - flicker, x - 6, groundY - 78 - flicker);
  ctx.quadraticCurveTo(x + 4, groundY - 50, x + 16, groundY - 70 + flicker);
  ctx.quadraticCurveTo(x + 30, groundY - 44, x + 32, groundY - 20);
  ctx.closePath();
  ctx.fill();
  const glow = ctx.createRadialGradient(x, groundY - 50, 8, x, groundY - 50, 170);
  glow.addColorStop(0, 'rgba(255,170,80,0.35)');
  glow.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 180, groundY - 240, 360, 270);
  // Mantel shelf, with a candlestick and a photograph
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(x - 105, groundY - 236, 210, 12);
  ctx.fillStyle = '#c9a34a';
  ctx.fillRect(x - 78, groundY - 252, 6, 16);
  ctx.fillStyle = '#f6ead2';
  ctx.fillRect(x - 79, groundY - 264, 8, 12);
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath();
  ctx.arc(x - 75, groundY - 268, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(x + 52, groundY - 262, 30, 26);
  ctx.fillStyle = '#d8cdb2';
  ctx.fillRect(x + 56, groundY - 258, 22, 18);
  // Kettle on the hearth
  ctx.fillStyle = '#2c3247';
  ctx.beginPath();
  ctx.ellipse(x + 68, groundY - 14, 16, 12, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawMatches(ctx, x, y) {
  ctx.fillStyle = '#b03a3a';
  ctx.beginPath();
  ctx.roundRect(x - 20, y - 12, 40, 16, 2);
  ctx.fill();
  ctx.fillStyle = '#f6ead2';
  ctx.fillRect(x - 14, y - 8, 28, 8);
  ctx.fillStyle = '#b03a3a';
  ctx.font = 'bold 7px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MATCHES', x, y - 1);
  ctx.textAlign = 'left';
  ctx.strokeStyle = 'rgba(255,240,190,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 24, y - 18);
  ctx.lineTo(x + 24, y - 6);
  ctx.moveTo(x + 18, y - 12);
  ctx.lineTo(x + 30, y - 12);
  ctx.stroke();
}

function drawTable(ctx, x, groundY, state) {
  ctx.fillStyle = '#5d422a';
  ctx.fillRect(x - 130, groundY - 84, 260, 12);
  ctx.fillRect(x - 118, groundY - 72, 12, 72);
  ctx.fillRect(x + 106, groundY - 72, 12, 72);
  // Drawer front
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.roundRect(x - 5, groundY - 70, 120, 44, 4);
  ctx.fill();
  ctx.strokeStyle = '#3d2c17';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#c9a34a';
  ctx.beginPath();
  ctx.arc(x + 55, groundY - 48, 5, 0, Math.PI * 2);
  ctx.fill();
  if (state.flags.took_shears) {
    ctx.fillStyle = '#2c2118';
    ctx.fillRect(x + 2, groundY - 66, 106, 6);
  }
  // Logbook open on the table
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.roundRect(x - 95, groundY - 96, 74, 16, 3);
  ctx.fill();
  ctx.strokeStyle = '#8a6d3b';
  ctx.stroke();
  ctx.strokeStyle = 'rgba(90,70,40,0.7)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x - 88, groundY - 90 + i * 4);
    ctx.lineTo(x - 30, groundY - 90 + i * 4);
    ctx.stroke();
  }
  // Mug and spectacles
  ctx.fillStyle = '#2e7f86';
  ctx.beginPath();
  ctx.roundRect(x + 78, groundY - 102, 18, 18, 3);
  ctx.fill();
}

function drawStairs(ctx, x, groundY) {
  ctx.fillStyle = '#4a3826';
  for (let i = 0; i < 6; i += 1) {
    ctx.fillRect(x - 80 + i * 14, groundY - 30 - i * 30, 90, 10);
  }
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 84, groundY - 60);
  ctx.lineTo(x - 10, groundY - 210);
  ctx.stroke();
  ctx.fillStyle = '#2c2118';
  ctx.beginPath();
  ctx.roundRect(x - 26, groundY - 252, 56, 70, 6);
  ctx.fill();
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 11px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LAMP', x + 2, groundY - 214);
  ctx.textAlign = 'left';
}

function drawToolbox(ctx, x, groundY, opened) {
  ctx.fillStyle = '#8c2f2f';
  ctx.beginPath();
  ctx.roundRect(x - 52, groundY - 34, 104, 34, 5);
  ctx.fill();
  ctx.fillStyle = '#a83a3a';
  ctx.beginPath();
  ctx.roundRect(x - 52, groundY - (opened ? 52 : 44), 104, 12, 5);
  ctx.fill();
  ctx.strokeStyle = '#5c1f1f';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = '#d9d9e0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, groundY - (opened ? 54 : 46), 12, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#f6ead2';
  ctx.font = 'bold 10px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TOOLS', x, groundY - 14);
  ctx.textAlign = 'left';
}

function drawStormWindow(ctx, x, y, t) {
  ctx.fillStyle = '#16203c';
  ctx.beginPath();
  ctx.roundRect(x - 66, y - 86, 132, 172, 8);
  ctx.fill();
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y - 86);
  ctx.lineTo(x, y + 86);
  ctx.moveTo(x - 66, y);
  ctx.lineTo(x + 66, y);
  ctx.stroke();
  // Sea and lightning beyond the glass
  ctx.fillStyle = '#274b73';
  ctx.fillRect(x - 62, y + 30, 124, 52);
  ctx.strokeStyle = 'rgba(180,215,245,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 62, y + 44 + Math.sin(t * 2) * 3);
  ctx.quadraticCurveTo(x, y + 36, x + 62, y + 46);
  ctx.stroke();
  if (Math.sin(t * 0.37) > 0.985) {
    ctx.fillStyle = 'rgba(240,245,255,0.75)';
    ctx.fillRect(x - 62, y - 82, 124, 164);
  }
  // Rain streaks
  ctx.strokeStyle = 'rgba(200,220,245,0.55)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 14; i += 1) {
    const rx = x - 58 + ((i * 37) % 116);
    const ry = y - 78 + ((i * 53 + Math.floor(t * 90)) % 156);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 3, ry + 10);
    ctx.stroke();
  }
}

function lampScene(ctx, state, t) {
  // Circular lamp room: dark iron and glass
  const wall = ctx.createLinearGradient(0, 0, 0, 592);
  wall.addColorStop(0, '#1a2138');
  wall.addColorStop(1, '#121830');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 592);
  // Window band with the storm sea beyond
  sky(ctx, t, true);
  sea(ctx, t, 330, state.flags.lamp_lit);
  drawShip(ctx, 1040, 318, 1.05, t);
  // Iron mullions over the glass
  ctx.fillStyle = '#0e1428';
  ctx.fillRect(0, 0, 1280, 66);
  ctx.fillRect(0, 376, 1280, 216);
  for (let i = 0; i < 9; i += 1) ctx.fillRect(60 + i * 150, 66, 14, 310);
  ctx.fillRect(0, 210, 1280, 10);
  // Rain on the glass
  ctx.strokeStyle = 'rgba(200,220,245,0.4)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 40; i += 1) {
    const rx = (i * 83) % 1280;
    const ry = 80 + ((i * 61 + Math.floor(t * 70)) % 280);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 2, ry + 9);
    ctx.stroke();
  }
  // Floor plates
  ctx.fillStyle = '#232a42';
  ctx.fillRect(0, 500, 1280, 92);
  ctx.strokeStyle = 'rgba(120,140,180,0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 10; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 140, 500);
    ctx.lineTo(i * 140 - 20, 592);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 540);
  ctx.lineTo(1280, 540);
  ctx.stroke();
  // The great lens on its pedestal
  drawLens(ctx, 640, 500, state, t);
  // Reservoir, wick and gear readouts as painted details
  drawReservoir(ctx, 640, 500, state.flags.reservoir_filled);
  drawGear(ctx, 895, 432, state.flags.gear_freed, t);
  // Stairs down at the left
  ctx.fillStyle = '#2c3247';
  for (let i = 0; i < 4; i += 1) ctx.fillRect(16 + i * 8, 500 - i * 26, 70, 8);
  ctx.fillStyle = '#f6ead2';
  ctx.font = 'bold 11px Verdana, sans-serif';
  ctx.fillText('DOWN', 26, 392);
  // Checklist slate on the wall: the lamp's order, chalked
  drawChecklist(ctx, 190, 392, state);
  if (state.flags.lamp_lit) drawBeamInside(ctx, t);
}

function drawLens(ctx, x, baseY, state, t) {
  const lit = state.flags.lamp_lit;
  // Pedestal
  ctx.fillStyle = '#2c3247';
  ctx.beginPath();
  ctx.roundRect(x - 70, baseY - 40, 140, 40, 6);
  ctx.fill();
  ctx.fillStyle = '#39415a';
  ctx.fillRect(x - 50, baseY - 78, 100, 40);
  // The flame inside, once lit
  if (lit) {
    const flicker = Math.sin(t * 12) * 3;
    const flame = ctx.createRadialGradient(x, baseY - 150, 4, x, baseY - 150, 70);
    flame.addColorStop(0, 'rgba(255,250,220,0.98)');
    flame.addColorStop(0.4, 'rgba(255,210,110,0.85)');
    flame.addColorStop(1, 'rgba(255,160,60,0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.ellipse(x, baseY - 150, 34, 58 + flicker, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Fresnel prisms: concentric glass rings
  for (let ring = 5; ring >= 1; ring -= 1) {
    const w = 46 + ring * 22;
    const h = 34 + ring * 17;
    ctx.fillStyle = lit ? `rgba(255,${205 + ring * 6},120,${0.16 + ring * 0.05})` : `rgba(140,175,215,${0.1 + ring * 0.04})`;
    ctx.beginPath();
    ctx.ellipse(x, baseY - 150, w, h, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = lit ? 'rgba(255,220,140,0.55)' : 'rgba(170,205,240,0.4)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // Vertical prism divisions
  ctx.strokeStyle = lit ? 'rgba(255,220,140,0.35)' : 'rgba(170,205,240,0.3)';
  for (let i = -3; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + i * 32, baseY - 150 - 96 + Math.abs(i) * 12);
    ctx.lineTo(x + i * 32, baseY - 150 + 96 - Math.abs(i) * 12);
    ctx.stroke();
  }
  // Brass frame top and bottom
  ctx.fillStyle = '#c9a34a';
  ctx.beginPath();
  ctx.roundRect(x - 128, baseY - 262, 256, 14, 6);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(x - 128, baseY - 52, 256, 14, 6);
  ctx.fill();
  // The wick, ragged or trimmed
  ctx.fillStyle = '#2c2118';
  if (state.flags.wick_trimmed) {
    ctx.fillRect(x - 6, baseY - 108, 12, 26);
  } else {
    ctx.beginPath();
    ctx.moveTo(x - 8, baseY - 82);
    ctx.lineTo(x - 5, baseY - 112);
    ctx.lineTo(x - 1, baseY - 96);
    ctx.lineTo(x + 3, baseY - 116);
    ctx.lineTo(x + 7, baseY - 98);
    ctx.lineTo(x + 9, baseY - 82);
    ctx.closePath();
    ctx.fill();
  }
  // Burner collar
  ctx.fillStyle = '#8a6d2b';
  ctx.beginPath();
  ctx.roundRect(x - 16, baseY - 84, 32, 12, 3);
  ctx.fill();
}

function drawReservoir(ctx, x, baseY, filled) {
  ctx.fillStyle = '#39415a';
  ctx.beginPath();
  ctx.roundRect(x - 42, baseY - 34, 84, 30, 6);
  ctx.fill();
  ctx.strokeStyle = '#8a6d2b';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Sight glass showing the oil level
  ctx.fillStyle = '#141a2e';
  ctx.fillRect(x + 26, baseY - 30, 8, 22);
  if (filled) {
    ctx.fillStyle = '#e8a33d';
    ctx.fillRect(x + 26, baseY - 28, 8, 18);
  }
  ctx.fillStyle = '#f6ead2';
  ctx.font = 'bold 9px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(filled ? 'OIL FULL' : 'OIL EMPTY', x - 6, baseY - 15);
  ctx.textAlign = 'left';
}

function drawGear(ctx, x, y, freed, t) {
  ctx.save();
  ctx.translate(x, y);
  const angle = freed ? t * 0.6 : 0.3;
  ctx.rotate(angle);
  ctx.fillStyle = freed ? '#c9a34a' : '#6e6258';
  for (let i = 0; i < 10; i += 1) {
    ctx.save();
    ctx.rotate((i / 10) * Math.PI * 2);
    ctx.fillRect(-6, -52, 12, 18);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c3247';
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Stand and label
  ctx.fillStyle = '#2c3247';
  ctx.fillRect(x - 8, y + 34, 16, 40);
  ctx.fillStyle = '#f6ead2';
  ctx.font = 'bold 10px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(freed ? 'GEAR TURNS' : 'GEAR SEIZED', x, y + 92);
  ctx.textAlign = 'left';
  if (!freed) {
    // Rust spots
    ctx.fillStyle = 'rgba(150,80,40,0.6)';
    for (const [rx, ry] of [[-22, -18], [18, 10], [-6, 26]]) {
      ctx.beginPath();
      ctx.arc(x + rx, y + ry, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawChecklist(ctx, x, y, state) {
  ctx.fillStyle = '#1c2a24';
  ctx.beginPath();
  ctx.roundRect(x - 84, y - 66, 168, 122, 6);
  ctx.fill();
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#e8f0e4';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('LAMP ORDER', x, y - 44);
  ctx.font = '12px Verdana, sans-serif';
  const rows = [
    ['1. Free the gear', state.flags.gear_freed],
    ['2. Trim the wick', state.flags.wick_trimmed],
    ['3. Fill the oil', state.flags.reservoir_filled],
    ['4. Strike the match', state.flags.lamp_lit],
  ];
  rows.forEach(([label, done], i) => {
    ctx.fillStyle = done ? '#7fd08a' : '#c9d4c4';
    ctx.fillText(`${done ? '✓' : '○'} ${label}`, x, y - 20 + i * 20);
  });
  ctx.textAlign = 'left';
}

function drawBeamInside(ctx, t) {
  const sweep = Math.sin(t * 0.6) * 0.5;
  ctx.save();
  ctx.translate(640, 350);
  ctx.rotate(sweep);
  const bg = ctx.createLinearGradient(-640, 0, 640, 0);
  bg.addColorStop(0, 'rgba(255,240,180,0)');
  bg.addColorStop(0.5, 'rgba(255,240,180,0.28)');
  bg.addColorStop(1, 'rgba(255,240,180,0)');
  ctx.fillStyle = bg;
  ctx.fillRect(-640, -26, 1280, 52);
  ctx.restore();
}

export function drawSceneArt(ctx, state, t) {
  if (state.scene === 'dock') dockScene(ctx, state, t);
  else if (state.scene === 'shore') shoreScene(ctx, state, t);
  else if (state.scene === 'cottage') cottageScene(ctx, state, t);
  else if (state.scene === 'lamp') lampScene(ctx, state, t);
  // A soft vignette ties the painting together
  const v = ctx.createRadialGradient(640, 300, 380, 640, 300, 860);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(4,6,16,0.32)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, 1280, 592);
}
