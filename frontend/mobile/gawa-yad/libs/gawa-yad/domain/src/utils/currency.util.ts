export function formatPhp(amount: number): string {
  return `₱${amount.toLocaleString('en-PH')}`;
}
