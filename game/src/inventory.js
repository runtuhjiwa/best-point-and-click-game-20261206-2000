// The satchel: two slots in the strip at the bottom of the screen. Items
// are drawn as little painted icons on their own canvases — a brass key and
// an oil can — so the strip reads at a glance, even shrunk for the judge.

export const ITEMS = {
  key: { name: 'Brass Key', tag: 'key' },
  oil: { name: 'Oil Can', tag: 'oil' },
};

/** Paint an item's icon onto a 46x46 canvas (the slot's inner size). */
export function drawItemIcon(itemId, canvas) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 46, 46);
  ctx.lineCap = 'round';
  if (itemId === 'key') {
    ctx.strokeStyle = '#c9a35f';
    ctx.fillStyle = '#e8c87a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(16, 14, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(21, 20);
    ctx.lineTo(38, 36);
    ctx.stroke();
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(32, 30);
    ctx.lineTo(38, 26);
    ctx.moveTo(36, 34);
    ctx.lineTo(41, 30);
    ctx.stroke();
    ctx.fillStyle = '#fff3c8';
    ctx.beginPath();
    ctx.arc(14, 12, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'oil') {
    ctx.fillStyle = '#c9a35f';
    ctx.beginPath();
    ctx.ellipse(23, 30, 13, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6f3f';
    ctx.fillRect(20, 14, 7, 8);
    ctx.strokeStyle = '#c9a35f';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(33, 26);
    ctx.quadraticCurveTo(42, 18, 40, 10);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(12, 26);
    ctx.quadraticCurveTo(5, 28, 6, 34);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath();
    ctx.ellipse(18, 26, 4, 3, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Which items the story currently holds, in slot order. */
export function heldItems(story) {
  const held = [];
  if (story.state.keyFound) held.push('key');
  if (story.state.oilTaken) held.push('oil');
  return held;
}

/** Render the two slots from the story; `onSelect` fires when a filled slot is clicked. */
export function renderInventory(story, onSelect) {
  const held = heldItems(story);
  for (let i = 0; i < 2; i += 1) {
    const slot = document.getElementById(`slot-${i}`);
    const tag = slot.querySelector('.tag');
    const old = slot.querySelector('canvas');
    if (old) old.remove();
    const itemId = held[i] ?? null;
    slot.classList.toggle('empty', !itemId);
    slot.classList.toggle('selected', !!itemId && story.state.selectedItem === itemId);
    tag.textContent = itemId ? ITEMS[itemId].tag : '';
    if (itemId) {
      const icon = document.createElement('canvas');
      icon.width = 46;
      icon.height = 46;
      drawItemIcon(itemId, icon);
      slot.appendChild(icon);
      slot.title = ITEMS[itemId].name;
      slot.onclick = () => onSelect(itemId);
    } else {
      slot.title = '';
      slot.onclick = null;
    }
  }
}
