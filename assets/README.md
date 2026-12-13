![VoxLy](png/banner.png)

# VoxLy brand assets

The mark is the white microphone (Lucide `mic-vocal`, the `Mic2` icon in `frontend/src/ui/Logo.tsx`) on a rounded teal tile, followed by the **Voxly** wordmark in Sora SemiBold. The proportions match the web header: a 40 px tile with a 16 px radius, a 19 px icon, an 8 px gap and 20 px text.

## Palette

Same tokens as `frontend/src/index.css`:

| Role | Token | Hex |
| --- | --- | --- |
| Primary (tile) | `--primary` | `#076369` |
| Accent | `--accent` | `#FA802E` |
| Ink (text) | `--foreground` | `#202C37` |
| Muted text | `--muted-foreground` | `#4E5D6A` |
| Background | `--bg` / `--bg-soft` | `#FAF4F0` / `#FDFAF7` |

## Type

Sora SemiBold for the wordmark and headlines, Manrope Medium for the tagline. Both fonts are in `fonts/` under the SIL Open Font License. All text in the SVGs is converted to outlines, so the files render the same without the fonts installed.

## Assets

SVG originals are in `svg/`, PNG exports in `png/`.

| Folder | Contents |
| --- | --- |
| `lockup/` | Tile + wordmark. Horizontal: brand background, transparent, dark, light (white text) and monochrome. Vertical: brand, transparent and dark. |
| `symbol/` | Tile alone (`symbol`), inverted tile (`symbol-white`), bare microphone in teal (`symbol-color`) or white (`symbol-light`). |
| `wordmark/` | "Voxly" alone: brand, transparent, dark and light. |
| `favicon/` | `favicon.svg`, `favicon.ico` and `safari-pinned-tab.svg`. |
| `social/` | Android and Apple icons (full-bleed square) and the 1200 × 630 `opengraph` image. |
| `avatar/` | Square profile picture for GitHub and other accounts. |
| `banner` / `voxly-banner` | 1600 × 400 README banner (same artwork, two names). |
| `voxly-master` | Overview sheet with every variant. |

Use `lockup-horizontal-transparent` on light backgrounds and `lockup-horizontal-light` on dark ones. Below roughly 120 px of width, use the symbol alone.

## Regeneration and validation

From this folder, with Node 18 or later:

```sh
npm install
npm run build   # regenerates svg/ and png/ and copies the web files to ../frontend/public
npm run check   # only checks that everything is up to date
```

`build_assets.mjs` is the source of truth: change colors, sizes or text there, never in the exported files. Synced to `frontend/public`: `logo-icon.svg`, `logo-icon.png`, `favicon.ico`, `apple-touch-icon.png`, `opengraph.png`, `logo.svg`, `logo.png` and `logo-white.svg`.
