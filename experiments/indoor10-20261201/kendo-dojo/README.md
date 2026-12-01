# Kendo Dojo (剑道场)

Traditional Japanese kendo hall: a marked shiai-jo on a polished wooden floor, a raised tatami viewing strip, a shomen wall with a 剣道 scroll and kamidana, shinai racks, bogu stands, and a taiko.

## Open

```bash
cd experiments/indoor10-20261201/kendo-dojo
python3 -m http.server 8872 --bind 127.0.0.1
```

`http://127.0.0.1:8872/`

`T` toon · `U` unlit · `1`/`2`/`3` cameras · `?mode=unlit` · `?cam=corner|close` · `?shot=1` hides the HUD.

## Checks

```bash
node --test tests/check_layout.mjs
node tests/render_shots.mjs
```

GLBs are symlinks into `museum/`, `cafe/`, and `library/`. Do not copy Three.js or GLBs.
