# Fromagerie (Three.js + sand3d)

A cheese shop: wooden shelves of waxed wheels and labeled wedges, a marble cutting counter with a wire and scale, ceramic crocks, a small refrigerated case, a tasting board, and a FROMAGERIE / AFFINAGE chalkboard.

## Open

```bash
cd experiments/indoor20-20261201/cheese-shop
python3 -m http.server 8875 --bind 127.0.0.1
```

`T` toon · `U` unlit · `1` / `2` / `3` cameras · `?mode=unlit` · `?cam=default|corner|close` · `?shot=1` hides the HUD.

## Check and render

```bash
node --test tests/check_layout.mjs
node tests/render_shots.mjs
```

GLBs are symlinks. Do not copy them or Three.js.
