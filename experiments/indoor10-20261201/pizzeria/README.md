# Pizzeria Forno

Warm neighborhood pizzeria. A brick wood-fired oven with a glowing firebox, chimney flue and stacked firewood sits against the back wall. Long pizza peels hang on a wall rack; one peel on the marble prep counter carries a Margherita. Dough balls, topping wells and hanging copper pans dress the prep line. Dining tables wear red-and-white checks, with chairs facing inward. A high-contrast menu board reads PIZZERIA / FORNO A LEGNA. The room is fully enclosed, with a beamed ceiling and finished wall returns.

Shared GLBs and the Three.js runtime are symlinks into `library/`, `workshop/`, `cafe/` and `cowork/`. Do not copy them and do not edit those folders.

## Open

```bash
cd experiments/indoor10-20261201/pizzeria
python3 -m http.server 8871 --bind 127.0.0.1
```

http://127.0.0.1:8871/

`T` toon · `U` unlit · `?mode=unlit` · `?cam=default|corner|close` · `?shot=1` hides the HUD · keys `1` `2` `3`.

## Check

```bash
node --test experiments/indoor10-20261201/pizzeria/tests/check_layout.mjs
HTTP_PORT=8871 node experiments/indoor10-20261201/pizzeria/tests/render_shots.mjs
```
