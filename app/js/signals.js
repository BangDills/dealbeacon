// The verdict shown on every deal: how far the sale price sits below the usual price the
// source listed, and whether that is a real low or a routine sale.

export const TIERS = [
  { key: 'rockbottom', label: 'Rock bottom', test: (pct) => pct >= 50, why: 'half price or better against the usual price' },
  { key: 'strong', label: 'Strong', test: (pct) => pct >= 35, why: 'a third or more off the usual price' },
  { key: 'solid', label: 'Solid', test: (pct) => pct >= 22, why: 'a fifth to a third off' },
  { key: 'modest', label: 'Modest', test: (pct) => pct >= 12, why: 'a small cut' },
  { key: 'routine', label: 'Routine', test: () => true, why: 'barely below the usual price' },
];

export function tierOf(deal) {
  return TIERS.find((t) => t.test(deal.pct));
}

// Ranking for "best verdict first": deeper cuts first, then the products sold at more
// than one store, then the cheaper basket.
export function verdictScore(deal) {
  return deal.pct + Math.min(deal.storeCount, 3) * 2 + (deal.pct >= 50 ? 5 : 0);
}
