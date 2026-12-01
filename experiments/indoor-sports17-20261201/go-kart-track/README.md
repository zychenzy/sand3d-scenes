# Indoor Go-Kart Track (Three.js + sand3d)

Indoor go-kart hairpin with red/white curbs, tire barriers, a START / FINISH light gantry, a pit lane of detailed karts, a helmet rack, and a lap-time leaderboard.

## Open

Serve this directory so the symlinked vendor and GLBs resolve:

```bash
cd experiments/indoor-sports17-20261201/go-kart-track
python3 -m http.server 8893 --bind 127.0.0.1
```

`T` toon · `U` unlit · `1` / `2` / `3` cameras · `?mode=unlit` · `?cam=default|corner|close` · `?shot=1` hides the HUD.

## Check and render

```bash
node tests/check_layout.mjs
SHOT_PORT=8893 CDP_PORT=9893 node tests/render_shots.mjs
```

GLBs are symlinks into `museum/` or `cafe/`. Do not copy them or Three.js.
