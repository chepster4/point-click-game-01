// Every pixel of the game is painted here in code — dusk sky, sea, island,
// lighthouse, cottage, keeper and cat — no image files, no network. The scene
// is deterministic: stars, waves and clouds come from a fixed seed, and the
// only motion is driven by world.time, which screenshots freeze.
import { scatterPoints } from './random.js';
import { HOTSPOTS, hotspotVisible, inventoryItems } from './world.js';
import { drawItemIcon, inventorySlots } from './inventory.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 540;

const STARS = scatterPoints(7, 90, 0, 0, 1280, 300);
const WAVES = scatterPoints(21, 46, 0, 392, 1280, 532);
const CLOUDS = scatterPoints(99, 7, 0, 20, 1280, 190);

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawSky(ctx, world) {
  const sky = ctx.createLinearGradient(0, 0, 0, 400);
  sky.addColorStop(0, '#171f3d');
  sky.addColorStop(0.45, '#4a2c5a');
  sky.addColorStop(0.8, '#b4552d');
  sky.addColorStop(1, '#e08a3c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, 400);
  // Stars fading in as dusk deepens.
  ctx.fillStyle = '#ffeecf';
  for (const star of STARS) {
    const tw = 0.45 + 0.4 * Math.sin(world.time * 1.4 + star.phase);
    ctx.globalAlpha = Math.max(0.1, tw);
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Low sun sinking into the sea, left of the lighthouse.
  const sun = ctx.createRadialGradient(430, 372, 4, 430, 372, 150);
  sun.addColorStop(0, 'rgba(255, 214, 130, 0.95)');
  sun.addColorStop(0.35, 'rgba(255, 170, 80, 0.55)');
  sun.addColorStop(1, 'rgba(255, 170, 80, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(260, 200, 340, 200);
  ctx.fillStyle = '#ffd782';
  ctx.beginPath();
  ctx.arc(430, 372, 26, 0, Math.PI * 2);
  ctx.fill();
  // Storm clouds rolling in from the right, thinning when the lamp is lit.
  const cloudAlpha = 0.28 + 0.55 * world.storm;
  ctx.fillStyle = `rgba(24, 22, 44, ${cloudAlpha.toFixed(2)})`;
  for (const cloud of CLOUDS) {
    const cx = ((cloud.x + world.time * 6) % 1400) - 60;
    ctx.beginPath();
    ctx.ellipse(cx, cloud.y, 120, 26, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 70, cloud.y + 12, 90, 20, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSea(ctx, world) {
  const sea = ctx.createLinearGradient(0, 380, 0, 545);
  sea.addColorStop(0, '#274b63');
  sea.addColorStop(1, '#12283a');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 380, VIEW_W, 165);
  // Sun glitter on the water.
  ctx.fillStyle = 'rgba(255, 190, 100, 0.35)';
  for (let i = 0; i < 12; i += 1) {
    const w = 30 + ((i * 37) % 70);
    const x = 400 + ((i * 53) % 90) - 45 + Math.sin(world.time + i) * 4;
    ctx.fillRect(x, 392 + i * 11, w, 2);
  }
  ctx.strokeStyle = 'rgba(180, 220, 235, 0.4)';
  ctx.lineWidth = 2;
  for (const wave of WAVES) {
    const bob = Math.sin(world.time * 1.2 + wave.phase) * 3;
    ctx.beginPath();
    ctx.moveTo(wave.x - 22, wave.y + bob);
    ctx.quadraticCurveTo(wave.x, wave.y - 6 + bob, wave.x + 22, wave.y + bob);
    ctx.stroke();
  }
  // The ship that is counting on the light — only once the lamp is lit.
  if (world.lampLit) {
    ctx.save();
    ctx.translate(620, 452);
    ctx.fillStyle = '#0d1a26';
    ctx.beginPath();
    ctx.moveTo(-46, 0);
    ctx.lineTo(46, 0);
    ctx.lineTo(34, 16);
    ctx.lineTo(-34, 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-4, -34, 4, 34);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(0, -38, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawIsland(ctx) {
  ctx.fillStyle = '#1d2b1f';
  ctx.beginPath();
  ctx.moveTo(0, 545);
  ctx.quadraticCurveTo(180, 500, 380, 528);
  ctx.quadraticCurveTo(640, 556, 900, 524);
  ctx.quadraticCurveTo(1120, 500, 1280, 532);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c4229';
  ctx.beginPath();
  ctx.moveTo(0, 545);
  ctx.quadraticCurveTo(180, 500, 380, 528);
  ctx.quadraticCurveTo(640, 556, 900, 524);
  ctx.quadraticCurveTo(1120, 500, 1280, 532);
  ctx.lineTo(1280, 548);
  ctx.lineTo(0, 560);
  ctx.closePath();
  ctx.fill();
  // Grass tufts and rocks.
  ctx.strokeStyle = '#3d5a33';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i += 1) {
    const x = (i * 53 + 31) % 1280;
    const y = 528 + ((i * 29) % 18);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y - 9);
    ctx.moveTo(x + 3, y);
    ctx.lineTo(x + 6, y - 8);
    ctx.stroke();
  }
  ctx.fillStyle = '#3a3f45';
  for (const [x, y, r] of [[60, 536, 12], [700, 534, 15], [1180, 532, 11], [250, 538, 9]]) {
    ctx.beginPath();
    ctx.arc(x, y, r, Math.PI, 0);
    ctx.fill();
  }
}

function drawCottage(ctx, world) {
  // Stone cottage, warm window, red roof — the keeper's home, left of frame.
  ctx.fillStyle = '#6b5a49';
  ctx.fillRect(96, 420, 200, 120);
  ctx.fillStyle = '#7d6b58';
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      ctx.fillRect(104 + col * 40, 428 + row * 28, 34, 20);
    }
  }
  ctx.fillStyle = '#8e3b2f';
  ctx.beginPath();
  ctx.moveTo(84, 424);
  ctx.lineTo(196, 356);
  ctx.lineTo(308, 424);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d2a20';
  ctx.fillRect(84, 418, 224, 8);
  // Door.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(132, 470, 52, 70);
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath();
  ctx.arc(176, 505, 3, 0, Math.PI * 2);
  ctx.fill();
  // Lit window.
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(222, 452, 52, 44);
  ctx.fillStyle = '#ffcf6e';
  ctx.fillRect(227, 457, 42, 34);
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(248, 457);
  ctx.lineTo(248, 491);
  ctx.moveTo(227, 474);
  ctx.lineTo(269, 474);
  ctx.stroke();
  // Chimney with a wisp of smoke.
  ctx.fillStyle = '#5a4636';
  ctx.fillRect(268, 372, 22, 52);
  ctx.strokeStyle = 'rgba(220, 220, 220, 0.5)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(279, 368);
  ctx.quadraticCurveTo(292, 344, 282, 322);
  ctx.quadraticCurveTo(276, 306, 288, 292);
  ctx.stroke();
  // The brass key on its hook beside the door — gone once taken.
  if (!world.hasKey) {
    ctx.strokeStyle = '#e8b64c';
    ctx.fillStyle = '#e8b64c';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(200, 448, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(205, 453);
    ctx.lineTo(218, 466);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(212, 460);
    ctx.lineTo(218, 454);
    ctx.moveTo(215, 463);
    ctx.lineTo(221, 457);
    ctx.stroke();
  } else {
    // Empty hook, so the player can see the key is gone.
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(200, 448, 5, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawLighthouse(ctx, world) {
  const x = 880;
  // Tower: cream with red bands, the scene's focal point.
  ctx.fillStyle = '#e8dcc3';
  ctx.beginPath();
  ctx.moveTo(x - 52, 540);
  ctx.lineTo(x - 34, 168);
  ctx.lineTo(x + 34, 168);
  ctx.lineTo(x + 52, 540);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a63a2e';
  for (const [y0, y1] of [[300, 348], [420, 468]]) {
    ctx.beginPath();
    ctx.moveTo(x - 47 + (540 - y0) * 0.045, y0);
    ctx.lineTo(x - 44 + (540 - y1) * 0.045, y1);
    ctx.lineTo(x + 44 - (540 - y1) * 0.045, y1);
    ctx.lineTo(x + 47 - (540 - y0) * 0.045, y0);
    ctx.closePath();
    ctx.fill();
  }
  // Gallery railing.
  ctx.fillStyle = '#2e2a26';
  ctx.fillRect(x - 52, 160, 104, 10);
  ctx.fillRect(x - 56, 148, 112, 6);
  // Lamp room: glass panes, glowing when lit.
  const glow = world.lampLit ? '#ffe9a0' : '#3a4a5a';
  ctx.fillStyle = '#2e2a26';
  ctx.fillRect(x - 34, 96, 68, 54);
  ctx.fillStyle = glow;
  ctx.fillRect(x - 28, 102, 56, 42);
  ctx.strokeStyle = '#2e2a26';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, 102);
  ctx.lineTo(x, 144);
  ctx.moveTo(x - 28, 123);
  ctx.lineTo(x + 28, 123);
  ctx.stroke();
  // Dome and finial.
  ctx.fillStyle = '#a63a2e';
  ctx.beginPath();
  ctx.moveTo(x - 38, 98);
  ctx.quadraticCurveTo(x, 62, x + 38, 98);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(x, 62, 5, 0, Math.PI * 2);
  ctx.fill();
  // The sweeping beam once the lamp is lit.
  if (world.lampLit) {
    const bx = x;
    const by = 122;
    const len = 700;
    const spread = 0.16;
    const grad = ctx.createLinearGradient(bx, by, bx + Math.cos(world.beamAngle) * len, by + Math.sin(world.beamAngle) * len);
    grad.addColorStop(0, 'rgba(255, 233, 160, 0.85)');
    grad.addColorStop(1, 'rgba(255, 233, 160, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + Math.cos(world.beamAngle - spread) * len, by + Math.sin(world.beamAngle - spread) * len);
    ctx.lineTo(bx + Math.cos(world.beamAngle + spread) * len, by + Math.sin(world.beamAngle + spread) * len);
    ctx.closePath();
    ctx.fill();
    // Halo around the lamp room.
    const halo = ctx.createRadialGradient(bx, by, 4, bx, by, 120);
    halo.addColorStop(0, 'rgba(255, 233, 160, 0.7)');
    halo.addColorStop(1, 'rgba(255, 233, 160, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(bx - 120, by - 120, 240, 240);
  }
  // Door: shut and dark, or open with warm light spilling out.
  if (world.doorOpen) {
    ctx.fillStyle = '#ffcf6e';
    ctx.beginPath();
    ctx.moveTo(x - 26, 540);
    ctx.lineTo(x - 26, 470);
    ctx.lineTo(x + 26, 470);
    ctx.lineTo(x + 26, 540);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4a3220';
    ctx.beginPath();
    ctx.moveTo(x + 26, 470);
    ctx.lineTo(x + 52, 478);
    ctx.lineTo(x + 52, 540);
    ctx.lineTo(x + 26, 540);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = '#33241a';
    ctx.beginPath();
    ctx.moveTo(x - 26, 540);
    ctx.lineTo(x - 26, 470);
    ctx.lineTo(x + 26, 470);
    ctx.lineTo(x + 26, 540);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1e150e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, 470);
    ctx.lineTo(x, 540);
    ctx.stroke();
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.arc(x + 14, 508, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawChest(ctx, world) {
  const x = 1024;
  const y = 508;
  ctx.fillStyle = '#5d3d1e';
  ctx.fillRect(x - 42, y - 8, 84, 34);
  ctx.fillStyle = '#7a4f26';
  ctx.fillRect(x - 42, y - 8, 84, 10);
  ctx.strokeStyle = '#3a2410';
  ctx.lineWidth = 3;
  ctx.strokeRect(x - 42, y - 8, 84, 34);
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(x - 8, y - 2, 16, 12);
  if (world.chestOpen) {
    ctx.fillStyle = '#5d3d1e';
    ctx.beginPath();
    ctx.moveTo(x - 42, y - 8);
    ctx.lineTo(x - 42, y - 34);
    ctx.lineTo(x + 42, y - 34);
    ctx.lineTo(x + 42, y - 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffcf6e';
    ctx.beginPath();
    ctx.arc(x, y - 16, 8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#4a2f16';
    ctx.beginPath();
    ctx.moveTo(x - 42, y - 8);
    ctx.quadraticCurveTo(x, y - 30, x + 42, y - 8);
    ctx.closePath();
    ctx.fill();
  }
}

function drawCat(ctx, world) {
  const x = 316;
  const y = 522;
  const blink = (world.time % 4) < 0.15 ? 0.2 : 1;
  ctx.fillStyle = '#d98a3d';
  // Body, sitting.
  ctx.beginPath();
  ctx.ellipse(x, y - 14, 20, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head with ears.
  ctx.beginPath();
  ctx.arc(x + 2, y - 38, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 46);
  ctx.lineTo(x - 12, y - 58);
  ctx.lineTo(x - 2, y - 50);
  ctx.closePath();
  ctx.moveTo(x + 12, y - 46);
  ctx.lineTo(x + 16, y - 58);
  ctx.lineTo(x + 6, y - 50);
  ctx.closePath();
  ctx.fill();
  // Tail, curled.
  ctx.strokeStyle = '#d98a3d';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 18, y - 4);
  ctx.quadraticCurveTo(x - 34, y - 2, x - 30, y - 16);
  ctx.stroke();
  // Eyes and nose.
  ctx.fillStyle = '#1e2a1e';
  ctx.beginPath();
  ctx.ellipse(x - 3, y - 40, 2, 2 * blink, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 7, y - 40, 2, 2 * blink, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c96a7a';
  ctx.beginPath();
  ctx.moveTo(x + 1, y - 34);
  ctx.lineTo(x + 5, y - 34);
  ctx.lineTo(x + 3, y - 31);
  ctx.closePath();
  ctx.fill();
  // Stripes.
  ctx.strokeStyle = '#a86428';
  ctx.lineWidth = 2;
  for (const sx of [-8, 0, 8]) {
    ctx.beginPath();
    ctx.moveTo(x + sx, y - 28);
    ctx.lineTo(x + sx, y - 20);
    ctx.stroke();
  }
}

function drawKeeper(ctx, world) {
  const x = world.keeperX;
  const bob = world.keeperWalking ? Math.abs(Math.sin(world.time * 10)) * 4 : Math.sin(world.time * 1.5) * 1.5;
  const ground = GROUND_Y;
  const top = ground - 108 + bob;
  ctx.save();
  ctx.translate(x, 0);
  ctx.scale(world.keeperFace, 1);
  // Coat.
  ctx.fillStyle = '#27324a';
  ctx.beginPath();
  ctx.moveTo(-20, ground);
  ctx.lineTo(-14, top + 42);
  ctx.lineTo(14, top + 42);
  ctx.lineTo(20, ground);
  ctx.closePath();
  ctx.fill();
  // Coat collar and buttons.
  ctx.fillStyle = '#1b2338';
  ctx.beginPath();
  ctx.moveTo(-12, top + 44);
  ctx.lineTo(12, top + 44);
  ctx.lineTo(0, top + 58);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  for (const by of [top + 62, top + 76, top + 90]) {
    ctx.beginPath();
    ctx.arc(0, by, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Arms: one holds the lantern.
  ctx.strokeStyle = '#27324a';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, top + 50);
  ctx.lineTo(-26, top + 78);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(12, top + 50);
  ctx.lineTo(28, top + 72);
  ctx.stroke();
  // Legs.
  ctx.strokeStyle = '#1b2338';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-8, ground - 4);
  ctx.lineTo(-10, ground);
  ctx.moveTo(8, ground - 4);
  ctx.lineTo(10, ground);
  ctx.stroke();
  // Head, beard and cap — the silhouette that reads at a glance.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, top + 18, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.moveTo(-13, top + 22);
  ctx.quadraticCurveTo(-14, top + 44, 0, top + 46);
  ctx.quadraticCurveTo(14, top + 44, 13, top + 22);
  ctx.quadraticCurveTo(0, top + 30, -13, top + 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#27324a';
  ctx.beginPath();
  ctx.arc(0, top + 10, 15, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-17, top + 6, 34, 6);
  ctx.fillStyle = '#1e2a1e';
  ctx.beginPath();
  ctx.arc(5, top + 16, 2, 0, Math.PI * 2);
  ctx.fill();
  // The lantern in his hand, glowing warm.
  const lg = ctx.createRadialGradient(30, top + 84, 2, 30, top + 84, 34);
  lg.addColorStop(0, 'rgba(255, 210, 120, 0.8)');
  lg.addColorStop(1, 'rgba(255, 210, 120, 0)');
  ctx.fillStyle = lg;
  ctx.fillRect(-4, top + 50, 68, 68);
  ctx.fillStyle = '#2e2a26';
  ctx.fillRect(24, top + 76, 12, 18);
  ctx.fillStyle = '#ffcf6e';
  ctx.fillRect(26, top + 80, 8, 10);
  ctx.strokeStyle = '#2e2a26';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(26, top + 76);
  ctx.quadraticCurveTo(30, top + 70, 34, top + 76);
  ctx.stroke();
  ctx.restore();
}

function drawHotspotMarkers(ctx, world) {
  ctx.textAlign = 'center';
  for (const spot of HOTSPOTS) {
    if (!hotspotVisible(world, spot.id)) continue;
    const pulse = 1 + 0.12 * Math.sin(world.time * 3 + spot.x);
    const isHover = world.hovered === spot.id;
    ctx.save();
    ctx.globalAlpha = isHover ? 1 : 0.85;
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = isHover ? 4 : 2.5;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, spot.r * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.arc(spot.x, spot.y - spot.r - 2, 4, 0, Math.PI * 2);
    ctx.fill();
    // Label pill above the ring, so it never hides behind the dialogue box.
    ctx.font = 'bold 15px Georgia, serif';
    const w = ctx.measureText(spot.label).width + 18;
    const ly = spot.y - spot.r - 32;
    ctx.fillStyle = 'rgba(16, 18, 34, 0.85)';
    roundRectPath(ctx, spot.x - w / 2, ly, w, 24, 12);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(spot.label, spot.x, ly + 17);
    ctx.restore();
  }
  ctx.textAlign = 'left';
}

function drawDialogueBox(ctx, world, line) {
  ctx.fillStyle = 'rgba(12, 14, 30, 0.92)';
  roundRectPath(ctx, 16, 548, 1248, 84, 12);
  ctx.fill();
  ctx.strokeStyle = '#6b5a49';
  ctx.lineWidth = 2;
  roundRectPath(ctx, 16, 548, 1248, 84, 12);
  ctx.stroke();
  if (!line) {
    ctx.fillStyle = '#b8b0a0';
    ctx.font = 'italic 17px Georgia, serif';
    ctx.fillText('Click a glowing hotspot — the keeper walks over and answers at once.', 36, 580);
    ctx.fillStyle = '#8a8272';
    ctx.font = '14px Georgia, serif';
    ctx.fillText('Tab cycles hotspots · Enter uses one · M mutes the sound', 36, 608);
    return;
  }
  ctx.fillStyle = '#e8b64c';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(line.speaker, 36, 576);
  ctx.fillStyle = '#f2ead8';
  ctx.font = '19px Georgia, serif';
  wrapText(ctx, line.text, 36, 602, 1180, 24);
  ctx.fillStyle = '#8a8272';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('click to continue ▼', 1150, 620);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, cy);
}

function drawInventoryStrip(ctx, world) {
  ctx.fillStyle = 'rgba(12, 14, 30, 0.92)';
  roundRectPath(ctx, 16, 640, 1248, 72, 12);
  ctx.fill();
  ctx.strokeStyle = '#6b5a49';
  ctx.lineWidth = 2;
  roundRectPath(ctx, 16, 640, 1248, 72, 12);
  ctx.stroke();
  ctx.fillStyle = '#e8b64c';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('INVENTORY', 36, 664);
  const slots = inventorySlots(world);
  slots.forEach((slot, i) => {
    const sx = 170 + i * 300;
    const sy = 652;
    ctx.fillStyle = slot.item ? 'rgba(255, 215, 106, 0.18)' : 'rgba(255, 255, 255, 0.05)';
    roundRectPath(ctx, sx, sy, 56, 48, 8);
    ctx.fill();
    ctx.strokeStyle = slot.item ? '#e8b64c' : '#5a5348';
    ctx.lineWidth = 2;
    roundRectPath(ctx, sx, sy, 56, 48, 8);
    ctx.stroke();
    if (slot.item) {
      drawItemIcon(ctx, slot.item.id, sx + 28, sy + 24, 44);
      ctx.fillStyle = '#f2ead8';
      ctx.font = '15px Georgia, serif';
      ctx.fillText(slot.item.name, sx + 66, sy + 30);
    } else {
      ctx.fillStyle = '#8a8272';
      ctx.font = 'italic 14px Georgia, serif';
      ctx.fillText(`(${slot.name} — not yet found)`, sx + 66, sy + 30);
    }
  });
  // Objective reminder on the right of the strip.
  ctx.fillStyle = '#b8b0a0';
  ctx.font = 'italic 15px Georgia, serif';
  const goal = world.lampLit
    ? 'The light is lit — the ship is safe.'
    : world.oilPoured
      ? 'Goal: light the lamp in the lamp room.'
      : world.hasOil
        ? 'Goal: pour the oil into the lamp room.'
        : world.doorOpen
          ? 'Goal: find lamp oil in the tool chest.'
          : 'Goal: light the lighthouse lamp before the storm.';
  ctx.fillText(goal, 830, 682);
  // Mute state, top-right corner of the scene.
  ctx.fillStyle = 'rgba(12, 14, 30, 0.75)';
  roundRectPath(ctx, 1150, 12, 114, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#f2ead8';
  ctx.font = '14px Georgia, serif';
  ctx.fillText(world.muted ? 'Sound: off (M)' : 'Sound: on (M)', 1162, 32);
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(10, 12, 28, 0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText("The Lighthouse Keeper's", VIEW_W / 2, 250);
  ctx.fillText('Last Light', VIEW_W / 2, 312);
  ctx.fillStyle = '#f2ead8';
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText('A point-and-click tale: key, door, oil, lamp — before the storm.', VIEW_W / 2, 356);
  ctx.fillStyle = '#e8b64c';
  ctx.font = 'bold 24px Georgia, serif';
  const blink = 0.6 + 0.4 * Math.sin(world.time * 3);
  ctx.globalAlpha = blink;
  ctx.fillText('Click anywhere to begin', VIEW_W / 2, 420);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function drawEndingBanner(ctx, world) {
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(10, 12, 28, 0.55)';
  roundRectPath(ctx, 290, 180, 700, 120, 16);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('THE LIGHT IS LIT', VIEW_W / 2, 232);
  ctx.fillStyle = '#f2ead8';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('The storm breaks. The ship turns for home.', VIEW_W / 2, 272);
  ctx.fillStyle = '#e8b64c';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('Click or press R to play again', VIEW_W / 2, 322);
  ctx.textAlign = 'left';
}

/** Paint the whole frame: scene, markers, dialogue box and inventory strip. */
export function renderFrame(ctx, world, line) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawSky(ctx, world);
  drawSea(ctx, world);
  drawIsland(ctx);
  drawCottage(ctx, world);
  drawLighthouse(ctx, world);
  drawChest(ctx, world);
  drawCat(ctx, world);
  drawKeeper(ctx, world);
  drawHotspotMarkers(ctx, world);
  drawDialogueBox(ctx, world, line);
  drawInventoryStrip(ctx, world);
  if (world.screen === 'title') drawTitle(ctx, world);
  if (world.screen === 'ending') drawEndingBanner(ctx, world);
}

export { inventoryItems };
