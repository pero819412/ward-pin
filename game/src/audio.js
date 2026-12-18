let context;
let muted = false;

export function muteAudio(value) { muted = value; }

export function unlockAudio() {
  if (!context) {
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (Audio) context = new Audio();
  }
  if (context?.state === 'suspended') context.resume().catch(() => {});
}

function tone(frequency, start, duration, volume = .06, type = 'sine') {
  if (!context || muted) return;
  const oscillator = context.createOscillator(); const envelope = context.createGain();
  oscillator.type = type; oscillator.frequency.setValueAtTime(frequency, start);
  envelope.gain.setValueAtTime(.0001, start);
  envelope.gain.exponentialRampToValueAtTime(volume, start + .008);
  envelope.gain.exponentialRampToValueAtTime(.0001, start + duration);
  oscillator.connect(envelope); envelope.connect(context.destination);
  oscillator.start(start); oscillator.stop(start + duration + .01);
}

export function playSound(kind) {
  if (!context || muted) return;
  const now = context.currentTime;
  if (kind === 'win') { [392, 587, 784].forEach((f, i) => tone(f, now + i * .16, .65, .07)); }
  else if (kind === 'loss') { tone(220, now, .45, .08); tone(147, now + .2, .8, .07); }
  else if (kind === 'jam') { tone(89, now, .2, .12, 'triangle'); tone(178, now + .03, .13, .04); }
  else if (kind === 'true ward') { tone(659, now, .2); tone(988, now + .08, .32); }
  else if (kind === 'fourth') { [523, 659, 1047].forEach((f, i) => tone(f, now + i * .05, .23)); }
  else { tone(320, now, .06, .045, 'triangle'); tone(1420, now + .01, .045, .015); }
}
