import { intlLocale } from "./locales";

/**
 * ISO 4217 minor-unit exponents. Hardcoded rather than read from `Intl` because
 * browsers and Node disagree on several currencies (e.g. RSD), and database
 * minor-unit storage must agree across server, worker, Polar, and browser.
 */
const ZERO_DECIMAL_CURRENCIES = new Set([
  "BIF",
  "CLP",
  "DJF",
  "GNF",
  "ISK",
  "JPY",
  "KMF",
  "KRW",
  "PYG",
  "RWF",
  "UGX",
  "UYI",
  "VND",
  "VUV",
  "XAF",
  "XOF",
  "XPF",
]);

const THREE_DECIMAL_CURRENCIES = new Set([
  "BHD",
  "IQD",
  "JOD",
  "KWD",
  "LYD",
  "OMR",
  "TND",
]);

let runtimeCurrencyCodes: Set<string> | undefined;

/** Normalizes a potential ISO 4217 currency code to uppercase, or null if invalid. */
export function normalizeIsoCurrency(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const code = value.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(code)) return null;
  runtimeCurrencyCodes ??= new Set(Intl.supportedValuesOf("currency"));
  return runtimeCurrencyCodes.has(code) ? code : null;
}

/** Whether a value is a recognized uppercase ISO 4217 currency code. */
export function isCurrencyCode(value: unknown): value is string {
  runtimeCurrencyCodes ??= new Set(Intl.supportedValuesOf("currency"));
  return typeof value === "string" && runtimeCurrencyCodes.has(value);
}

/** Digits after the decimal point in ISO 4217: 0 for JPY, 3 for KWD, 2 for GBP/EUR/USD/etc. */
export function currencyFractionDigits(currency: string): 0 | 2 | 3 {
  const code = currency.trim().toUpperCase();
  if (ZERO_DECIMAL_CURRENCIES.has(code)) return 0;
  return THREE_DECIMAL_CURRENCIES.has(code) ? 3 : 2;
}

/** Number of minor units in 1 major unit (1 for JPY, 100 for GBP/EUR/USD, 1000 for KWD). */
export function currencyMinorUnitsPerMajor(currency: string): number {
  return 10 ** currencyFractionDigits(currency);
}

/** Converts integer minor units to major units (e.g. 2500 GBP -> 25, 4500 JPY -> 4500). */
export function minorToMajorUnits(amountMinor: number, currency: string): number {
  return amountMinor / currencyMinorUnitsPerMajor(currency);
}

/** Converts major units to rounded integer minor units (e.g. 25 GBP -> 2500, 4500 JPY -> 4500). */
export function majorToMinorUnits(amountMajor: number, currency: string): number {
  return Math.round(amountMajor * currencyMinorUnitsPerMajor(currency));
}

/**
 * Parses user-entered major units (such as a monthly spending cap) into integer minor units.
 * Rejects negative numbers, NaN/Infinity, and fractional digits beyond the currency's precision
 * (so zero-decimal currencies like JPY reject decimal places).
 */
export function parseMajorInputToMinorUnits(raw: string | number, currency: string): number | null {
  const digits = currencyFractionDigits(currency);
  const text = typeof raw === "number" ? String(raw) : raw.trim();
  if (!text) return null;
  const pattern = digits === 0
    ? /^\d+$/
    : new RegExp(`^\\d+(?:\\.\\d{1,${digits}})?$`);
  if (!pattern.test(text)) return null;
  const parsed = Number(text);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  const minor = majorToMinorUnits(parsed, currency);
  return Number.isSafeInteger(minor) ? minor : null;
}

const NARROW_SYMBOL_CURRENCIES = new Set(["GBP", "EUR", "USD", "JPY", "INR", "PLN"]);

export type FormatMinorCurrencyOptions = {
  display?: "auto" | "symbol" | "narrowSymbol" | "code";
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
  /** Collapse non-breaking spaces to ASCII spaces for deterministic assertions and copy. */
  asciiSpaces?: boolean;
};

/**
 * Formats integer (or fractional rate) minor units in `currency` for `locale`.
 * Zero-decimal currencies (e.g. JPY) never divide by 100 and clamp fraction digits to 0
 * unless `amountMinor` itself carries a fractional minor-unit rate.
 */
export function formatMinorCurrency(
  amountMinor: number,
  currency: string,
  locale = "en",
  options: FormatMinorCurrencyOptions = {},
): string {
  const code = normalizeIsoCurrency(currency) ?? "USD";
  const isoDigits = currencyFractionDigits(code);
  const major = amountMinor / 10 ** isoDigits;
  const hasFractionalMajor = Math.abs(major - Math.trunc(major)) > 1e-9;

  const defaultMax = isoDigits;
  const defaultMin = hasFractionalMajor ? isoDigits : 0;
  const maxDigits = options.maximumFractionDigits !== undefined
    ? (isoDigits === 0 && !hasFractionalMajor ? 0 : options.maximumFractionDigits)
    : defaultMax;
  const minDigits = Math.min(
    maxDigits,
    options.minimumFractionDigits !== undefined
      ? (isoDigits === 0 && !hasFractionalMajor ? 0 : options.minimumFractionDigits)
      : defaultMin,
  );

  const displayMode = options.display === "auto" || options.display === undefined
    ? (NARROW_SYMBOL_CURRENCIES.has(code) ? "narrowSymbol" : "symbol")
    : options.display;

  const formatted = new Intl.NumberFormat(intlLocale(locale), {
    style: "currency",
    currency: code,
    currencyDisplay: displayMode,
    minimumFractionDigits: minDigits,
    maximumFractionDigits: maxDigits,
  }).format(major);

  return options.asciiSpaces ? formatted.replace(/[\u00a0\u202f]/gu, " ") : formatted;
}
