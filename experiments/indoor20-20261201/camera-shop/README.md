# Cameras & lenses (Three.js + sand3d)

A camera retailer, not a photo studio: glass cases of bodies and lenses, a film fridge, a testing counter with a lamp and a facing stool, strap and bag hooks, price cards, and CAMERAS & LENSES signage.

## Open

```bash
cd experiments/indoor20-20261201/camera-shop
python3 -m http.server 8875 --bind 127.0.0.1
```

`T` toon · `U` unlit · `1` / `2` / `3` cameras · `?mode=unlit` · `?cam=default|corner|close` · `?shot=1` hides the HUD.

## Check and render

```bash
node --test tests/check_layout.mjs
node tests/render_shots.mjs
```

GLBs are symlinks. Do not copy them or Three.js.
