import { makeDeck, normalizeSeed, shuffle } from './random.js';
import { bindWard, canJam, cardName, cost, heldDamage } from './ward.js';
import { chooseIvoPin } from './ivo.js';
export { nextSeed } from './random.js';

function picker() {
  return { teeth: 14, clicks: 4, hand: [], ward: [], hold: null };
}

export function dealHand(state, side, size = 5) {
  while (state[side].hand.length < size) {
    if (!state.deck.length && state.discard.length) {
      const shuffled = shuffle(state.discard, state.rng);
      state.deck = shuffled.deck;
      state.rng = shuffled.rng;
      state.discard = [];
    }
    if (!state.deck.length) return false;
    state[side].hand.push(state.deck.pop());
  }
  return true;
}

function liftPin(state) {
  const chosen = chooseIvoPin(state);
  if (!chosen) {
    state.keyhole = null;
    state.intent = null;
    return;
  }
  state.keyhole = state.ivo.hand.splice(chosen.index, 1)[0];
  state.intent = chosen;
}

export function createGame(seed = 181226) {
  seed = normalizeSeed(seed);
  const shuffled = shuffle(makeDeck(), seed);
  const state = {
    phase: 'duel', seed, rng: shuffled.rng, round: 1,
    you: picker(), ivo: picker(), keyhole: null, intent: null,
    deck: shuffled.deck, discard: [], last: null, reckless: false, history: [],
  };
  dealHand(state, 'you');
  dealHand(state, 'ivo');
  // Both the visible first decision and Ivo's first selection see your +2.
  state.you.clicks = 6;
  liftPin(state);
  return state;
}

export function affordableSlots(state) {
  if (state.phase !== 'duel') return [];
  return state.you.hand.flatMap((card, slot) => cost(card) <= state.you.clicks ? [slot] : []);
}

function finish(state, phase, events, cause = 'teeth') {
  state.phase = phase;
  events.push({ type: phase, side: phase === 'win' ? 'you' : 'ivo', cause });
}

function resolvePin(state, side, card, events) {
  const attacker = state[side];
  const targetSide = side === 'you' ? 'ivo' : 'you';
  const defender = state[targetSide];
  const move = bindWard(attacker.ward, card);
  attacker.ward = move.ward;
  state.discard.push(...move.discarded);
  attacker.hold = card.metal === 'copper' ? card.id : null;
  attacker.clicks = Math.min(6, attacker.clicks + move.feed);
  const impact = heldDamage(defender, move.damage);
  if (impact.held) defender.hold = null;
  defender.teeth = Math.max(0, defender.teeth - impact.damage);
  const resolved = { ...move, rawDamage: move.damage, damage: impact.damage, held: impact.held, side };
  events.push({ type: 'play', ...resolved });
  if (move.feed) events.push({ type: 'feed', side, amount: move.feed });
  if (impact.damage) events.push({ type: 'damage', side: targetSide, amount: impact.damage, held: impact.held, teeth: defender.teeth });
  if (move.fourth) events.push({ type: 'fourth', side, card });
  if (!state.reckless && state.ivo.teeth <= 6) {
    state.reckless = true;
    events.push({ type: 'mood', side: 'ivo', label: 'IVO STOPS CARING' });
  }
  if (defender.teeth === 0) finish(state, side === 'you' ? 'win' : 'loss', events);
  return resolved;
}

function describeTurn(result, state) {
  const pieces = [];
  if (result.rake) pieces.push(`Rake ${cardName(result.card)}. Gain 2 clicks.`);
  if (result.you) {
    const move = result.you;
    const label = move.kind === 'start' ? 'Start a ward' : move.kind === 'break' ? 'Break the row' : move.kind[0].toUpperCase() + move.kind.slice(1);
    pieces.push(`${label}${move.fourth ? ', fourth pin' : ''}. Ivo loses ${move.damage} teeth.`);
  }
  if (result.jammed) pieces.push(`Jam. His ${cardName(result.jammed).toLowerCase()} is flung.`);
  if (result.ivo?.kind === 'rake') pieces.push(`Ivo rakes ${cardName(result.ivo.card).toLowerCase()}. He gains 2 clicks.`);
  else if (result.ivo) pieces.push(`His ${cardName(result.ivo.card).toLowerCase()} ${result.ivo.kind === 'start' ? 'starts a ward' : result.ivo.kind === 'break' ? 'breaks his row' : `makes a ${result.ivo.kind}`}. You lose ${result.ivo.damage} teeth.`);
  pieces.push(`Final teeth: YOU ${state.you.teeth}, IVO ${state.ivo.teeth}.`);
  return pieces.join(' ');
}

// One atomic decision, including the rival response, refills and next telegraph.
export function playTurn(state, slot) {
  if (state.phase !== 'duel') return { ok: false, reason: 'The duel has ended.', events: [] };
  if (!Number.isInteger(slot) || !state.you.hand[slot]) return { ok: false, reason: 'Choose a hand slot.', events: [] };
  const affordable = affordableSlots(state);
  const rake = affordable.length === 0;
  const card = state.you.hand[slot];
  if (!rake && cost(card) > state.you.clicks) return { ok: false, reason: 'Not enough clicks.', events: [] };
  const result = { ok: true, round: state.round, slot, card, rake, you: null, ivo: null, jammed: null, events: [] };
  const events = result.events;
  state.you.hand.splice(slot, 1);
  if (rake) {
    state.discard.push(card);
    state.you.clicks = Math.min(6, state.you.clicks + 2);
    events.push({ type: 'rake', side: 'you', card });
  } else {
    state.you.clicks -= cost(card);
    result.you = resolvePin(state, 'you', card, events);
  }
  if (state.phase === 'duel') {
    const rivalPin = state.keyhole;
    if (!rake && canJam(card, rivalPin)) {
      result.jammed = rivalPin;
      state.discard.push(rivalPin);
      state.keyhole = null;
      events.push({ type: 'jam', side: 'you', card: rivalPin });
    } else if (rivalPin) {
      state.ivo.clicks = Math.min(6, state.ivo.clicks + 2);
      state.keyhole = null;
      if (state.intent?.rake) {
        state.ivo.clicks = Math.min(6, state.ivo.clicks + 2);
        state.discard.push(rivalPin);
        result.ivo = { card: rivalPin, kind: 'rake', side: 'ivo', damage: 0, rawDamage: 0, bound: false, fourth: false };
        events.push({ type: 'rake', side: 'ivo', card: rivalPin, amount: 2 });
      } else {
        if (!rake) state.ivo.clicks -= cost(rivalPin);
        result.ivo = resolvePin(state, 'ivo', rivalPin, events);
      }
    }
  }
  if (state.phase === 'duel') {
    state.you.clicks = Math.min(6, state.you.clicks + 2);
    // The telegraph is chosen before either draw, so new cards cannot alter it.
    liftPin(state);
    const youRefilled = dealHand(state, 'you');
    const ivoRefilled = dealHand(state, 'ivo', state.keyhole ? 4 : 5);
    if (!youRefilled || !ivoRefilled) {
      finish(state, state.you.teeth > state.ivo.teeth ? 'win' : 'loss', events, 'refill');
    } else {
      state.round += 1;
      events.push({ type: 'intent', side: 'ivo', card: state.keyhole, intent: state.intent });
    }
  }
  result.phase = state.phase;
  result.totals = { you: state.you.teeth, ivo: state.ivo.teeth };
  result.text = describeTurn(result, state);
  state.last = result;
  state.history.push({ round: result.round, slot, card: card.id, phase: state.phase, totals: { ...result.totals } });
  return result;
}

export function previewTurn(state, slot) {
  const projected = structuredClone(state);
  const result = playTurn(projected, slot);
  return { ...result, state: projected, text: result.text || result.reason };
}
