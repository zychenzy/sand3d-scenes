# Antique shop (Three.js + sand3d)

A crowded but walkable antique shop: tall cabinets of porcelain and clocks, a furniture grouping, framed paintings, and a counter with a brass register and a jeweler's tray.

## Open

```bash
cd experiments/indoor20-20261201/antique-shop
python3 -m http.server 8875 --bind 127.0.0.1
```

`T` toon · `U` unlit · `1` / `2` / `3` cameras · `?mode=unlit` · `?cam=default|corner|close` · `?shot=1` hides the HUD.

## Check and render

```bash
node --test tests/check_layout.mjs
node tests/render_shots.mjs
```

GLBs are symlinks. Do not copy them or Three.js.
