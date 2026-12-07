// The people (and one cat) of the harbour, drawn with canvas paths so they
// read by silhouette: Wren in her yellow raincoat, Bram with his grey
// beard, Elias in his armchair with a bandaged ankle, and Mackerel asleep.
// Each draw function takes the figure's ground point and a scale, so the
// same character works near and far.

function shadow(ctx, x, y, w) {
  ctx.save();
  ctx.fillStyle = 'rgba(4, 8, 20, 0.35)';
  ctx.beginPath();
  ctx.ellipse(x, y + 4, w, w * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawWren(ctx, x, groundY, opts) {
  const { facing = 1, walking = false, phase = 0, scale = 1, holding = null } = opts ?? {};
  const s = scale;
  const bob = walking ? Math.abs(Math.sin(phase)) * 5 * s : Math.sin(phase * 0.4) * 1.2 * s;
  const y = groundY - bob;
  shadow(ctx, x, groundY, 30 * s);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * s, s);

  const legSwing = walking ? Math.sin(phase) * 13 : 3;
  // Legs and boots
  ctx.strokeStyle = '#33415e';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -52);
  ctx.lineTo(-4 + legSwing, -8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(6, -52);
  ctx.lineTo(6 - legSwing, -8);
  ctx.stroke();
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(-10 + legSwing, -10, 15, 7);
  ctx.fillRect(0 - legSwing, -10, 15, 7);

  // Yellow raincoat with a darker hem and belt
  ctx.fillStyle = '#e9b93c';
  ctx.beginPath();
  ctx.moveTo(-17, -108);
  ctx.quadraticCurveTo(0, -116, 17, -108);
  ctx.lineTo(21, -48);
  ctx.quadraticCurveTo(0, -40, -21, -48);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9922a';
  ctx.fillRect(-19, -56, 38, 7);
  ctx.fillStyle = '#8a5f14';
  ctx.fillRect(-3, -56, 7, 7);
  // Coat buttons
  ctx.fillStyle = '#7a5210';
  for (const by of [-98, -86, -74]) {
    ctx.beginPath();
    ctx.arc(6, by, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Arms: back arm swings, front arm carries the selected item
  const armSwing = walking ? Math.sin(phase) * 9 : 2;
  ctx.strokeStyle = '#d9a832';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-13, -102);
  ctx.lineTo(-19 - armSwing, -66);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(14, -102);
  ctx.lineTo(21 + armSwing * 0.5, -70);
  ctx.stroke();
  ctx.fillStyle = '#eec39a';
  ctx.beginPath();
  ctx.arc(-19 - armSwing, -64, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(21 + armSwing * 0.5, -68, 4.5, 0, Math.PI * 2);
  ctx.fill();
  if (holding) {
    ctx.save();
    ctx.translate(24 + armSwing * 0.5, -64);
    ctx.fillStyle = '#f6ead2';
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-7, -7, 14, 14, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Head, hair bun, teal scarf
  ctx.fillStyle = '#eec39a';
  ctx.beginPath();
  ctx.arc(1, -124, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5b3a22';
  ctx.beginPath();
  ctx.arc(-2, -132, 13, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-13, -140, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e7f86';
  ctx.beginPath();
  ctx.roundRect(-12, -114, 26, 9, 4);
  ctx.fill();
  ctx.fillRect(8, -106, 7, 16);
  // Eye, rosy cheek and a determined little smile
  ctx.fillStyle = '#22222e';
  ctx.beginPath();
  ctx.arc(8, -124, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(232,130,110,0.55)';
  ctx.beginPath();
  ctx.arc(11, -119, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a5a3a';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(9, -120, 3.4, 0.3, Math.PI * 0.75);
  ctx.stroke();
  // Coat pocket with a pencil stub, apprentice-style
  ctx.fillStyle = '#d9a832';
  ctx.beginPath();
  ctx.roundRect(-16, -78, 12, 10, 2);
  ctx.fill();
  ctx.strokeStyle = '#8a5f14';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = '#b03a3a';
  ctx.fillRect(-12, -84, 3, 7);
  ctx.restore();
}

export function drawBram(ctx, x, groundY, t) {
  shadow(ctx, x, groundY, 34);
  ctx.save();
  ctx.translate(x, groundY);
  const sway = Math.sin(t * 0.7) * 1.5;
  ctx.translate(sway, 0);
  // Oilskin coat and trousers
  ctx.strokeStyle = '#3d4a3a';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-7, -54);
  ctx.lineTo(-9, -6);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(9, -54);
  ctx.lineTo(11, -6);
  ctx.stroke();
  ctx.fillStyle = '#22241e';
  ctx.fillRect(-16, -9, 15, 7);
  ctx.fillRect(4, -9, 15, 7);
  ctx.fillStyle = '#5c6e57';
  ctx.beginPath();
  ctx.moveTo(-20, -112);
  ctx.quadraticCurveTo(0, -120, 20, -112);
  ctx.lineTo(24, -48);
  ctx.quadraticCurveTo(0, -40, -24, -48);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#47563f';
  ctx.fillRect(-22, -58, 44, 6);
  // Arms, one holding a pipe, the other a harbour lantern
  ctx.strokeStyle = '#55684f';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-16, -104);
  ctx.lineTo(-24, -68);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(16, -104);
  ctx.lineTo(10, -78);
  ctx.lineTo(2, -96);
  ctx.stroke();
  ctx.fillStyle = '#dfb489';
  ctx.beginPath();
  ctx.arc(-24, -66, 4.5, 0, Math.PI * 2);
  ctx.fill();
  // The lantern Bram waves at ships, glowing in his hand
  const lhalo = ctx.createRadialGradient(-26, -66, 2, -26, -66, 36);
  lhalo.addColorStop(0, 'rgba(255,217,122,0.45)');
  lhalo.addColorStop(1, 'rgba(255,217,122,0)');
  ctx.fillStyle = lhalo;
  ctx.fillRect(-64, -104, 76, 76);
  ctx.fillStyle = '#1c2440';
  ctx.beginPath();
  ctx.roundRect(-33, -76, 14, 20, 2);
  ctx.fill();
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(-30, -72, 8, 12);
  ctx.strokeStyle = '#1c2440';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-26, -78, 5, Math.PI, 0);
  ctx.stroke();
  // Head, cap, grey beard
  ctx.fillStyle = '#dfb489';
  ctx.beginPath();
  ctx.arc(0, -126, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cfd3d8';
  ctx.beginPath();
  ctx.moveTo(-11, -118);
  ctx.quadraticCurveTo(0, -96, 11, -118);
  ctx.quadraticCurveTo(6, -108, 0, -108);
  ctx.quadraticCurveTo(-6, -108, -11, -118);
  ctx.fill();
  ctx.fillStyle = '#37424e';
  ctx.beginPath();
  ctx.roundRect(-14, -142, 28, 9, 4);
  ctx.fill();
  ctx.fillRect(6, -136, 14, 4);
  ctx.fillStyle = '#22222e';
  ctx.beginPath();
  ctx.arc(-5, -126, 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(5, -126, 1.7, 0, Math.PI * 2);
  ctx.fill();
  // Pipe with a curl of smoke
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(2, -112);
  ctx.lineTo(10, -104);
  ctx.stroke();
  ctx.fillStyle = 'rgba(220,228,240,0.5)';
  const puff = (t * 0.4) % 1;
  ctx.beginPath();
  ctx.arc(12 + puff * 6, -108 - puff * 16, 3 + puff * 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawElias(ctx, x, groundY, t) {
  shadow(ctx, x, groundY, 52);
  ctx.save();
  ctx.translate(x, groundY);
  // Armchair
  ctx.fillStyle = '#6e3b3b';
  ctx.beginPath();
  ctx.roundRect(-46, -128, 92, 96, 14);
  ctx.fill();
  ctx.fillStyle = '#7d4545';
  ctx.beginPath();
  ctx.roundRect(-52, -84, 20, 62, 8);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(32, -84, 20, 62, 8);
  ctx.fill();
  ctx.fillStyle = '#5c3030';
  ctx.fillRect(-46, -34, 92, 12);
  // Seated body: sweater, trousers, one bandaged ankle raised on a stool
  ctx.fillStyle = '#3f5a78';
  ctx.beginPath();
  ctx.roundRect(-26, -118, 52, 62, 12);
  ctx.fill();
  ctx.strokeStyle = '#33485f';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, -58);
  ctx.lineTo(-16, -22);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(14, -58);
  ctx.lineTo(38, -44);
  ctx.stroke();
  ctx.fillStyle = '#f0ead8';
  ctx.beginPath();
  ctx.roundRect(32, -52, 20, 12, 4);
  ctx.fill();
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(28, -38, 30, 8);
  ctx.fillRect(32, -30, 5, 26);
  ctx.fillRect(49, -30, 5, 26);
  // Arms resting, book in lap, a checked blanket over his knees
  ctx.fillStyle = '#7a4a5e';
  ctx.beginPath();
  ctx.roundRect(-30, -66, 62, 26, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(246,234,210,0.5)';
  ctx.lineWidth = 2;
  for (const bx of [-18, -4, 10, 24]) {
    ctx.beginPath();
    ctx.moveTo(bx, -66);
    ctx.lineTo(bx, -40);
    ctx.stroke();
  }
  ctx.strokeStyle = '#3f5a78';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-22, -106);
  ctx.lineTo(-34, -72);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(22, -106);
  ctx.lineTo(30, -76);
  ctx.stroke();
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.roundRect(-16, -72, 32, 9, 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Head, spectacles, white hair
  const nod = Math.sin(t * 0.5) * 1.2;
  ctx.save();
  ctx.translate(0, nod);
  ctx.fillStyle = '#e5bd92';
  ctx.beginPath();
  ctx.arc(0, -136, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e8ec';
  ctx.beginPath();
  ctx.arc(-11, -140, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(11, -140, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2c2c34';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(-6, -136, 4.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(6, -136, 4.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-1.5, -136);
  ctx.lineTo(1.5, -136);
  ctx.stroke();
  ctx.fillStyle = '#e8e8ec';
  ctx.beginPath();
  ctx.moveTo(-7, -126);
  ctx.quadraticCurveTo(0, -118, 7, -126);
  ctx.quadraticCurveTo(0, -122, -7, -126);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

export function drawCat(ctx, x, groundY, t) {
  ctx.save();
  ctx.translate(x, groundY);
  const breathe = Math.sin(t * 1.4) * 1.2;
  ctx.fillStyle = '#c97e3f';
  ctx.beginPath();
  ctx.ellipse(0, -10 + breathe * 0.3, 34, 13 + breathe * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a8642c';
  for (const sx of [-18, -6, 6, 18]) ctx.fillRect(sx, -22 + breathe * 0.3, 4, 12);
  ctx.fillStyle = '#c97e3f';
  ctx.beginPath();
  ctx.arc(32, -16, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(24, -24);
  ctx.lineTo(26, -33);
  ctx.lineTo(31, -25);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(34, -25);
  ctx.lineTo(39, -33);
  ctx.lineTo(41, -24);
  ctx.closePath();
  ctx.fill();
  // Tail curled round, tip twitching
  ctx.strokeStyle = '#b56f33';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-32, -8);
  ctx.quadraticCurveTo(-44, -2, -30, 2 + Math.sin(t * 2.2) * 2);
  ctx.stroke();
  // Closed contented eyes
  ctx.strokeStyle = '#5b3a22';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(29, -17, 3, 0.2, Math.PI - 0.2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(38, -17, 3, 0.2, Math.PI - 0.2);
  ctx.stroke();
  ctx.restore();
}
