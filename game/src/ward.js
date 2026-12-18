export const METALS = ['copper', 'tin', 'iron', 'pearl'];
export const JOBS = { copper: 'HOLD', tin: 'FEED', iron: 'JAM', pearl: 'SPRING' };

export function cost(card) {
  return Math.ceil(card.depth / 3);
}

export function cardName(card) {
  return card ? `${card.metal[0].toUpperCase()}${card.metal.slice(1)} ${card.depth}` : 'No pin';
}

export function trueWardDamage(card) {
  return card.metal === 'pearl' ? 7 : 5;
}

// Pure projection, shared by the actual turn, rival selection and previews.
// Four cards in an uninterrupted row trigger the fourth-pin bonus.
export function bindWard(ward, card) {
  const previous = ward.at(-1) || null;
  const seam = !!previous && previous.metal === card.metal;
  const notch = !!previous && Math.abs(previous.depth - card.depth) === 1;
  const bound = seam || notch;
  const kind = !previous ? 'start' : seam && notch ? 'true ward' : seam ? 'seam' : notch ? 'notch' : 'break';
  const fourth = bound && ward.length === 3;
  const damage = bound ? (kind === 'true ward' ? trueWardDamage(card) : 2) + (fourth ? 2 : 0) : 0;
  const clears = !bound || fourth;
  return {
    card, previous, kind, bound, seam, notch, fourth, damage,
    feed: bound && card.metal === 'tin' ? 2 : 0,
    ward: clears ? [card] : [...ward, card],
    discarded: clears ? ward.slice() : [],
  };
}

export function canJam(card, keyhole) {
  return !!keyhole && card.metal === 'iron' && card.depth >= keyhole.depth;
}

export function heldDamage(side, damage) {
  const end = side.ward.at(-1);
  const held = damage > 0 && end?.metal === 'copper' && side.hold === end.id;
  return { damage: held ? Math.max(1, damage - 1) : damage, held };
}
