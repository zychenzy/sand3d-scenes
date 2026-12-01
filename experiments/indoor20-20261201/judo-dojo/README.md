# Judo Dojo (柔道馆)

Wall-to-wall tatami judo hall: a painted contest area with red/white boundary tape, a raised shomen with a 柔道 scroll, stacked spare tatami, judogi cubbies, and a coach bench against the wall. The contest mat stays clear.

## Open

```bash
cd experiments/indoor20-20261201/judo-dojo
python3 -m http.server 8876 --bind 127.0.0.1
```

`http://127.0.0.1:8876/`

`T` toon · `U` unlit · `1`/`2`/`3` cameras · `?mode=unlit` · `?cam=corner|close` · `?shot=1` hides the HUD.

## Checks

```bash
node --test tests/check_layout.mjs
node tests/render_shots.mjs
```

GLBs are symlinks into `museum/` and `cafe/` / `library/`. Do not copy Three.js or GLBs.
