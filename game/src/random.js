// All randomness is a seeded 32-bit generator. No call to Math.random is needed.
export function normalizeSeed(seed) {
  return Number.isFinite(Number(seed)) ? Number(seed) >>> 0 : 181226;
}

export function nextSeed(seed) {
  return (normalizeSeed(seed) + 0x9e3779b9) >>> 0;
}

export function randomStep(seed) {
  let value = seed >>> 0;
  value = (value + 0x6d2b79f5) >>> 0;
  let mixed = Math.imul(value ^ (value >>> 15), value | 1);
  mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
  return { seed: value, value: ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296 };
}

export function shuffle(cards, seed) {
  const deck = cards.slice();
  let rng = normalizeSeed(seed);
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const step = randomStep(rng);
    rng = step.seed;
    const j = Math.floor(step.value * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return { deck, rng };
}

export function makeDeck() {
  return ['copper', 'tin', 'iron', 'pearl'].flatMap(metal =>
    Array.from({ length: 9 }, (_, i) => ({ metal, depth: i + 1, id: `${metal}-${i + 1}` }))
  );
}
