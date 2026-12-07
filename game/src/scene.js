// The painted cottage: every brush stroke of the room is drawn here on the
// canvas — plaster walls, the stone fireplace, the round storm window, the
// desk, the table and the rug. No image files: the art is code, so the game
// loads nothing over the network and nothing outside game/.

const W = 1280;
const H = 720;

// A seeded jitter so the brushwork is the same every run (and every shot).
let seed = 7;
function rnd() {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
}
export function reseed(n) { seed = n; }

/** A dab of paint: a soft ellipse with a slightly jittered hue. */
function dab(ctx, x, y, rx, ry, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, (rnd() - 0.5) * 0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A patch of rough brush strokes over a rectangle, in two tones. */
function brushPatch(ctx, x, y, w, h, toneA, toneB, strokes) {
  for (let i = 0; i < strokes; i += 1) {
    const sx = x + rnd() * w;
    const sy = y + rnd() * h;
    const len = 14 + rnd() * 42;
    ctx.save();
    ctx.globalAlpha = 0.10 + rnd() * 0.14;
    ctx.strokeStyle = rnd() < 0.5 ? toneA : toneB;
    ctx.lineWidth = 2 + rnd() * 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + len * (rnd() < 0.5 ? 1 : -1), sy + (rnd() - 0.5) * 8);
    ctx.stroke();
    ctx.restore();
  }
}

/** Warm radial glow, drawn with the lighter composite so light piles up. */
function glow(ctx, x, y, radius, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 4, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function woodPlank(ctx, x, y, w, h, base, dark) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  for (let i = 0; i < 5; i += 1) {
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.strokeStyle = dark;
    ctx.lineWidth = 1;
    ctx.beginPath();
    const gy = y + 6 + rnd() * (h - 12);
    ctx.moveTo(x + 4, gy);
    ctx.bezierCurveTo(x + w * 0.3, gy + 3, x + w * 0.6, gy - 3, x + w - 4, gy + 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawWalls(ctx, t) {
  // Plaster, warm cream darkening toward the ceiling.
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#7a5a3a');
  g.addColorStop(0.35, '#c8a06a');
  g.addColorStop(1, '#a67c4e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  brushPatch(ctx, 0, 0, W, 470, '#e8c48d', '#8a6238', 260);
  // Wainscot.
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(0, 470, W, 250);
  brushPatch(ctx, 0, 470, W, 250, '#8a5a30', '#4a2f16', 160);
  ctx.fillStyle = '#3f2712';
  ctx.fillRect(0, 466, W, 8);
  // Ceiling beams.
  ctx.fillStyle = '#4a2f16';
  ctx.fillRect(0, 0, W, 26);
  for (const bx of [180, 520, 860, 1180]) {
    ctx.fillStyle = '#54371c';
    ctx.fillRect(bx, 0, 46, 64);
    ctx.fillStyle = '#3a2410';
    ctx.fillRect(bx, 58, 46, 6);
  }
  // Framed map of the coast on the wall.
  ctx.save();
  ctx.translate(470, 120);
  ctx.rotate(-0.02);
  ctx.fillStyle = '#2e1f10';
  ctx.fillRect(-4, -4, 168, 128);
  ctx.fillStyle = '#e9d6a8';
  ctx.fillRect(0, 0, 160, 120);
  ctx.strokeStyle = '#7a9a8a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(18, 96);
  ctx.bezierCurveTo(50, 60, 90, 88, 142, 40);
  ctx.stroke();
  ctx.fillStyle = '#c96f4a';
  ctx.beginPath();
  ctx.arc(118, 52, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a4630';
  ctx.font = 'italic 13px Georgia';
  ctx.fillText('the coast', 18, 20);
  ctx.restore();
  // Hanging lantern, swaying gently.
  const sway = Math.sin(t * 0.6) * 5;
  ctx.strokeStyle = '#2e1f10';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(660 + sway, 26);
  ctx.lineTo(660 + sway, 66);
  ctx.stroke();
  ctx.fillStyle = '#241708';
  ctx.fillRect(648 + sway, 66, 24, 30);
  glow(ctx, 660 + sway, 82, 46, 'rgba(255,190,90,0.55)', 0.8);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.ellipse(660 + sway, 81, 7, 10, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawFireplace(ctx, t, lit) {
  // Stone surround.
  ctx.fillStyle = '#8d8578';
  ctx.fillRect(28, 240, 272, 380);
  brushPatch(ctx, 28, 240, 272, 380, '#b0a894', '#6e675c', 120);
  ctx.strokeStyle = '#5d564c';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(28, 300 + i * 80);
    ctx.lineTo(300, 300 + i * 80);
    ctx.stroke();
  }
  // Firebox.
  ctx.fillStyle = '#1c110a';
  ctx.fillRect(78, 330, 172, 180);
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(78, 330, 172, 14);
  // Logs and flames.
  ctx.fillStyle = '#4a2c14';
  ctx.save();
  ctx.translate(164, 486);
  ctx.rotate(0.12);
  ctx.fillRect(-52, -8, 104, 16);
  ctx.restore();
  ctx.save();
  ctx.translate(164, 486);
  ctx.rotate(-0.1);
  ctx.fillRect(-52, -8, 104, 16);
  ctx.restore();
  if (lit) {
    const flick = 0.75 + Math.sin(t * 9) * 0.12 + Math.sin(t * 23) * 0.08;
    glow(ctx, 164, 450, 150 * flick, 'rgba(255,150,50,0.5)', 0.9);
    glow(ctx, 164, 470, 80, 'rgba(255,210,110,0.75)', 0.9);
    for (let i = 0; i < 3; i += 1) {
      const fx = 140 + i * 24 + Math.sin(t * 7 + i * 2) * 4;
      const fh = 34 + Math.sin(t * 11 + i * 3) * 8;
      ctx.fillStyle = i === 1 ? '#ffcf6e' : '#ff8a2a';
      ctx.beginPath();
      ctx.moveTo(fx - 12, 488);
      ctx.quadraticCurveTo(fx - 14, 488 - fh, fx, 488 - fh - 12);
      ctx.quadraticCurveTo(fx + 14, 488 - fh, fx + 12, 488);
      ctx.fill();
    }
  }
  // Mantel: candles and a small portrait.
  ctx.fillStyle = '#5d3a1c';
  ctx.fillRect(18, 226, 292, 18);
  ctx.fillStyle = '#e9d6a8';
  ctx.fillRect(52, 192, 12, 34);
  ctx.fillStyle = '#e9d6a8';
  ctx.fillRect(258, 196, 12, 30);
  glow(ctx, 58, 188, 26, 'rgba(255,200,110,0.6)', 0.8);
  glow(ctx, 264, 192, 24, 'rgba(255,200,110,0.6)', 0.8);
  ctx.fillStyle = '#2e1f10';
  ctx.fillRect(138, 168, 56, 58);
  ctx.fillStyle = '#c9a35f';
  ctx.fillRect(142, 172, 48, 50);
  ctx.fillStyle = '#7a9a8a';
  ctx.fillRect(146, 176, 40, 26);
  ctx.fillStyle = '#e9d6a8';
  ctx.beginPath();
  ctx.arc(166, 190, 7, 0, Math.PI * 2);
  ctx.fill();
}

function drawWindow(ctx, t, state) {
  const cx = 1100;
  const cy = 205;
  const r = 108;
  // Frame.
  ctx.fillStyle = '#3a2410';
  ctx.beginPath();
  ctx.arc(cx, cy, r + 12, 0, Math.PI * 2);
  ctx.fill();
  // Stormy sea and sky, clipped to the circle.
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  sky.addColorStop(0, '#1d2f45');
  sky.addColorStop(0.55, '#33506b');
  sky.addColorStop(1, '#0e1a26');
  ctx.fillStyle = sky;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  // Lightning flash, now and then.
  const flash = (Math.sin(t * 0.35) > 0.985) ? 0.5 : 0;
  if (flash > 0) {
    ctx.fillStyle = `rgba(230,240,255,${flash})`;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  // Moon behind cloud.
  ctx.fillStyle = '#e8e4c8';
  ctx.beginPath();
  ctx.arc(cx - 42, cy - 58, 16, 0, Math.PI * 2);
  ctx.fill();
  dab(ctx, cx - 42, cy - 58, 20, 8, '#9aa5b5', 0.5);
  // Sea.
  ctx.fillStyle = '#12283a';
  ctx.fillRect(cx - r, cy + 18, r * 2, r * 2);
  ctx.strokeStyle = 'rgba(150,190,220,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    const wy = cy + 34 + i * 16;
    ctx.beginPath();
    for (let x = cx - r; x <= cx + r; x += 12) {
      const yy = wy + Math.sin(x * 0.05 + t * 2 + i) * 4;
      if (x === cx - r) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // The Meridian, bobbing on the waves.
  const bob = Math.sin(t * 1.4) * 4;
  const sx = cx - 18;
  const sy = cy + 52 + bob;
  const safe = state.lampLit || state.won;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(safe ? -0.05 : 0.08 + Math.sin(t * 1.4) * 0.03);
  ctx.fillStyle = '#0a0f14';
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(34, 0);
  ctx.lineTo(24, 12);
  ctx.lineTo(-24, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-4, -34, 3, 34);
  ctx.fillStyle = safe ? '#ffd98a' : '#d8cdb2';
  ctx.beginPath();
  ctx.moveTo(0, -32);
  ctx.lineTo(20, -12);
  ctx.lineTo(0, -12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Rain streaks on the glass.
  ctx.strokeStyle = 'rgba(200,220,240,0.35)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 14; i += 1) {
    const rx = cx - r + ((i * 67 + Math.floor(t * 90) * 3) % (r * 2));
    const ry = cy - r + ((i * 53 + Math.floor(t * 160)) % (r * 2));
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 4, ry + 16);
    ctx.stroke();
  }
  ctx.restore();
  // Crossbars.
  ctx.strokeStyle = '#3a2410';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
  // Lamp beam through the window once it is lit.
  if (state.lampLit || state.won) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const beam = ctx.createLinearGradient(cx, cy, cx + 190, cy - 60);
    beam.addColorStop(0, 'rgba(255,220,130,0.55)');
    beam.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(cx + 20, cy - 30);
    ctx.lineTo(cx + 200, cy - 90);
    ctx.lineTo(cx + 200, cy + 10);
    ctx.lineTo(cx + 20, cy + 30);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    glow(ctx, cx, cy, 130, 'rgba(255,210,110,0.35)', 0.9);
  }
}

function drawRug(ctx, t, state) {
  // Braided rug.
  ctx.save();
  ctx.translate(590, 545);
  for (let i = 5; i >= 0; i -= 1) {
    ctx.fillStyle = ['#a34a3a', '#c9a35f', '#7a5a3a', '#8a4a5a', '#b06a3a', '#96504a'][i];
    ctx.beginPath();
    ctx.ellipse(0, 0, 190 - i * 8, 46 - i * 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  brushPatch(ctx, 420, 505, 340, 76, '#c9a35f', '#7a3a2a', 40);
}

function drawTable(ctx, t, state) {
  // Tabletop and legs.
  ctx.fillStyle = '#5d3a1c';
  ctx.fillRect(690, 452, 330, 16);
  ctx.fillStyle = '#4a2c14';
  ctx.fillRect(706, 468, 16, 150);
  ctx.fillRect(988, 468, 16, 150);
  brushPatch(ctx, 690, 452, 330, 16, '#8a5a30', '#3a2410', 24);
  // Books.
  ctx.fillStyle = '#5a3a6a';
  ctx.fillRect(716, 424, 64, 28);
  ctx.fillStyle = '#3a5a3a';
  ctx.fillRect(722, 402, 58, 22);
  ctx.fillStyle = '#e9d6a8';
  ctx.fillRect(716, 430, 64, 4);
  // Teapot.
  ctx.fillStyle = '#7a9a8a';
  ctx.beginPath();
  ctx.ellipse(948, 428, 30, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(922, 424);
  ctx.quadraticCurveTo(896, 420, 900, 440);
  ctx.quadraticCurveTo(912, 442, 922, 436);
  ctx.fill();
  ctx.fillRect(944, 402, 10, 10);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.ellipse(938, 420, 10, 6, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // The oil lamp on the table — the heart of the game. A squat brass lamp
  // with a spout on the left and a handle on the right, so it reads as a
  // lamp even before it is lit; the brass warms to gold once it burns.
  const lx = 812;
  const ly = 430;
  ctx.fillStyle = '#2e1f10';
  ctx.fillRect(lx - 26, 448, 52, 6);
  ctx.fillStyle = state.lampLit || state.won ? '#e0a83c' : '#a8873f';
  ctx.beginPath();
  ctx.ellipse(lx, 436, 24, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = state.lampLit || state.won ? '#f2c14e' : '#c9a35f';
  ctx.beginPath();
  ctx.ellipse(lx, 432, 18, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // Spout (left) and handle (right).
  ctx.fillStyle = state.lampLit || state.won ? '#e0a83c' : '#a8873f';
  ctx.beginPath();
  ctx.moveTo(lx - 20, 434);
  ctx.lineTo(lx - 36, 424);
  ctx.lineTo(lx - 34, 432);
  ctx.lineTo(lx - 20, 440);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(lx + 26, 434, 9, -Math.PI * 0.6, Math.PI * 0.6);
  ctx.lineWidth = 4;
  ctx.strokeStyle = state.lampLit || state.won ? '#e0a83c' : '#a8873f';
  ctx.stroke();
  ctx.fillStyle = '#8a6f3f';
  ctx.fillRect(lx - 4, 408, 8, 20);
  if (state.lampLit || state.won) {
    const fl = 0.8 + Math.sin(t * 10) * 0.12;
    glow(ctx, lx, 396, 120 * fl, 'rgba(255,190,90,0.55)', 0.9);
    glow(ctx, lx, 396, 46, 'rgba(255,220,140,0.8)', 0.9);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(lx - 7, 410);
    ctx.quadraticCurveTo(lx - 9, 392, lx, 382);
    ctx.quadraticCurveTo(lx + 9, 392, lx + 7, 410);
    ctx.fill();
  } else {
    ctx.fillStyle = '#3a2a18';
    ctx.beginPath();
    ctx.ellipse(lx, 402, 4, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDesk(ctx, t, state) {
  // Desk body.
  ctx.fillStyle = '#4a2c14';
  ctx.fillRect(1040, 430, 210, 190);
  brushPatch(ctx, 1040, 430, 210, 190, '#6b4423', '#2e1a0a', 60);
  ctx.fillStyle = '#5d3a1c';
  ctx.fillRect(1030, 418, 230, 14);
  // Drawer front.
  ctx.fillStyle = state.drawerOpen ? '#6b4423' : '#7a4a26';
  ctx.fillRect(1062, 470, 166, 64);
  ctx.strokeStyle = '#2e1a0a';
  ctx.lineWidth = 2;
  ctx.strokeRect(1062, 470, 166, 64);
  // Brass knob / keyhole.
  ctx.fillStyle = '#c9a35f';
  ctx.beginPath();
  ctx.arc(1145, 502, 7, 0, Math.PI * 2);
  ctx.fill();
  if (state.drawerOpen) {
    // The open drawer, oil can glowing inside.
    ctx.fillStyle = '#2e1a0a';
    ctx.fillRect(1062, 534, 166, 26);
    ctx.fillStyle = '#c9a35f';
    ctx.beginPath();
    ctx.ellipse(1145, 528, 16, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    glow(ctx, 1145, 524, 40, 'rgba(255,210,110,0.5)', 0.8);
  }
  // Inkwell and quill on top.
  ctx.fillStyle = '#1c110a';
  ctx.fillRect(1080, 396, 18, 22);
  ctx.strokeStyle = '#e9d6a8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1108, 400);
  ctx.quadraticCurveTo(1130, 384, 1148, 372);
  ctx.stroke();
  // A letter, half-written.
  ctx.save();
  ctx.translate(1180, 404);
  ctx.rotate(0.06);
  ctx.fillStyle = '#e9d6a8';
  ctx.fillRect(0, 0, 52, 20);
  ctx.strokeStyle = '#5a4630';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(6, 7);
  ctx.lineTo(46, 7);
  ctx.moveTo(6, 13);
  ctx.lineTo(36, 13);
  ctx.stroke();
  ctx.restore();
}

function drawHotspotGlow(ctx, t, hotspots, hoverId, focusId) {
  for (const h of hotspots) {
    const pulse = 0.45 + Math.sin(t * 2.2 + h.pulse) * 0.18;
    const active = h.id === hoverId || h.id === focusId;
    ctx.save();
    ctx.globalAlpha = active ? 0.95 : pulse;
    ctx.strokeStyle = active ? '#ffe9a8' : '#ffd98a';
    ctx.lineWidth = active ? 3 : 2;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -t * 14;
    ctx.beginPath();
    if (h.shape === 'circle') ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
    else ctx.ellipse(h.x, h.y, h.rx, h.ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    // A small golden sparkle above each hotspot so it reads as usable.
    const sx = h.x + Math.sin(t * 1.6 + h.pulse * 2) * 3;
    const sy = h.y - h.ry - 14 + Math.sin(t * 2.4 + h.pulse) * 2;
    ctx.save();
    ctx.globalAlpha = active ? 1 : 0.75;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(sx, sy - 6);
    ctx.lineTo(sx + 2, sy - 2);
    ctx.lineTo(sx + 6, sy);
    ctx.lineTo(sx + 2, sy + 2);
    ctx.lineTo(sx, sy + 6);
    ctx.lineTo(sx - 2, sy + 2);
    ctx.lineTo(sx - 6, sy);
    ctx.lineTo(sx - 2, sy - 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

let grainCanvas = null;
function grain(ctx) {
  if (!grainCanvas) {
    grainCanvas = document.createElement('canvas');
    grainCanvas.width = 256;
    grainCanvas.height = 256;
    const g = grainCanvas.getContext('2d');
    const img = g.createImageData(256, 256);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 118 + Math.floor(rnd() * 40);
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }
  ctx.save();
  ctx.globalAlpha = 0.05;
  ctx.fillStyle = ctx.createPattern(grainCanvas, 'repeat');
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

function vignette(ctx) {
  const g = ctx.createRadialGradient(640, 360, 300, 640, 360, 780);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(10,5,2,0.5)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

/** Draw the whole room. `state` carries lamp/drawer/won flags; `t` is seconds. */
export function drawScene(ctx, t, state, hotspots, hoverId, focusId) {
  reseed(7);
  drawWalls(ctx, t);
  drawWindow(ctx, t, state);
  drawFireplace(ctx, t, true);
  drawRug(ctx, t, state);
  drawTable(ctx, t, state);
  drawDesk(ctx, t, state);
  drawHotspotGlow(ctx, t, hotspots, hoverId, focusId);
  grain(ctx);
  vignette(ctx);
}
