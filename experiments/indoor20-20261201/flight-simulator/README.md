# Flight Training (飞行模拟舱)

A simulator training room with an enclosed cockpit, instructor station facing the cab, briefing whiteboard, and cable trays.

## Open

```bash
cd experiments/indoor20-20261201/flight-simulator
python3 -m http.server 8874 --bind 127.0.0.1
```

`T` toon · `U` unlit · `1`/`2`/`3` cameras · `?shot=1` hides the HUD.

## Checks

```bash
node --test tests/check_layout.mjs
node tests/render_shots.mjs
```

GLBs are symlinks. Do not copy Three.js or GLBs.
