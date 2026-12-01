# Hardware & Tools (五金店)

Neighborhood hardware shop: a tall pegboard tool wall, colorful fastener bins, paint and roller shelves, a timber/pipe cutting counter with a measuring rule, and a key/checkout desk.

## Open

Serve this directory so the symlinked vendor and GLBs resolve:

```bash
cd experiments/indoor10-20261201/hardware-store
python3 -m http.server 8872 --bind 127.0.0.1
```

`http://127.0.0.1:8872/`

`T` toon · `U` unlit · `1`/`2`/`3` cameras · `?mode=unlit` · `?cam=corner|close` · `?shot=1` hides the HUD.

## Checks

```bash
node --test tests/check_layout.mjs
node tests/render_shots.mjs
```

GLBs are symlinks into `cafe/` and `library/`. Do not copy Three.js or GLBs.
