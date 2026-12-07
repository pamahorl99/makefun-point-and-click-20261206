// Elias talks, and he remembers. Every line is keyed to a moment in the story, and
// the lines he gives when you examine things change once he has seen you do them.

// --- The script: every line Elias can say, by moment. ---
export const LINES = {
  intro: 'Evening, friend. Storm\'s coming up the bay, and my lamp\'s gone dark. A ship is out there — the Marrow Maid — and she steers by my light. Help an old keeper?',
  takeOilCan: 'That\'s the oil can. Good hands. The lamp\'s mechanism has run dry as a bone — pour it in slow, and she\'ll turn again.',
  oilLamp: 'There she goes... hear that? The gears remember how to turn. Forty years I\'ve kept this light, and she still sings when she\'s oiled.',
  oilLampAgain: 'She\'s oiled and turning smooth. The lamp needs her lens now — and the lens is locked away in that brass chest.',
  logbookStuck: 'The logbook drawer? It\'s stuck fast. Storm swelled the wood. Give it a good pull — I keep my spare key in there, if memory serves.',
  logbookKey: 'Ha! There it is — the brass key, right where I left it in \'79. That key opens the chest by the door. The lens is inside, wrapped in sailcloth.',
  logbookAfter: 'The logbook says the Marrow Maid is due past the point at midnight. Every page in there is a ship I brought home.',
  logbookDawn: 'The logbook\'s last line is already written: "Maid safe in harbour, light burning, dawn over the bay." I\'ll sign it when she docks.',
  chestLocked: 'Locked tight. The brass key from the logbook drawer fits that padlock — I had it made in the town, one key, one chest.',
  chestOpen: 'Open her up... there she is. The prism lens, ground by my own father\'s hand. Careful with it — it\'s the heart of the whole light.',
  takeLens: 'Easy now. A lens like that only gets made once. Fit her into the lamp, and we\'ll have a light worth steering by.',
  fitLens: 'She seats true. Look at her catch what little light there is... One thing left, friend. Light the lamp.',
  lampLit: 'There she burns! Oh, she burns bright! Look at the bay — dawn breaking, and the Marrow Maid turning safe for harbour. You did that.',
  windowStorm: 'Rain like nails on the glass. The Marrow Maid is out there somewhere, blind in it. She needs my light, and my light needs us.',
  windowDawn: 'Look at that sky turning gold. The storm\'s spent, and the Maid is coming home. Mornings like this are why I keep the light.',
  lampDark: 'Dark as a cellar, and the night coming on. She needs oil, then her lens, then a flame. In that order, mind — she\'s particular.',
  lampOiledNoLens: 'Oiled and turning, but a lamp with no lens is a candle in a jar. The lens is in the chest — the key is in the logbook drawer.',
  eliasIdle: 'Forty years in this tower, and every storm still sounds like the first. Ask me about the lamp, the logbook, or that chest.',
  eliasAfterOil: 'You\'ve a keeper\'s hands, I can tell. The drawer in the lectern — that\'s where the key hides.',
  eliasAfterKey: 'Key in hand, friend. The chest won\'t open itself, and the lens won\'t fit itself either.',
  eliasAfterLens: 'Lens in the lamp, and only the lighting left. Strike it, and let\'s bring her home.',
  chestAfterOpen: 'Empty now, save for sailcloth and the smell of brass polish. The lens is where it belongs — in the lamp.',
  oilCanGone: 'The oil can\'s in your care now. Pour it into the lamp\'s mechanism, up by the great glass.',
  ending: 'The Last Light of Marrow Bay burns again. The Marrow Maid is safe in harbour, and Elias pours two cups of tea — one for the keeper, one for the friend who lit his lamp.',
};

export const DIALOGUE_BOX = { x: 300, y: 556, w: 680, h: 84 };

/** A fresh dialogue state: nothing said yet, nothing typed. */
export function createDialogue() {
  return { speaker: 'Elias', fullText: '', shown: 0, active: false, done: false };
}

/** Start a line: the typewriter begins at the first letter. */
export function sayLine(dialogue, key) {
  dialogue.fullText = LINES[key] ?? LINES.eliasIdle;
  dialogue.shown = 0;
  dialogue.active = true;
  dialogue.done = false;
}

/** Advance the typewriter by dt seconds; returns true when the line finishes. */
export function updateDialogue(dialogue, dt) {
  if (!dialogue.active || dialogue.done) return dialogue.done;
  dialogue.shown += dt * 55;
  if (dialogue.shown >= dialogue.fullText.length) {
    dialogue.shown = dialogue.fullText.length;
    dialogue.done = true;
  }
  return dialogue.done;
}

/** Finish the line at once (a click while it types). */
export function finishLine(dialogue) {
  dialogue.shown = dialogue.fullText.length;
  dialogue.done = true;
}

/** Hide the dialogue box. */
export function clearDialogue(dialogue) {
  dialogue.active = false;
  dialogue.fullText = '';
  dialogue.shown = 0;
  dialogue.done = false;
}

/** The text visible right now, mid-typewriter. */
export function visibleText(dialogue) {
  return dialogue.fullText.slice(0, Math.floor(dialogue.shown));
}

/**
 * What Elias says when you click him: he remembers where the story stands.
 * This is the NPC memory — the same click, a different answer after each deed.
 */
export function eliasTalkLine(state) {
  if (state.lampLit) return 'lampLit';
  if (state.lensFitted) return 'eliasAfterLens';
  if (state.lensTaken) return 'eliasAfterLens';
  if (state.chestOpen) return 'takeLens';
  if (state.hasKey) return 'eliasAfterKey';
  if (state.lampOiled) return 'eliasAfterOil';
  return 'eliasIdle';
}

/** What Elias says when you examine the lamp: it changes as the lamp is fixed. */
export function lampExamineLine(state) {
  if (state.lampLit) return 'lampLit';
  if (state.lensFitted) return 'fitLens';
  if (state.lampOiled) return 'lampOiledNoLens';
  return 'lampDark';
}

/** What Elias says when you examine the storm window. */
export function windowExamineLine(state) {
  return state.lampLit ? 'windowDawn' : 'windowStorm';
}

/** Draw the dialogue box with the speaker's name and the typed-out line. */
export function drawDialogue(ctx, dialogue) {
  if (!dialogue.active) return;
  const box = DIALOGUE_BOX;
  ctx.save();
  ctx.fillStyle = 'rgba(10,8,6,0.92)';
  ctx.fillRect(box.x, box.y, box.w, box.h);
  ctx.strokeStyle = '#c8a24a';
  ctx.lineWidth = 2;
  ctx.strokeRect(box.x, box.y, box.w, box.h);
  ctx.fillStyle = '#ffe6a0';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(dialogue.speaker, box.x + 16, box.y + 22);
  ctx.fillStyle = '#f2ead8';
  ctx.font = '16px Georgia, serif';
  wrapText(ctx, visibleText(dialogue), box.x + 16, box.y + 46, box.w - 32, 21);
  if (dialogue.done) {
    ctx.fillStyle = '#c8a24a';
    ctx.font = '13px Georgia, serif';
    ctx.fillText('click to continue', box.x + box.w - 118, box.y + box.h - 10);
  }
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (let i = 0; i < words.length; i += 1) {
    const test = line === '' ? words[i] : `${line} ${words[i]}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      ctx.fillText(line, x, cy);
      line = words[i];
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line !== '') ctx.fillText(line, x, cy);
}
