export function roundPriceUp(price) {
  const cents = Math.round((price + Number.EPSILON * price) * 100);
  return Math.ceil(cents / 10) / 10;
}
