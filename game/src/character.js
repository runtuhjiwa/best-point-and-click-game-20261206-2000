// Wren, the young lighthouse keeper, and Ember, her ginger cat. Both are
// drawn with simple shapes so they read by silhouette at a glance: Wren in
// her teal hooded cloak with a warm face and a little hand lantern, Ember a
// curled ginger ball on the rug who wakes when you find the key.

/** Wren stands by the fireplace, lantern in hand, cloak swaying slightly. */
export function drawWren(ctx, t, x, y, talking) {
  const sway = Math.sin(t * 0.9) * 2;
  const bob = Math.sin(t * 1.8) * 1.5;
  ctx.save();
  ctx.translate(x + sway, y + bob);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 44, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cloak.
  ctx.fillStyle = '#2e6b6a';
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.quadraticCurveTo(-40, -88, -18, -118);
  ctx.lineTo(18, -118);
  ctx.quadraticCurveTo(40, -88, 34, 0);
  ctx.quadraticCurveTo(0, 10, -34, 0);
  ctx.closePath();
  ctx.fill();
  // Cloak folds.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-12, -110);
  ctx.lineTo(-18, -20);
  ctx.moveTo(10, -110);
  ctx.lineTo(16, -20);
  ctx.stroke();
  // Brass clasp and hem.
  ctx.fillStyle = '#c9a35f';
  ctx.beginPath();
  ctx.arc(0, -96, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a35f';
  ctx.fillRect(-34, -6, 68, 5);
  // Head and hood.
  ctx.fillStyle = '#2e6b6a';
  ctx.beginPath();
  ctx.arc(0, -136, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f0c9a0';
  ctx.beginPath();
  ctx.arc(0, -132, 16, 0, Math.PI * 2);
  ctx.fill();
  // Hair tuft under the hood.
  ctx.fillStyle = '#7a4a26';
  ctx.beginPath();
  ctx.arc(-6, -146, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(8, -146, 8, 0, Math.PI * 2);
  ctx.fill();
  // Eyes, blinking now and then.
  const blink = (Math.sin(t * 0.7) > 0.985) ? 0.15 : 1;
  ctx.fillStyle = '#241708';
  ctx.beginPath();
  ctx.ellipse(-6, -132, 2, 2.6 * blink, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(6, -132, 2, 2.6 * blink, 0, 0, Math.PI * 2);
  ctx.fill();
  // Smile, wider while talking.
  ctx.strokeStyle = '#8a4a2a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, -124, talking ? 6 : 4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Cheeks.
  ctx.fillStyle = 'rgba(220,120,90,0.5)';
  ctx.beginPath();
  ctx.arc(-11, -126, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(11, -126, 3.5, 0, Math.PI * 2);
  ctx.fill();
  // Arm holding the little lantern out toward the room.
  ctx.strokeStyle = '#2e6b6a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(16, -92);
  ctx.quadraticCurveTo(38, -84, 44, -66);
  ctx.stroke();
  ctx.fillStyle = '#241708';
  ctx.fillRect(38, -66, 14, 18);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.ellipse(45, -57, 4.5, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Lantern glow, drawn outside the translated frame so it lights the room.
  const gx = x + sway + 45;
  const gy = y + bob - 57;
  const g = ctx.createRadialGradient(gx, gy, 2, gx, gy, 52);
  g.addColorStop(0, 'rgba(255,200,110,0.5)');
  g.addColorStop(1, 'rgba(255,200,110,0)');
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(gx, gy, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Ember the cat: curled asleep on the rug, or sitting up once woken. */
export function drawCat(ctx, t, x, y, awake) {
  ctx.save();
  ctx.translate(x, y);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 46, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!awake) {
    // Curled ball, tail wrapped round.
    ctx.fillStyle = '#c97a3a';
    ctx.beginPath();
    ctx.ellipse(0, -6, 42, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a4a1a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -6, 34, 0.3, Math.PI * 1.4);
    ctx.stroke();
    // Head tucked in, one ear up.
    ctx.fillStyle = '#c97a3a';
    ctx.beginPath();
    ctx.arc(30, -14, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(22, -24);
    ctx.lineTo(26, -34);
    ctx.lineTo(31, -25);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(32, -26);
    ctx.lineTo(38, -34);
    ctx.lineTo(41, -24);
    ctx.closePath();
    ctx.fill();
    // Breathing.
    const br = Math.sin(t * 1.2) * 1.5;
    ctx.fillStyle = '#d88a48';
    ctx.beginPath();
    ctx.ellipse(-6, -8 + br, 26, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Sitting up, tail curled round, eyes open.
    ctx.fillStyle = '#c97a3a';
    ctx.beginPath();
    ctx.ellipse(0, -14, 24, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -46, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-11, -56);
    ctx.lineTo(-8, -68);
    ctx.lineTo(-2, -58);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(3, -58);
    ctx.lineTo(8, -68);
    ctx.lineTo(12, -56);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2e1f10';
    ctx.beginPath();
    ctx.arc(-6, -48, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(6, -48, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d88a8a';
    ctx.beginPath();
    ctx.moveTo(-2, -42);
    ctx.lineTo(2, -42);
    ctx.lineTo(0, -39);
    ctx.closePath();
    ctx.fill();
    // Tail, tip flicking.
    ctx.strokeStyle = '#c97a3a';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(22, 2);
    ctx.quadraticCurveTo(44, 6, 40 + Math.sin(t * 3) * 4, -12);
    ctx.stroke();
  }
  ctx.restore();
}
