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

// Varje rad byggs med Bootstraps grid (row/col) – på mobil visas
// bil + pris, från md-bredd visas alla kolumner.
function createRow(car, highlight) {
  const li = document.createElement('li');
  li.className = `car-row row g-0 align-items-center px-3 px-md-4 py-3 border-bottom${
    highlight ? ' is-new' : ''
  }`;
  li.dataset.id = car.id; // id lagras osynligt i data-attribut
  li.style.setProperty('--car-color', car.color); // färgen styr designen

  li.innerHTML = `
    <div class="col-8 col-md-4 d-flex align-items-center gap-3">
      <div class="car-logo rounded-2 border bg-white"><i class="bi bi-car-front text-secondary"></i></div>
      <div class="overflow-hidden">
        <div class="car-name fw-medium text-truncate"></div>
        <div class="small text-secondary text-capitalize d-md-none">${car.year} · ${car.fuel}</div>
      </div>
    </div>
    <div class="col-md-2 d-none d-md-block text-secondary">${car.year}</div>
    <div class="col-md-2 d-none d-md-block">
      <span class="badge rounded-pill border text-body fw-medium text-capitalize">${car.fuel}</span>
    </div>
    <div class="col-md-1 d-none d-md-block">
      <span class="color-swatch rounded-circle d-inline-block" title="${car.color}"></span>
    </div>
    <div class="col-4 col-md-2 text-end fw-medium">${formatPrice(car.price)}</div>
    <div class="col-12 col-md-1 d-flex justify-content-end gap-1 mt-1 mt-md-0">
      <button type="button" class="btn btn-sm btn-icon" data-action="edit" aria-label="Ändra" title="Ändra">
        <i class="bi bi-pencil"></i>
      </button>
      <button type="button" class="btn btn-sm btn-icon btn-icon-danger" data-action="delete" aria-label="Ta bort" title="Ta bort">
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

// Platshållare medan listan laddas (Bootstraps placeholder-komponent)
export function renderLoading() {
  const row = `
    <li class="row g-0 align-items-center px-3 px-md-4 py-3 border-bottom placeholder-glow">
      <div class="col-8 col-md-4 d-flex align-items-center gap-3">
        <span class="placeholder rounded-2" style="width: 40px; height: 40px"></span>
        <span class="placeholder col-6"></span>
      </div>
      <div class="col-md-2 d-none d-md-block"><span class="placeholder col-5"></span></div>
      <div class="col-md-2 d-none d-md-block"><span class="placeholder col-6"></span></div>
      <div class="col-md-1 d-none d-md-block"><span class="placeholder col-4"></span></div>
      <div class="col-4 col-md-2 text-end"><span class="placeholder col-8"></span></div>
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
    <li class="text-center text-secondary py-5 px-4">
      <i class="bi ${icon} fs-4"></i>
      <h3 class="h6 fw-semibold text-body mt-3 mb-1">${title}</h3>
      <p class="small mb-0">${text}</p>
      ${extra}
    </li>`;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
