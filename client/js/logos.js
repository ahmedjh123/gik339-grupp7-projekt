/* =========================================================
   logos.js – hämtar märkesloggor från ett öppet dataset
   (github.com/filippofilip95/car-logos-dataset).
   ========================================================= */

const LOGO_BASE_URL =
  'https://cdn.jsdelivr.net/gh/filippofilip95/car-logos-dataset@master/logos/optimized/';

// Vanliga kortformer → namnet som används i datasetet
const ALIASES = {
  mercedes: 'mercedes-benz',
  benz: 'mercedes-benz',
  vw: 'volkswagen',
  chevy: 'chevrolet',
  alfa: 'alfa-romeo'
};

// Kommer ihåg vilka märken som har/saknar logga, så att varje
// logga bara behöver kontrolleras en gång.
const cache = new Map();

function toSlug(brand) {
  return brand
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // Citroën → citroen
    .replace(/\s+/g, '-');
}

/**
 * Returnerar ett Promise med loggans URL, eller null om
 * märket saknar logga.
 */
export function findLogo(brand) {
  const slug = toSlug(brand);
  if (!slug) return Promise.resolve(null);

  const name = ALIASES[slug] || slug;
  if (!cache.has(name)) {
    const url = `${LOGO_BASE_URL}${name}.png`;
    cache.set(
      name,
      new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(url);
        img.onerror = () => resolve(null);
        img.src = url;
      })
    );
  }
  return cache.get(name);
}
