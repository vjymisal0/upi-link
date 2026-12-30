'use strict';
const VPA_PATTERN = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z0-9.-]{2,64}$/;

/**
 * Return whether a value looks like a UPI Virtual Payment Address.
 * This performs syntax validation only; it does not verify the account.
 *
 * @param {unknown} value
 * @returns {boolean}
 */
function isValidVpa(value) {
  return typeof value === "string" && VPA_PATTERN.test(value.trim());
}

// Payment apps expect rupees as plain digits with at most two decimals.
function formatAmount(am) {
  let text = typeof am === "string" ? am.trim() : "";
  if (typeof am === "number") {
    const rounded = Math.round(am * 100) / 100;
    // Drop floating-point noise such as 149.97000000000003, but keep a real third decimal.
    text = String(Math.abs(am - rounded) < 1e-9 ? rounded : am);
  }
  if (!/^\d+(\.\d{1,2})?$/.test(text)) {
    throw new TypeError("am must be a non-negative number with at most 2 decimal places");
  }
  return text;
}

/**
 * Create a UPI payment deep link.
 *
 * @param {object} options
 * @param {string} options.pa Payee VPA, for example merchant@upi.
 * @param {string} [options.pn] Payee display name.
 * @param {number|string} [options.am] Amount in INR. Must be non-negative, with at most 2 decimal places.
 * @param {string} [options.cu="INR"] Currency code.
 * @param {string} [options.tn] Transaction note.
 * @param {string} [options.tr] Transaction reference.
 * @param {string} [options.mc] Merchant category code.
 * @returns {string}
 */
function createUpiLink({ pa, pn, am, cu = "INR", tn, tr, mc } = {}) {
  if (!isValidVpa(pa)) throw new TypeError("pa must be a valid UPI VPA");
  const amount = am === undefined || am === null ? undefined : formatAmount(am);
  if (typeof cu !== "string" || !/^[A-Za-z]{3}$/.test(cu)) {
    throw new TypeError("cu must be a 3-letter currency code");
  }

  const params = new URLSearchParams({ pa: pa.trim(), cu: cu.toUpperCase() });
  for (const [key, value] of [["pn", pn], ["am", amount], ["tn", tn], ["tr", tr], ["mc", mc]]) {
    if (value !== undefined && value !== null && String(value) !== "") params.set(key, String(value));
  }
  // URLSearchParams writes spaces as "+"; UPI links use "%20". A literal plus is already "%2B".
  return `upi://pay?${params.toString().replaceAll("+", "%20")}`;
}

/**
 * Parse a UPI payment link into its query parameters.
 * Throws if the link has no valid payee, or repeats a field so that its meaning is unclear.
 *
 * @param {string} link
 * @returns {Record<string, string>}
 */
function parseUpiLink(link) {
  if (typeof link !== "string" || !link.startsWith("upi://pay?")) {
    throw new TypeError("link must be a UPI payment link starting with upi://pay?");
  }
  const params = {};
  for (const [key, value] of new URL(link).searchParams) {
    if (Object.hasOwn(params, key)) throw new TypeError(`link must not repeat a field: ${key}`);
    Object.defineProperty(params, key, { value, writable: true, enumerable: true, configurable: true });
  }
  if (!isValidVpa(params.pa)) throw new TypeError("link must contain a valid UPI VPA in pa");
  return params;
}

module.exports = { isValidVpa, createUpiLink, parseUpiLink };
