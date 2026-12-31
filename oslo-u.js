"use strict";
(function () {
  const form = document.querySelector('[data-u-filter]');
  if (!form) return;
  const sources = [...document.querySelectorAll('[data-u-source]')];
  const count = document.querySelector('[data-u-count]');
  const empty = document.querySelector('[data-u-empty]');
  function filter() {
    const category = form.elements.category.value;
    const query = form.elements.query.value.trim().toLocaleLowerCase('nb-NO');
    let visible = 0;
    for (const card of sources) {
      card.hidden = Boolean((category && card.dataset.category !== category) ||
        (query && !card.textContent.toLocaleLowerCase('nb-NO').includes(query)));
      if (!card.hidden) visible++;
    }
    count.textContent = `${visible} av ${sources.length} kanaler`;
    empty.hidden = visible > 0;
  }
  form.hidden = false;
  form.addEventListener('submit', e => e.preventDefault());
  form.addEventListener('input', filter);
  form.addEventListener('change', filter);
  form.addEventListener('reset', () => setTimeout(filter, 0));
  filter();
  // Kalenderdagen i Oslo avgjør når en oppføring flyttes ut av utvalget.
  // En konsert beholdes ut hele arrangementsdagen, uten å gjette sluttid.
  const today = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Oslo', year: 'numeric', month: '2-digit', day: '2-digit'
  }).format(new Date());
  const events = [...document.querySelectorAll('[data-u-event]')];
  for (const card of events) card.hidden = card.dataset.date < today;
  document.querySelector('[data-u-no-events]').hidden = events.some(card => !card.hidden);
})();
