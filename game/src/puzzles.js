// The puzzle chain of Marrow Bay: seven steps, each solved from the story, never
// by combining everything with everything. The state machine knows what Elias has
// done and what the next honest step is.

import { ITEM_KEY, ITEM_LENS, ITEM_OILCAN } from './inventory.js';

export const STEP_TAKE_OIL = 0;
export const STEP_OIL_LAMP = 1;
export const STEP_OPEN_DRAWER = 2;
export const STEP_UNLOCK_CHEST = 3;
export const STEP_TAKE_LENS = 4;
export const STEP_FIT_LENS = 5;
export const STEP_LIGHT_LAMP = 6;
export const STEP_DONE = 7;

/** A fresh puzzle: nothing done, dawn still hours away. */
export function createPuzzleState() {
  return {
    step: STEP_TAKE_OIL,
    oilCanTaken: false,
    lampOiled: false,
    drawerOpen: false,
    hasKey: false,
    chestOpen: false,
    lensTaken: false,
    lensFitted: false,
    lampLit: false,
    dawn: 0,
    finished: false,
  };
}

/**
 * Resolve a click on a hotspot once Elias has walked up to it.
 * Returns { line, sfx, advance } — the dialogue key to say, the sound to play,
 * and whether the story moves a step forward. `selectedItem` is the inventory
 * item held in hand, or null.
 */
export function resolveHotspot(state, hotspotId, selectedItem) {
  switch (hotspotId) {
    case 'oilcan':
      if (state.oilCanTaken) return { line: 'oilCanGone', sfx: 'talk', advance: false };
      state.oilCanTaken = true;
      state.step = STEP_OIL_LAMP;
      return { line: 'takeOilCan', sfx: 'take', advance: true, give: ITEM_OILCAN };

    case 'lamp': {
      if (state.lampLit) return { line: 'lampLit', sfx: 'talk', advance: false };
      if (selectedItem === ITEM_OILCAN || (state.oilCanTaken && state.step === STEP_OIL_LAMP)) {
        state.lampOiled = true;
        state.step = STEP_OPEN_DRAWER;
        return { line: 'oilLamp', sfx: 'oil', advance: true, use: ITEM_OILCAN };
      }
      if (selectedItem === ITEM_LENS || (state.lensTaken && state.step === STEP_FIT_LENS)) {
        state.lensFitted = true;
        state.step = STEP_LIGHT_LAMP;
        return { line: 'fitLens', sfx: 'fit', advance: true, use: ITEM_LENS };
      }
      if (state.step === STEP_LIGHT_LAMP) {
        state.lampLit = true;
        state.dawn = 1;
        state.step = STEP_DONE;
        state.finished = true;
        return { line: 'lampLit', sfx: 'light', advance: true };
      }
      if (state.lampOiled) return { line: 'lampOiledNoLens', sfx: 'talk', advance: false };
      return { line: 'lampDark', sfx: 'talk', advance: false };
    }

    case 'logbook': {
      if (state.drawerOpen) {
        // Elias re-reads his own book differently once the light is burning.
        return { line: state.lampLit ? 'logbookDawn' : 'logbookAfter', sfx: 'talk', advance: false };
      }
      if (state.step >= STEP_OPEN_DRAWER) {
        state.drawerOpen = true;
        state.hasKey = true;
        state.step = STEP_UNLOCK_CHEST;
        return { line: 'logbookKey', sfx: 'key', advance: true, give: ITEM_KEY };
      }
      return { line: 'logbookStuck', sfx: 'talk', advance: false };
    }

    case 'chest': {
      if (state.chestOpen) {
        if (state.lensTaken) return { line: 'chestAfterOpen', sfx: 'talk', advance: false };
        state.lensTaken = true;
        state.step = STEP_FIT_LENS;
        return { line: 'takeLens', sfx: 'take', advance: true, give: ITEM_LENS };
      }
      if (selectedItem === ITEM_KEY || (state.hasKey && state.step === STEP_UNLOCK_CHEST)) {
        state.chestOpen = true;
        state.step = STEP_TAKE_LENS;
        return { line: 'chestOpen', sfx: 'unlock', advance: true, use: ITEM_KEY };
      }
      return { line: 'chestLocked', sfx: 'locked', advance: false };
    }

    case 'window':
      return { line: state.lampLit ? 'windowDawn' : 'windowStorm', sfx: 'talk', advance: false };

    case 'elias':
      return { line: null, sfx: 'talk', advance: false, talk: true };

    default:
      return { line: null, sfx: 'talk', advance: false };
  }
}

/** The hint the inventory strip shows for the step Elias is on. */
export function stepHint(state) {
  switch (state.step) {
    case STEP_TAKE_OIL: return 'Take the oil can by the crate.';
    case STEP_OIL_LAMP: return 'Oil the great lamp\'s mechanism.';
    case STEP_OPEN_DRAWER: return 'The logbook drawer sticks — pull it open.';
    case STEP_UNLOCK_CHEST: return 'Unlock the brass chest with the key.';
    case STEP_TAKE_LENS: return 'Take the prism lens from the chest.';
    case STEP_FIT_LENS: return 'Fit the lens into the great lamp.';
    case STEP_LIGHT_LAMP: return 'Light the lamp — the ship is waiting.';
    default: return 'The Marrow Maid is safe. Dawn over the bay.';
  }
}
