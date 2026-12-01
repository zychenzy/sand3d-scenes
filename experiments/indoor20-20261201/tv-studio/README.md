# TV Studio (电视演播室)

Small TV news/talk set: an anchor desk with mics and a branded backdrop, two studio cameras on pedestals, a lighting grid with softboxes and Fresnels, a cyclorama, floor marks, and a director/monitor cart off-set.

## Open

```bash
cd experiments/indoor20-20261201/tv-studio
python3 -m http.server 8876 --bind 127.0.0.1
```

`http://127.0.0.1:8876/`

`T` toon · `U` unlit · `1`/`2`/`3` cameras · `?mode=unlit` · `?cam=corner|close` · `?shot=1` hides the HUD.

## Checks

```bash
node --test tests/check_layout.mjs
node tests/render_shots.mjs
```

GLBs are symlinks into `cowork/`, `library/`, `cinema/`, and `cafe/`. Do not copy Three.js or GLBs.
