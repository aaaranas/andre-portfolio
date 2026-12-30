# Fonts

Static woff2 files, latin subset, self-hosted through `next/font/local` in
`src/app/layout.tsx`. Sourced from the `@fontsource/*` packages on npm.

| File | Family | Licence |
|---|---|---|
| `shrikhand-latin-400-normal.woff2` | Shrikhand | SIL OFL 1.1 |
| `familjen-grotesk-latin-{400,600,700}-normal.woff2` | Familjen Grotesk | SIL OFL 1.1 |
| `sofia-sans-extra-condensed-latin-700-normal.woff2` | Sofia Sans Extra Condensed | SIL OFL 1.1 |
| `familjen-grotesk-peso-700-normal.woff2` | Familjen Grotesk, only the ₱ | SIL OFL 1.1 |

The two `.ttf` files are the same Shrikhand and Sofia Sans, unpacked for `next/og`, which can't read woff2.
