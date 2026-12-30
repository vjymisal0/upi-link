# Changelog

## 0.2.0

- `parseUpiLink` now throws a `TypeError` if a link has no valid UPI ID in `pa`. It used to return the other fields.
- `parseUpiLink` now throws if a link repeats a field. It used to keep the last value, so a link with two UPI IDs could show the wrong payee.

## 0.1.12

- `createUpiLink` now rejects amounts that payment apps cannot read: blank text, exponents such as `"1e3"`, hexadecimal and more than 2 decimal places.
- Number amounts no longer carry floating-point noise: `49.99 * 3` is written as `149.97`.

## 0.1.11

- Fixed `createUpiLink` writing spaces as `+`. It now writes `%20`, as in the NPCI UPI linking specification.

## 0.1.10

- LICENSE names Vijay Misal as the copyright holder.

## 0.1.9

- Set the npm `author` field to Vijay Misal (https://github.com/vjymisal0).

## 0.1.6

- Added top-level `main`, `module` and `types` fields for tools that ignore `exports`.
- Added `homepage` and `bugs` metadata; fixed the `npci` keyword.

## 0.1.5

- Expanded API documentation and documented limitations.

## 0.1.4

- Added CommonJS compatibility while preserving the ESM API.

## 0.1.3

- Documented the ESM module format.

## 0.1.1

- Added package allowlist and CI validation.

## 0.1.0

- Initial release.
