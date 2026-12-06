// art.js — the painted scene, drawn entirely in code: the dusk sky, the sea, the
// lighthouse, the cottage, and the two characters, Wren and Old Bram. Nothing
// here loads an image; every shape is a canvas path.
import { PALETTE as P, VIEW } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function paintSky(ctx, time, lampLit) {
  const sky = ctx.createLinearGradient(0, 0, 0, 460);
  sky.addColorStop(0, P.skyTop);
  sky.addColorStop(0.55, P.skyMid);
  sky.addColorStop(1, lampLit ? '#c98a5a' : P.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, 470);
  // Stars, fading as the lamp comes back.
  ctx.fillStyle = lampLit ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 70; i++) {
    const sx = (i * 173 + 41) % VIEW.width;
    const sy = (i * 97 + 13) % 300;
    const tw = 0.5 + 0.5 * Math.sin(time * 1.5 + i);
    ctx.globalAlpha = 0.25 + 0.6 * tw;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
  // Low moon over the sea.
  ctx.fillStyle = '#f5ead0';
  ctx.beginPath();
  ctx.arc(1120, 120, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(245,234,208,0.25)';
  ctx.beginPath();
  ctx.arc(1120, 120, 48, 0, Math.PI * 2);
  ctx.fill();
}

export function paintSea(ctx, time) {
  const sea = ctx.createLinearGradient(0, 420, 0, 560);
  sea.addColorStop(0, P.seaLight);
  sea.addColorStop(1, P.seaDeep);
  ctx.fillStyle = sea;
  ctx.fillRect(0, 420, VIEW.width, 140);
  // Slow rolling wave lines.
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    ctx.beginPath();
    const y = 442 + row * 26;
    for (let x = 0; x <= VIEW.width; x += 16) {
      const yy = y + Math.sin(x / 90 + time * 0.9 + row * 1.7) * 4;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // A distant ship, sailing for the light.
  ctx.fillStyle = '#1d2733';
  ctx.fillRect(180, 396, 74, 10);
  ctx.fillRect(206, 372, 6, 26);
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(212, 374);
  ctx.lineTo(240, 396);
  ctx.lineTo(212, 396);
  ctx.closePath();
  ctx.fill();
}

export function paintGround(ctx) {
  // The cliff top: grass over dark rock, sloping down to the sea at the left.
  const g = ctx.createLinearGradient(0, 520, 0, VIEW.height);
  g.addColorStop(0, P.grassLight);
  g.addColorStop(0.25, P.grass);
  g.addColorStop(1, P.cliffDark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.quadraticCurveTo(320, 500, 640, 528);
  ctx.quadraticCurveTo(980, 552, VIEW.width, 540);
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.lineTo(0, VIEW.height);
  ctx.closePath();
  ctx.fill();
  // Cliff edge at the left, falling to the sea.
  ctx.fillStyle = P.cliff;
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.quadraticCurveTo(60, 560, 40, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  // Tufts of grass and a few brave flowers.
  ctx.strokeStyle = P.grassLight;
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const x = (i * 211 + 90) % 1240 + 20;
    const y = 556 + ((i * 53) % 90);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y - 9);
    ctx.moveTo(x + 3, y);
    ctx.lineTo(x + 5, y - 8);
    ctx.stroke();
  }
  ctx.fillStyle = '#d94f3d';
  for (const [x, y] of [[150, 600], [700, 590], [1180, 596], [520, 640]]) {
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function paintLighthouse(ctx, state, time) {
  const lit = state.flags.lampLit;
  const x0 = 920;
  // The beam, sweeping slow, only once the lamp is lit.
  if (lit) {
    const angle = -0.5 + 0.45 * Math.sin(time * 0.5);
    ctx.save();
    ctx.translate(1000, 112);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, -640, 0);
    beam.addColorStop(0, 'rgba(255,217,122,0.55)');
    beam.addColorStop(1, 'rgba(255,217,122,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(-640, -90);
    ctx.lineTo(-640, 90);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Tower: red and white bands, slightly tapered.
  ctx.fillStyle = P.towerWhite;
  ctx.beginPath();
  ctx.moveTo(x0 + 18, 540);
  ctx.lineTo(x0 + 34, 150);
  ctx.lineTo(x0 + 118, 150);
  ctx.lineTo(x0 + 134, 540);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.towerRed;
  for (const [top, bottom] of [[210, 270], [330, 390], [450, 510]]) {
    ctx.beginPath();
    ctx.moveTo(x0 + 30 - (top - 150) * 0.08, top);
    ctx.lineTo(x0 + 122 + (top - 150) * 0.08, top);
    ctx.lineTo(x0 + 122 + (bottom - 150) * 0.08, bottom);
    ctx.lineTo(x0 + 30 - (bottom - 150) * 0.08, bottom);
    ctx.closePath();
    ctx.fill();
  }
  // Lamp room: glass, glowing when lit.
  ctx.fillStyle = '#2a2a33';
  ctx.fillRect(x0 + 26, 82, 100, 72);
  ctx.fillStyle = lit ? P.lampGlow : '#3a4a5a';
  ctx.fillRect(x0 + 34, 90, 84, 56);
  ctx.strokeStyle = '#2a2a33';
  ctx.lineWidth = 4;
  ctx.strokeRect(x0 + 34, 90, 84, 56);
  ctx.beginPath();
  ctx.moveTo(x0 + 76, 90);
  ctx.lineTo(x0 + 76, 146);
  ctx.stroke();
  if (lit) {
    ctx.fillStyle = 'rgba(255,217,122,0.35)';
    ctx.beginPath();
    ctx.arc(1000, 118, 62, 0, Math.PI * 2);
    ctx.fill();
  }
  // Roof cap and railing of the balcony.
  ctx.fillStyle = P.towerRed;
  ctx.beginPath();
  ctx.moveTo(x0 + 18, 84);
  ctx.lineTo(x0 + 76, 52);
  ctx.lineTo(x0 + 134, 84);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2a2a33';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x0 + 22, 156);
  ctx.lineTo(x0 + 130, 156);
  ctx.moveTo(x0 + 22, 156);
  ctx.lineTo(x0 + 22, 172);
  ctx.moveTo(x0 + 130, 156);
  ctx.lineTo(x0 + 130, 172);
  ctx.stroke();
  // The iron door at the tower's foot.
  const door = state.flags.doorOpen;
  ctx.fillStyle = door ? '#1d1410' : '#3a2a1c';
  roundRect(ctx, 946, 452, 92, 128, 8);
  ctx.fill();
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 4;
  ctx.stroke();
  if (!door) {
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath();
    ctx.arc(1022, 516, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(1022, 516, 10, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath();
    ctx.moveTo(952, 580);
    ctx.lineTo(1032, 580);
    ctx.lineTo(1022, 460);
    ctx.lineTo(962, 460);
    ctx.closePath();
    ctx.fill();
  }
  // A small window, warm when the lamp is lit.
  ctx.fillStyle = lit ? P.lampGlow : '#3a4a5a';
  roundRect(ctx, 976, 300, 36, 48, 6);
  ctx.fill();
  ctx.strokeStyle = '#2a2a33';
  ctx.lineWidth = 3;
  ctx.stroke();
}

export function paintCottage(ctx, time) {
  // Walls and roof.
  ctx.fillStyle = P.cottageWall;
  ctx.fillRect(96, 420, 240, 140);
  ctx.fillStyle = P.cottageRoof;
  ctx.beginPath();
  ctx.moveTo(80, 424);
  ctx.lineTo(216, 348);
  ctx.lineTo(352, 424);
  ctx.closePath();
  ctx.fill();
  // Chimney with drifting smoke.
  ctx.fillStyle = '#7a6a5a';
  ctx.fillRect(286, 356, 26, 52);
  ctx.fillStyle = 'rgba(230,225,215,0.5)';
  for (let i = 0; i < 4; i++) {
    const sy = 340 - ((time * 12 + i * 22) % 90);
    ctx.beginPath();
    ctx.arc(300 + Math.sin(time + i) * 8, sy, 7 + i * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Door and warm window.
  ctx.fillStyle = P.wood;
  roundRect(ctx, 196, 470, 56, 90, 6);
  ctx.fill();
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath();
  ctx.arc(242, 516, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd97a';
  roundRect(ctx, 118, 452, 52, 52, 6);
  ctx.fill();
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(144, 452);
  ctx.lineTo(144, 504);
  ctx.moveTo(118, 478);
  ctx.lineTo(170, 478);
  ctx.stroke();
  // A cat asleep on the step, obviously Mackerel.
  ctx.fillStyle = '#c98a3a';
  ctx.beginPath();
  ctx.ellipse(268, 556, 16, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(284, 550, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(278, 544);
  ctx.lineTo(280, 536);
  ctx.lineTo(284, 544);
  ctx.closePath();
  ctx.fill();
}

export function paintProps(ctx, state, time) {
  // Notice board by the path.
  ctx.fillStyle = P.wood;
  ctx.fillRect(500, 452, 8, 110);
  ctx.fillRect(524, 452, 8, 110);
  ctx.fillStyle = P.parchment;
  roundRect(ctx, 470, 452, 96, 66, 4);
  ctx.fill();
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = P.ink;
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('NOTICES', 518, 472);
  ctx.font = '10px Georgia, serif';
  ctx.fillText('LOST: cat', 518, 490);
  ctx.fillText('Mackerel', 518, 504);
  // Brass telescope on its tripod, pointing at the sea.
  ctx.strokeStyle = '#2a2a33';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(642, 520);
  ctx.lineTo(626, 574);
  ctx.moveTo(642, 520);
  ctx.lineTo(658, 574);
  ctx.moveTo(642, 520);
  ctx.lineTo(642, 574);
  ctx.stroke();
  ctx.save();
  ctx.translate(642, 508);
  ctx.rotate(-0.5);
  ctx.fillStyle = '#c9a86a';
  roundRect(ctx, -44, -10, 88, 20, 9);
  ctx.fill();
  ctx.fillStyle = '#8a6a3a';
  ctx.fillRect(34, -12, 14, 24);
  ctx.restore();
  // Flowerpot of marigolds — with a glint, until the key is taken.
  ctx.fillStyle = '#a85a3a';
  ctx.beginPath();
  ctx.moveTo(356, 556);
  ctx.lineTo(420, 556);
  ctx.lineTo(410, 602);
  ctx.lineTo(366, 602);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a4a2e';
  ctx.fillRect(350, 548, 76, 12);
  ctx.fillStyle = '#e0784a';
  for (const [x, y] of [[368, 540], [388, 534], [408, 540]]) {
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffd97a';
  for (const [x, y] of [[368, 540], [388, 534], [408, 540]]) {
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  if (!state.flags.foundKey) {
    const glint = 0.5 + 0.5 * Math.sin(time * 3);
    ctx.fillStyle = `rgba(255, 240, 160, ${0.4 + 0.6 * glint})`;
    ctx.beginPath();
    ctx.moveTo(388, 524);
    ctx.lineTo(394, 534);
    ctx.lineTo(388, 544);
    ctx.lineTo(382, 534);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawBram(ctx, time) {
  const x = 316;
  const y = 606;
  const sway = Math.sin(time * 0.8) * 1.5;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs and long blue coat.
  ctx.fillStyle = '#2a2a33';
  ctx.fillRect(x - 12, y - 34, 10, 34);
  ctx.fillRect(x + 2, y - 34, 10, 34);
  ctx.fillStyle = P.bramCoat;
  ctx.beginPath();
  ctx.moveTo(x - 20, y - 30);
  ctx.quadraticCurveTo(x - 24, y - 86, x - 12, y - 92);
  ctx.lineTo(x + 12, y - 92);
  ctx.quadraticCurveTo(x + 24, y - 86, x + 20, y - 30);
  ctx.closePath();
  ctx.fill();
  // White beard and face.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(x + sway * 0.3, y - 104, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.bramBeard;
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 98);
  ctx.quadraticCurveTo(x, y - 62, x + 12, y - 98);
  ctx.quadraticCurveTo(x, y - 88, x - 12, y - 98);
  ctx.closePath();
  ctx.fill();
  // Flat cap.
  ctx.fillStyle = '#3a4a5a';
  ctx.beginPath();
  ctx.arc(x, y - 112, 15, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 16, y - 114, 32, 4);
  // Bushy eyebrows and a warm eye.
  ctx.fillStyle = '#2a2a33';
  ctx.fillRect(x - 9, y - 108, 7, 3);
  ctx.fillRect(x + 2, y - 108, 7, 3);
  // His lantern, held low, swaying gently.
  ctx.strokeStyle = '#2a2a33';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 18, y - 78);
  ctx.lineTo(x + 30 + sway, y - 62);
  ctx.stroke();
  ctx.fillStyle = '#c9a86a';
  roundRect(ctx, x + 22 + sway, y - 62, 16, 22, 3);
  ctx.fill();
  ctx.fillStyle = '#ffd97a';
  roundRect(ctx, x + 25 + sway, y - 58, 10, 14, 2);
  ctx.fill();
}

export function drawWren(ctx, wren, place) {
  const bob = wren.walking ? Math.abs(Math.sin(wren.bob)) * 4 : Math.sin(wren.bob * 0.5) * 1;
  let x = wren.x;
  let y = wren.y;
  let scale = 1;
  if (place === 'balcony') {
    x = 1000;
    y = 168;
    scale = 0.62;
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * wren.face, scale);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 22, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs, mid-stride when walking.
  ctx.fillStyle = '#3a2a1c';
  const stride = wren.walking ? Math.sin(wren.bob) * 8 : 0;
  ctx.fillRect(-9 + stride, -30, 8, 30);
  ctx.fillRect(1 - stride, -30, 8, 30);
  // Blue coat with a belt.
  ctx.fillStyle = P.wrenCoat;
  ctx.beginPath();
  ctx.moveTo(-16, -28);
  ctx.quadraticCurveTo(-18, -72, -10, -78);
  ctx.lineTo(10, -78);
  ctx.quadraticCurveTo(18, -72, 16, -28);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(-16, -40, 32, 4);
  // Red scarf, trailing behind her.
  ctx.fillStyle = P.wrenScarf;
  ctx.beginPath();
  ctx.moveTo(-8, -76);
  ctx.quadraticCurveTo(-30 - bob, -70 + bob, -38, -58);
  ctx.quadraticCurveTo(-26, -62, -14, -66);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-12, -80, 24, 7);
  // Head, hair bun, and a determined little face.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(2, -92 - bob, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath();
  ctx.arc(0, -96 - bob, 13, Math.PI * 0.9, Math.PI * 2.05);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-10, -104 - bob, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a2a33';
  ctx.beginPath();
  ctx.arc(7, -93 - bob, 2, 0, Math.PI * 2);
  ctx.fill();
  // Arm reaching forward when she walks.
  ctx.strokeStyle = P.wrenCoat;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(10, -70);
  ctx.lineTo(20 + stride * 0.5, -58 + bob);
  ctx.stroke();
  ctx.restore();
}

// Small icons for the inventory strip, drawn in code so the strip needs no files.
export function drawItemIcon(ctx, id, x, y, size) {
  const s = size;
  ctx.save();
  ctx.translate(x, y);
  if (id === 'oil') {
    ctx.fillStyle = '#7a8a99';
    roundRect(ctx, -s * 0.32, -s * 0.3, s * 0.64, s * 0.6, 4);
    ctx.fill();
    ctx.fillStyle = '#5a6a79';
    ctx.fillRect(-s * 0.1, -s * 0.48, s * 0.2, s * 0.2);
    ctx.strokeStyle = '#3a4a5a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s * 0.32, -s * 0.1);
    ctx.quadraticCurveTo(s * 0.55, -s * 0.25, s * 0.42, -s * 0.42);
    ctx.stroke();
    ctx.fillStyle = '#d94f3d';
    ctx.font = `bold ${Math.round(s * 0.32)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText('OIL', 0, s * 0.18);
  } else if (id === 'matches') {
    ctx.fillStyle = '#b8452f';
    roundRect(ctx, -s * 0.4, -s * 0.22, s * 0.8, s * 0.44, 3);
    ctx.fill();
    ctx.fillStyle = '#f7ecd2';
    ctx.font = `bold ${Math.round(s * 0.22)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText('MATCHES', 0, s * 0.06);
    ctx.strokeStyle = '#e8d9b0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, -s * 0.34);
    ctx.lineTo(s * 0.3, -s * 0.34);
    ctx.stroke();
  } else if (id === 'key') {
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-s * 0.14, 0, s * 0.22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.06, 0);
    ctx.lineTo(s * 0.42, 0);
    ctx.moveTo(s * 0.3, 0);
    ctx.lineTo(s * 0.3, s * 0.14);
    ctx.moveTo(s * 0.42, 0);
    ctx.lineTo(s * 0.42, s * 0.14);
    ctx.stroke();
  }
  ctx.restore();
}

// A soft golden sparkle that marks the hotspots worth clicking.
export function drawHotspotSparkles(ctx, hotspots, time, hoverId) {
  for (const h of hotspots) {
    const cx = h.rect.x + h.rect.w / 2;
    const cy = h.rect.y - 6;
    const pulse = 0.55 + 0.45 * Math.sin(time * 2.4 + h.rect.x);
    const r = hoverId === h.id ? 11 : 7;
    ctx.fillStyle = `rgba(255, 217, 122, ${0.5 * pulse + 0.35})`;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r * 0.32, cy - r * 0.32);
    ctx.lineTo(cx + r, cy);
    ctx.lineTo(cx + r * 0.32, cy + r * 0.32);
    ctx.lineTo(cx, cy + r);
    ctx.lineTo(cx - r * 0.32, cy + r * 0.32);
    ctx.lineTo(cx - r, cy);
    ctx.lineTo(cx - r * 0.32, cy - r * 0.32);
    ctx.closePath();
    ctx.fill();
  }
}
