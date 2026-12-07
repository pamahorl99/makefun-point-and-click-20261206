// The inventory strip along the bottom of the room: what Elias carries, drawn as
// little painted objects. Click one to pick it up in hand, click again to put it down.

import { drawBrassKey, drawOilCan, drawPrismLens } from './scene.js';

export const INVENTORY_BAR = { x: 0, y: 648, w: 1280, h: 72 };
export const ITEM_OILCAN = 'oilcan';
export const ITEM_KEY = 'key';
export const ITEM_LENS = 'lens';

const ITEM_DEFS = {
  [ITEM_OILCAN]: { label: 'Oil Can', draw: drawOilCan },
  [ITEM_KEY]: { label: 'Brass Key', draw: drawBrassKey },
  [ITEM_LENS]: { label: 'Prism Lens', draw: drawPrismLens },
};

/** A fresh inventory: empty hands, nothing selected. */
export function createInventory() {
  return { items: [], selected: null };
}

/** Take an item into the inventory (no duplicates). */
export function takeItem(inventory, itemId) {
  if (!inventory.items.includes(itemId)) inventory.items.push(itemId);
}

/** Drop an item out of the inventory (used up, or fitted into the lamp). */
export function removeItem(inventory, itemId) {
  inventory.items = inventory.items.filter((item) => item !== itemId);
  if (inventory.selected === itemId) inventory.selected = null;
}

export function hasItem(inventory, itemId) {
  return inventory.items.includes(itemId);
}

export function selectItem(inventory, itemId) {
  inventory.selected = inventory.selected === itemId ? null : itemId;
}

/** The slot rectangle for the item at this index in the strip. */
export function slotRect(index) {
  return { x: 150 + index * 84, y: 658, w: 68, h: 52 };
}

/** The item in the slot under a canvas point, or null. */
export function itemAtPoint(inventory, px, py) {
  for (let i = 0; i < inventory.items.length; i += 1) {
    const r = slotRect(i);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return inventory.items[i];
  }
  return null;
}

export function isInInventoryBar(px, py) {
  return py >= INVENTORY_BAR.y && py <= INVENTORY_BAR.y + INVENTORY_BAR.h;
}

/** Draw the strip: slots with the carried objects, and a hint line at the right. */
export function drawInventory(ctx, inventory, hint) {
  const bar = INVENTORY_BAR;
  ctx.save();
  ctx.fillStyle = 'rgba(14,10,7,0.96)';
  ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
  ctx.strokeStyle = '#c8a24a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, bar.y);
  ctx.lineTo(1280, bar.y);
  ctx.stroke();
  ctx.fillStyle = '#c8a24a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('ELIAS CARRIES', 24, bar.y + 30);
  // Slots start after the label so nothing overlaps.
  for (let i = 0; i < inventory.items.length; i += 1) {
    const itemId = inventory.items[i];
    const r = slotRect(i);
    const def = ITEM_DEFS[itemId];
    ctx.fillStyle = inventory.selected === itemId ? 'rgba(255,214,120,0.28)' : 'rgba(255,255,255,0.06)';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = inventory.selected === itemId ? '#ffe6a0' : '#8a6a2f';
    ctx.lineWidth = inventory.selected === itemId ? 3 : 1.5;
    ctx.strokeRect(r.x, r.y, r.w, r.h);
    ctx.save();
    ctx.translate(r.x + r.w / 2, r.y + r.h / 2 + 2);
    ctx.scale(0.9, 0.9);
    def.draw(ctx, 0, 0);
    ctx.restore();
    ctx.fillStyle = '#e8dcc0';
    ctx.font = '11px Georgia, serif';
    ctx.fillText(def.label, r.x + 4, r.y + r.h - 5);
  }
  if (inventory.items.length === 0) {
    ctx.fillStyle = '#8a7a5a';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText('Nothing yet — click the oil can by the crate.', 150, bar.y + 42);
  }
  if (hint) {
    ctx.fillStyle = '#c8b88a';
    ctx.font = 'italic 14px Georgia, serif';
    const tw = ctx.measureText(hint).width;
    ctx.fillText(hint, 1280 - tw - 24, bar.y + 42);
  }
  ctx.restore();
}
