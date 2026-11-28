// Search, filter and sort over the loaded deals. Pure functions: the page state comes in,
// a new array comes out.
import { verdictScore } from './signals.js';

const SORTERS = {
  verdict: (a, b) => verdictScore(b) - verdictScore(a) || a.title.localeCompare(b.title),
  discount: (a, b) => b.pct - a.pct || a.title.localeCompare(b.title),
  price: (a, b) => a.sale - b.sale || b.pct - a.pct,
  name: (a, b) => a.title.localeCompare(b.title),
};

// Words in a search box match the title, the store, the category or a store offer's note.
export function matchesQuery(deal, query) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const hay = [deal.title, deal.store, deal.category, ...deal.offers.map((o) => `${o.store} ${o.note ?? ''}`)]
    .join(' ')
    .toLowerCase();
  return q.split(/\s+/).every((word) => hay.includes(word));
}

export function applyFilters(deals, state) {
  return deals.filter(
    (d) =>
      matchesQuery(d, state.query) &&
      (!state.category || d.category === state.category) &&
      (!state.store || d.offers.some((o) => o.store === state.store)) &&
      d.pct >= state.minDiscount,
  );
}

export function sortDeals(deals, sort) {
  return [...deals].sort(SORTERS[sort] ?? SORTERS.verdict);
}

export function facets(deals) {
  const count = (key) => {
    const map = new Map();
    for (const d of deals) {
      const values = key === 'store' ? d.offers.map((o) => o.store) : [d[key]];
      for (const v of values) map.set(v, (map.get(v) ?? 0) + 1);
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  };
  return { categories: count('category'), stores: count('store') };
}
