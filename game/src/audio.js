// Small WebAudio bleeps, generated in code — no audio files, no network.
// Every sound is a short oscillator phrase: a click, a pickup, a key, a lock,
// oil pouring, a lens seating, and the lamp catching light.

let audioCtx = null;

/** Create the context on the first user gesture; browsers forbid sound before it. */
export function ensureAudio() {
  if (audioCtx) return audioCtx;
  try {
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  } catch {
    audioCtx = null;
  }
  return audioCtx;
}

/** One soft tone: frequency, length, shape and volume. */
function blip(freq, seconds, type, volume, when) {
  const ctx = ensureAudio();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') void ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const t = ctx.currentTime + (when ?? 0);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(volume, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + seconds + 0.05);
  } catch {
    // Sound is garnish: a failed blip never stops the game.
  }
}

/** Play the named game sound. Unknown names fall back to a plain click. */
export function playSound(name) {
  switch (name) {
    case 'click':
      blip(660, 0.07, 'triangle', 0.12, 0);
      break;
    case 'walk':
      blip(220, 0.05, 'sine', 0.05, 0);
      break;
    case 'talk':
      blip(520, 0.09, 'sine', 0.1, 0);
      blip(620, 0.09, 'sine', 0.08, 0.09);
      break;
    case 'take':
      blip(440, 0.08, 'triangle', 0.14, 0);
      blip(660, 0.1, 'triangle', 0.14, 0.08);
      break;
    case 'key':
      blip(880, 0.07, 'square', 0.06, 0);
      blip(1174, 0.12, 'square', 0.06, 0.08);
      break;
    case 'unlock':
      blip(330, 0.08, 'triangle', 0.14, 0);
      blip(494, 0.08, 'triangle', 0.14, 0.09);
      blip(659, 0.14, 'triangle', 0.14, 0.18);
      break;
    case 'locked':
      blip(180, 0.12, 'square', 0.08, 0);
      blip(150, 0.16, 'square', 0.08, 0.12);
      break;
    case 'oil':
      blip(300, 0.3, 'sine', 0.1, 0);
      blip(360, 0.3, 'sine', 0.08, 0.1);
      blip(420, 0.3, 'sine', 0.08, 0.2);
      break;
    case 'fit':
      blip(740, 0.1, 'sine', 0.12, 0);
      blip(988, 0.18, 'sine', 0.12, 0.1);
      break;
    case 'light':
      blip(523, 0.16, 'triangle', 0.14, 0);
      blip(659, 0.16, 'triangle', 0.14, 0.14);
      blip(784, 0.16, 'triangle', 0.14, 0.28);
      blip(1046, 0.4, 'triangle', 0.16, 0.42);
      blip(1318, 0.5, 'sine', 0.1, 0.56);
      break;
    default:
      blip(660, 0.07, 'triangle', 0.12, 0);
      break;
  }
}
