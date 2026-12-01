# Indoor skatepark (Three.js + sand3d)

Indoor warehouse skatepark: birch-plywood half-pipe and quarter-pipe ramps with steel coping, a central funbox with a metal flat rail and waxed ledge, a wooden bank, a skateboard rack, a bench, industrial pendants, and a clean typographic wall sign.

## Open

Serve this directory so the symlinked vendor resolves:

```bash
cd experiments/indoor-sports17-20261201/indoor-skatepark
python3 -m http.server 8892 --bind 127.0.0.1
```

`T` toon · `U` unlit · `1` / `2` / `3` cameras · `?mode=unlit` · `?cam=default|corner|close` · `?shot=1` hides the HUD.

## Check and render

```bash
node check_layout.mjs
SHOT_PORT=8892 CDP_PORT=9892 node tests/render_shots.mjs
```

GLBs are symlinks. Do not copy Three.js or GLBs.
