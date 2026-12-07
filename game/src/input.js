// Mouse and keyboard: hovering a hotspot shows its name and a pointer
// cursor, clicking it acts on it, arrow keys walk a focus ring between the
// hotspots and Enter activates the focused one. All coordinates are mapped
// from the page back to the canvas's 1280x720 space.

import { HOTSPOTS } from './story.js';

export function hitHotspot(x, y) {
  for (const h of HOTSPOTS) {
    if (h.shape === 'circle') {
      const dx = x - h.x;
      const dy = y - h.y;
      if (dx * dx + dy * dy <= h.r * h.r) return h;
    } else {
      const dx = (x - h.x) / h.rx;
      const dy = (y - h.y) / h.ry;
      if (dx * dx + dy * dy <= 1) return h;
    }
  }
  return null;
}

/**
 * Wire the canvas and keys. `hooks` carries what the game does with input:
 * onHover(hotspot|null, x, y), onActivate(hotspot), onDismiss() (dialogue
 * advance / close), onToggleSelect(). Returns the focus state.
 */
export function wireInput(canvas, hooks) {
  let focusIndex = -1;
  let hover = null;

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
      px: event.clientX,
      py: event.clientY,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toCanvas(event);
    const h = hitHotspot(p.x, p.y);
    hover = h;
    canvas.style.cursor = h ? 'pointer' : 'default';
    hooks.onHover(h, p.px, p.py);
  });

  canvas.addEventListener('mouseleave', () => {
    hover = null;
    hooks.onHover(null, 0, 0);
  });

  canvas.addEventListener('click', (event) => {
    const p = toCanvas(event);
    const h = hitHotspot(p.x, p.y);
    if (h) hooks.onActivate(h);
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft' || event.key === 'Tab') {
      event.preventDefault();
      const dir = event.key === 'ArrowLeft' ? -1 : 1;
      focusIndex = (focusIndex + dir + HOTSPOTS.length) % HOTSPOTS.length;
      const h = HOTSPOTS[focusIndex];
      hooks.onFocus(h);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (focusIndex >= 0) hooks.onActivate(HOTSPOTS[focusIndex]);
      else hooks.onDismiss();
    } else if (event.key === 'Escape') {
      hooks.onDismiss();
    }
  });

  return {
    get hover() { return hover; },
    get focus() { return focusIndex >= 0 ? HOTSPOTS[focusIndex] : null; },
    clearFocus() { focusIndex = -1; hooks.onFocus(null); },
  };
}
