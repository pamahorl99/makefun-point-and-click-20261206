// Elias, the old keeper of Marrow Bay light: a tall silhouette in an oilskin coat,
// white beard, flat cap. He walks where you click, one unhurried step at a time.

export const ELIAS_WALK_SPEED = 170; // pixels per second
export const ELIAS_FLOOR_Y = 610; // where his boots meet the boards

/** A fresh Elias: standing mid-room, facing the lamp. */
export function createElias() {
  return {
    x: 640,
    y: ELIAS_FLOOR_Y,
    targetX: 640,
    facing: 1, // 1 faces right, -1 faces left
    walking: false,
    stepPhase: 0, // leg-swing phase while walking
    bob: 0, // vertical bob while walking
  };
}

/** Point Elias at a floor position; he walks there on the next frames. */
export function walkEliasTo(elias, x) {
  const clamped = Math.max(180, Math.min(1120, x));
  elias.targetX = clamped;
  if (Math.abs(clamped - elias.x) > 6) {
    elias.walking = true;
    elias.facing = clamped > elias.x ? 1 : -1;
  }
}

/** Advance the walk by dt seconds; returns true the moment he arrives. */
export function updateElias(elias, dt) {
  if (!elias.walking) return false;
  const dx = elias.targetX - elias.x;
  const step = ELIAS_WALK_SPEED * dt;
  if (Math.abs(dx) <= step) {
    elias.x = elias.targetX;
    elias.walking = false;
    elias.stepPhase = 0;
    elias.bob = 0;
    return true;
  }
  elias.x += Math.sign(dx) * step;
  elias.stepPhase += dt * 9;
  elias.bob = Math.abs(Math.sin(elias.stepPhase)) * 3;
  return false;
}

export function eliasHasArrived(elias) {
  return !elias.walking;
}

/** Draw Elias at his current position, legs swinging while he walks. */
export function drawElias(ctx, elias) {
  const x = elias.x;
  const y = elias.y - elias.bob;
  const f = elias.facing;
  const swing = elias.walking ? Math.sin(elias.stepPhase) * 10 : 0;
  ctx.save();
  ctx.translate(x, y);
  // Soft shadow on the boards.
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs: dark trousers, one forward, one back.
  ctx.strokeStyle = '#1e1a16';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -52);
  ctx.lineTo(-8 + swing, -2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(4, -52);
  ctx.lineTo(8 - swing, -2);
  ctx.stroke();
  // Oilskin coat, long and dark, warm at the edges from the lamp.
  ctx.fillStyle = '#2e3a2a';
  ctx.beginPath();
  ctx.moveTo(-16, -108);
  ctx.quadraticCurveTo(0, -116, 16, -108);
  ctx.lineTo(20, -52);
  ctx.lineTo(-20, -52);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c8a24a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -106);
  ctx.lineTo(0, -56);
  ctx.stroke();
  // Three brass coat buttons down his front.
  ctx.fillStyle = '#c8a24a';
  for (const by of [-94, -80, -66]) {
    ctx.beginPath();
    ctx.arc(0, by, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Arms: one hangs, the other rests on his chest when he is still.
  ctx.strokeStyle = '#2e3a2a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-14, -100);
  ctx.lineTo(-20 + swing * 0.4, -58);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(14, -100);
  ctx.lineTo(18 - swing * 0.4, -62);
  ctx.stroke();
  // Head and white beard.
  ctx.fillStyle = '#d9b48f';
  ctx.beginPath();
  ctx.arc(0, -122, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.moveTo(-11, -116);
  ctx.quadraticCurveTo(0, -96, 11, -116);
  ctx.quadraticCurveTo(6, -104, 0, -104);
  ctx.quadraticCurveTo(-6, -104, -11, -116);
  ctx.closePath();
  ctx.fill();
  // Nose and eye, turned to where he faces.
  ctx.fillStyle = '#d9b48f';
  ctx.beginPath();
  ctx.arc(4 * f, -122, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(5 * f, -126, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // Flat cap.
  ctx.fillStyle = '#3a2c1c';
  ctx.beginPath();
  ctx.arc(0, -130, 14, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-14, -132, 28, 4);
  ctx.fillRect(2 * f, -130, 12, 3);
  ctx.restore();
}
