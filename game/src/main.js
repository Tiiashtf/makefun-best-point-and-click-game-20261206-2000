// main.js — the bootstrap: build the state, wire the canvas to the mouse and
// keyboard, and run the frame loop. The game starts on the title moment and
// waits for its first click.
import { VIEW } from './config.js';
import { SoundEngine } from './audio.js';
import { applyShot } from './shots.js';
import { handleClick, handleKey, hotspotAt, toCanvas, updateWalking } from './input.js';
import { renderFrame } from './render.js';
import { freshState } from './state.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = freshState();
const sound = new SoundEngine();
const status = document.getElementById('status');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

// A screenshot preset (?shot=cover) sets the game to one of its best moments.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  applyShot(state, shot);
  // The cover and talk shots keep the title hidden: the dialogue says it all.
  state.time = 7;
}

// Mouse: move to hover, click to walk and use. The canvas hides the system
// cursor; render.js draws the label that says what a click would do.
canvas.addEventListener('mousemove', (event) => {
  const p = toCanvas(canvas, event);
  state.mouse = p;
  state.hover = hotspotAt(p.x, p.y)?.id ?? null;
});
canvas.addEventListener('mouseleave', () => {
  state.hover = null;
});
canvas.addEventListener('click', (event) => {
  const p = toCanvas(canvas, event);
  state.mouse = p;
  handleClick(state, p.x, p.y, sound);
  announce();
});
window.addEventListener('keydown', (event) => {
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(event.key)) event.preventDefault();
  handleKey(state, event.key, sound);
  announce();
});

function announce() {
  if (!status) return;
  if (state.dialogue) status.textContent = `${state.dialogue.speaker}: ${state.dialogue.text}`;
  else if (state.won) status.textContent = 'The light is back. The lamp burns again.';
  else status.textContent = 'Wren stands on the cliff by the lighthouse. Click to walk, click things to use them.';
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;
  updateWalking(state, dt, sound);
  renderFrame(ctx, state);
  requestAnimationFrame(frame);
}
announce();
requestAnimationFrame(frame);
