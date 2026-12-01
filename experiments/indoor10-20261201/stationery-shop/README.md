# Paper & Ink stationery (Three.js + sand3d)

Japanese/European specialty stationery boutique: a rainbow wall of shallow paper drawers, glass fountain-pen cases with nib trays, shelves of labeled ink bottles, tiered notebook tables, and a pen-testing desk. Distinct from a bookstore or calligraphy classroom.

## Open

```bash
cd experiments/indoor10-20261201/stationery-shop
python3 -m http.server 8873 --bind 127.0.0.1
```

`T` toon · `U` unlit · `1` / `2` / `3` cameras · `?mode=unlit` · `?cam=default|corner|close` · `?shot=1` hides the HUD.

## Check and render

```bash
node --test tests/check_layout.mjs
node tests/render_shots.mjs
```

GLBs are symlinks into `library/`, `museum/`, `cafe/`, and `workshop/`. Do not copy them or Three.js.
