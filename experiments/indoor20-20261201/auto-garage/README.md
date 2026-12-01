# Service Bay (汽车修理铺)

Two-bay neighborhood garage: one car on a 2-post lift, a second on the floor, tool chests, a wrench board, workbench with a vice, and a tire rack.

## Open

```bash
cd experiments/indoor20-20261201/auto-garage
python3 -m http.server 8874 --bind 127.0.0.1
```

`T` toon · `U` unlit · `1`/`2`/`3` cameras · `?shot=1` hides the HUD.

## Checks

```bash
node --test tests/check_layout.mjs
node tests/render_shots.mjs
```

GLBs are symlinks. Do not copy Three.js or GLBs.
