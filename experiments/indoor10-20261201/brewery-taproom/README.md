# Brewery taproom (Three.js + sand3d)

Industrial-warm craft brewery taproom: three conical stainless fermenters behind a glass and railing partition, a long timber bar with a row of draft taps, flight paddles, barrel high-tops, and a high-contrast TAPROOM / ON TAP chalkboard.

## Open

Serve this directory so the symlinked vendor and GLBs resolve:

```bash
cd experiments/indoor10-20261201/brewery-taproom
python3 -m http.server 8873 --bind 127.0.0.1
```

`T` toon · `U` unlit · `1` / `2` / `3` cameras · `?mode=unlit` · `?cam=default|corner|close` · `?shot=1` hides the HUD.

## Check and render

```bash
node --test tests/check_layout.mjs
node tests/render_shots.mjs
```

GLBs are symlinks into `cafe/`, `cowork/`, and `museum/`. Do not copy them or Three.js.
