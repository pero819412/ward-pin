import { createGame, playTurn, previewTurn, nextSeed } from './table.js';
import { render } from './render.js';
import { shotScene } from './shots.js';
import { installInput } from './input.js';
import { unlockAudio, playSound, muteAudio } from './audio.js';

const canvas = document.getElementById('table');
const ctx = canvas.getContext('2d', { alpha: false });
const query = new URLSearchParams(location.search);
const seed = query.has('seed') ? Number(query.get('seed')) >>> 0 : 181226;
const shot = query.get('shot');
const frozen = ['title', 'table', 'win', 'loss'].includes(shot);
const scene = frozen ? shotScene(shot, seed) : { state: createGame(seed), screen: 'title', selected: 0 };
let clock = 0;
const game = {
  state: scene.state,
  ui: { screen: scene.screen, selected: scene.selected, frozen, help: false, muted: false, animation: null, effect: null, busyUntil: 0, dealAt: null },
  unlock: unlockAudio,
  select(slot) {
    this.ui.selected = slot;
    const preview = previewTurn(this.state, slot);
    document.getElementById('spoken').textContent = preview.text;
  },
  start(newNight) {
    const deal = newNight ? nextSeed(this.state.seed) : this.state.seed;
    this.state = createGame(deal);
    Object.assign(this.ui, { screen: 'duel', selected: 0, frozen: false, animation: null, help: false, busyUntil: 0, dealAt: clock });
    playSound('click'); this.select(0);
  },
  title() { this.ui.screen = 'title'; this.ui.help = false; this.ui.animation = null; this.ui.frozen = false; },
  mute() { this.ui.muted = !this.ui.muted; muteAudio(this.ui.muted); },
  play(slot) {
    if (clock < this.ui.busyUntil || this.state.phase !== 'duel') return;
    const before = structuredClone(this.state);
    const card = before.you.hand[slot];
    const result = playTurn(this.state, slot);
    if (!result.ok) { document.getElementById('spoken').textContent = result.reason; return; }
    this.ui.frozen = false;
    this.ui.animation = { card, slot, wardLength: before.you.ward.length, result, jammed: result.jammed, before, time: clock };
    this.ui.effect = { time: clock, damage: result.events.some(event => event.type === 'damage') };
    this.ui.busyUntil = clock + 820;
    this.ui.selected = Math.min(slot, this.state.you.hand.length - 1);
    playSound(result.phase !== 'duel' ? result.phase : result.jammed ? 'jam' : result.you?.fourth ? 'fourth' : result.you?.kind || 'click');
    document.getElementById('spoken').textContent = result.text;
  },
};

installInput(canvas, game);
canvas.focus();
function frame(timestamp) {
  clock = timestamp;
  const animation = game.ui.animation;
  // Finish the player's snap and the rival's answer before unveiling the ending.
  const showingState = animation && timestamp - animation.time < 480 && game.state.phase !== 'duel' ? animation.before : game.state;
  render(ctx, showingState, game.ui, game.ui.frozen ? 480 : timestamp);
  if (animation && timestamp - animation.time > 1050) game.ui.animation = null;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small inspectable API lets headless checks use the same logic and real input.
globalThis.WARD_PIN = {
  get state() { return game.state; },
  get ui() { return game.ui; },
  preview: slot => previewTurn(game.state, slot),
  play: slot => game.play(slot),
  start: newNight => game.start(!!newNight),
  renderNow: () => render(ctx, game.state, game.ui, game.ui.frozen ? 480 : clock),
};
globalThis.WARD_PIN_READY = true;
