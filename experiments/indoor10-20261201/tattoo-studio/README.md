# Ink & Needle (纹身工作室)

Clean modern tattoo parlor: a flash-art wall, hydraulic tattoo chair, rolling ink tray, artist swivel stool, magnifying ring lamp, stencil light table, and a reception / sanitization counter.

## Open

```bash
cd experiments/indoor10-20261201/tattoo-studio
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
