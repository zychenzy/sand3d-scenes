# Batting cage (Three.js + sand3d)

Indoor baseball batting cage: green turf, two suspended nylon-netting lanes, a wheeled pitching machine with an L-screen, a white home plate and batter’s-box mat, a wall bat rack, a bucket of baseballs, a helmet shelf, and industrial cage lighting.

## Open

Serve this directory so the symlinked vendor resolves:

```bash
cd experiments/indoor-sports17-20261201/batting-cage
python3 -m http.server 8891 --bind 127.0.0.1
```

`T` toon · `U` unlit · `1` / `2` / `3` cameras · `?mode=unlit` · `?cam=default|corner|close` · `?shot=1` hides the HUD.

## Check and render

```bash
node check_layout.mjs
node tests/render_shots.mjs
```

No catalog GLBs. Hero props are procedural. Three.js is the vendored copy under `cafe/vendor`, linked, not duplicated.
