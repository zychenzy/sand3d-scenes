# Weightlifting box (Three.js + sand3d)

Industrial Olympic weightlifting gym: two oak-and-rubber lifting platforms, steel squat racks with loaded barbells, color-coded bumper-plate trees, a standing chalk bowl, a wall LED timer, a kettlebell rack, and a clean wall banner.

## Open

Serve this directory so the symlinked vendor resolves:

```bash
cd experiments/indoor-sports17-20261201/weightlifting-box
python3 -m http.server 8892 --bind 127.0.0.1
```

`T` toon · `U` unlit · `1` / `2` / `3` cameras · `?mode=unlit` · `?cam=default|corner|close` · `?shot=1` hides the HUD.

## Check and render

```bash
node check_layout.mjs
SHOT_PORT=8892 CDP_PORT=9892 node tests/render_shots.mjs
```

GLBs are symlinks. Do not copy Three.js or GLBs.
