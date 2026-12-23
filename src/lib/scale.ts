const FRACTIONS: [number, string][] = [
  [0.25, '1/4'],
  [0.333, '1/3'],
  [0.5, '1/2'],
  [0.667, '2/3'],
  [0.75, '3/4'],
];

/**
 * Scales a base ingredient quantity cleanly without ugly repeating decimals
 * like 0.333333 or 0.666666.
 */
export function scaleQuantity(
  baseQty: number,
  baseServings: number,
  targetServings: number,
): string {
  if (baseQty <= 0 || baseServings <= 0 || targetServings <= 0) {
    return '0';
  }
  const scaled = (baseQty * targetServings) / baseServings;
  const whole = Math.floor(scaled + 1e-6);
  const frac = scaled - whole;

  if (frac < 0.08) {
    return String(Math.max(0, whole));
  }
  if (frac > 0.92) {
    return String(whole + 1);
  }

  for (const [val, label] of FRACTIONS) {
    if (Math.abs(frac - val) <= 0.06) {
      return whole > 0 ? `${whole} ${label}` : label;
    }
  }

  const rounded = Math.round(scaled * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function formatTimerSeconds(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
