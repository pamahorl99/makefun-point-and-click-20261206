// The screenshot scenes behind ?shot=start|mid|dialogue|end. Each one sets the real
// game state to a moment a player can reach — no staged art, no fake pixels —
// then the main loop paints it. The same shot name always gives the same frame:
// rain and lamp flicker use a fixed clock, and Elias stands where the scene puts him.

import { createPuzzleState, STEP_FIT_LENS, STEP_LIGHT_LAMP, STEP_OIL_LAMP, STEP_UNLOCK_CHEST } from './puzzles.js';
import { sayLine, finishLine } from './dialogue.js';
import { takeItem } from './inventory.js';
import { ITEM_KEY, ITEM_LENS, ITEM_OILCAN } from './inventory.js';

/** The fixed clock every screenshot paints with, so rain never moves between runs. */
export const SHOT_TIME_MS = 4200;

/**
 * Set the game to the named scene (start, mid, dialogue or end; anything else is
 * start) and return the shot's fixed time. `game` carries the live state objects
 * main.js owns: state, inventory, dialogue and elias.
 */
export function stageShot(name, game) {
  const { state, inventory, dialogue, elias } = game;
  // Start from a fresh puzzle every time, so shots never leak into each other.
  Object.assign(state, createPuzzleState());
  inventory.items = [];
  inventory.selected = null;

  if (name === 'mid') {
    state.oilCanTaken = true;
    state.lampOiled = true;
    state.drawerOpen = true;
    state.hasKey = true;
    state.chestOpen = true;
    state.lensTaken = true;
    state.step = STEP_FIT_LENS;
    takeItem(inventory, ITEM_OILCAN);
    takeItem(inventory, ITEM_KEY);
    takeItem(inventory, ITEM_LENS);
    elias.x = 1020;
    elias.targetX = 1020;
    elias.facing = -1; // clear of the dialogue box, looking back at the lamp
    sayLine(dialogue, 'takeLens');
  } else if (name === 'dialogue') {
    state.oilCanTaken = true;
    state.lampOiled = true;
    state.step = STEP_OIL_LAMP;
    takeItem(inventory, ITEM_OILCAN);
    elias.x = 1010;
    elias.targetX = 1010;
    elias.facing = -1; // clear of the dialogue box, looking back at the lamp
    sayLine(dialogue, 'oilLamp');
  } else if (name === 'end') {
    state.oilCanTaken = true;
    state.lampOiled = true;
    state.drawerOpen = true;
    state.hasKey = true;
    state.chestOpen = true;
    state.lensTaken = true;
    state.lensFitted = true;
    state.lampLit = true;
    state.dawn = 1;
    state.step = 7;
    state.finished = true;
    takeItem(inventory, ITEM_OILCAN);
    takeItem(inventory, ITEM_KEY);
    elias.x = 1080;
    elias.targetX = 1080;
    elias.facing = -1; // clear of the ending card, watching the dawn
    sayLine(dialogue, 'lampLit');
  } else {
    // start: the cover. Oil can taken, lamp oiled, drawer forced, key in hand —
    // the room, the keeper, a line of dialogue and two objects in the strip.
    state.oilCanTaken = true;
    state.lampOiled = true;
    state.drawerOpen = true;
    state.hasKey = true;
    state.step = STEP_UNLOCK_CHEST;
    takeItem(inventory, ITEM_OILCAN);
    takeItem(inventory, ITEM_KEY);
    elias.x = 1050;
    elias.targetX = 1050;
    elias.facing = -1; // clear of the dialogue box, looking back at the room
    sayLine(dialogue, 'logbookKey');
  }
  elias.walking = false;
  finishLine(dialogue);
  return SHOT_TIME_MS;
}
