# Nails / Colour (美甲店)

Bright nail salon with four manicure stations, a rainbow polish wall, reception, waiting chairs, and a hand-wash sink.

## Open

```bash
cd experiments/indoor20-20261201/nail-salon
python3 -m http.server 8874 --bind 127.0.0.1
```

`T` toon · `U` unlit · `1`/`2`/`3` cameras · `?mode=unlit` · `?cam=corner|close` · `?shot=1` hides the HUD.

## Checks

```bash
node --test tests/check_layout.mjs
node tests/render_shots.mjs
```

GLBs are symlinks. Do not copy Three.js or GLBs.
