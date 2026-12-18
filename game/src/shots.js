import { createGame } from './table.js';
import { makeDeck } from './random.js';
import { bindWard } from './ward.js';

const pin = (metal, depth) => ({ metal, depth, id: `${metal}-${depth}` });

// Frozen arrangements are drawn by the exact same screens as the live duel.
// These are presentation states, never an alternate set of combat rules.
export function shotScene(name, seed = 181226) {
  const state = createGame(seed);
  if (name === 'title') return { state, screen: 'title', selected: 0 };
  state.round = 5;
  state.you = { teeth: 9, clicks: 4, hold: null,
    hand: [pin('iron', 6), pin('pearl', 6), pin('tin', 5), pin('copper', 9), pin('tin', 1)],
    ward: [pin('pearl', 4), pin('pearl', 5)] };
  state.ivo = { teeth: 8, clicks: 3, hold: null,
    hand: [pin('pearl', 3), pin('iron', 9), pin('copper', 4), pin('tin', 2)],
    ward: [pin('pearl', 7)] };
  state.keyhole = pin('tin', 6);
  state.intent = { reason: 'bind', label: 'Tin 6, notch, 2 teeth.', chalk: 'The strongest bind.', damage: 2, kind: 'notch' };
  state.last = null;
  if (name === 'win') {
    state.phase = 'win'; state.you.teeth = 4; state.ivo.teeth = 0;
    const move = bindWard(state.you.ward, state.you.hand[1]);
    state.you.ward = move.ward;
    state.you.hand.splice(1, 1);
    state.last = { you: { ...move, damage: 7 }, ivo: null, totals: { you: 4, ivo: 0 }, events: [] };
  } else if (name === 'loss') {
    state.phase = 'loss'; state.you.teeth = 0; state.ivo.teeth = 6; state.reckless = true;
    state.you.hand[1] = pin('tin', 8);
    state.you.ward = [pin('copper', 2), pin('iron', 3)];
    state.ivo.ward = [pin('pearl', 5), pin('pearl', 6)];
    state.keyhole = pin('pearl', 7);
    const move = bindWard(state.ivo.ward, state.keyhole);
    state.last = { you: null, ivo: { ...move, damage: 7 }, totals: { you: 0, ivo: 6 }, events: [] };
    state.ivo.ward = move.ward;
    state.keyhole = null;
    state.intent = { label: 'Pearl 7, true ward, 7 teeth.', chalk: 'He stops caring. True ward.', damage: 7, kind: 'true ward' };
  }
  // Every fixture still has the same unique shared 36-card inventory.
  const used = new Set([...state.you.hand, ...state.you.ward, ...state.ivo.hand, ...state.ivo.ward, state.keyhole].filter(Boolean).map(c => c.id));
  state.deck = makeDeck().filter(c => !used.has(c.id)); state.discard = [];
  return { state, screen: name === 'win' || name === 'loss' ? name : 'duel', selected: 0 };
}
