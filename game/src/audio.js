// All sound is synthesized with WebAudio oscillators — no audio files, no
// network. The context is created on the first user gesture (browsers block
// audio before one), and every effect is a short envelope over one or two
// oscillators, so the game stays silent in screenshots and headless runs.
let audioCtx = null;

function ensureContext(world) {
  if (world && world.muted) return null;
  if (audioCtx === null) {
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') void audioCtx.resume();
  return audioCtx;
}

function tone(world, freq, dur, type, vol, slideTo) {
  const ctx = ensureContext(world);
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  gain.gain.setValueAtTime(vol, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + dur);
}

/** A soft click for any hotspot press. */
export function playClick(world) {
  tone(world, 660, 0.07, 'sine', 0.12);
}

/** A bright two-note chime for picking an item up. */
export function playPickup(world) {
  tone(world, 880, 0.12, 'sine', 0.14);
  setTimeout(() => tone(world, 1318, 0.18, 'sine', 0.12), 90);
}

/** A low creak for the lighthouse door swinging open. */
export function playCreak(world) {
  tone(world, 140, 0.5, 'sawtooth', 0.06, 70);
}

/** A warm shimmer for the lamp catching light. */
export function playIgnite(world) {
  tone(world, 523, 0.4, 'triangle', 0.12, 1046);
  setTimeout(() => tone(world, 784, 0.5, 'triangle', 0.1, 1568), 120);
}

/** A short rising fanfare when the lamp is lit and the game is won. */
export function playFanfare(world) {
  [523, 659, 784, 1046].forEach((freq, i) => {
    setTimeout(() => tone(world, freq, 0.35, 'triangle', 0.12), i * 130);
  });
}

/** A gentle meow-ish blip when Miso the cat answers. */
export function playMeow(world) {
  tone(world, 700, 0.16, 'sine', 0.1, 990);
  setTimeout(() => tone(world, 880, 0.12, 'sine', 0.08, 660), 140);
}
