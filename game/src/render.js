// render.js — one frame of the game: the painted scene, the characters, the
// hover highlight, the dialogue box, the inventory strip and the cursor label.
// Nothing here changes state; it only draws what state already says.
import { HOTSPOTS, PALETTE as P, VIEW, WIN_TEXT } from './config.js';
import { drawBram, drawHotspotSparkles, drawItemIcon, drawWren, paintCottage, paintGround, paintLighthouse, paintProps, paintSea, paintSky } from './art.js';
import { cursorFor, itemSlot, STRIP } from './input.js';
import { elapsedSeconds } from './state.js';

export function renderFrame(ctx, state) {
  const time = state.time;
  paintSky(ctx, time, state.flags.lampLit);
  paintSea(ctx, time);
  paintGround(ctx);
  paintCottage(ctx, time);
  paintLighthouse(ctx, state, time);
  paintProps(ctx, state, time);
  drawBram(ctx, time);
  drawHotspotSparkles(ctx, visibleHotspots(state), time, state.hover);
  drawWren(ctx, state.wren, state.place);
  drawTitle(ctx, state);
  drawCaption(ctx, state);
  drawDialogue(ctx, state);
  drawInventoryStrip(ctx, state);
  drawWinBanner(ctx, state);
  drawCursor(ctx, state);
  drawMuteButton(ctx, state);
}

function visibleHotspots(state) {
  // On the balcony only the lamp and the door answer; the garden is far below.
  return state.place === 'balcony' ? HOTSPOTS.filter((h) => h.id === 'lamp' || h.id === 'door') : HOTSPOTS;
}

function drawTitle(ctx, state) {
  if (state.time > 6 || state.flags.metBram) return;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(20,16,28,0.55)';
  ctx.fillRect(340, 24, 600, 84);
  ctx.strokeStyle = P.uiEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(340, 24, 600, 84);
  ctx.fillStyle = P.parchment;
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('WREN & THE LAST LIGHT', 640, 60);
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillStyle = P.accent;
  ctx.fillText('a point-and-click tale — click to walk, click things to use them', 640, 88);
  ctx.restore();
}

function drawCaption(ctx, state) {
  if (!state.caption || performance.now() > state.captionUntil) return;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'italic 17px Georgia, serif';
  const w = ctx.measureText(state.caption).width + 36;
  ctx.fillStyle = 'rgba(20,16,28,0.75)';
  ctx.fillRect(640 - w / 2, 128, w, 34);
  ctx.fillStyle = P.parchment;
  ctx.fillText(state.caption, 640, 151);
  ctx.restore();
}

function drawDialogue(ctx, state) {
  const d = state.dialogue;
  if (!d) return;
  const box = { x: 190, y: 548, w: 900, h: 100 };
  ctx.save();
  ctx.fillStyle = 'rgba(24,18,26,0.92)';
  ctx.fillRect(box.x, box.y, box.w, box.h);
  ctx.strokeStyle = P.uiEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(box.x, box.y, box.w, box.h);
  ctx.fillStyle = P.accent;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(d.speaker, box.x + 24, box.y + 26);
  ctx.fillStyle = P.parchment;
  ctx.font = '17px Georgia, serif';
  wrapText(ctx, d.text, box.x + 24, box.y + 52, box.w - 48, 24);
  ctx.fillStyle = 'rgba(247,236,210,0.65)';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('click to continue ▸', box.x + box.w - 18, box.y + box.h - 12);
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, yy);
}

function drawInventoryStrip(ctx, state) {
  ctx.save();
  ctx.fillStyle = P.uiBar;
  ctx.fillRect(STRIP.x, STRIP.y, STRIP.w, STRIP.h);
  ctx.strokeStyle = P.uiEdge;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, STRIP.y);
  ctx.lineTo(VIEW.width, STRIP.y);
  ctx.stroke();
  ctx.fillStyle = P.accent;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 20, STRIP.y + 33);
  state.inventory.forEach((id, i) => {
    const slot = itemSlot(i);
    const selected = state.selectedItem === id;
    ctx.fillStyle = selected ? 'rgba(255,207,110,0.25)' : 'rgba(247,236,210,0.08)';
    ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
    ctx.strokeStyle = selected ? P.accent : 'rgba(201,168,106,0.6)';
    ctx.lineWidth = selected ? 2 : 1;
    ctx.strokeRect(slot.x, slot.y, slot.w, slot.h);
    drawItemIcon(ctx, id, slot.x + 26, slot.y + slot.h / 2, 30);
    ctx.fillStyle = P.parchment;
    ctx.font = '14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(itemLabel(id), slot.x + 48, slot.y + 25);
  });
  // A hint line on the right, so a new player always knows the verbs.
  ctx.fillStyle = 'rgba(247,236,210,0.6)';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('click an item, then click where to use it  ·  M: sound  ·  R: restart', VIEW.width - 20, STRIP.y + 34);
  ctx.restore();
}

function itemLabel(id) {
  return { oil: 'Lamp oil', matches: 'Matches', key: 'Brass key' }[id] ?? id;
}

function drawWinBanner(ctx, state) {
  if (!state.won) return;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(20,16,28,0.6)';
  ctx.fillRect(0, 200, VIEW.width, 110);
  ctx.fillStyle = P.lampGlow;
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText(WIN_TEXT.title, 640, 252);
  ctx.fillStyle = P.parchment;
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText(`The lamp burns again — finished in ${elapsedSeconds(state)} seconds.`, 640, 288);
  ctx.restore();
}

function drawCursor(ctx, state) {
  const { x, y } = state.mouse;
  const c = cursorFor(state, x, y);
  ctx.save();
  // Hide the system cursor over the canvas; the label is the cursor.
  ctx.fillStyle = 'rgba(20,16,28,0.85)';
  ctx.strokeStyle = P.uiEdge;
  ctx.lineWidth = 1;
  const label = c.label ? `${c.verb}: ${c.label}` : c.verb;
  ctx.font = 'bold 14px Georgia, serif';
  const w = ctx.measureText(label).width + 22;
  const bx = Math.min(Math.max(x + 14, 8), VIEW.width - w - 8);
  const by = Math.min(y + 16, VIEW.height - 34);
  ctx.fillRect(bx, by, w, 26);
  ctx.strokeRect(bx, by, w, 26);
  ctx.fillStyle = P.accent;
  ctx.textAlign = 'left';
  ctx.fillText(label, bx + 11, by + 18);
  // A small pointer dot at the true mouse position.
  ctx.fillStyle = P.accent;
  ctx.beginPath();
  ctx.arc(x, y, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMuteButton(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,16,28,0.7)';
  ctx.fillRect(VIEW.width - 44, 12, 32, 32);
  ctx.strokeStyle = P.uiEdge;
  ctx.lineWidth = 1;
  ctx.strokeRect(VIEW.width - 44, 12, 32, 32);
  ctx.fillStyle = state.muted ? '#8a7a6a' : P.parchment;
  ctx.font = '16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.muted ? '✕' : '♪', VIEW.width - 28, 34);
  ctx.restore();
}
