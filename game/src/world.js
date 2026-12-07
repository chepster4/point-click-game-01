// The world of "The Lighthouse Keeper's Last Light": one painted island scene,
// its hotspots, the inventory items and the story puzzle chain.
// Chain: take the brass key -> unlock the lighthouse door -> take the lamp oil
// from the tool chest -> pour the oil into the lamp -> light the lamp -> the
// storm breaks and the ship comes home. The cat remembers being talked to.

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_ENDING = 'ending';

export const HOTSPOT_KEY = 'key';
export const HOTSPOT_DOOR = 'door';
export const HOTSPOT_CHEST = 'chest';
export const HOTSPOT_CAT = 'cat';
export const HOTSPOT_LAMP = 'lamp';

export const ITEM_KEY = 'brass-key';
export const ITEM_OIL = 'lamp-oil';

/** Where each hotspot sits in the 1280x720 scene, and what it is called. */
export const HOTSPOTS = [
  { id: HOTSPOT_KEY, label: 'Brass Key', hint: 'Take the brass key', x: 200, y: 448, r: 34 },
  { id: HOTSPOT_DOOR, label: 'Lighthouse Door', hint: 'Open the lighthouse door', x: 880, y: 468, r: 58 },
  { id: HOTSPOT_CHEST, label: 'Tool Chest', hint: 'Open the tool chest', x: 1024, y: 508, r: 46 },
  { id: HOTSPOT_CAT, label: 'Miso the Cat', hint: 'Talk to Miso', x: 316, y: 516, r: 38 },
  { id: HOTSPOT_LAMP, label: 'Lamp Room', hint: 'Light the lamp', x: 880, y: 122, r: 48 },
];

export function hotspotById(id) {
  return HOTSPOTS.find((spot) => spot.id === id) ?? null;
}

/** A fresh world: nothing collected, door locked, lamp dark, cat unmet. */
export function freshWorld() {
  return {
    screen: SCREEN_TITLE,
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
    muted: false,
    hovered: null,
    walkFlash: 0,
  };
}

/** Inventory contents, in strip order: the two objects the game has. */
export function inventoryItems(world) {
  const items = [];
  if (world.hasKey) items.push({ id: ITEM_KEY, name: 'Brass Key' });
  if (world.hasOil) items.push({ id: ITEM_OIL, name: world.oilPoured ? 'Empty Oil Can' : 'Lamp Oil' });
  return items;
}

/** A hotspot is visible (and clickable) in the current world state. */
export function hotspotVisible(world, id) {
  if (id === HOTSPOT_KEY) return !world.hasKey;
  if (id === HOTSPOT_CHEST) return world.doorOpen || world.chestOpen;
  return true;
}

/** What happens when the keeper reaches a hotspot and uses it. Returns the
 *  dialogue lines it produces, so the caller can speak them. */
export function useHotspot(world, id) {
  const lines = [];
  if (id === HOTSPOT_KEY) {
    if (world.hasKey) return lines;
    world.hasKey = true;
    lines.push({ speaker: 'Keeper', text: 'A brass key, still warm from the cottage wall.' });
    lines.push({ speaker: 'Keeper', text: 'This opens the lighthouse door. The storm will not wait.' });
    return lines;
  }
  if (id === HOTSPOT_DOOR) {
    if (!world.doorOpen) {
      if (!world.hasKey) {
        lines.push({ speaker: 'Keeper', text: 'Locked tight. The key hangs by the cottage door.' });
        return lines;
      }
      world.doorOpen = true;
      lines.push({ speaker: 'Keeper', text: 'The door swings open — salt air, old oil, and the stairs up.' });
      lines.push({ speaker: 'Keeper', text: 'The tool chest by the tower should hold lamp oil.' });
      return lines;
    }
    lines.push({ speaker: 'Keeper', text: 'The door stands open. Up the stairs, the lamp room waits.' });
    return lines;
  }
  if (id === HOTSPOT_CHEST) {
    if (!world.doorOpen) {
      lines.push({ speaker: 'Keeper', text: 'The chest is behind the lighthouse door. The door first.' });
      return lines;
    }
    if (!world.chestOpen) {
      world.chestOpen = true;
      world.hasOil = true;
      lines.push({ speaker: 'Keeper', text: 'Lamp oil, full to the brim. Miso was right, as always.' });
      return lines;
    }
    lines.push({ speaker: 'Keeper', text: 'Only rags and rust left in the chest now.' });
    return lines;
  }
  if (id === HOTSPOT_CAT) {
    world.catTalks += 1;
    if (world.catTalks === 1) {
      lines.push({ speaker: 'Miso', text: 'Mrrp. The lamp drinks oil, keeper. The chest by the tower holds a can.' });
      lines.push({ speaker: 'Miso', text: 'Light it before the storm eats the sky. The ship out there is counting on you.' });
    } else if (!world.lampLit) {
      lines.push({ speaker: 'Miso', text: 'You already know, keeper. Oil first, then light. I remember — do you?' });
    } else {
      lines.push({ speaker: 'Miso', text: 'Purrr. The light is lit. Even the storm is listening now.' });
    }
    return lines;
  }
  if (id === HOTSPOT_LAMP) {
    if (world.lampLit) {
      lines.push({ speaker: 'Keeper', text: 'The lamp burns bright. The ship will see it for miles.' });
      return lines;
    }
    if (!world.hasOil) {
      lines.push({ speaker: 'Keeper', text: 'The lamp is dry as bone. It needs oil from the tool chest first.' });
      return lines;
    }
    if (!world.oilPoured) {
      world.oilPoured = true;
      lines.push({ speaker: 'Keeper', text: 'Oil glugs into the lamp. Now — a spark, and it lives again.' });
      return lines;
    }
    world.lampLit = true;
    world.screen = SCREEN_ENDING;
    lines.push({ speaker: 'Keeper', text: 'The light is lit! The ship turns for home — and the storm breaks.' });
    return lines;
  }
  return lines;
}

/** Step the world forward by dt seconds: keeper walking, lamp beam, storm. */
export function stepWorld(world, dt) {
  world.time += dt;
  const speed = 200;
  const dx = world.keeperTargetX - world.keeperX;
  if (Math.abs(dx) > 2) {
    world.keeperWalking = true;
    world.keeperFace = dx > 0 ? 1 : -1;
    world.keeperX += Math.sign(dx) * Math.min(Math.abs(dx), speed * dt);
  } else {
    world.keeperWalking = false;
  }
  if (world.lampLit) {
    world.beamAngle += dt * 0.9;
    world.storm = Math.max(0, world.storm - dt * 0.25);
  }
  world.walkFlash = Math.max(0, world.walkFlash - dt);
}
