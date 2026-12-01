# Comics & graphic novels (Three.js + sand3d)

A specialty comics shop, not a bookstore: spinner racks, bagged-and-boarded box bins, a new-releases wall, a glass counter with figurines, pull-and-hold boxes, and COMICS & GRAPHIC NOVELS signage.

## Open

```bash
cd experiments/indoor20-20261201/comic-shop
python3 -m http.server 8875 --bind 127.0.0.1
```

`T` toon · `U` unlit · `1` / `2` / `3` cameras · `?mode=unlit` · `?cam=default|corner|close` · `?shot=1` hides the HUD.

## Check and render

```bash
node --test tests/check_layout.mjs
node tests/render_shots.mjs
```

GLBs are symlinks. Do not copy them or Three.js.
