# Spin Studio (动感单车房)

Indoor cycling studio: staggered rows of spin bikes face a raised instructor podium and a mirrored front wall, with performance screens, a side dumbbell rack, and a water-bottle shelf.

## Open

```bash
cd experiments/indoor20-20261201/spin-studio
python3 -m http.server 8874 --bind 127.0.0.1
```

`T` toon · `U` unlit · `1`/`2`/`3` cameras · `?mode=unlit` · `?cam=corner|close` · `?shot=1` hides the HUD.

## Checks

```bash
node --test tests/check_layout.mjs
node tests/render_shots.mjs
```

GLBs are symlinks. Do not copy Three.js or GLBs.
