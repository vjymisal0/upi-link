# @vjymisal0/upi-link

[![npm version](https://img.shields.io/npm/v/@vjymisal0/upi-link.svg)](https://www.npmjs.com/package/@vjymisal0/upi-link)
[![npm downloads](https://img.shields.io/npm/dm/@vjymisal0/upi-link.svg)](https://www.npmjs.com/package/@vjymisal0/upi-link)
[![CI](https://github.com/vjymisal0/upi-link/actions/workflows/ci.yml/badge.svg)](https://github.com/vjymisal0/upi-link/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Create and parse UPI payment deep links with zero runtime dependencies.

## Module format

This package supports both ESM and CommonJS. Use `import` or `require()` depending on your project.

## Install

```sh
npm install @vjymisal0/upi-link
```

## Usage

```js
import { createUpiLink, parseUpiLink } from "@vjymisal0/upi-link";

const link = createUpiLink({
  pa: "merchant@upi",
  pn: "Example Store",
  am: 499,
  tn: "Order 123"
});

console.log(link);
// upi://pay?pa=merchant%40upi&cu=INR&pn=Example%20Store&am=499&tn=Order%20123

console.log(parseUpiLink(link));
```

`am` takes a number or a plain decimal string such as `"499.50"`. Negative amounts, exponents such as `"1e3"` and more than 2 decimal places throw a `TypeError`.

`parseUpiLink` throws a `TypeError` if the link has no valid `pa`, or repeats a field such as `pa` or `am`. It does not guess which value the payer's app would use.

`isValidVpa` checks syntax only. It cannot confirm that a VPA exists or that a payment will succeed.

## License

MIT

## Support

[Sponsor this project on GitHub](https://github.com/sponsors/vjymisal0) or [buy me a coffee](https://buymeacoffee.com/vjymisal0).
