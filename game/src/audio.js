// Tiny WebAudio synth for Emberfall Duels: card snaps, hits and
// flourishes with no audio files and no network.

let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, duration, type = 'sine', gainValue = 0.12) {
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  const t = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(gainValue, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + duration + 0.02);
}

export function playSound(name) {
  try {
    if (name === 'draw') { tone(520, 0, 0.12, 'triangle', 0.06); tone(780, 0.05, 0.12, 'triangle', 0.05); }
    else if (name === 'play') { tone(340, 0, 0.1, 'triangle', 0.1); tone(510, 0.04, 0.14, 'triangle', 0.08); }
    else if (name === 'hit') { tone(160, 0, 0.22, 'sawtooth', 0.1); tone(90, 0.02, 0.26, 'square', 0.06); }
    else if (name === 'guard') { tone(260, 0, 0.2, 'sine', 0.1); tone(390, 0.06, 0.22, 'sine', 0.08); }
    else if (name === 'heal') { tone(440, 0, 0.2, 'sine', 0.08); tone(660, 0.1, 0.26, 'sine', 0.08); }
    else if (name === 'turn') { tone(300, 0, 0.14, 'triangle', 0.07); }
    else if (name === 'win') { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.4, 'triangle', 0.11)); }
    else if (name === 'loss') { [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.42, 'sine', 0.1)); }
    else if (name === 'draft') { [659, 880, 1174].forEach((f, i) => tone(f, i * 0.09, 0.34, 'triangle', 0.1)); }
    else if (name === 'deny') { tone(140, 0, 0.16, 'square', 0.06); }
  } catch {
    // Sound is decoration; never let it break a duel.
  }
}

// Optional background music: a slow pentatonic loop synthesized with
// WebAudio (no files, no network). Off by default; M toggles it.
let musicTimer = null;
let musicStep = 0;
const MELODY = [220, 261.63, 329.63, 392, 329.63, 261.63, 196, 261.63,
                174.61, 220, 261.63, 329.63, 293.66, 220, 196, 164.81];
const BASS = [110, 87.31, 98, 82.41];

export function isMusicOn() { return musicTimer !== null; }

export function toggleMusic() {
  try {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
      return false;
    }
    ensureContext();
    const playStep = () => {
      const note = MELODY[musicStep % MELODY.length];
      tone(note, 0, 0.85, 'triangle', 0.045);
      if (musicStep % 4 === 0) tone(BASS[(musicStep / 4) % BASS.length], 0, 1.8, 'sine', 0.05);
      if (musicStep % 8 === 4) tone(note * 2, 0.22, 0.5, 'sine', 0.018);
      musicStep += 1;
    };
    playStep();
    musicTimer = setInterval(playStep, 460);
    return true;
  } catch {
    musicTimer = null;
    return false;
  }
}
