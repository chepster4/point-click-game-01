// Mouse, touch and keyboard input: hovering a hotspot shows its hint and a
// pointer cursor, clicking one makes the keeper walk over and use it at once,
// Tab cycles the hotspots and Enter uses the focused one, so the game is fully
// playable with keyboard and mouse.
import { HOTSPOTS, hotspotById, hotspotVisible, useHotspot } from './world.js';
import { advanceDialogue, isDialogueShowing, sayLines } from './dialogue.js';
import { playClick, playCreak, playFanfare, playIgnite, playMeow, playPickup } from './audio.js';

export function hotspotAt(world, x, y) {
  for (const spot of HOTSPOTS) {
    if (!hotspotVisible(world, spot.id)) continue;
    const dx = x - spot.x;
    const dy = y - spot.y;
    if (dx * dx + dy * dy <= spot.r * spot.r) return spot;
  }
  return null;
}

function playUseSound(world, id) {
  if (id === 'key' || id === 'chest') playPickup(world);
  else if (id === 'door') playCreak(world);
  else if (id === 'cat') playMeow(world);
  else if (id === 'lamp') {
    if (world.lampLit) playFanfare(world);
    else if (world.oilPoured) playIgnite(world);
    else playClick(world);
  } else playClick(world);
}

/**
 * Handle a click at canvas coordinates (x, y). The keeper walks to the
 * hotspot first and the action runs when he arrives; clicks on empty ground
 * just walk him there. Returns nothing; the game loop runs pending actions.
 */
export function handleClick(world, x, y, queueAction) {
  if (world.screen === 'title') {
    world.screen = 'play';
    sayLines(world, [
      { speaker: 'Keeper', text: 'The storm is coming. I must light the lamp before dark.' },
      { speaker: 'Keeper', text: 'The brass key hangs by the cottage door. Miso may know more.' },
    ]);
    playClick(world);
    return;
  }
  if (world.screen === 'ending') {
    resetToStart(world);
    return;
  }
  if (isDialogueShowing(world)) {
    advanceDialogue(world);
    playClick(world);
    return;
  }
  const spot = hotspotAt(world, x, y);
  if (spot) {
    world.keeperTargetX = Math.max(60, Math.min(1220, spot.x + (spot.x < world.keeperX ? 60 : -60)));
    queueAction(spot.id);
    world.hovered = spot.id;
    return;
  }
  // Empty ground: walk there, nothing else.
  world.keeperTargetX = Math.max(40, Math.min(1240, x));
  world.walkFlash = 0.4;
}

/** Restart after the ending, keeping the same world object. */
export function resetToStart(world) {
  const muted = world.muted;
  const fresh = {
    screen: 'play',
    time: 0,
    hasKey: false,
    hasOil: false,
    oilPoured: false,
    doorOpen: false,
    chestOpen: false,
    lampLit: false,
    catTalks: 0,
    keeperX: 430,
    keeperTargetX: 430,
    keeperWalking: false,
    keeperFace: 1,
    beamAngle: -0.5,
    storm: 1,
    dialogue: [],
    dialogIndex: 0,
    selectedItem: null,
    muted,
    hovered: null,
    walkFlash: 0,
  };
  Object.assign(world, fresh);
  sayLines(world, [
    { speaker: 'Keeper', text: 'The storm is coming. I must light the lamp before dark.' },
  ]);
}

/** Run a queued hotspot action once the keeper has arrived. */
export function runQueuedAction(world, id) {
  const wasLit = world.lampLit;
  const lines = useHotspot(world, id);
  playUseSound(world, id);
  if (world.lampLit && !wasLit) playFanfare(world);
  sayLines(world, lines);
}

/** Hover tracking: which hotspot the pointer is over, for cursor + tooltip. */
export function handleHover(world, x, y) {
  const spot = hotspotAt(world, x, y);
  world.hovered = spot ? spot.id : null;
  return spot;
}

/** Keyboard: Tab cycles hotspots, Enter uses the hovered one, M mutes, R restarts. */
export function handleKey(world, key, queueAction) {
  if (key === 'm' || key === 'M') {
    world.muted = !world.muted;
    return;
  }
  if (world.screen === 'ending' && (key === 'r' || key === 'R')) {
    resetToStart(world);
    return;
  }
  if (world.screen === 'title' && (key === 'Enter' || key === ' ')) {
    handleClick(world, 640, 360, queueAction);
    return;
  }
  if (isDialogueShowing(world) && (key === 'Enter' || key === ' ' || key === 'Escape')) {
    advanceDialogue(world);
    return;
  }
  if (key === 'Tab') {
    const visible = HOTSPOTS.filter((spot) => hotspotVisible(world, spot.id));
    if (visible.length === 0) return;
    const current = visible.findIndex((spot) => spot.id === world.hovered);
    const next = visible[(current + 1) % visible.length];
    world.hovered = next.id;
    return;
  }
  if ((key === 'Enter' || key === ' ') && world.hovered) {
    const spot = hotspotById(world.hovered);
    if (spot) {
      world.keeperTargetX = Math.max(60, Math.min(1220, spot.x + (spot.x < world.keeperX ? 60 : -60)));
      queueAction(spot.id);
    }
  }
}
