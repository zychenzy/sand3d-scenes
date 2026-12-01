# Go Club (围棋社)

Quiet Go club: six low square tables with wooden 19×19 boards and paired stone bowls, floor cushions, a kifu / demonstration wall, a tea side table, and 围棋 / GO CLUB signage.

## Open

```bash
cd experiments/indoor20-20261201/go-club
python3 -m http.server 8876 --bind 127.0.0.1
```

`http://127.0.0.1:8876/`

`T` toon · `U` unlit · `1`/`2`/`3` cameras · `?mode=unlit` · `?cam=corner|close` · `?shot=1` hides the HUD.

## Checks

```bash
node --test tests/check_layout.mjs
node tests/render_shots.mjs
```

GLBs are symlinks into `cafe/`, `ktv/`, and `library/`. Do not copy Three.js or GLBs.
