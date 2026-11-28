// One deal as a card: what it costs, where it was read, and how the stores compare.
import { money, offLabel, checkedLabel } from './money.js';
import { tierOf } from './signals.js';

function offerRow(offer, bestPrice) {
  const li = document.createElement('li');
  li.className = 'offer' + (offer.price === bestPrice ? ' offer--best' : '');
  const name = document.createElement('span');
  name.textContent = offer.note ? `${offer.store} · ${offer.note}` : offer.store;
  const price = document.createElement('span');
  price.className = 'offer__price';
  price.textContent = money(offer.price);
  li.append(name, price);
  return li;
}

export function renderCard(deal) {
  const tier = tierOf(deal);
  const li = document.createElement('li');
  li.className = 'card';
  li.dataset.id = deal.id;

  const top = document.createElement('div');
  top.className = 'card__top';
  const chip = document.createElement('span');
  chip.className = 'chip';
  chip.textContent = deal.category;
  const badge = document.createElement('span');
  badge.className = `badge badge--${tier.key}`;
  badge.textContent = tier.label;
  top.append(chip, badge);

  const title = document.createElement('h3');
  title.className = 'card__title';
  title.textContent = deal.title;

  const price = document.createElement('p');
  price.className = 'card__price';
  price.innerHTML = `<span class="price-now"></span><span class="price-was"></span><span class="price-off"></span>`;
  price.querySelector('.price-now').textContent = money(deal.sale);
  price.querySelector('.price-was').textContent = `was ${money(deal.usual)}`;
  price.querySelector('.price-off').textContent = offLabel(deal.pct);

  const basis = document.createElement('p');
  basis.className = 'card__basis';
  basis.textContent = `${tier.why} — ${tier.label.toLowerCase()} against the usual price.`;

  const offers = document.createElement('ul');
  offers.className = 'card__offers';
  const bestPrice = Math.min(...deal.offers.map((o) => o.price));
  for (const offer of deal.offers) offers.append(offerRow(offer, bestPrice));

  const foot = document.createElement('div');
  foot.className = 'card__foot';
  if (deal.url) {
    const link = document.createElement('a');
    link.className = 'card__store';
    link.href = deal.url;
    link.rel = 'noopener noreferrer';
    link.target = '_blank';
    link.textContent = `Open at ${deal.store}`;
    foot.append(link);
  }
  const checked = document.createElement('span');
  checked.className = 'card__checked';
  checked.textContent = `Checked ${checkedLabel(deal.checkedAt)}`;
  foot.append(checked);

  li.append(top, title, price, basis, offers, foot);
  return li;
}

export function renderMethod() {
  const list = document.getElementById('method-list');
  for (const tier of ['rockbottom', 'strong', 'solid', 'modest', 'routine']) {
    const li = document.createElement('li');
    const b = document.createElement('b');
    b.textContent = tier === 'rockbottom' ? 'Rock bottom' : tier[0].toUpperCase() + tier.slice(1);
    const span = document.createElement('span');
    span.textContent = {
      rockbottom: 'Half price or better against the usual price the source listed.',
      strong: 'A third or more off — usually a genuine Black Friday cut.',
      solid: 'A fifth to a third off — worth taking if you wanted it anyway.',
      modest: 'A small cut, under a quarter off.',
      routine: 'Barely below the usual price; treat it as a routine sale.',
    }[tier];
    li.append(b, span);
    list.append(li);
  }
}
