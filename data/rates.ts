// Demonstration amounts in PHP. Replace with validated server-side quotes before selling.
export const rates = {
  keychain: 99, housing: 79, extraRow: 10, cap: 15, mechanicalSwitch: 25,
  loop: 0, lettering: 0, volume: { minimum: 10, percent: 0 },
}
export const shipping = [
  { id: 'standard', name: 'Standard delivery', fee: 100 },
  { id: 'express', name: 'Express delivery', fee: 180 },
]
export function housingPrice(rows: number) {
  return rates.housing + (rows - 1) * rates.extraRow
}
export function layoutPrice(rows: number, columns: number) {
  return housingPrice(rows) + rows * columns * (rates.cap + rates.mechanicalSwitch)
}
export const pesos = new Intl.NumberFormat('en-PH', {
  style: 'currency', currency: 'PHP', minimumFractionDigits: 0,
}).format
