import { drawRoom, drawIvo, drawStrongbox, drawPin, drawParticles } from './art.js';
import { text, box, rule, button, wrap, METALS, PAPER, GOLD, SEA } from './drawing.js';
import { drawCard, drawWard } from './cards.js';
import { drawTeeth, drawLockRing } from './teeth.js';
import { cost, cardName } from './ward.js';
import { affordableSlots, previewTurn } from './table.js';

export const HAND = { x: 290, y: 520, w: 142, h: 172, step: 160 };
export const PLAY = { x: 475, y: 615, w: 330, h: 55 };
export const REMATCH = { x: 383, y: 634, w: 246, h: 49 };
export const NEW_NIGHT = { x: 650, y: 634, w: 246, h: 49 };
export const HELP = { x: 1108, y: 674, w: 150, h: 33 };

function dealOffset(ui, t, slot) {
  if (ui.frozen || ui.dealAt === null || ui.dealAt === undefined) return 0;
  const progress = Math.max(0, Math.min(1, (t - ui.dealAt - slot * 55) / 440));
  return Math.pow(1 - progress, 3) * 210;
}

function smallHeader(ctx, state, screen, muted) {
  text(ctx, 'WARD & PIN', 31, 39, 30, '#e8c68a', 'left', 'serif');
  text(ctx, 'HARROW-ON-KEEL  /  THE SUNKEN STRONGROOM', 643, 35, 18, '#b5bda1', 'center');
  text(ctx, `DEAL ${state.seed}`, 1249, 34, 18, '#d9c99f', 'right', 'mono');
  rule(ctx, 31, 54, 1218, '#947a49');
}

function deckStack(ctx, count) {
  for (let i = 3; i >= 0; i--) {
    box(ctx, 1122 + i * 2, 533 - i * 3, 100, 120, 5, '#0b2824', '#998358');
  }
  box(ctx, 1133, 539, 80, 102, 3, null, '#83794d');
  ctx.save(); ctx.translate(1174, 587); ctx.rotate(Math.PI / 4);
  box(ctx, -24, -24, 48, 48, 2, '#173a2e', '#b79c62');
  box(ctx, -15, -15, 30, 30, 1, null, '#756c42'); ctx.restore();
  text(ctx, count, 1174, 596, 31, '#d7bf8d', 'center', 'mono', 'bold');
  text(ctx, 'IN DECK', 1174, 667, 18, '#bbbf9f', 'center');
}

function previewWords(state, selection) {
  if (selection < 0 || !state.you.hand[selection]) return { line: 'Choose a pin. Read the whole turn before you commit.', totals: 'Hover a card or use the arrow keys.', label: 'YOUR NEXT MOVE' };
  const card = state.you.hand[selection];
  const p = previewTurn(state, selection);
  const label = `IF YOU PLAY ${cardName(card).toUpperCase()}`;
  if (!p.ok) return { label, line: p.reason, totals: 'Choose a card with a price you can pay.' };
  let line;
  if (p.rake) line = 'Rake: discard this pin and gain 2 clicks. His pin resolves for free.';
  else {
    const m = p.you;
    line = `${m.kind === 'start' ? 'Start a ward' : m.kind === 'break' ? 'Break the row' : m.kind[0].toUpperCase() + m.kind.slice(1)}${m.fourth ? ' + fourth pin' : ''}. Ivo loses ${m.damage} teeth.`;
    if (p.jammed) line += ` Jam: his ${cardName(p.jammed).toLowerCase()} is flung.`;
    else if (p.phase === 'win') line += ' The lock turns.';
    else line += ` You lose ${p.ivo?.damage || 0} teeth.`;
  }
  return { label, line, totals: `After this turn: your teeth ${state.you.teeth} → ${p.totals.you}; Ivo’s teeth ${state.ivo.teeth} → ${p.totals.ivo}.` };
}

export function drawTable(ctx, state, ui, t = 0) {
  drawRoom(ctx, t, 'duel'); smallHeader(ctx, state, 'duel', ui.muted);
  // A narrow rail keeps both life totals distinct from the two open hands.
  box(ctx, 27, 75, 227, 587, 7, '#071d1bba', '#78683f');
  drawIvo(ctx, 42, 74, .77);
  text(ctx, 'IVO PELL', 154, 102, 18, SEA, 'left', 'sans', 'bold');
  text(ctx, 'Never bluffs.', 154, 129, 18, '#c3c8ac');
  drawTeeth(ctx, state.ivo, 47, 238, 'IVO', SEA);
  rule(ctx, 48, 402, 181, '#4a6554');
  drawTeeth(ctx, state.you, 47, 446, 'YOU', GOLD);
  text(ctx, `TURN ${state.round}`, 47, 644, 18, '#b9bc9e', 'left', 'mono');

  if (state.reckless) {
    box(ctx, 282, 60, 496, 30, 3, '#5c322c', '#ba8270');
    text(ctx, 'IVO STOPS CARING', 530, 82, 19, '#f1c39f', 'center', 'sans', 'bold');
  } else text(ctx, 'HIS HAND  /  FACE UP', 290, 81, 18, '#c5c5a6');
  state.ivo.hand.forEach((card, i) => drawCard(ctx, card, 290 + i * 122, 98 - dealOffset(ui, t, i), 108, 145));
  text(ctx, 'THE PIN HE WILL PLAY', 1013, 81, 18, '#c9c7a5', 'center');
  drawLockRing(ctx, 1009, 226, state.you.teeth, state.ivo.teeth, t);
  if (state.keyhole) drawCard(ctx, state.keyhole, 939, 123, 140, 190);
  else text(ctx, 'RAKE', 1009, 231, 30, PAPER, 'center', 'serif');
  box(ctx, 879, 319, 260, 31, 3, '#18382e', '#b69859');
  text(ctx, 'IVO SETS NEXT', 1009, 342, 19, '#e3d19d', 'center', 'sans', 'bold');

  drawWard(ctx, state.you.ward, 290, 289, 'YOUR', t);
  drawWard(ctx, state.ivo.ward, 575, 289, 'HIS', t);
  // Chalk is an audit of the visible card, never an obscuring tooltip.
  box(ctx, 861, 361, 355, 70, 5, '#0b2521', '#4d6b54');
  text(ctx, state.intent?.label || 'He rakes for clicks.', 1038, 387, 19, '#d7e3c7', 'center');
  text(ctx, state.intent?.chalk || 'His next pin is unaffordable.', 1038, 415, 18, '#aabf9e', 'center');

  const preview = previewWords(state, ui.selected);
  box(ctx, 282, 443, 943, 61, 5, '#071e1ce8', '#9e8553');
  text(ctx, preview.line, 301, 467, 20, '#f0ddb0');
  text(ctx, preview.totals, 301, 494, 18, '#accdb8');
  const rake = !affordableSlots(state).length;
  if (rake && state.phase === 'duel') text(ctx, 'RAKE', 1174, 511, 18, GOLD, 'center', 'sans', 'bold');
  state.you.hand.forEach((card, i) => {
    const lift = ui.selected === i ? 8 : 0;
    drawCard(ctx, card, HAND.x + i * HAND.step, HAND.y - lift + dealOffset(ui, t, i), HAND.w, HAND.h, { selected: ui.selected === i, slot: i, disabled: !rake && cost(card) > state.you.clicks });
  });
  deckStack(ctx, state.deck.length);
  text(ctx, '1–5 play · ← → preview · Enter commit', 290, 716, 18, '#9eb5a1');
  text(ctx, `H rules · ${ui.muted ? 'M sound off' : 'M sound on'} · Esc title`, 1234, 716, 18, '#9eb5a1', 'right');
  // A quiet material flourish never sits over a card's number.
  if (ui.frozen || (ui.effect?.damage && t - ui.effect.time < 850)) drawParticles(ctx, 833, 288, ui.frozen ? 480 : t - ui.effect.time, '#d4ad64');
}

export function drawTitle(ctx, state, ui, t = 0) {
  drawRoom(ctx, t, 'title');
  // The empty lock and Ivo's still face make the setting a place before play.
  box(ctx, 46, 52, 1188, 619, 8, '#071b18ad', '#9c824c');
  text(ctx, 'A DUEL BENEATH THE HARBOR', 640, 96, 20, '#b2c4ab', 'center');
  rule(ctx, 380, 113, 520, '#84764b');
  text(ctx, 'WARD & PIN', 640, 207, 102, '#f0d4a0', 'center', 'serif');
  text(ctx, 'One lock. Two pickers. Fourteen teeth.', 640, 247, 26, '#e0d0a8', 'center', 'serif');
  text(ctx, 'Match metal or the next number; both at once cracks his teeth.', 640, 289, 22, '#d9ddbf', 'center');
  text(ctx, 'Deep iron jams the pin already waiting in the keyhole.', 640, 320, 22, '#d9ddbf', 'center');
  drawIvo(ctx, 92, 330, 1.19);
  text(ctx, 'Ivo never bluffs.', 171, 559, 21, '#d2c99f', 'center', 'serif');
  text(ctx, 'YOU 14  /  IVO 14', 171, 601, 21, '#d1b579', 'center', 'mono', 'bold');

  drawCard(ctx, { metal: 'pearl', depth: 5 }, 307, 363, 118, 168, { angle: -.06 });
  drawCard(ctx, { metal: 'pearl', depth: 6 }, 445, 363, 118, 168, { angle: .03 });
  ctx.save(); ctx.strokeStyle = '#ffde95'; ctx.lineWidth = 3; ctx.shadowColor = '#e8bb6a'; ctx.shadowBlur = 19;
  ctx.beginPath(); ctx.moveTo(417, 436); ctx.quadraticCurveTo(434, 411, 452, 437); ctx.stroke(); ctx.restore();
  text(ctx, 'TRUE WARD · 7 TEETH', 435, 565, 21, '#efcb86', 'center', 'sans', 'bold');
  text(ctx, 'A ward is your row of pins.', 435, 596, 18, '#b6c3a6', 'center');

  const keys = ['copper', 'tin', 'iron', 'pearl'];
  keys.forEach((metal, i) => {
    const px = 655 + i * 136;
    if (metal === 'iron') {
      ctx.strokeStyle = '#b19b5d'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(px, 419, 29, 42, 0, 0, Math.PI * 2); ctx.stroke();
      drawPin(ctx, 'tin', px + 10, 390, .64, 4);
      ctx.save(); ctx.translate(px - 10, 390); ctx.rotate(-.48);
      drawPin(ctx, metal, 0, 0, .88, 6); ctx.restore();
    } else drawPin(ctx, metal, px, 383, .88, 6);
    text(ctx, METALS[metal].name, px, 495, 18, '#c6c9af', 'center');
    text(ctx, METALS[metal].job, px, 524, 20, METALS[metal].light, 'center', 'sans', 'bold');
  });
  text(ctx, 'HOLD −1    FEED +2    JAM ≥    SPRING +2', 859, 567, 18, '#c6c6a6', 'center', 'mono');
  text(ctx, `DEAL ${state.seed} · BOTH HANDS FACE UP`, 859, 598, 18, '#a1b6a0', 'center', 'mono');
  button(ctx, 'ENTER  ·  TAKE YOUR SEAT', PLAY.x, PLAY.y, PLAY.w, PLAY.h, true);
  text(ctx, 'H  rules      M  sound      Mouse + keyboard', 640, 706, 18, '#b5bfa6', 'center');
}

function endingButtons(ctx) {
  button(ctx, 'R / ENTER  ·  REMATCH', REMATCH.x, REMATCH.y, REMATCH.w, REMATCH.h, true);
  button(ctx, 'N  ·  NEW NIGHT', NEW_NIGHT.x, NEW_NIGHT.y, NEW_NIGHT.w, NEW_NIGHT.h);
  text(ctx, 'Esc  ·  Return to the strongroom', 640, 710, 18, '#b7c1a5', 'center');
}

export function drawWin(ctx, state, ui, t = 0) {
  drawTable(ctx, state, { ...ui, selected: -1, frozen: false }, t);
  ctx.fillStyle = '#03120fd8'; ctx.fillRect(0, 0, 1280, 720);
  text(ctx, 'YOU WIN', 640, 103, 78, '#f8df9e', 'center', 'serif');
  text(ctx, 'THE LOCK TURNS', 640, 151, 38, '#bdcdb1', 'center', 'serif');
  rule(ctx, 350, 174, 580, '#a28b52');
  drawParticles(ctx, 994, 291, 470, '#ffde8e');
  drawLockRing(ctx, 1009, 226, state.you.teeth, state.ivo.teeth, t, true);
  drawStrongbox(ctx, 805, 283, 1.38, true, t);
  text(ctx, 'The council’s secrets meet the light.', 978, 544, 21, '#dbc49a', 'center', 'serif');
  const move = state.last?.you;
  const last = move?.card || state.you.ward.at(-1);
  const previous = move?.previous || state.you.ward.at(-2);
  if (previous) drawCard(ctx, previous, 282, 235, 170, 236, { angle: -.05 });
  if (last) drawCard(ctx, last, 478, 235, 170, 236, { angle: .025 });
  ctx.save(); ctx.strokeStyle = '#ffe8ac'; ctx.lineWidth = 5; ctx.shadowColor = '#ecc073'; ctx.shadowBlur = 24;
  ctx.beginPath(); ctx.moveTo(443, 343); ctx.quadraticCurveTo(466, 304, 484, 343); ctx.stroke(); ctx.restore();
  text(ctx, (move?.kind || 'WARD').toUpperCase(), 467, 516, 30, '#f1d18f', 'center', 'serif');
  text(ctx, `${move?.damage ?? 0} TEETH`, 467, 551, 26, '#bcd8bf', 'center', 'mono', 'bold');
  const sentence = previous && last ? `${cardName(last)} ${move?.kind === 'true ward' ? 'true-warded' : 'bound'} off ${cardName(previous).toLowerCase()}. Ivo’s teeth: ${state.ivo.teeth}.` : 'The final pin gives way.';
  text(ctx, sentence, 640, 583, 19, '#bcc8aa', 'center');
  text(ctx, `YOU ${state.you.teeth}   /   IVO ${state.ivo.teeth}`, 640, 617, 29, '#f0d5a1', 'center', 'mono', 'bold');
  endingButtons(ctx);
}

function floodPorthole(ctx, t) {
  ctx.save(); ctx.translate(182, 253);
  ctx.fillStyle = '#9f8a4a'; ctx.beginPath(); ctx.ellipse(0, 0, 127, 159, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 0, 113, 145, 0, 0, Math.PI * 2); ctx.clip();
  const water = ctx.createLinearGradient(0, -145, 0, 155); water.addColorStop(0, '#31796c'); water.addColorStop(.3, '#174d4b'); water.addColorStop(1, '#031c24');
  ctx.fillStyle = water; ctx.fillRect(-120, -155, 240, 310);
  for (let i = 0; i < 13; i++) {
    const y = -100 + i * 20;
    ctx.strokeStyle = `rgba(141,213,186,${.15 + (i % 4) * .025})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-130, y); ctx.bezierCurveTo(-50, y + 18, 45, y - 20, 130, y + 6); ctx.stroke();
  }
  ctx.strokeStyle = '#8bc3b080'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-10, -145); ctx.lineTo(-23, -65); ctx.lineTo(12, -29); ctx.lineTo(-6, 9); ctx.lineTo(31, 62); ctx.stroke();
  for (let i = 0; i < 20; i++) {
    ctx.beginPath(); ctx.arc(-95 + (i * 61 % 188), -125 + (i * 47 % 278), 2 + (i % 3), 0, 2 * Math.PI); ctx.stroke();
  }
  ctx.restore();
}

export function drawLoss(ctx, state, ui, t = 0) {
  drawRoom(ctx, t, 'loss'); ctx.fillStyle = '#05181b8c'; ctx.fillRect(0, 0, 1280, 720);
  floodPorthole(ctx, t);
  text(ctx, 'THE WATER TAKES THE ROOM.', 640, 53, 22, '#a8cec0', 'center', 'serif');
  drawIvo(ctx, 797, 80, 2.18, 'loss');
  text(ctx, 'IVO PELL', 946, 470, 23, '#aecfbc', 'center', 'serif');
  text(ctx, `IVO ${state.ivo.teeth}`, 1144, 205, 45, '#d7d7b8', 'center', 'mono', 'bold');
  text(ctx, 'TEETH', 1144, 238, 18, '#8cafa2', 'center');
  text(ctx, `YOU ${state.you.teeth}`, 164, 83, 41, '#d8c6a3', 'center', 'mono', 'bold');
  const killing = state.last?.ivo?.card || state.keyhole;
  drawLockRing(ctx, 558, 259, state.you.teeth, state.ivo.teeth, t);
  if (killing) drawCard(ctx, killing, 474, 141, 170, 236);
  const move = state.last?.ivo;
  text(ctx, killing ? `${cardName(killing)} · ${move?.kind || state.intent?.kind || 'ward'}` : 'The last pin falls.', 558, 409, 22, '#d5d9ba', 'center');
  text(ctx, `${move?.damage ?? state.intent?.damage ?? 0} teeth. He pockets the key.`, 606, 439, 20, '#acc5b5', 'center');
  // Your cards stay face up in defeat; nothing conceals the choice you made.
  state.you.hand.forEach((c, i) => drawCard(ctx, c, 47 + i * 82, 377, 73, 126, { dim: true }));
  ctx.fillStyle = '#04110ef2'; ctx.fillRect(0, 510, 1280, 210);
  text(ctx, 'YOU LOSE', 640, 564, 72, '#e0ccaa', 'center', 'serif');
  text(ctx, 'IVO HAS THE WARD', 640, 606, 31, '#91b9aa', 'center', 'serif');
  endingButtons(ctx);
}

export function drawRules(ctx) {
  ctx.fillStyle = '#020e0df2'; ctx.fillRect(0, 0, 1280, 720);
  box(ctx, 74, 44, 1132, 623, 9, '#112a24', '#b09257');
  text(ctx, 'HOW TO PICK A SUNKEN LOCK', 640, 99, 38, '#edcea0', 'center', 'serif');
  rule(ctx, 115, 121, 1050);
  const lines = [
    'You and Ivo each have 14 teeth. Crack his teeth before he cracks yours.',
    'Gain 2 clicks each turn, up to 6. Play one affordable pin. Price: 1–3 / 4–6 / 7–9 = 1 / 2 / 3 clicks.',
    'Your ward is your row. The first pin starts it; a pin matching neither rule breaks it and starts over.',
    'Match metal = seam, 2 teeth. Neighboring depth = notch, 2. Match both = true ward, 5.',
    'The fourth pin of a bound row adds 2 teeth; the row clears down to that last pin.',
    'COPPER / HOLD: while at the end, reduce the next hit by 1. A hit always cracks at least 1.',
    'TIN / FEED: a successful bind gives 2 clicks. PEARL / SPRING: a true ward adds 2 teeth.',
    'IRON / JAM: depth at least as deep as his keyhole pin flings it away. Your ward still resolves.',
    'The keyhole is his fixed next move. His other four cards are face up. Hover to preview both lives.',
    'If none are affordable: rake one pin, draw one, gain 2 clicks; his keyhole resolves free, no jam.',
    'Both hands refill from one shared 36-pin deck. Discards reshuffle only when it cannot refill.',
    'If refilling is impossible: more teeth wins; an equal count is your loss.',
    'Ivo races a fourth pin, evades your iron, seeks true wards, then binds. At 6 teeth he stops evading.',
    'Arrow keys / Tab: preview. Enter or 1–5: play. Mouse: hover then click. M: mute. Esc: title.',
  ];
  lines.forEach((s, i) => text(ctx, s, 112, 159 + i * 32, 19, i === 3 || i === 7 ? '#f0cf8f' : '#c4d1b6'));
  text(ctx, 'H / ESC  ·  BACK TO THE TABLE', 640, 644, 20, '#e9c88a', 'center', 'sans', 'bold');
}

export function render(ctx, state, ui, t = 0) {
  ctx.clearRect(0, 0, 1280, 720);
  if (ui.screen === 'title') drawTitle(ctx, state, ui, t);
  else if (state.phase === 'win') drawWin(ctx, state, ui, t);
  else if (state.phase === 'loss') drawLoss(ctx, state, ui, t);
  else drawTable(ctx, state, ui, t);
  if (ui.animation) drawTurnAnimation(ctx, ui.animation, t);
  if (ui.help) drawRules(ctx);
}

export function drawTurnAnimation(ctx, animation, t) {
  const elapsed = t - animation.time;
  const p = Math.min(1, elapsed / 400); const ease = 1 - Math.pow(1 - p, 3);
  const from = { x: HAND.x + animation.slot * HAND.step, y: HAND.y };
  const target = animation.result.rake ? { x: 1122, y: 533 } : { x: 290 + Math.min(animation.wardLength, 2) * 85, y: 289 };
  const x = from.x + (target.x - from.x) * ease;
  const y = from.y + (target.y - from.y) * ease - Math.sin(p * Math.PI) * 48;
  if (elapsed < 400) {
    const w = 142 + (73 - 142) * ease, h = 172 + (104 - 172) * ease;
    drawCard(ctx, animation.card, x, y, w, h, { selected: true });
  }
  if (animation.jammed && elapsed > 260 && elapsed < 650) {
    const j = (elapsed - 260) / 390;
    ctx.save(); ctx.globalAlpha = 1 - j;
    drawCard(ctx, animation.jammed, 939 + j * 240, 123 - Math.sin(j * Math.PI) * 160, 140, 190, { angle: j * 2 }); ctx.restore();
  }
  if (animation.result.ivo && elapsed > 400 && elapsed < 820) {
    const rival = animation.result.ivo;
    const progress = Math.min(1, (elapsed - 400) / 420);
    const ease = 1 - Math.pow(1 - progress, 3);
    const targetX = rival.kind === 'rake' ? 1122 : 575 + Math.min(animation.before.ivo.ward.length, 2) * 85;
    const targetY = rival.kind === 'rake' ? 533 : 289;
    drawCard(ctx, rival.card, 939 + (targetX - 939) * ease, 123 + (targetY - 123) * ease - Math.sin(progress * Math.PI) * 40,
      140 - 67 * ease, 190 - 86 * ease, { selected: true });
  }
  if (animation.result.you?.fourth && elapsed > 300 && elapsed < 1000) {
    text(ctx, 'FOURTH PIN  +2', 534, 258, 24, '#ffdea0', 'center', 'serif');
  }
  if (animation.result.events.some(event => event.type === 'damage') && elapsed > 350 && elapsed < 1000) drawParticles(ctx, 1009, 225, elapsed - 350, '#efcb83');
  if (animation.result.you?.damage && elapsed > 350 && elapsed < 900) {
    text(ctx, '−' + animation.result.you.damage, 205, 280 - (elapsed - 350) * .07, 42, '#f5c484', 'center', 'mono', 'bold');
  }
}
