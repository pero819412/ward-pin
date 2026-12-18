import { bindWard, canJam, cardName, cost, heldDamage } from './ward.js';

const METAL_RANK = { pearl: 0, iron: 1, copper: 2, tin: 3 };
function tie(a, b) {
  return b.card.depth - a.card.depth || METAL_RANK[a.card.metal] - METAL_RANK[b.card.metal] || a.index - b.index;
}

export function chalkReason(reason, reckless = false) {
  if (reason === 'race') return reckless ? 'The fourth pin. He takes the race.' : 'He is racing the fourth pin.';
  if (reason === 'deep') return 'Too deep to jam.';
  if (reason === 'true') return reckless ? 'He stops caring. True ward.' : 'He has a true ward.';
  if (reason === 'bind') return reckless ? 'No caution. He binds.' : 'The strongest bind.';
  if (reason === 'rake') return 'No affordable pin. He must rake.';
  return 'He is breaking the row.';
}

export function chooseIvoPin(state) {
  const budget = Math.min(6, state.ivo.clicks + 2);
  const all = state.ivo.hand.map((card, index) => ({ card, index, ...bindWard(state.ivo.ward, card) }));
  const candidates = all.filter(candidate => cost(candidate.card) <= budget);
  if (!candidates.length) {
    if (!all.length) return null;
    const chosen = all.sort((a, b) => cost(a.card) - cost(b.card) || tie(a, b))[0];
    return { card: chosen.card, index: chosen.index, reason: 'rake', kind: 'rake', rake: true,
      damage: 0, rawDamage: 0, label: `${cardName(chosen.card)}, RAKE, 0 teeth.`, chalk: chalkReason('rake') };
  }
  const trues = candidates.filter(candidate => candidate.kind === 'true ward').sort(tie);
  const attacks = candidates.slice().sort((a, b) => b.damage - a.damage || tie(a, b));
  let chosen;
  let reason;
  if (state.you.ward.length === 3 && trues.length) {
    chosen = trues[0]; reason = 'race';
  } else if (!state.reckless) {
    const irons = state.you.hand.filter(card => card.metal === 'iron' && cost(card) <= state.you.clicks);
    const bestAttack = attacks[0];
    if (bestAttack.damage > 0 && irons.some(card => canJam(card, bestAttack.card))) {
      const deepestIron = Math.max(...irons.map(card => card.depth));
      chosen = candidates.filter(candidate => candidate.card.depth > deepestIron).sort(tie)[0];
      if (chosen) reason = 'deep';
    }
  }
  if (!chosen && trues.length) { chosen = trues[0]; reason = 'true'; }
  if (!chosen) {
    chosen = attacks.find(candidate => candidate.bound);
    if (chosen) reason = 'bind';
  }
  if (!chosen) {
    chosen = candidates.slice().sort((a, b) => cost(a.card) - cost(b.card) || tie(a, b))[0];
    reason = 'break';
  }
  const impact = heldDamage(state.you, chosen.damage);
  return {
    ...chosen, reason, damage: impact.damage, rawDamage: chosen.damage,
    label: `${cardName(chosen.card)}, ${chosen.kind}, ${impact.damage} teeth.`,
    chalk: chalkReason(reason, state.reckless),
  };
}
