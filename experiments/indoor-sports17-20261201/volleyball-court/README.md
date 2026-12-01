# Volleyball court (Three.js + sand3d)

Indoor volleyball hall: polished maple floor with painted boundaries and 3 m attack lines, a tall net with red/white antennas and padded posts, an elevated referee stand, a scorer’s table with flip scoreboard, a rolling ball cart, team benches, and a high ceiling truss.

## Open

Serve this directory so the symlinked vendor resolves:

```bash
cd experiments/indoor-sports17-20261201/volleyball-court
python3 -m http.server 8891 --bind 127.0.0.1
```

`T` toon · `U` unlit · `1` / `2` / `3` cameras · `?mode=unlit` · `?cam=default|corner|close` · `?shot=1` hides the HUD.

## Check and render

```bash
node check_layout.mjs
node tests/render_shots.mjs
```

No catalog GLBs. Hero props are procedural. Three.js is the vendored copy under `cafe/vendor`, linked, not duplicated.
