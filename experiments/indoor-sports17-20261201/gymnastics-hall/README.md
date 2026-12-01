# Gymnastics hall (Three.js + sand3d)

Indoor gymnastics hall: a blue and beige spring floor, a pommel horse, wooden parallel bars on steel uprights, a suede balance beam, a vault table with springboard and landing mat, a foam-pit edge with colored blocks, a chalk stand, and a high truss ceiling.

## Open

Serve this directory so the symlinked vendor resolves:

```bash
cd experiments/indoor-sports17-20261201/gymnastics-hall
python3 -m http.server 8892 --bind 127.0.0.1
```

`T` toon · `U` unlit · `1` / `2` / `3` cameras · `?mode=unlit` · `?cam=default|corner|close` · `?shot=1` hides the HUD.

## Check and render

```bash
node check_layout.mjs
SHOT_PORT=8892 CDP_PORT=9892 node tests/render_shots.mjs
```

GLBs are symlinks. Do not copy Three.js or GLBs.
