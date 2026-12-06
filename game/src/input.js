// input.js — mouse and keyboard: hover tells you what answers back, a click
// walks Wren there and uses it, keys move her too. The cursor is a label, not
// an arrow: it always says what a click would do.
import { HOTSPOTS, VIEW, WALK } from './config.js';
import { advanceDialogue } from './dialogue.js';
import { activateHotspot, useItemOn } from './puzzle.js';

// Convert a pointer event to canvas coordinates (the canvas is scaled to fit).
export function toCanvas(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

export function hotspotAt(x, y) {
  for (const h of HOTSPOTS) {
    if (x >= h.rect.x && x <= h.rect.x + h.rect.w && y >= h.rect.y && y <= h.rect.y + h.rect.h) {
      return h;
    }
  }
  return null;
}

export function inRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

// The inventory strip lives at the bottom of the screen; each item owns a slot.
export const STRIP = { x: 0, y: 668, w: VIEW.width, h: 52 };
export function itemSlot(index) {
  return { x: 120 + index * 150, y: 674, w: 140, h: 40 };
}

export function itemAt(state, x, y) {
  if (!inRect(x, y, STRIP)) return null;
  for (let i = 0; i < state.inventory.length; i++) {
    if (inRect(x, y, itemSlot(i))) return state.inventory[i];
  }
  return null;
}

// What the cursor should say at this point: a verb and a label.
export function cursorFor(state, x, y) {
  if (state.won && state.dialogue) return { verb: '…', label: '' };
  const item = itemAt(state, x, y);
  if (item) return { verb: 'Take', label: itemName(item) };
  const hotspot = hotspotAt(x, y);
  if (hotspot) {
    if (state.selectedItem) return { verb: 'Use', label: `${itemName(state.selectedItem)} on ${hotspot.label}` };
    return { verb: hotspot.verb, label: hotspot.label };
  }
  if (state.place === 'balcony') return { verb: 'Down', label: 'Climb down' };
  if (y >= WALK.groundTop && y <= WALK.groundBottom + 20) return { verb: 'Walk', label: '' };
  return { verb: 'Look', label: '' };
}

function itemName(id) {
  return { oil: 'Lamp oil', matches: 'Matches', key: 'Brass key' }[id] ?? id;
}

// A click: dialogue first, then inventory, then a hotspot, then walking.
export function handleClick(state, x, y, sound) {
  sound.unlock();
  if (state.dialogue) {
    advanceDialogue(state);
    return;
  }
  const item = itemAt(state, x, y);
  if (item) {
    state.selectedItem = state.selectedItem === item ? null : item;
    sound.click();
    return;
  }
  const hotspot = hotspotAt(x, y);
  if (hotspot) {
    walkToHotspot(state, hotspot, sound);
    return;
  }
  if (state.place === 'balcony') return; // nowhere to walk up here
  if (y < WALK.groundTop) y = WALK.groundTop + 10;
  if (y > WALK.groundBottom) y = WALK.groundBottom;
  state.walkTarget = { x: Math.max(WALK.minX, Math.min(WALK.maxX, x)), y };
  state.selectedItem = null;
  sound.click();
}

function walkToHotspot(state, hotspot, sound) {
  const target = hotspot.stand;
  const arrive = () => {
    if (state.selectedItem) {
      const item = state.selectedItem;
      state.selectedItem = null;
      useItemOn(state, item, hotspot, sound);
    } else {
      activateHotspot(state, hotspot, sound);
    }
  };
  // On the balcony Wren is already beside the lamp and the stair: act at once.
  if (state.place === 'balcony') {
    arrive();
    return;
  }
  // Wren walks to the hotspot's standing spot, then the action happens.
  state.walkTarget = { x: target.x, y: target.y, onArrive: arrive };
  sound.click();
}

// Arrow keys and WASD walk Wren; Enter uses the nearest hotspot, Space advances
// dialogue, M mutes, R restarts after winning.
export function handleKey(state, key, sound) {
  const k = key.toLowerCase();
  if (k === 'm') {
    state.muted = !state.muted;
    sound.setMuted(state.muted);
    return;
  }
  if (state.dialogue && (k === ' ' || k === 'enter')) {
    advanceDialogue(state);
    return;
  }
  if (k === 'r' && state.won) {
    window.location.reload();
    return;
  }
  const step = 26;
  const w = state.wren;
  if (k === 'arrowleft' || k === 'a') {
    w.x = Math.max(WALK.minX, w.x - step);
    w.face = -1;
    w.bob += 1.2;
    state.stepsTaken += 1;
    sound.step();
  } else if (k === 'arrowright' || k === 'd') {
    w.x = Math.min(WALK.maxX, w.x + step);
    w.face = 1;
    w.bob += 1.2;
    state.stepsTaken += 1;
    sound.step();
  } else if (k === 'arrowup' || k === 'w') {
    w.y = Math.max(WALK.groundTop, w.y - 14);
  } else if (k === 'arrowdown' || k === 's') {
    w.y = Math.min(WALK.groundBottom, w.y + 14);
  } else if (k === 'enter' || k === 'e') {
    let nearest = null;
    let best = Infinity;
    for (const h of HOTSPOTS) {
      const d = Math.abs(h.stand.x - w.x) + Math.abs(h.stand.y - w.y);
      if (d < best) { best = d; nearest = h; }
    }
    if (nearest && best < 260) walkToHotspot(state, nearest, sound);
  }
}

// Each frame: move Wren toward her walk target, one step at a time.
export function updateWalking(state, dt, sound) {
  const w = state.wren;
  const target = state.walkTarget;
  if (!target) {
    w.walking = false;
    return;
  }
  const dx = target.x - w.x;
  const dy = target.y - w.y;
  const dist = Math.hypot(dx, dy);
  const step = WALK.speed * dt;
  if (dist <= step + 2) {
    w.x = target.x;
    w.y = target.y;
    w.walking = false;
    state.walkTarget = null;
    if (target.onArrive) target.onArrive();
    return;
  }
  w.walking = true;
  w.face = dx >= 0 ? 1 : -1;
  w.bob += dt * 9;
  w.x += (dx / dist) * step;
  w.y += (dy / dist) * step;
  if (Math.random() < dt * 6) sound.step();
}
