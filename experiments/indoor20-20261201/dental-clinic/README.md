# Dental clinic (Three.js + sand3d)

One treatment room plus a glimpse of waiting: a dental chair with an articulated light and cuspidor, an instrument tray, a wall-mounted x-ray view box, white cabinets, an autoclave counter, and a waiting chair with a reception sliver.

## Open

```bash
cd experiments/indoor20-20261201/dental-clinic
python3 -m http.server 8875 --bind 127.0.0.1
```

`T` toon · `U` unlit · `1` / `2` / `3` cameras · `?mode=unlit` · `?cam=default|corner|close` · `?shot=1` hides the HUD.

## Check and render

```bash
node --test tests/check_layout.mjs
node tests/render_shots.mjs
```

GLBs are symlinks. Do not copy them or Three.js.
