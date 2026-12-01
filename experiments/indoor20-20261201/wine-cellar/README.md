# Wine Cellar (酒窖)

Cool beamed cellar with brick walls, oak barrels, diamond bottle bins, and a tasting table.

## Open

```bash
cd experiments/indoor20-20261201/wine-cellar
python3 -m http.server 8874 --bind 127.0.0.1
```

`T` toon · `U` unlit · `1`/`2`/`3` cameras · `?shot=1` hides the HUD.

## Checks

```bash
node --test tests/check_layout.mjs
node tests/render_shots.mjs
```

GLBs are symlinks. Do not copy Three.js or GLBs.
