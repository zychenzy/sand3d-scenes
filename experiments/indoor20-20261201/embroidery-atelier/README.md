# Embroidery Atelier (刺绣工坊)

Embroidery workshop: standing and table hoops with visible stitched cloth, a rainbow wall of thread spools, a cutting and ironing table, pattern drawers, and a work chair facing a hoop.

## Open

```bash
cd experiments/indoor20-20261201/embroidery-atelier
python3 -m http.server 8876 --bind 127.0.0.1
```

`http://127.0.0.1:8876/`

`T` toon · `U` unlit · `1`/`2`/`3` cameras · `?mode=unlit` · `?cam=corner|close` · `?shot=1` hides the HUD.

## Checks

```bash
node --test tests/check_layout.mjs
node tests/render_shots.mjs
```

GLBs are symlinks into `library/`, `workshop/`, and `cafe/`. Do not copy Three.js or GLBs.
