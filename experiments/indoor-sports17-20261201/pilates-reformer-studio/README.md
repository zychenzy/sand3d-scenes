# Pilates reformer studio (Three.js + sand3d)

Warm minimalist Pilates studio: light oak floor, tall daylight windows, detailed wood-frame Reformers with sliding carriages, colored springs and straps, a Cadillac trapeze table, a wall mirror, and a tidy shelf of rings and balls.

## Open

Serve this directory so the symlinked vendor resolves:

```bash
cd experiments/indoor-sports17-20261201/pilates-reformer-studio
python3 -m http.server 8892 --bind 127.0.0.1
```

`T` toon · `U` unlit · `1` / `2` / `3` cameras · `?mode=unlit` · `?cam=default|corner|close` · `?shot=1` hides the HUD.

## Check and render

```bash
node check_layout.mjs
SHOT_PORT=8892 CDP_PORT=9892 node tests/render_shots.mjs
```

GLBs are symlinks. Do not copy Three.js or GLBs.
