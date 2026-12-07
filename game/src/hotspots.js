// The things in the lamp room you can point at: where they sit, what the cursor
// says about them, and the label that appears when you hover. Elias himself is a
// hotspot too — click him and he talks.

export const HOTSPOT_LAMP = 'lamp';
export const HOTSPOT_LOGBOOK = 'logbook';
export const HOTSPOT_CHEST = 'chest';
export const HOTSPOT_WINDOW = 'window';
export const HOTSPOT_OILCAN = 'oilcan';
export const HOTSPOT_ELIAS = 'elias';

/** Cursor per hotspot: look, talk, take and use each answer back differently. */
const CURSORS = {
  lamp: 'pointer',
  logbook: 'help',
  chest: 'pointer',
  window: 'zoom-in',
  oilcan: 'grab',
  elias: 'pointer',
};

/** Fixed hotspot rectangles, in canvas pixels. */
export function buildHotspots(state) {
  const spots = [
    { id: HOTSPOT_LAMP, label: 'The Great Lamp', x: 560, y: 120, w: 160, h: 280, verb: 'look' },
    { id: HOTSPOT_LOGBOOK, label: 'The Logbook', x: 140, y: 350, w: 180, h: 170, verb: 'look' },
    { id: HOTSPOT_CHEST, label: 'The Brass Chest', x: 70, y: 490, w: 220, h: 150, verb: 'look' },
    { id: HOTSPOT_WINDOW, label: 'The Storm Window', x: 980, y: 60, w: 260, h: 380, verb: 'look' },
  ];
  if (!state.oilCanTaken) {
    spots.push({ id: HOTSPOT_OILCAN, label: 'The Oil Can', x: 1050, y: 500, w: 130, h: 145, verb: 'take' });
  }
  return spots;
}

/** The hotspot under a canvas point, or null. Elias is checked first: he moves. */
export function hotspotAt(state, elias, px, py) {
  const ex = elias.x;
  const ey = elias.y;
  if (px >= ex - 30 && px <= ex + 30 && py >= ey - 145 && py <= ey + 6) {
    return { id: HOTSPOT_ELIAS, label: 'Elias, the Keeper', x: ex - 30, y: ey - 145, w: 60, h: 151, verb: 'talk' };
  }
  const spots = buildHotspots(state);
  for (let i = spots.length - 1; i >= 0; i -= 1) {
    const s = spots[i];
    if (px >= s.x && px <= s.x + s.w && py >= s.y && py <= s.y + s.h) return s;
  }
  return null;
}

/** The cursor a hotspot asks for; the floor asks for a plain walk cursor. */
export function cursorForHotspot(spot, selectedItem) {
  if (selectedItem) return 'cell';
  if (!spot) return 'default';
  return CURSORS[spot.id] ?? 'pointer';
}

/** Where Elias should stand to work on a hotspot. */
export function standPointFor(spot, elias) {
  switch (spot.id) {
    case HOTSPOT_LAMP: return 640;
    case HOTSPOT_LOGBOOK: return 230;
    case HOTSPOT_CHEST: return 200;
    case HOTSPOT_WINDOW: return 1000;
    case HOTSPOT_OILCAN: return 1110;
    case HOTSPOT_ELIAS: return elias.x;
    default: return elias.x;
  }
}

/** Draw the hover glow and the little name tag for the hotspot under the mouse. */
export function drawHotspotHover(ctx, spot) {
  if (!spot) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,214,120,0.95)';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.strokeRect(spot.x + 2, spot.y + 2, spot.w - 4, spot.h - 4);
  ctx.setLineDash([]);
  const label = `${spot.verb} · ${spot.label}`;
  ctx.font = 'bold 15px Georgia, serif';
  const tw = ctx.measureText(label).width;
  const lx = Math.max(8, Math.min(1280 - tw - 28, spot.x + spot.w / 2 - tw / 2 - 10));
  const ly = Math.max(8, spot.y - 30);
  ctx.fillStyle = 'rgba(12,10,8,0.88)';
  ctx.fillRect(lx, ly, tw + 20, 24);
  ctx.strokeStyle = '#c8a24a';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(lx, ly, tw + 20, 24);
  ctx.fillStyle = '#ffe6a0';
  ctx.fillText(label, lx + 10, ly + 17);
  ctx.restore();
}
