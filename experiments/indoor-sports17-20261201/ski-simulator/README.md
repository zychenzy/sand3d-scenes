# Ski simulator (Three.js + sand3d)

Indoor ski-simulator studio: a large tilted white endless-belt deck with raised side bumpers, a front safety handrail and control console, a full-width pale-framed mirror, a slope display, a wall rack of skis and snowboards, and a boot-changing bench.

## Open

Serve this directory so the symlinked vendor resolves:

```bash
cd experiments/indoor-sports17-20261201/ski-simulator
python3 -m http.server 8892 --bind 127.0.0.1
```

`T` toon · `U` unlit · `1` / `2` / `3` cameras · `?mode=unlit` · `?cam=default|corner|close` · `?shot=1` hides the HUD.

## Check and render

```bash
node check_layout.mjs
SHOT_PORT=8892 CDP_PORT=9892 node tests/render_shots.mjs
```

GLBs are symlinks. Do not copy Three.js or GLBs.
