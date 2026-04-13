/**
 * Format a decimal string (as returned by the API) as BRL currency.
 * Uses Hermes-native Intl (no polyfill) per REQ-MOB-06.
 *
 * Example: formatBRL("150.00") -> "R$\xa0150,00" (non-breaking space per BRL locale)
 *
 * @param value decimal string from the API (e.g. incident.value)
 */
export function formatBRL(value: string): string {
  return Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number(value));
}
