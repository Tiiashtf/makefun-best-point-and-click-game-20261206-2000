// state.js — the whole game state in one small object: where Wren is, what she
// carries, what she has done, and what is being said. Nothing else keeps score.
import { ITEMS } from './config.js';

export function freshState() {
  return {
    // Wren's feet position and walk target (null when standing still).
    wren: { x: 640, y: 620, face: -1, walking: false, bob: 0 },
    walkTarget: null,
    // Where Wren is: 'ground' or 'balcony' (the lamp-room balcony, up the stair).
    place: 'ground',
    // What Wren carries, in strip order. She starts with oil and matches.
    inventory: [ITEMS.oil.id, ITEMS.matches.id],
    selectedItem: null,
    // Story flags. Bram's dialogue reads these, so he remembers what you did.
    flags: {
      metBram: false,
      foundKey: false,
      doorOpen: false,
      lampOiled: false,
      lampLit: false,
      readBoard: false,
      lookedScope: false,
    },
    // Dialogue currently on screen: { speaker, text, queue } or null.
    dialogue: null,
    // Small floating caption ("Wren climbs the winding stair…").
    caption: null,
    captionUntil: 0,
    // Win state, and the clock for the end screen.
    won: false,
    wonAt: 0,
    startTime: performance.now(),
    stepsTaken: 0,
    // Hovered hotspot id, for the cursor and the highlight.
    hover: null,
    // Mouse position in canvas coordinates.
    mouse: { x: 0, y: 0 },
    // Music on/off.
    muted: false,
    // Seconds since the game began (drives waves, stars, the beam).
    time: 0,
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function elapsedSeconds(state) {
  return Math.max(0, Math.floor((performance.now() - state.startTime) / 1000));
}
