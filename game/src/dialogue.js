// dialogue.js — every line anyone says. Old Bram's words change with the story
// flags, so he remembers what Wren has already done. The narrator speaks in
// italics of her own thoughts.
import { WIN_TEXT } from './config.js';

// Bram greets Wren differently every time, by what she has already done.
export function bramLines(state) {
  const f = state.flags;
  if (f.lampLit) {
    return [
      { speaker: 'Old Bram', text: 'There she burns! Forty years I kept that light, and tonight you kept it, Wren.' },
      { speaker: 'Wren', text: 'We kept it, Bram. You taught me every step.' },
      { speaker: 'Old Bram', text: 'Then the light is yours now, apprentice. Mind the ships — and mind the cat.' },
    ];
  }
  if (f.lampOiled) {
    return [
      { speaker: 'Old Bram', text: 'The lamp is oiled and ready. One match, girl — strike it true!' },
    ];
  }
  if (f.doorOpen) {
    return [
      { speaker: 'Old Bram', text: 'The stair is open! Up you go — the lamp wants oil first, then a match.' },
      { speaker: 'Wren', text: 'Oil, then a match. I have both. Wish me luck, Bram.' },
    ];
  }
  if (f.foundKey) {
    return [
      { speaker: 'Old Bram', text: 'The gull key! You found it in the marigolds — I hid it there when you were small.' },
      { speaker: 'Wren', text: 'You hid the key in a flowerpot and never told me?' },
      { speaker: 'Old Bram', text: 'A keeper hides things where only a keeper looks. Now — the lamp-room door!' },
    ];
  }
  if (f.metBram) {
    return [
      { speaker: 'Old Bram', text: 'The lamp is still dark, Wren. The key to the stair is hidden somewhere close…' },
      { speaker: 'Wren', text: 'Somewhere close. The flowerpot? The notice board? I’ll look everywhere.' },
    ];
  }
  return [
    { speaker: 'Old Bram', text: 'Wren! The great lamp has gone dark, and the ships are out there sailing blind.' },
    { speaker: 'Wren', text: 'Dark? What happened to it?' },
    { speaker: 'Old Bram', text: 'The stair door is locked and I’ve hidden the key — somewhere in this garden, like always.' },
    { speaker: 'Old Bram', text: 'Find the key, climb the stair, and light her again. You carry oil and matches already.' },
  ];
}

// One line of narration, shown in the dialogue box under Wren's name.
export function narrate(state, text) {
  say(state, [{ speaker: 'Wren', text }]);
}

// Put a queue of lines on screen; the first shows at once.
export function say(state, lines) {
  if (!lines || lines.length === 0) return;
  state.dialogue = { speaker: lines[0].speaker, text: lines[0].text, queue: lines.slice(1) };
}

// Advance the dialogue: next queued line, or close the box when done.
// Returns true while a line is still showing.
export function advanceDialogue(state) {
  if (!state.dialogue) return false;
  if (state.dialogue.queue.length > 0) {
    const next = state.dialogue.queue.shift();
    state.dialogue.speaker = next.speaker;
    state.dialogue.text = next.text;
    return true;
  }
  state.dialogue = null;
  return false;
}

export function winLines() {
  return [
    { speaker: 'Old Bram', text: WIN_TEXT.line },
    { speaker: 'Wren', text: 'The light is back. Press R to play again, or just watch the ships come home.' },
  ];
}
