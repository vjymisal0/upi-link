import test from "node:test";
import assert from "node:assert/strict";
import { createUpiLink, isValidVpa, parseUpiLink } from "../src/index.js";

test("validates VPA syntax", () => {
  assert.equal(isValidVpa("merchant@upi"), true);
  assert.equal(isValidVpa("not-a-vpa"), false);
});

test("creates an encoded UPI link", () => {
  const link = createUpiLink({ pa: "merchant@upi", pn: "Test Store", am: 125.5, tn: "Order #42" });
  assert.equal(link, "upi://pay?pa=merchant%40upi&cu=INR&pn=Test%20Store&am=125.5&tn=Order%20%2342");
});

test("both entry points write spaces as %20 and keep a literal plus", async () => {
  const { createRequire } = await import("node:module");
  const cjs = createRequire(import.meta.url)("../src/index.cjs");
  const payment = { pa: "merchant@upi", pn: "A + B", tn: "50% off" };
  for (const api of [{ createUpiLink, parseUpiLink }, cjs]) {
    const link = api.createUpiLink(payment);
    assert.equal(link, "upi://pay?pa=merchant%40upi&cu=INR&pn=A%20%2B%20B&tn=50%25%20off");
    assert.deepEqual(api.parseUpiLink(link), { ...payment, cu: "INR" });
  }
});

test("still parses links that use + for spaces", () => {
  assert.equal(parseUpiLink("upi://pay?pa=merchant%40upi&pn=Example+Store").pn, "Example Store");
});

test("parses a UPI link", () => {
  assert.deepEqual(parseUpiLink("upi://pay?pa=merchant%40upi&cu=INR&am=10"), {
    pa: "merchant@upi", cu: "INR", am: "10"
  });
});

test("rejects invalid payment data", () => {
  assert.throws(() => createUpiLink({ pa: "invalid" }), /valid UPI VPA/);
  assert.throws(() => createUpiLink({ pa: "merchant@upi", am: -1 }), /non-negative/);
});

test("CommonJS entry point exposes the public API", async () => {
  const { createRequire } = await import("node:module");
  const api = createRequire(import.meta.url)("../src/index.cjs");
  assert.equal(api.isValidVpa("merchant@upi"), true);
});

test("both entry points reject amounts a payment app cannot read", async () => {
  const { createRequire } = await import("node:module");
  const cjs = createRequire(import.meta.url)("../src/index.cjs");
  for (const api of [{ createUpiLink }, cjs]) {
    for (const am of ["", "   ", "1e3", "0x10", "1.005", 1.005, 1e21, "10.", "abc", NaN, Infinity, true, []]) {
      assert.throws(() => api.createUpiLink({ pa: "merchant@upi", am }), /non-negative number with at most 2 decimal places/, String(am));
    }
  }
});

test("both entry points write amounts as plain decimals", async () => {
  const { createRequire } = await import("node:module");
  const cjs = createRequire(import.meta.url)("../src/index.cjs");
  for (const api of [{ createUpiLink, parseUpiLink }, cjs]) {
    const amount = (am) => api.parseUpiLink(api.createUpiLink({ pa: "merchant@upi", am })).am;
    assert.equal(amount(" 10.50 "), "10.50");
    assert.equal(amount(0), "0");
    assert.equal(amount(125.5), "125.5");
    assert.equal(amount(49.99 * 3), "149.97"); // 149.97000000000003 in floating point
    assert.equal(amount(null), undefined);
  }
});

test("both entry points refuse to parse a link without one valid payee", async () => {
  const { createRequire } = await import("node:module");
  const cjs = createRequire(import.meta.url)("../src/index.cjs");
  for (const api of [{ parseUpiLink }, cjs]) {
    for (const link of ["upi://pay?", "upi://pay?am=10", "upi://pay?pa=&am=10", "upi://pay?pa=not-a-vpa"]) {
      assert.throws(() => api.parseUpiLink(link), { name: "TypeError", message: "link must contain a valid UPI VPA in pa" }, link);
    }
    assert.throws(
      () => api.parseUpiLink("upi://pay?pa=shop%40upi&pa=stranger%40upi"),
      { name: "TypeError", message: "link must not repeat a field: pa" }
    );
    assert.throws(() => api.parseUpiLink("upi://pay?pa=shop%40upi&am=1&am=1000"), /must not repeat a field: am/);
  }
});
