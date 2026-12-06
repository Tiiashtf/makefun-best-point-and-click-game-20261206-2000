// puzzle.js — the story puzzle: what happens when Wren reaches a hotspot, and
// what happens when she uses an inventory item on one. Every step follows from
// the story, never from combining everything with everything.
import { bramLines, narrate, say, winLines } from './dialogue.js';
import { giveItem, hasItem } from './state.js';

// Wren arrives at a hotspot: do the thing the hotspot is for.
export function activateHotspot(state, hotspot, sound) {
  const f = state.flags;
  switch (hotspot.id) {
    case 'bram': {
      sound.talk();
      // Pick Bram's lines before marking the meeting: his greeting depends on
      // whether Wren has met him before.
      const lines = bramLines(state);
      f.metBram = true;
      say(state, lines);
      return;
    }
    case 'flowerpot': {
      if (!f.foundKey) {
        f.foundKey = true;
        giveItem(state, 'key');
        sound.pickup();
        narrate(state, 'Under the marigolds — the brass gull key! Bram hides things where only a keeper looks.');
      } else {
        narrate(state, 'Just marigolds now. The key is already in my pocket, safe and warm.');
      }
      return;
    }
    case 'door': {
      if (f.doorOpen) {
        // Climb up to the lamp room, or come back down.
        if (state.place === 'ground') climbUp(state, sound);
        else climbDown(state, sound);
      } else if (hasItem(state, 'key')) {
        f.doorOpen = true;
        sound.creak();
        narrate(state, 'The gull key turns with a click, and the iron door swings open. The winding stair waits.');
      } else {
        sound.wrong();
        narrate(state, 'Locked tight. The keyhole is shaped like a gull — Bram must have hidden the key nearby.');
      }
      return;
    }
    case 'lamp': {
      if (state.place === 'ground') {
        if (!f.doorOpen) {
          narrate(state, 'The great lamp, cold and dark. I can’t reach her from down here — the stair door is locked.');
        } else {
          climbUp(state, sound);
        }
        return;
      }
      // On the balcony, beside the lamp.
      if (f.lampLit) {
        narrate(state, 'She burns bright and steady. The ships will see her for twenty miles.');
      } else if (!f.lampOiled) {
        narrate(state, 'The lamp is dry as a bone. She needs oil before any match will matter.');
      } else {
        narrate(state, 'Oiled and waiting. One match, and she’ll burn again.');
      }
      return;
    }
    case 'telescope': {
      f.lookedScope = true;
      sound.click();
      narrate(state, 'Through the brass, the sea road is only grey… but wait — a ship’s light, far out, turning toward us.');
      return;
    }
    case 'noticeboard': {
      f.readBoard = true;
      sound.click();
      narrate(state, '“LOST: one lighthouse cat, answers to Mackerel. REWARD: a warm supper.” …The cat is asleep on the step.');
      return;
    }
    case 'cottage': {
      sound.click();
      narrate(state, 'The keeper’s cottage. Smoke curls from the chimney — someone kept the kettle on for later.');
      return;
    }
    default:
      return;
  }
}

// Use the selected inventory item on a hotspot.
export function useItemOn(state, itemId, hotspot, sound) {
  const f = state.flags;
  if (hotspot.id === 'door' && itemId === 'key' && !f.doorOpen) {
    activateHotspot(state, hotspot, sound);
    return;
  }
  if (hotspot.id === 'lamp' && state.place === 'balcony') {
    if (itemId === 'oil' && !f.lampOiled) {
      f.lampOiled = true;
      sound.pour();
      narrate(state, 'Oil glugs into the lamp’s belly. She’s ready now — she only needs a flame.');
      return;
    }
    if (itemId === 'matches' && f.lampOiled && !f.lampLit) {
      f.lampLit = true;
      state.won = true;
      state.wonAt = performance.now();
      sound.strike();
      sound.win();
      say(state, winLines());
      return;
    }
    if (itemId === 'matches' && !f.lampOiled) {
      sound.wrong();
      narrate(state, 'A match alone won’t light a dry lamp. She needs oil first.');
      return;
    }
    if (itemId === 'oil' && f.lampOiled) {
      narrate(state, 'She’s full already. No sense drowning her.');
      return;
    }
  }
  if (hotspot.id === 'lamp' && state.place === 'ground') {
    sound.wrong();
    narrate(state, 'I can’t reach the lamp from down here — the stair door first.');
    return;
  }
  sound.wrong();
  narrate(state, 'That won’t work here. Bram always says: the right tool, the right moment.');
}

function climbUp(state, sound) {
  state.place = 'balcony';
  state.wren.x = 1000;
  state.wren.y = 168;
  state.walkTarget = null;
  state.wren.walking = false;
  showCaption(state, 'Wren climbs the winding stair…');
  sound.creak();
}

function climbDown(state, sound) {
  state.place = 'ground';
  state.wren.x = 992;
  state.wren.y = 606;
  state.walkTarget = null;
  state.wren.walking = false;
  showCaption(state, 'Wren comes back down the winding stair.');
  sound.creak();
}

export function showCaption(state, text) {
  state.caption = text;
  state.captionUntil = performance.now() + 2600;
}
