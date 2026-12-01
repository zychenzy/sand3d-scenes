# Butcher (肉铺)

Classic butcher shop: white tiles, a thick wooden block, hanging cuts, a scale, paper roll, knife rack, chalkboard, and a refrigerated case.

## Open

```bash
cd experiments/indoor20-20261201/butcher-shop
python3 -m http.server 8874 --bind 127.0.0.1
```

`T` toon · `U` unlit · `1`/`2`/`3` cameras · `?shot=1` hides the HUD.

## Checks

```bash
node --test tests/check_layout.mjs
node tests/render_shots.mjs
```

GLBs are symlinks. Do not copy Three.js or GLBs.
