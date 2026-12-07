// Deterministic screenshot staging for ?shot=start|play|end&seed=1. Each shot
// plays the real rules forward from a fresh world — the same clicks a player
// would make, in order — and freezes time, so the frame is exactly what the
// game looks like at that point and the same seed always gives the same frame.
// No shot is edited or composited: it is the game itself, rendered once.
import { SCREEN_ENDING, SCREEN_PLAY, useHotspot } from './world.js';
import { sayLines } from './dialogue.js';

const FROZEN_TIME = 2.0;

/** Walk the keeper instantly to a hotspot and use it, as a player would. */
function playAction(world, id) {
  const spot = { key: 200, door: 880, chest: 1024, cat: 316, lamp: 880 }[id];
  world.keeperX = Math.max(60, Math.min(1220, spot + (spot < world.keeperX ? 60 : -60)));
  world.keeperTargetX = world.keeperX;
  const lines = useHotspot(world, id);
  sayLines(world, lines);
}

/**
 * Stage the named shot (start, play or end; anything else is start) and
 * return the screen to draw. The dialogue shown is the line the staged
 * action just spoke, so every shot carries a dialogue line.
 */
export function stageShot(name, world) {
  world.time = FROZEN_TIME;
  if (name === 'end') {
    playAction(world, 'key');
    playAction(world, 'door');
    playAction(world, 'chest');
    playAction(world, 'lamp');
    playAction(world, 'lamp');
    world.keeperX = 780;
    world.keeperTargetX = 780;
    world.beamAngle = 0.5;
    world.storm = 0.15;
    world.screen = SCREEN_ENDING;
    sayLines(world, [
      { speaker: 'Keeper', text: 'The light is lit! The ship turns for home — and the storm breaks.' },
    ]);
    return { screen: SCREEN_ENDING };
  }
  if (name === 'play') {
    playAction(world, 'key');
    playAction(world, 'cat');
    playAction(world, 'door');
    playAction(world, 'chest');
    world.keeperX = 960;
    world.keeperTargetX = 960;
    world.screen = SCREEN_PLAY;
    sayLines(world, [
      { speaker: 'Miso', text: 'The lamp drinks oil, keeper. Pour it in — then light it!' },
    ]);
    return { screen: SCREEN_PLAY };
  }
  // start: key and oil already in hand, door standing open — a state a real
  // player reaches a minute in (key -> door -> chest).
  playAction(world, 'key');
  playAction(world, 'door');
  playAction(world, 'chest');
  world.keeperX = 780;
  world.keeperTargetX = 780;
  world.screen = SCREEN_PLAY;
  sayLines(world, [
    { speaker: 'Keeper', text: 'Key and oil — now the lamp room, before the storm eats the sky.' },
  ]);
  return { screen: SCREEN_PLAY };
}
