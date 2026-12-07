// Paint the lamp room of Marrow Bay lighthouse: one canvas scene, drawn fresh every
// frame from gradients and shapes. Warm lamp light fights cold storm blue; the great
// lamp is the focal point at the centre of the room.

export const VIEW = { width: 1280, height: 720 };

/** A tiny deterministic hash so rain and dust never need Math.random at draw time. */
function hash01(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Sky colour over the bay: storm blue at 0, dawn gold at 1. */
function skyStops(dawn) {
  const lerp = (a, b) => a + (b - a) * dawn;
  return {
    top: `rgb(${Math.round(lerp(16, 58))},${Math.round(lerp(24, 84))},${Math.round(lerp(52, 130))})`,
    mid: `rgb(${Math.round(lerp(38, 214))},${Math.round(lerp(58, 148))},${Math.round(lerp(92, 92))})`,
    low: `rgb(${Math.round(lerp(70, 250))},${Math.round(lerp(96, 196))},${Math.round(lerp(128, 110))})`,
  };
}

function paintWall(ctx, dawn) {
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, '#2a1d12');
  g.addColorStop(0.55, '#33241a');
  g.addColorStop(1, '#1c130c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 720);
  // Vertical timber boards.
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = 40; x < 1280; x += 86) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 640);
    ctx.stroke();
  }
  // Warm wash from the lamp, stronger as dawn comes.
  const warm = ctx.createRadialGradient(640, 220, 20, 640, 220, 620);
  warm.addColorStop(0, `rgba(255,190,90,${0.22 + dawn * 0.25})`);
  warm.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = warm;
  ctx.fillRect(0, 0, 1280, 720);
}

function paintFloor(ctx) {
  const g = ctx.createLinearGradient(0, 560, 0, 720);
  g.addColorStop(0, '#4a3220');
  g.addColorStop(1, '#241609');
  ctx.fillStyle = g;
  ctx.fillRect(0, 560, 1280, 160);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let y = 588; y < 720; y += 34) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  for (let x = 90; x < 1280; x += 170) {
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.lineTo(x - 24, 720);
    ctx.stroke();
  }
}

function paintWindow(ctx, state, timeMs) {
  const dawn = state.dawn;
  const sky = skyStops(dawn);
  // Arched storm window, right of the room.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(990, 430);
  ctx.lineTo(990, 180);
  ctx.quadraticCurveTo(1115, 60, 1240, 180);
  ctx.lineTo(1240, 430);
  ctx.closePath();
  ctx.clip();
  const g = ctx.createLinearGradient(0, 60, 0, 430);
  g.addColorStop(0, sky.top);
  g.addColorStop(0.6, sky.mid);
  g.addColorStop(1, sky.low);
  ctx.fillStyle = g;
  ctx.fillRect(990, 60, 250, 370);
  // Sun rising at dawn, storm clouds before it.
  if (dawn > 0.05) {
    const sunY = 330 - dawn * 190;
    const sg = ctx.createRadialGradient(1115, sunY, 4, 1115, sunY, 90);
    sg.addColorStop(0, 'rgba(255,240,180,0.95)');
    sg.addColorStop(0.4, 'rgba(255,200,110,0.55)');
    sg.addColorStop(1, 'rgba(255,200,110,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(990, 60, 250, 370);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(1115, sunY, 26, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(10,16,34,0.55)';
    for (let i = 0; i < 4; i += 1) {
      const cx = 1010 + i * 62;
      const cy = 120 + hash01(i + 3) * 50;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 58, 20, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // The sea and the little ship waiting out there.
  ctx.fillStyle = dawn > 0.5 ? '#3f6d8e' : '#16283e';
  ctx.fillRect(990, 330, 250, 100);
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    const wy = 348 + i * 16;
    const off = (timeMs / 900 + i * 37) % 60;
    ctx.beginPath();
    ctx.moveTo(990 + off - 60, wy);
    ctx.quadraticCurveTo(1060 + off - 60, wy - 5, 1130 + off - 60, wy);
    ctx.stroke();
  }
  // Ship silhouette with its own small light.
  ctx.fillStyle = '#0a1220';
  ctx.fillRect(1078, 306, 74, 12);
  ctx.fillRect(1108, 282, 6, 26);
  ctx.beginPath();
  ctx.moveTo(1078, 318);
  ctx.lineTo(1090, 336);
  ctx.lineTo(1140, 336);
  ctx.lineTo(1152, 318);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = state.lampLit ? '#ffe9a8' : '#ffd27a';
  ctx.beginPath();
  ctx.arc(1111, 300, 3.5, 0, Math.PI * 2);
  ctx.fill();
  // Rain streaks on the glass, frozen in place when a screenshot is staged.
  ctx.strokeStyle = 'rgba(200,220,255,0.45)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 46; i += 1) {
    const rx = 995 + hash01(i * 3 + 1) * 240;
    const speed = 0.35 + hash01(i) * 0.4;
    const ry = 70 + ((hash01(i * 7 + 2) * 380 + timeMs * speed) % 380);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 3, ry + 16);
    ctx.stroke();
  }
  ctx.restore();
  // Brass frame and mullions.
  ctx.strokeStyle = '#8a6a2f';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(990, 430);
  ctx.lineTo(990, 180);
  ctx.quadraticCurveTo(1115, 60, 1240, 180);
  ctx.lineTo(1240, 430);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(1115, 70);
  ctx.lineTo(1115, 430);
  ctx.moveTo(990, 250);
  ctx.lineTo(1240, 250);
  ctx.stroke();
}

function paintLamp(ctx, state, timeMs) {
  const lit = state.lampLit;
  const fitted = state.lensFitted;
  // The beam and glow: a tired flicker until the lamp is lit, then a steady blaze.
  const flicker = lit ? 0.92 + Math.sin(timeMs / 160) * 0.05 : 0.16 + Math.sin(timeMs / 240) * 0.05;
  const glowR = lit ? 430 : 150;
  const glow = ctx.createRadialGradient(640, 215, 10, 640, 215, glowR);
  glow.addColorStop(0, `rgba(255,214,120,${0.75 * flicker})`);
  glow.addColorStop(0.45, `rgba(255,180,80,${0.28 * flicker})`);
  glow.addColorStop(1, 'rgba(255,180,80,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(120, 0, 1040, 560);
  if (lit) {
    // Twin beams sweeping the bay.
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#ffe6a0';
    ctx.beginPath();
    ctx.moveTo(640, 215);
    ctx.lineTo(1240, 120);
    ctx.lineTo(1240, 300);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(640, 215);
    ctx.lineTo(40, 140);
    ctx.lineTo(40, 300);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Brass pedestal and housing.
  ctx.fillStyle = '#6d4f1d';
  ctx.fillRect(606, 330, 68, 60);
  ctx.fillStyle = '#8a6a2f';
  ctx.fillRect(596, 384, 88, 14);
  ctx.fillRect(596, 330, 88, 10);
  // Glass chamber.
  ctx.fillStyle = lit ? 'rgba(255,236,170,0.95)' : 'rgba(190,205,220,0.28)';
  ctx.beginPath();
  ctx.moveTo(584, 330);
  ctx.lineTo(584, 190);
  ctx.quadraticCurveTo(640, 150, 696, 190);
  ctx.lineTo(696, 330);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a6a2f';
  ctx.lineWidth = 6;
  ctx.stroke();
  // The prism lens, once fitted, catches the light.
  if (fitted || lit) {
    ctx.fillStyle = lit ? '#fff6cf' : 'rgba(200,225,255,0.85)';
    ctx.beginPath();
    ctx.moveTo(640, 196);
    ctx.lineTo(668, 240);
    ctx.lineTo(640, 318);
    ctx.lineTo(612, 240);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#c8a24a';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // The flame / wick heart.
  ctx.fillStyle = lit ? '#fff2b0' : '#5a4630';
  ctx.beginPath();
  ctx.ellipse(640, 268, lit ? 16 : 9, lit ? 34 : 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cap and finial.
  ctx.fillStyle = '#8a6a2f';
  ctx.beginPath();
  ctx.moveTo(576, 192);
  ctx.quadraticCurveTo(640, 138, 704, 192);
  ctx.lineTo(688, 196);
  ctx.quadraticCurveTo(640, 158, 592, 196);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(634, 128, 12, 22);
  ctx.beginPath();
  ctx.arc(640, 126, 7, 0, Math.PI * 2);
  ctx.fill();
  // Oiled mechanism glints once Elias has worked on it.
  if (state.lampOiled) {
    ctx.strokeStyle = 'rgba(255,220,140,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(600, 352);
    ctx.lineTo(680, 352);
    ctx.stroke();
  }
}

function paintLectern(ctx, state) {
  // Wooden lectern with the keeper's logbook, left of the lamp.
  ctx.fillStyle = '#3a2415';
  ctx.beginPath();
  ctx.moveTo(150, 500);
  ctx.lineTo(300, 500);
  ctx.lineTo(284, 380);
  ctx.lineTo(166, 380);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2a1a0e';
  ctx.fillRect(216, 500, 18, 96);
  // Open logbook.
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(168, 386);
  ctx.lineTo(225, 372);
  ctx.lineTo(282, 386);
  ctx.lineTo(282, 420);
  ctx.lineTo(225, 406);
  ctx.lineTo(168, 420);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7a6a4a';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(178, 392 + i * 9);
    ctx.lineTo(216, 384 + i * 9);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(234, 384 + i * 9);
    ctx.lineTo(272, 392 + i * 9);
    ctx.stroke();
  }
  // The drawer that sticks: it slides open once Elias forces it.
  ctx.fillStyle = '#4a2f1a';
  ctx.fillRect(196, 452, 58, 30);
  ctx.strokeStyle = '#8a6a2f';
  ctx.lineWidth = 2;
  ctx.strokeRect(196, 452, 58, 30);
  if (state.drawerOpen) {
    ctx.fillStyle = '#5d3c20';
    ctx.fillRect(196, 452, 58, 14);
    ctx.fillStyle = '#ffd27a';
    ctx.beginPath();
    ctx.arc(225, 474, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#c8a24a';
  ctx.beginPath();
  ctx.arc(225, 467, 4, 0, Math.PI * 2);
  ctx.fill();
}

function paintChest(ctx, state) {
  // Brass-bound chest, bottom left.
  const open = state.chestOpen;
  ctx.fillStyle = '#3d2412';
  ctx.fillRect(86, 540, 190, 96);
  ctx.fillStyle = '#5a3a1c';
  ctx.fillRect(86, 540, 190, 18);
  ctx.strokeStyle = '#c8a24a';
  ctx.lineWidth = 4;
  ctx.strokeRect(86, 540, 190, 96);
  ctx.beginPath();
  ctx.moveTo(86, 558);
  ctx.lineTo(276, 558);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(130, 540);
  ctx.lineTo(130, 636);
  ctx.moveTo(232, 540);
  ctx.lineTo(232, 636);
  ctx.stroke();
  if (open) {
    // Lid swung back, prism lens glowing inside until it is taken.
    ctx.fillStyle = '#2a1808';
    ctx.fillRect(96, 500, 170, 42);
    ctx.strokeStyle = '#c8a24a';
    ctx.strokeRect(96, 500, 170, 42);
    if (!state.lensTaken) {
      ctx.fillStyle = 'rgba(190,220,255,0.9)';
      ctx.beginPath();
      ctx.moveTo(181, 508);
      ctx.lineTo(199, 524);
      ctx.lineTo(181, 538);
      ctx.lineTo(163, 524);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    // Padlock.
    ctx.fillStyle = '#c8a24a';
    ctx.fillRect(168, 566, 26, 26);
    ctx.strokeStyle = '#8a6a2f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(181, 566, 10, Math.PI, 0);
    ctx.stroke();
  }

  // A coiled rope by the chest, and the keeper's spare wick tin beside it.
  ctx.strokeStyle = '#8a7350';
  ctx.lineWidth = 5;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(330, 622 - i * 3, 26 - i * 5, 9 - i * 2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#6d5a34';
  ctx.fillRect(372, 606, 26, 22);
  ctx.fillStyle = '#c8a24a';
  ctx.fillRect(376, 600, 18, 6);
}

function paintOilCanSpot(ctx, state) {
  // The oil can waits on a crate at the bottom right, until Elias takes it.
  if (state.oilCanTaken) return;
  ctx.fillStyle = '#4a2f1a';
  ctx.fillRect(1062, 586, 110, 54);
  ctx.strokeStyle = '#2a1a0e';
  ctx.lineWidth = 2;
  ctx.strokeRect(1062, 586, 110, 54);
  drawOilCan(ctx, 1100, 560);
}

/** The oil can, drawn small wherever it is needed (scene, inventory, dialogue). */
export function drawOilCan(ctx, cx, cy) {
  ctx.fillStyle = '#b08a3e';
  ctx.fillRect(cx - 16, cy - 14, 32, 30);
  ctx.beginPath();
  ctx.moveTo(cx + 16, cy - 8);
  ctx.lineTo(cx + 34, cy - 22);
  ctx.lineTo(cx + 38, cy - 14);
  ctx.lineTo(cx + 16, cy + 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6a2f';
  ctx.fillRect(cx - 20, cy - 18, 10, 10);
  ctx.beginPath();
  ctx.arc(cx, cy - 16, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c86a';
  ctx.fillRect(cx - 12, cy - 10, 6, 22);
}

/** The brass key, drawn small wherever it is needed. */
export function drawBrassKey(ctx, cx, cy) {
  ctx.strokeStyle = '#e8c86a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx - 12, cy, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 4, cy);
  ctx.lineTo(cx + 18, cy);
  ctx.moveTo(cx + 12, cy);
  ctx.lineTo(cx + 12, cy + 8);
  ctx.moveTo(cx + 18, cy);
  ctx.lineTo(cx + 18, cy + 8);
  ctx.stroke();
}

/** The prism lens, drawn small wherever it is needed. */
export function drawPrismLens(ctx, cx, cy) {
  ctx.fillStyle = 'rgba(190,220,255,0.95)';
  ctx.beginPath();
  ctx.moveTo(cx, cy - 14);
  ctx.lineTo(cx + 13, cy);
  ctx.lineTo(cx, cy + 14);
  ctx.lineTo(cx - 13, cy);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c8a24a';
  ctx.lineWidth = 2;
  ctx.stroke();
}

/** Paint the whole room for the current puzzle state. */
export function paintLampRoom(ctx, state, timeMs) {
  paintWall(ctx, state.dawn);
  paintWindow(ctx, state, timeMs);
  paintFloor(ctx);
  paintLamp(ctx, state, timeMs);
  paintLectern(ctx, state);
  paintChest(ctx, state);
  paintOilCanSpot(ctx, state);
}
