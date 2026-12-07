// The Lampkeeper's Storm — bootstrap and game loop. The room is painted on
// the canvas every frame (fire flicker, rain, the swaying lantern), while
// dialogue, the satchel and the ending live in the DOM above it so the words
// stay crisp. Clicks go through input.js; the story in story.js decides
// what happens; shots.js can drop the game into a mid-game state for a
// screenshot (?shot=cover|drawer|lamp|win).

import { drawScene } from './scene.js';
import { drawWren, drawCat } from './character.js';
import { createStory, HOTSPOTS } from './story.js';
import { renderInventory } from './inventory.js';
import { wireInput } from './input.js';
import { stageShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const dialogueEl = document.getElementById('dialogue');
const dialogueSpeaker = dialogueEl.querySelector('.speaker');
const dialogueLine = dialogueEl.querySelector('.line');
const toastEl = document.getElementById('toast');
const objectiveEl = document.getElementById('objective');
const endingEl = document.getElementById('ending');
const endStatsEl = document.getElementById('endStats');
const hoverTip = document.getElementById('hoverTip');
const statusEl = document.getElementById('status');

const story = createStory();
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');

let dialogueQueue = [];
let toastTimer = 0;
let winTimer = -1;
let frames = 0;
let startTime = performance.now();

function showDialogue(lines) {
  dialogueQueue = [...lines];
  advanceDialogue();
}

function advanceDialogue() {
  const next = dialogueQueue.shift();
  if (!next) {
    dialogueEl.classList.add('hidden');
    return;
  }
  dialogueSpeaker.textContent = next.speaker;
  dialogueLine.textContent = next.text;
  dialogueEl.classList.remove('hidden');
  statusEl.textContent = `${next.speaker}: ${next.text}`;
}

function showToast(text) {
  toastEl.textContent = text;
  toastEl.classList.remove('hidden');
  toastTimer = 2.4;
}

function showEnding() {
  const secs = story.elapsedSeconds();
  const mins = Math.floor(secs / 60);
  const rest = secs % 60;
  endStatsEl.textContent = `Finished in ${mins > 0 ? `${mins}m ` : ''}${rest}s · ${story.state.clicks} clicks · every puzzle solved`;
  endingEl.classList.remove('hidden');
  statusEl.textContent = 'The light is back! The Meridian is safe.';
}

function refreshHud() {
  objectiveEl.textContent = story.objective();
  renderInventory(story, selectItem);
}

function selectItem(itemId) {
  const was = story.state.selectedItem === itemId;
  story.state.selectedItem = was ? null : itemId;
  if (!was) showToast(`${itemId === 'key' ? 'Brass Key' : 'Oil Can'} selected — click something to use it on.`);
  refreshHud();
}

function actOn(hotspot) {
  if (dialogueQueue.length > 0 || !dialogueEl.classList.contains('hidden')) {
    advanceDialogue();
    return;
  }
  const selected = story.state.selectedItem;
  let result;
  if (selected) {
    result = story.useItemOn(selected, hotspot.id);
    story.state.selectedItem = null;
  } else {
    result = story.click(hotspot.id);
  }
  if (result.toast) showToast(result.toast);
  if (result.lines.length > 0) showDialogue(result.lines);
  if (hotspot.id === 'drawer' && story.state.drawerOpen && !story.state.oilTaken) sfx.unlock();
  else if (result.toast && result.toast.startsWith('Picked up')) sfx.pickup();
  else if (result.lines.length > 0) sfx.talk();
  if (result.litLamp) {
    sfx.lamp();
    winTimer = 1.5;
  }
  refreshHud();
}

const input = wireInput(canvas, {
  onHover(h, px, py) {
    if (!h) {
      hoverTip.classList.add('hidden');
      return;
    }
    hoverTip.textContent = story.hotspotLabel(h.id);
    const frame = document.getElementById('frame').getBoundingClientRect();
    hoverTip.style.left = `${px - frame.left}px`;
    hoverTip.style.top = `${py - frame.top}px`;
    hoverTip.classList.remove('hidden');
  },
  onFocus() {
    // The focused hotspot gets the same glow ring as a hover; the frame loop
    // reads it from input.focus, so nothing to store here.
  },
  onActivate(h) { actOn(h); },
  onDismiss() { advanceDialogue(); },
});

dialogueEl.addEventListener('click', () => advanceDialogue());
document.getElementById('again').addEventListener('click', () => location.reload());

// Opening line: Wren greets you the moment the game loads, so the first
// frame already shows a dialogue line, the character and the room.
showDialogue([
  { speaker: 'Wren', text: 'Oh, thank the tides — you\u2019re awake! The storm blew the great lamp out, and the Meridian is coming in blind.' },
]);

function hideDialogue() {
  dialogueQueue = [];
  dialogueEl.classList.add('hidden');
}

if (shotName) stageShot(shotName, story, { showDialogue, showEnding, hideDialogue });
refreshHud();

function frame(now) {
  const t = (now - startTime) / 1000;
  const hover = input.hover;
  const focus = input.focus;
  drawScene(ctx, t, story.state, HOTSPOTS, hover ? hover.id : null, focus ? focus.id : null);
  drawWren(ctx, t, 330, 540, !dialogueEl.classList.contains('hidden'));
  drawCat(ctx, t, 590, 530, story.state.catAwake);
  if (toastTimer > 0) {
    toastTimer -= 1 / 60;
    if (toastTimer <= 0) toastEl.classList.add('hidden');
  }
  if (winTimer > 0) {
    winTimer -= 1 / 60;
    if (winTimer <= 0) {
      winTimer = -1;
      story.win();
      sfx.win();
      showEnding();
      refreshHud();
    }
  }
  frames += 1;
  if (frames === 2) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
