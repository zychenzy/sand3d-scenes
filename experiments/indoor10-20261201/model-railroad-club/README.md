# Model railroad club (Three.js + sand3d)

Dedicated hobbyist clubroom with a U-shaped raised benchwork: oval and figure-8 tracks, a steam locomotive and carriages, a tunnel hill, a truss bridge over a river, a tiny village station, fascia-mounted DCC throttles, and a kit-building workbench.

## Open

```bash
cd experiments/indoor10-20261201/model-railroad-club
python3 -m http.server 8873 --bind 127.0.0.1
```

`T` toon · `U` unlit · `1` / `2` / `3` cameras · `?mode=unlit` · `?cam=default|corner|close` · `?shot=1` hides the HUD.

## Check and render

```bash
node --test tests/check_layout.mjs
node tests/render_shots.mjs
```

GLBs are symlinks into `workshop/`, `library/`, and `cafe/`. Do not copy them or Three.js.
