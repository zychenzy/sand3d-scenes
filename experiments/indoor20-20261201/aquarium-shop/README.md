# Aquarium Shop (水族店)

Retail fish shop: rows of stacked, lit sales tanks with colored gravel and plants, a plant and equipment side shelf, a sump/filtration cabinet, a checkout counter, and a wet tile aisle.

## Open

```bash
cd experiments/indoor20-20261201/aquarium-shop
python3 -m http.server 8876 --bind 127.0.0.1
```

`http://127.0.0.1:8876/`

`T` toon · `U` unlit · `1`/`2`/`3` cameras · `?mode=unlit` · `?cam=corner|close` · `?shot=1` hides the HUD.

## Checks

```bash
node --test tests/check_layout.mjs
node tests/render_shots.mjs
```

GLBs are symlinks into `cafe/` and `library/`. Do not copy Three.js or GLBs.
