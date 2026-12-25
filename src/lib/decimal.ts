import Decimal from "decimal.js";

export type DecimalInput = Decimal.Value | { toString(): string };

export const ZERO = new Decimal(0);

/**
 * Safely convert string, Decimal, or Prisma.Decimal into a Decimal instance.
 * Avoids JS floating-point arithmetic for authoritative financial calculations.
 */
export function toDecimal(value: DecimalInput): Decimal {
  if (value instanceof Decimal) {
    return value;
  }
  const str = typeof value === "string" ? value.trim() : value.toString();
  try {
    const dec = new Decimal(str);
    if (!dec.isFinite()) {
      throw new Error(`Non-finite decimal value: ${str}`);
    }
    return dec;
  } catch {
    throw new Error(`Invalid decimal value: ${str}`);
  }
}

export function addDecimal(a: DecimalInput, b: DecimalInput): Decimal {
  return toDecimal(a).plus(toDecimal(b));
}

export function subDecimal(a: DecimalInput, b: DecimalInput): Decimal {
  return toDecimal(a).minus(toDecimal(b));
}

export function sumDecimals(values: DecimalInput[]): Decimal {
  return values.reduce<Decimal>((acc, val) => acc.plus(toDecimal(val)), ZERO);
}

export function isPositiveDecimal(value: DecimalInput): boolean {
  return toDecimal(value).gt(0);
}

export function isNonNegativeDecimal(value: DecimalInput): boolean {
  return toDecimal(value).gte(0);
}

export function compareDecimal(a: DecimalInput, b: DecimalInput): -1 | 0 | 1 {
  const cmp = toDecimal(a).comparedTo(toDecimal(b));
  if (cmp < 0) return -1;
  if (cmp > 0) return 1;
  return 0;
}

/**
 * Serialize monetary value to fixed-precision string for API responses.
 */
export function formatMoneyString(
  value: DecimalInput,
  fractionDigits = 2
): string {
  return toDecimal(value).toFixed(fractionDigits, Decimal.ROUND_HALF_UP);
}

/**
 * Calculate percentage safely without division-by-zero or floating-point drift.
 */
export function calculatePercentage(
  part: DecimalInput,
  total: DecimalInput,
  fractionDigits = 2
): string {
  const totalDec = toDecimal(total);
  if (totalDec.lte(0)) {
    return ZERO.toFixed(fractionDigits);
  }
  const partDec = toDecimal(part);
  if (partDec.lte(0)) {
    return ZERO.toFixed(fractionDigits);
  }
  return partDec
    .div(totalDec)
    .mul(100)
    .toFixed(fractionDigits, Decimal.ROUND_HALF_UP);
}

/**
 * Format display currency string using Intl.NumberFormat (UI display only).
 */
export function formatCurrency(
  value: DecimalInput,
  currency = "THB",
  locale = "th-TH"
): string {
  const normalized = Number(formatMoneyString(value, 2));
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(normalized);
}
