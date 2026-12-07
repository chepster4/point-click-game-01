// The dialogue queue: lines spoken by the keeper and Miso the cat, shown one
// at a time in the dialogue box under the scene. Miso remembers how many times
// the player talked to her — her later lines say so (see world.js).
export function sayLines(world, lines) {
  if (!lines || lines.length === 0) return;
  world.dialogue = lines;
  world.dialogIndex = 0;
}

/** The line currently shown in the dialogue box, or null when it is empty. */
export function currentLine(world) {
  if (world.dialogue.length === 0) return null;
  return world.dialogue[world.dialogIndex] ?? null;
}

/** Move to the next queued line. Returns true when a line is still showing. */
export function advanceDialogue(world) {
  if (world.dialogue.length === 0) return false;
  world.dialogIndex += 1;
  if (world.dialogIndex >= world.dialogue.length) {
    world.dialogue = [];
    world.dialogIndex = 0;
    return false;
  }
  return true;
}

/** Is the dialogue box showing a line right now? */
export function isDialogueShowing(world) {
  return world.dialogue.length > 0;
}
