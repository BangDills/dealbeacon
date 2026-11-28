// Wiring: read the compact rows, fill the filters, draw the page and keep it in step with them.
import { applyFilters, sortDeals, facets } from './filter.js';
import { renderCard, renderMethod } from './card.js';
import { checkedLabel, dayLabel, median } from './money.js';
import { ROWS, META } from './data.js';

const grid = document.getElementById('grid');
const empty = document.getElementById('empty');
const count = document.getElementById('results-count');
const title = document.getElementById('results-title');
const controls = {
  query: document.getElementById('q'),
  category: document.getElementById('category'),
  store: document.getElementById('store'),
  minDiscount: document.getElementById('discount'),
  sort: document.getElementById('sort'),
};

// The data file keeps deals short; the page works with named fields.
const DEALS = ROWS.map((row) => ({
  id: row.id,
  title: row.title,
  category: row.cat,
  sale: row.sale,
  usual: row.was,
  pct: row.off,
  store: row.store,
  url: row.url,
  offers: row.offers.map(([store, price]) => ({ store, price, note: null })),
  storeCount: new Set(row.offers.map(([store]) => store)).size,
  checkedAt: META.readAt,
}));

// A filtered view is a link: ?q=airpods&store=Amazon&discount=35&sort=price
function hydrateFromUrl() {
  const params = new URLSearchParams(location.search);
  controls.query.value = params.get('q') ?? '';
  const selects = [['category', controls.category], ['store', controls.store], ['discount', controls.minDiscount], ['sort', controls.sort]];
  for (const [param, element] of selects) {
    const value = params.get(param);
    if (value && [...element.options].some((option) => option.value === value)) element.value = value;
  }
}

function readState() {
  return {
    query: controls.query.value,
    category: controls.category.value,
    store: controls.store.value,
    minDiscount: Number(controls.minDiscount.value),
    sort: controls.sort.value,
  };
}

function fillSelect(select, entries, allLabel) {
  select.length = 1;
  for (const [value, n] of entries) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = `${value} (${n})`;
    select.append(option);
  }
  select.options[0].textContent = allLabel;
}

function render() {
  const state = readState();
  const shown = sortDeals(applyFilters(DEALS, state), state.sort);
  grid.replaceChildren(...shown.map(renderCard));
  empty.hidden = shown.length > 0;
  const stores = new Set(shown.flatMap((deal) => deal.offers.map((offer) => offer.store)));
  count.textContent = `${shown.length} of ${DEALS.length} deals · ${stores.size} stores`;
  const parts = [];
  if (state.query) parts.push(`“${state.query}”`);
  if (state.category) parts.push(state.category);
  if (state.store) parts.push(`at ${state.store}`);
  if (state.minDiscount) parts.push(`${state.minDiscount}%+ off`);
  title.textContent = parts.length ? `Deals: ${parts.join(' · ')}` : 'All deals';
}

function renderTally() {
  const stores = new Set(DEALS.flatMap((deal) => deal.offers.map((offer) => offer.store)));
  document.getElementById('tally-deals').textContent = String(DEALS.length);
  document.getElementById('tally-stores').textContent = String(stores.size);
  document.getElementById('tally-median').textContent = `${median(DEALS.map((deal) => deal.pct))}%`;
  document.getElementById('tally-multi').textContent = String(DEALS.filter((deal) => deal.storeCount > 1).length);
}

function renderMeta() {
  const item = document.createElement('li');
  const link = document.createElement('a');
  link.href = META.sourceUrl;
  link.rel = 'noopener noreferrer';
  link.target = '_blank';
  link.textContent = META.sourceName;
  const when = document.createElement('span');
  when.textContent = ` read ${checkedLabel(META.readAt)}`;
  item.append(link, when);
  document.getElementById('sources').append(item);
  document.getElementById('checked-line').textContent = `Prices read ${checkedLabel(META.readAt)} from ${META.sourceName}`;
  document.getElementById('footer-date').textContent = `${checkedLabel(META.readAt)} (${dayLabel(META.readAt)})`;
}

function start() {
  const { categories, stores } = facets(DEALS);
  fillSelect(controls.category, categories, 'All categories');
  fillSelect(controls.store, stores, 'All stores');
  hydrateFromUrl();
  renderTally();
  renderMeta();
  renderMethod();
  render();
  for (const element of Object.values(controls)) element.addEventListener('input', render);
  document.getElementById('reset').addEventListener('click', () => {
    controls.query.value = '';
    controls.category.value = '';
    controls.store.value = '';
    controls.minDiscount.value = '0';
    controls.sort.value = 'verdict';
    render();
  });
}

start();
