# Ice hockey rink (Three.js + sand3d)

Indoor ice hockey rink: a glossy pale-blue ice sheet with red center line, blue zone lines, face-off circles and crease, white dasher boards with a yellow kickplate and clear acrylic shields, two red goals with white nets, player and penalty benches, and an overhead center scoreboard.

## Open

Serve this directory so the symlinked vendor resolves:

```bash
cd experiments/indoor-sports17-20261201/ice-hockey-rink
python3 -m http.server 8891 --bind 127.0.0.1
```

`T` toon · `U` unlit · `1` / `2` / `3` cameras · `?mode=unlit` · `?cam=default|corner|close` · `?shot=1` hides the HUD.

## Check and render

```bash
node check_layout.mjs
node tests/render_shots.mjs
```

No catalog GLBs. Hero props are procedural. Three.js is the vendored copy under `cafe/vendor`, linked, not duplicated.
