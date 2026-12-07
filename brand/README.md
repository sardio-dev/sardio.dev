# SardIO brand assets

Master artwork for the SardIO identity. Nothing in `brand/` is deployed: the site build only copies
`public/` and `src/`. Web-ready copies used by sardio.dev live in `public/` (favicons, `assets/icon.svg`,
`assets/og-image.png`) and inline in `src/index.html` (header mark, story mark, footer lockup).

## The logo: "Linked IO"

An **I** and an **O**, linked like chain-mail rings. *Sard* (سرد) is the craft of linking rings one at a
time, each one exact, and the word for ordered narrative; **IO** is the language of software. The name is
written as **sard** + the mark, so the mark stands in for the letters "IO".

## What's where

| Path | Contents |
|---|---|
| `kit/lockup/` | Horizontal (primary), reversed, ink, black, white; stacked (+ reversed); wordmark |
| `kit/symbol/` | Orange disc (primary), ink, black, white, small-size cut (16–32 px); links-only (ink, orange, white, two-tone); `sardio-mark-parts.json` (separate I and O paths, used by the site animations) |
| `kit/icons/` | App icon (1024 px PNG + SVG), rounded app icon, maskable, favicon, social avatar; `web/` drop-in favicon/PWA set |
| `kit/png/` | High-res transparent PNG exports |
| `kit/brand-guidelines.md`, `kit/sardio-logo-guide.png` | Usage guide: clear space, minimum sizes, colours, type, don'ts |
| `kit/board.html`, `kit/board/` | Presentation board with mockups |
| `kit/og-image.html` | Source for `public/assets/og-image.png` (render with headless Chrome at 1200×630) |
| `fonts/` | Geist, Instrument Serif Italic, Alexandria (all SIL OFL 1.1, licences included) |
| `tools/` | Generators: `build_kit.py` rebuilds every kit SVG from geometry |
| `concepts/` | Every exploration round (sheets + SVGs) and the landing-page concept board, for reference |

## Colours

| Name | HEX | Role |
|---|---|---|
| Signal Orange | `#FF5A1F` | The disc, brand accents |
| Ember | `#B23C0C` → `#C8480F` | Button body (white text ≥ 4.5:1), light-theme accents |
| Amber | `#FFB455` | Glow / gradient highlight |
| Jade | `#3EE6C5` dark · `#0A7D69` light | Trust: privacy, cited sources, focus |
| Ink | `#1C221F` | Dark surface, text on light |
| Paper | `#F7F4EE` | Light surface |

## Type

Geist Medium for the wordmark (outlined in every logo file) and UI; Instrument Serif Italic for the one
accent phrase per title; Alexandria for the Arabic word سرد.

## Regenerating the kit

```bash
cd brand
python3 -m venv .venv && .venv/bin/pip install -r tools/requirements.txt
.venv/bin/python tools/build_kit.py        # rewrites kit/symbol, kit/lockup, kit/icons SVGs
```

The output is deterministic: regenerating reproduces the committed SVGs byte for byte. PNG exports and
favicons are rendered from those SVGs (any SVG renderer or headless Chrome at the sizes listed in
`kit/README.md`). Geometry lives in `tools/geom.py` (`STD` and `SMALL` parameter sets in `build_kit.py`):
change it there, never by hand-editing exported files.

## Not cleared

No trademark search has been done. Run one (EUIPO / USPTO + reverse image search) before registering.
