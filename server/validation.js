const FUELS = ['bensin', 'diesel', 'el', 'hybrid'];
const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

/**
 * Kontrollerar att en bil har giltiga värden.
 * Returnerar ett felmeddelande, eller null om allt är okej.
 */
function validateCar({ brand, model, year, price, fuel, color }) {
  if (!brand?.trim() || !model?.trim()) {
    return 'Märke och modell måste fyllas i.';
  }
  if (!Number.isInteger(year) || year < 1886 || year > 2100) {
    return 'Årsmodell måste vara ett årtal mellan 1886 och 2100.';
  }
  if (!Number.isInteger(price) || price < 0) {
    return 'Pris måste vara ett positivt heltal.';
  }
  if (!FUELS.includes(fuel)) {
    return `Drivmedel måste vara något av: ${FUELS.join(', ')}.`;
  }
  if (!HEX_COLOR.test(color)) {
    return 'Färgen måste vara en hex-kod, t.ex. #1e3a8a.';
  }
  return null;
}

module.exports = { validateCar };
