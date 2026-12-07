// Boot and the one loop: the lamp room is painted every frame, Elias walks where
// you click and acts the moment he arrives, dialogue types out, and the inventory
// strip answers back. ?shot=start|mid|dialogue|end stages a screenshot scene
// instead of running the loop, and sets window.__shotReady for a screenshot.

import { paintLampRoom } from './scene.js';
import { createElias, drawElias, updateElias, walkEliasTo } from './character.js';
import { cursorForHotspot, drawHotspotHover, hotspotAt, standPointFor } from './hotspots.js';
import {
  clearDialogue, createDialogue, drawDialogue, eliasTalkLine, finishLine,
  sayLine, updateDialogue, DIALOGUE_BOX,
} from './dialogue.js';
import {
  createInventory, drawInventory, isInInventoryBar, itemAtPoint,
  removeItem, selectItem, takeItem,
} from './inventory.js';
import { createPuzzleState, resolveHotspot, stepHint } from './puzzles.js';
import { ensureAudio, playSound } from './audio.js';
import { stageShot, SHOT_TIME_MS } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const state = createPuzzleState();
const inventory = createInventory();
const dialogue = createDialogue();
const elias = createElias();

let hoverSpot = null;
let pendingAction = null; // hotspot id Elias is walking to act on
let mouseX = 0;
let mouseY = 0;
let lastTime = 0;

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

/** Elias has arrived: do what the hotspot asked for, then say it. */
function actOnHotspot(hotspotId) {
  const result = resolveHotspot(state, hotspotId, inventory.selected);
  if (result.talk) {
    sayLine(dialogue, eliasTalkLine(state));
  } else if (result.line) {
    sayLine(dialogue, result.line);
  }
  if (result.give) takeItem(inventory, result.give);
  if (result.use) removeItem(inventory, result.use);
  if (result.sfx) playSound(result.sfx);
  if (result.line || result.talk) announce(dialogue.fullText);
  inventory.selected = null;
}

/** Route a click: dialogue first, then the inventory strip, then the room. */
function handleClick(event) {
  ensureAudio();
  const point = canvasPoint(event);
  // A click on the dialogue box types the line out, then dismisses it.
  if (dialogue.active) {
    const box = DIALOGUE_BOX;
    if (point.x >= box.x && point.x <= box.x + box.w && point.y >= box.y && point.y <= box.y + box.h) {
      if (!dialogue.done) finishLine(dialogue);
      else clearDialogue(dialogue);
      return;
    }
  }
  // The ending card: click anywhere to play again.
  if (state.finished && dialogue.done) {
    resetGame();
    return;
  }
  // The inventory strip: pick an item up in hand, or put it down.
  if (isInInventoryBar(point.x, point.y)) {
    const item = itemAtPoint(inventory, point.x, point.y);
    if (item) {
      selectItem(inventory, item);
      playSound('click');
    } else {
      inventory.selected = null;
    }
    return;
  }
  // A hotspot: walk there, then act at once.
  const spot = hotspotAt(state, elias, point.x, point.y);
  if (spot) {
    pendingAction = spot.id;
    walkEliasTo(elias, standPointFor(spot, elias));
    playSound('walk');
    return;
  }
  // Bare floor: just walk.
  pendingAction = null;
  walkEliasTo(elias, point.x);
  playSound('walk');
}

function handleMove(event) {
  const point = canvasPoint(event);
  mouseX = point.x;
  mouseY = point.y;
  hoverSpot = hotspotAt(state, elias, point.x, point.y);
  canvas.style.cursor = cursorForHotspot(hoverSpot, inventory.selected);
}

function handleKey(event) {
  if (event.key === 'Escape') {
    clearDialogue(dialogue);
    inventory.selected = null;
    pendingAction = null;
  }
  if ((event.key === ' ' || event.key === 'Enter') && dialogue.active) {
    if (!dialogue.done) finishLine(dialogue);
    else clearDialogue(dialogue);
    event.preventDefault();
  }
}

function announce(text) {
  if (status) status.textContent = text;
}

/** Start over: a fresh puzzle, Elias back by the lamp, the story retold. */
function resetGame() {
  Object.assign(state, createPuzzleState());
  inventory.items = [];
  inventory.selected = null;
  pendingAction = null;
  elias.x = 640;
  elias.targetX = 640;
  elias.facing = 1;
  elias.walking = false;
  sayLine(dialogue, 'intro');
}

/** The ending card: dawn over the bay, and the ship safe in harbour. */
function drawEndingCard() {
  ctx.save();
  ctx.fillStyle = 'rgba(8,10,20,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = 'rgba(12,10,8,0.94)';
  ctx.fillRect(290, 180, 700, 300);
  ctx.strokeStyle = '#c8a24a';
  ctx.lineWidth = 3;
  ctx.strokeRect(290, 180, 700, 300);
  ctx.fillStyle = '#ffe6a0';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE LIGHT BURNS AGAIN', 640, 240);
  ctx.fillStyle = '#f2ead8';
  ctx.font = '17px Georgia, serif';
  const lines = [
    'Dawn breaks over Marrow Bay, and the Marrow Maid',
    'turns safe for harbour, guided home by the light',
    'you lit with Elias, keeper of the last lamp.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 640, 292 + i * 28));
  ctx.fillStyle = '#c8a24a';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('Thank you for playing — click anywhere to keep the light.', 640, 428);
  ctx.textAlign = 'left';
  ctx.restore();
}

function drawTitle() {
  ctx.save();
  ctx.fillStyle = 'rgba(255,230,160,0.9)';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('THE LAST LIGHT OF MARROW BAY', 22, 32);
  ctx.fillStyle = 'rgba(200,180,140,0.75)';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText('a lighthouse tale in one room', 22, 52);
  ctx.restore();
}

function render(timeMs) {
  ctx.clearRect(0, 0, 1280, 720);
  paintLampRoom(ctx, state, timeMs);
  drawElias(ctx, elias);
  drawHotspotHover(ctx, hoverSpot);
  drawDialogue(ctx, dialogue);
  drawInventory(ctx, inventory, stepHint(state));
  drawTitle();
  if (state.finished && dialogue.done) drawEndingCard();
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
  lastTime = now;
  if (updateElias(elias, dt) && pendingAction) {
    const action = pendingAction;
    pendingAction = null;
    actOnHotspot(action);
  }
  updateDialogue(dialogue, dt);
  if (state.lampLit && state.dawn < 1) state.dawn = Math.min(1, state.dawn + dt * 0.22);
  render(now);
  requestAnimationFrame(frame);
}

// --- boot ---
canvas.addEventListener('click', handleClick);
canvas.addEventListener('mousemove', handleMove);
window.addEventListener('keydown', handleKey);

if (shot) {
  // Screenshot mode: stage the scene, paint it, and say it is ready.
  const game = { state, inventory, dialogue, elias };
  const fixedTime = stageShot(shot, game);
  render(fixedTime);
  render(fixedTime);
  window.__shotReady = true;
} else {
  sayLine(dialogue, 'intro');
  announce(dialogue.fullText);
  requestAnimationFrame(frame);
}
