# SardIO — Logo Guidelines

## 1. The logo
- **Idea:** an **I** and an **O**, linked like chain-mail rings. *Sard* (سرد) is the craft of linking rings, and the name's sense of ordered flow; **IO** is the language of software. Written as **sard + mark**, the mark *is* the "io" in SardIO.
- **Versions:** horizontal (primary) · stacked · symbol (disc) · links-only · wordmark-only
- **Files:** `lockup/` `symbol/` `icons/` (SVG masters) · `png/` (rasters) · `icons/web/` (favicon + PWA set)

## 2. Clear space
Keep a clear zone of **½ × disc diameter** on every side of any lockup or symbol. It scales with the logo.

## 3. Minimum size
| Version | Screen | Print |
|---|---|---|
| Horizontal (sard + disc) | 96 px wide | 25 mm wide |
| Stacked | 64 px wide | 18 mm wide |
| Symbol (disc) | 24 px; **16–32 px use `sardio-symbol-small.svg`** (heavier links) | 6 mm |

## 4. Colour
| Name | HEX | RGB | CMYK (approx.) | Pantone (closest) | Use |
|---|---|---|---|---|---|
| Signal Orange | `#FF5A1F` | 255 90 31 | 0 75 90 0 | 1655 C | The disc, accents |
| Ink | `#1C221F` | 28 34 31 | 75 55 65 80 | 419 C | Wordmark, text |
| Paper | `#F7F4EE` | 247 244 238 | 2 3 6 0 | — | Backgrounds |
| Ember | `#B83B14` | 184 59 20 | 15 85 100 5 | 7598 C | Orange-ish text/links on light (AA) |

Contrast: Ink on Paper 15:1 · Ink on Orange 5.2:1 · White on Orange 3.1:1 (logo/large type only, not body text).

**Approved pairs:** Ink + Orange disc on white/Paper (primary) · Paper + Orange disc on Ink (reversed) · white disc on Orange · one-colour black or white when colour isn't available.
Cut-outs in the disc are real holes, so the background shows through — no white fill to worry about.

## 5. Typography
- Wordmark: **Geist Medium (500)**, tracking −1 %, converted to outlines in every logo file. Don't retype the logo.
- UI / web: Geist (400/500/600) · fallback `system-ui, -apple-system, "Segoe UI", sans-serif`.
- Licence: Geist is SIL Open Font License 1.1 (free for logos and commercial use).

## 6. Don'ts
Don't stretch, rotate, or recolour outside the palette · don't add shadows, outlines or gradients · don't change the
size relation or gap between "sard" and the disc · don't fill the cut-outs · don't put the disc on an orange background (use the white disc) · don't use the full-detail symbol below 32 px.

## 7. Masters
`brand/tools/build_kit.py` regenerates every SVG from geometry (Python 3 + fonttools, skia-pathops, uharfbuzz); see `brand/README.md`.
Trademark: not cleared — run a professional search (EUIPO/USPTO + reverse image search) before registering.
