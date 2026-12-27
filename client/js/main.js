/* =========================================================
   main.js – startpunkt. Håller sidans tillstånd och kopplar
   ihop användarens handlingar med API:et och gränssnittet.
   ========================================================= */

import { api } from './api.js';
import { findLogo } from './logos.js';
import {
  showMessage,
  renderCars,
  renderSummary,
  renderLoading,
  renderError,
  renderSortState
} from './ui.js';

/* ---------- Tillstånd ---------- */
const state = {
  cars: [], // senast hämtade listan från servern
  query: '',
  sort: { key: 'name', direction: 'asc' },
  pendingDeleteId: null,
  highlightId: null
};

/* ---------- DOM-element ---------- */
const carForm = document.getElementById('carForm');
const carIdInput = document.getElementById('carId');
const searchInput = document.getElementById('search');
const formPanel = bootstrap.Offcanvas.getOrCreateInstance('#formPanel');
const confirmModal = bootstrap.Modal.getOrCreateInstance('#confirmModal');

/* =========================================================
   R – Hämta och visa
   ========================================================= */
async function loadCars() {
  try {
    state.cars = await api.getAll();
    renderSummary(state.cars);
    updateList();
  } catch (error) {
    renderError(error.message);
  }
}

// Sök och sortering görs på den senast hämtade listan
function updateList() {
  const query = state.query.toLowerCase();
  const { key, direction } = state.sort;
  const factor = direction === 'asc' ? 1 : -1;

  const compare = {
    name: (a, b) => `${a.brand} ${a.model}`.localeCompare(`${b.brand} ${b.model}`, 'sv'),
    year: (a, b) => a.year - b.year,
    price: (a, b) => a.price - b.price
  }[key];

  const visible = state.cars
    .filter((car) => `${car.brand} ${car.model}`.toLowerCase().includes(query))
    .sort((a, b) => compare(a, b) * factor);

  renderCars(visible, { query: state.query, highlightId: state.highlightId });
  renderSortState(state.sort);
  state.highlightId = null;
}

searchInput.addEventListener('input', () => {
  state.query = searchInput.value.trim();
  updateList();
});

document.querySelectorAll('.sort-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const { key, direction } = state.sort;
    state.sort =
      key === btn.dataset.sort
        ? { key, direction: direction === 'asc' ? 'desc' : 'asc' }
        : { key: btn.dataset.sort, direction: 'asc' };
    updateList();
  });
});

/* =========================================================
   Klick på knappar (event delegation)
   ========================================================= */
document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;

  const id = Number(button.closest('[data-id]')?.dataset.id);

  switch (button.dataset.action) {
    case 'new':
      openForm();
      break;
    case 'edit':
      editCar(id);
      break;
    case 'delete':
      askDelete(id);
      break;
    case 'retry':
      renderLoading();
      loadCars();
      break;
  }
});

/* =========================================================
   Formulär – öppna för ny bil eller för redigering
   ========================================================= */
function openForm(car = null) {
  carForm.reset();
  carForm.classList.remove('was-validated');
  carIdInput.value = car?.id ?? '';

  if (car) {
    carForm.brand.value = car.brand;
    carForm.model.value = car.model;
    carForm.year.value = car.year;
    carForm.price.value = car.price;
    carForm.fuel.value = car.fuel;
    carForm.color.value = car.color;
  }

  const editing = Boolean(car);
  document.getElementById('formTitle').textContent = editing ? 'Ändra bil' : 'Ny bil';
  document.getElementById('formHint').textContent = editing
    ? 'Uppdatera uppgifterna och spara.'
    : 'Fyll i uppgifterna nedan.';
  document.getElementById('submitText').textContent = editing ? 'Spara ändringar' : 'Lägg till bil';

  updateBrandLogo();
  updateColorValue();
  formPanel.show();
}

// U (steg 1): hämta bilen från servern och fyll formuläret
async function editCar(id) {
  try {
    const car = await api.getOne(id);
    openForm(car);
  } catch (error) {
    showMessage(error.message, false);
  }
}

// Fokusera första fältet när panelen har öppnats
document.getElementById('formPanel').addEventListener('shown.bs.offcanvas', () => {
  carForm.brand.focus();
});

/* =========================================================
   C + U – en och samma submit-lyssnare
   ========================================================= */
carForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  if (!carForm.checkValidity()) {
    carForm.classList.add('was-validated');
    return;
  }

  const car = {
    brand: carForm.brand.value.trim(),
    model: carForm.model.value.trim(),
    year: Number(carForm.year.value),
    price: Number(carForm.price.value),
    fuel: carForm.fuel.value,
    color: carForm.color.value
  };

  // Finns id → uppdatera (PUT), annars skapa ny (POST)
  const id = Number(carIdInput.value);
  if (id) car.id = id;

  setSubmitting(true);
  try {
    const result = id ? await api.update(car) : await api.create(car);
    state.highlightId = id || result.id;
    formPanel.hide();
    showMessage(result.message);
    await loadCars();
  } catch (error) {
    showMessage(error.message, false);
  } finally {
    setSubmitting(false);
  }
});

function setSubmitting(isSubmitting) {
  const button = document.getElementById('submitBtn');
  button.disabled = isSubmitting;
  button.querySelector('.spinner-border').classList.toggle('d-none', !isSubmitting);
}

/* ---------- Logga och färg i formuläret ---------- */
let logoTimer;
carForm.brand.addEventListener('input', () => {
  clearTimeout(logoTimer);
  logoTimer = setTimeout(updateBrandLogo, 200);
});

async function updateBrandLogo() {
  const brand = carForm.brand.value;
  const url = await findLogo(brand);
  if (brand !== carForm.brand.value) return; // användaren har hunnit skriva mer

  const img = document.getElementById('brandLogo');
  if (url) img.src = url;
  img.classList.toggle('d-none', !url);
  document.getElementById('brandIcon').classList.toggle('d-none', Boolean(url));
}

carForm.color.addEventListener('input', updateColorValue);

function updateColorValue() {
  document.getElementById('colorValue').textContent = carForm.color.value.toUpperCase();
}

/* =========================================================
   D – Ta bort (med bekräftelse)
   ========================================================= */
function askDelete(id) {
  const car = state.cars.find((c) => c.id === id);
  state.pendingDeleteId = id;
  document.getElementById('confirmName').textContent = car ? `${car.brand} ${car.model}` : 'bilen';
  confirmModal.show();
}

document.getElementById('confirmDelete').addEventListener('click', async () => {
  const id = state.pendingDeleteId;
  state.pendingDeleteId = null;
  confirmModal.hide();

  try {
    const result = await api.remove(id);
    showMessage(result.message);
    await loadCars();
  } catch (error) {
    showMessage(error.message, false);
  }
});

/* =========================================================
   Kortkommandon: N = ny bil, / = sök
   ========================================================= */
document.addEventListener('keydown', (event) => {
  const typing = event.target.closest('input, textarea, select');
  const overlayOpen = document.querySelector('.offcanvas.show, .modal.show');
  if (typing || overlayOpen || event.ctrlKey || event.metaKey || event.altKey) return;

  if (event.key === 'n' || event.key === 'N') {
    event.preventDefault();
    openForm();
  } else if (event.key === '/') {
    event.preventDefault();
    searchInput.focus();
  }
});

/* ---------- Start ---------- */
renderLoading();
loadCars();
