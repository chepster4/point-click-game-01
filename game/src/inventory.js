// The inventory strip at the bottom of the screen: two slots, one for each
// object the game has — the brass key and the lamp oil. A slot shows the item
// once it is collected, and an empty outline before that, so the strip is
// always visible and the player can see what is still missing.
import { inventoryItems } from './world.js';

export const SLOT_COUNT = 2;
export const SLOT_SIZE = 58;
export const STRIP_Y = 642;
export const STRIP_HEIGHT = 70;

/** The two slots, each with its item (or null when the item is not yet held). */
export function inventorySlots(world) {
  const held = inventoryItems(world);
  const byId = new Map(held.map((item) => [item.id, item]));
  return [
    { slot: 0, item: byId.get('brass-key') ?? null, name: 'Brass Key' },
    { slot: 1, item: byId.get('lamp-oil') ?? null, name: 'Lamp Oil' },
  ];
}

/** Draw one inventory item icon inside its slot (procedural, no assets). */
export function drawItemIcon(ctx, itemId, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  if (itemId === 'brass-key') {
    ctx.strokeStyle = '#e8b64c';
    ctx.fillStyle = '#e8b64c';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-size * 0.18, -size * 0.12, size * 0.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-size * 0.02, -size * 0.02);
    ctx.lineTo(size * 0.34, size * 0.3);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(size * 0.2, size * 0.16);
    ctx.lineTo(size * 0.3, size * 0.06);
    ctx.moveTo(size * 0.28, size * 0.24);
    ctx.lineTo(size * 0.38, size * 0.14);
    ctx.stroke();
  } else {
    // Lamp oil can: a small brass can with a spout.
    ctx.fillStyle = '#c98f2e';
    ctx.strokeStyle = '#8a5f14';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-size * 0.3, -size * 0.14, size * 0.6, size * 0.44, 6);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(size * 0.28, -size * 0.08);
    ctx.lineTo(size * 0.44, -size * 0.32);
    ctx.lineTo(size * 0.44, -size * 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a5f14';
    ctx.fillRect(-size * 0.12, -size * 0.3, size * 0.24, size * 0.18);
    ctx.fillStyle = '#f4d47c';
    ctx.beginPath();
    ctx.arc(0, size * 0.08, size * 0.09, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
