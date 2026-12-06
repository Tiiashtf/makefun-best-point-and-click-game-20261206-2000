// shots.js — screenshot presets: ?shot=cover|talk|puzzle|lit puts the game into
// one of its best moments so its maker can photograph it. Each preset is a real
// state of the same code the player plays — nothing is drawn only for a photo.
import { bramLines, say } from './dialogue.js';
import { giveItem } from './state.js';

const PRESETS = {
  // The cover: the whole painted scene, Wren mid-walk, Bram talking, two
  // objects in the inventory strip.
  cover(state) {
    state.wren.x = 700;
    state.wren.y = 566;
    state.wren.face = -1;
    state.wren.walking = true;
    state.wren.bob = 1.2;
    state.mouse = { x: 316, y: 520 };
    say(state, bramLines(state));
  },
  // Talking to Bram after the key is found: three objects in the strip now.
  talk(state) {
    state.flags.metBram = true;
    state.flags.foundKey = true;
    giveItem(state, 'key');
    state.wren.x = 420;
    state.wren.y = 566;
    state.wren.face = -1;
    state.mouse = { x: 316, y: 520 };
    say(state, bramLines(state));
  },
  // The puzzle mid-solve: the door stands open, Wren at the stair, lamp unlit.
  puzzle(state) {
    state.flags.metBram = true;
    state.flags.foundKey = true;
    state.flags.doorOpen = true;
    giveItem(state, 'key');
    state.wren.x = 880;
    state.wren.y = 566;
    state.wren.face = 1;
    state.selectedItem = 'oil';
    state.mouse = { x: 1000, y: 112 };
    say(state, [{ speaker: 'Wren', text: 'The stair is open. Oil first, then a match — and the light comes home.' }]);
  },
  // The win: the lamp burns, the beam sweeps the sea, the banner is up.
  lit(state) {
    state.flags.metBram = true;
    state.flags.foundKey = true;
    state.flags.doorOpen = true;
    state.flags.lampOiled = true;
    state.flags.lampLit = true;
    giveItem(state, 'key');
    state.place = 'balcony';
    state.wren.x = 1000;
    state.wren.y = 168;
    state.wren.face = -1;
    state.won = true;
    state.mouse = { x: 1000, y: 112 };
    say(state, [{ speaker: 'Old Bram', text: 'There she burns! Forty years I kept that light, and tonight you kept it, Wren.' }]);
  },
};

export function applyShot(state, name) {
  const preset = PRESETS[name];
  if (!preset) return false;
  preset(state);
  return true;
}

export function shotNames() {
  return Object.keys(PRESETS);
}
