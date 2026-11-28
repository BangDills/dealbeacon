// Wiring: load the deals, fill the filters, draw the page and keep it in step with them.
import { applyFilters, sortDeals, facets } from './filter.js';
import { renderCard, renderMethod } from './card.js';
import { money, checkedLabel, dayLabel, median } from './money.js';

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

let deals = [];
let meta = null;

// A filtered view is a link: ?q=airpods&store=Amazon&discount=35&sort=price
function hydrateFromUrl() {
  const params = new URLSearchParams(location.search);
  controls.query.value = params.get('q') ?? '';
  const selects = [['category', controls.category], ['store', controls.store], ['discount', controls.minDiscount], ['sort', controls.sort]];
  for (const [param, el] of selects) {
    const value = params.get(param);
    if (value && [...el.options].some((o) => o.value === value)) el.value = value;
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

function fillSelect(select, entries, allLabel, total) {
  select.length = 1;
  for (const [value, n] of entries) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = `${value} (${n})`;
    select.append(option);
  }
  select.options[0].textContent = allLabel;
  select.dataset.total = String(total);
}

function render() {
  const state = readState();
  const shown = sortDeals(applyFilters(deals, state), state.sort);
  grid.replaceChildren(...shown.map(renderCard));
  empty.hidden = shown.length > 0;
  count.textContent = `${shown.length} of ${deals.length} deals · ${new Set(shown.flatMap((d) => d.offers.map((o) => o.store))).size} stores`;
  const parts = [];
  if (state.query) parts.push(`“${state.query}”`);
  if (state.category) parts.push(state.category);
  if (state.store) parts.push(`at ${state.store}`);
  if (state.minDiscount) parts.push(`${state.minDiscount}%+ off`);
  title.textContent = parts.length ? `Deals: ${parts.join(' · ')}` : 'All deals';
}

function renderTally() {
  const pcts = deals.map((d) => d.pct);
  const stores = new Set(deals.flatMap((d) => d.offers.map((o) => o.store)));
  document.getElementById('tally-deals').textContent = String(deals.length);
  document.getElementById('tally-stores').textContent = String(stores.size);
  document.getElementById('tally-median').textContent = `${median(pcts)}%`;
  document.getElementById('tally-multi').textContent = String(deals.filter((d) => d.storeCount > 1).length);
}

function renderMeta() {
  const read = meta.sources.map((s) => `<li><a href="${s.url}" rel="noopener noreferrer" target="_blank">${s.name}</a> <span>read ${checkedLabel(s.readAt)}</span></li>`).join('');
  document.getElementById('sources').innerHTML = read;
  document.getElementById('checked-line').textContent = `Prices read ${checkedLabel(meta.checkedAt)} from ${meta.sources.length} source${meta.sources.length > 1 ? 's' : ''}`;
  document.getElementById('footer-date').textContent = `${checkedLabel(meta.checkedAt)} (${dayLabel(meta.checkedAt)})`;
}

async function start() {
  const { DEALS, META } = await import('./data.js');
  deals = DEALS;
  meta = META;

  const { categories, stores } = facets(deals);
  fillSelect(controls.category, categories, 'All categories', deals.length);
  fillSelect(controls.store, stores, 'All stores', new Set(deals.flatMap((d) => d.offers.map((o) => o.store))).size);
  hydrateFromUrl();

  renderTally();
  renderMeta();
  renderMethod();
  render();

  for (const el of Object.values(controls)) el.addEventListener('input', render);
  document.getElementById('reset').addEventListener('click', () => {
    controls.query.value = '';
    controls.category.value = '';
    controls.store.value = '';
    controls.minDiscount.value = '0';
    controls.sort.value = 'verdict';
    render();
  });
}

start().catch((err) => {
  grid.replaceChildren();
  count.textContent = 'The deals could not be loaded.';
  console.error(err);
});
