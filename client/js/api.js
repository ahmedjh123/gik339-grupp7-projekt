/* =========================================================
   api.js – all kommunikation med backend samlad på ett ställe.
   ========================================================= */

const API_URL = 'http://localhost:3000/cars';

/**
 * Gemensam fetch-funktion. Tolkar svaret som JSON och kastar
 * ett fel med serverns meddelande om statuskoden inte är 2xx.
 */
async function request(path = '', options = {}) {
  let response;
  try {
    response = await fetch(API_URL + path, {
      headers: { 'Content-Type': 'application/json' },
      ...options
    });
  } catch {
    throw new Error('Kunde inte nå servern. Är backend igång?');
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Något gick fel (${response.status}).`);
  }
  return data;
}

export const api = {
  getAll: () => request(),
  getOne: (id) => request(`/${id}`),
  create: (car) => request('', { method: 'POST', body: JSON.stringify(car) }),
  update: (car) => request('', { method: 'PUT', body: JSON.stringify(car) }),
  remove: (id) => request(`/${id}`, { method: 'DELETE' })
};
