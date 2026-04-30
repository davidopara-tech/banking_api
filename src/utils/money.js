function toKobo(amount) {
  const value = Number(amount);
  if (Number.isNaN(value)) throw new Error('Invalid amount');
  return Math.round(value * 100);
}

function toNaira(kobo) {
  return Number((Number(kobo) / 100).toFixed(2));
}

module.exports = { toKobo, toNaira };
