// The Lighthouse Keeper's Last Light — a complete point-and-click game.
// One painted island scene (all art drawn in code), a keeper who walks to
// what you click, a cat who remembers being talked to, and a story puzzle:
// brass key -> lighthouse door -> lamp oil -> lit lamp, before the storm.
// Click a glowing hotspot, or Tab to cycle them and Enter to use one.
// M mutes the sound, R plays again after the ending.
import { freshWorld, stepWorld, SCREEN_ENDING, SCREEN_PLAY, SCREEN_TITLE } from './world.js';
import { currentLine } from './dialogue.js';
import { renderFrame, VIEW_W, VIEW_H } from './render.js';
import { handleClick, handleHover, handleKey, runQueuedAction } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const tooltip = document.getElementById('tooltip');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') ?? '1');

const world = freshWorld();
let pendingAction = null;
let lastTime = performance.now();

/** Queue a hotspot action: it runs once the keeper has walked over. */
function queueAction(id) {
  pendingAction = id;
}

function queueShotFrame() {
  // Screenshot mode (?shot=start|play|end): stage the frame and paint once.
  stageShot(shotName, world);
  renderFrame(ctx, world, currentLine(world));
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW_W / rect.width),
    y: (event.clientY - rect.top) * (VIEW_H / rect.height),
  };
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  stepWorld(world, dt);
  if (pendingAction !== null) {
    const arrived = !world.keeperWalking && Math.abs(world.keeperTargetX - world.keeperX) < 3;
    if (arrived) {
      const action = pendingAction;
      pendingAction = null;
      runQueuedAction(world, action);
    }
  }
  renderFrame(ctx, world, currentLine(world));
  requestAnimationFrame(frame);
}

canvas.addEventListener('click', (event) => {
  const point = canvasPoint(event);
  handleClick(world, point.x, point.y, queueAction);
});

canvas.addEventListener('mousemove', (event) => {
  const point = canvasPoint(event);
  const spot = handleHover(world, point.x, point.y);
  canvas.style.cursor = spot ? 'pointer' : 'default';
  if (spot) {
    tooltip.textContent = spot.hint;
    tooltip.style.display = 'block';
    tooltip.style.left = `${event.clientX + 14}px`;
    tooltip.style.top = `${event.clientY + 14}px`;
  } else {
    tooltip.style.display = 'none';
  }
});

canvas.addEventListener('mouseleave', () => {
  world.hovered = null;
  tooltip.style.display = 'none';
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Tab') event.preventDefault();
  handleKey(world, event.key, queueAction);
});

// Deterministic screenshots: paint the staged frame once, no loop, no clock.
if (shotName) {
  void seed;
  queueShotFrame();
} else {
  requestAnimationFrame(frame);
}

// Expose the world for play-testing from the console (no network involved).
window.__keeperWorld = world;
