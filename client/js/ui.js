/* =========================================================
   ui.js – skapar och uppdaterar HTML i DOM:en.
   Innehåller ingen kommunikation med servern.
   ========================================================= */

import { findLogo } from './logos.js';

const carList = document.getElementById('carList');
const summary = document.getElementById('summary');
const toast = bootstrap.Toast.getOrCreateInstance('#toast', { delay: 3500 });

const priceFormat = new Intl.NumberFormat('sv-SE', {
  style: 'currency',
  currency: 'SEK',
  maximumFractionDigits: 0
});

export const formatPrice = (value) => priceFormat.format(value);

/* ---------- Meddelanderuta ---------- */
export function showMessage(text, success = true) {
  document.getElementById('toastText').textContent = text;
  document.getElementById('toastIcon').className = success
    ? 'bi bi-check-circle-fill'
    : 'bi bi-x-circle-fill';
  toast.show();
}

/* ---------- Sammanfattning under rubriken ---------- */
export function renderSummary(cars) {
  if (cars.length === 0) {
    summary.textContent = 'Inga bilar registrerade';
    return;
  }
  const total = cars.reduce((sum, car) => sum + car.price, 0);
  const word = cars.length === 1 ? 'bil' : 'bilar';
  summary.textContent = `${cars.length} ${word} · totalt värde ${formatPrice(total)}`;
}

/* ---------- Lista ---------- */
export function renderCars(cars, { query = '', highlightId = null } = {}) {
  if (cars.length === 0) {
    carList.innerHTML = query
      ? emptyState('bi-search', 'Inga träffar', `Inget matchar "${escapeHtml(query)}".`)
      : emptyState('bi-car-front', 'Inga bilar än', 'Tryck på "Ny bil" för att lägga till den första.');
    return;
  }

  carList.replaceChildren(...cars.map((car) => createRow(car, car.id === highlightId)));
}

function createRow(car, highlight) {
  const li = document.createElement('li');
  li.className = `car-row${highlight ? ' is-new' : ''}`;
  li.dataset.id = car.id; // id lagras osynligt i data-attribut
  li.style.setProperty('--car-color', car.color); // färgen styr designen

  li.innerHTML = `
    <div class="car-main">
      <div class="car-logo"><i class="bi bi-car-front"></i></div>
      <div class="min-w-0">
        <div class="car-name"></div>
        <div class="car-meta d-md-none">${car.year} · ${car.fuel}</div>
      </div>
    </div>
    <div class="car-year text-secondary d-none d-md-block">${car.year}</div>
    <div class="d-none d-md-block"><span class="fuel-tag">${car.fuel}</span></div>
    <div class="d-none d-md-block"><span class="color-swatch" title="${car.color}"></span></div>
    <div class="car-price">${formatPrice(car.price)}</div>
    <div class="car-actions">
      <button type="button" class="icon-btn" data-action="edit" aria-label="Ändra" title="Ändra">
        <i class="bi bi-pencil"></i>
      </button>
      <button type="button" class="icon-btn danger" data-action="delete" aria-label="Ta bort" title="Ta bort">
        <i class="bi bi-trash3"></i>
      </button>
    </div>`;

  // Användarens text sätts med textContent (skydd mot HTML-injektion)
  li.querySelector('.car-name').textContent = `${car.brand} ${car.model}`;

  findLogo(car.brand).then((url) => {
    if (url) li.querySelector('.car-logo').innerHTML = `<img src="${url}" alt="">`;
  });

  return li;
}

export function renderLoading() {
  const row = `
    <li class="car-row" style="--car-color: transparent">
      <div class="car-main">
        <span class="skeleton" style="width:40px;height:40px"></span>
        <span class="skeleton" style="width:140px;height:12px"></span>
      </div>
      <span class="skeleton d-none d-md-block" style="width:40px;height:12px"></span>
      <span class="skeleton d-none d-md-block" style="width:56px;height:12px"></span>
      <span class="skeleton d-none d-md-block" style="width:16px;height:16px"></span>
      <span class="skeleton ms-auto" style="width:80px;height:12px"></span>
      <span></span>
    </li>`;
  carList.innerHTML = row.repeat(4);
}

export function renderError(message) {
  carList.innerHTML = emptyState(
    'bi-wifi-off',
    'Kunde inte ladda bilar',
    escapeHtml(message),
    '<button type="button" class="btn btn-light btn-sm mt-3" data-action="retry">Försök igen</button>'
  );
  summary.innerHTML = '&nbsp;';
}

/* ---------- Sorteringspilar i rubrikraden ---------- */
export function renderSortState({ key, direction }) {
  document.querySelectorAll('.sort-btn').forEach((btn) => {
    const active = btn.dataset.sort === key;
    btn.classList.toggle('active', active);
    btn.querySelector('.bi').className = active
      ? `bi bi-chevron-${direction === 'asc' ? 'up' : 'down'}`
      : 'bi';
  });
}

/* ---------- Hjälpfunktioner ---------- */
function emptyState(icon, title, text, extra = '') {
  return `
    <li class="empty-state">
      <i class="bi ${icon}"></i>
      <h3>${title}</h3>
      <p class="small mb-0">${text}</p>
      ${extra}
    </li>`;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
