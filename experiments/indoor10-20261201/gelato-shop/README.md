# Gelateria Artigianale

Bright Italian-style gelato shop. A curved glass display case holds twelve pastel tubs with stainless rims, scoops and flavor tags. Waffle-cone stacks and a cup dispenser sit on a marble service counter with POS and register. A high-contrast menu board reads GELATERIA / ARTIGIANALE. Pastel tile backsplash, terrazzo floor, bistro tables with inward-facing chairs, and milk-glass globe pendants. The room is fully enclosed with a finished ceiling and wall returns.

Shared GLBs and the Three.js runtime are symlinks into `cafe/` and `library/`. Do not copy them and do not edit those folders.

## Open

```bash
cd experiments/indoor10-20261201/gelato-shop
python3 -m http.server 8871 --bind 127.0.0.1
```

http://127.0.0.1:8871/

`T` toon · `U` unlit · `?mode=unlit` · `?cam=default|corner|close` · `?shot=1` hides the HUD · keys `1` `2` `3`.

## Check

```bash
node --test experiments/indoor10-20261201/gelato-shop/tests/check_layout.mjs
HTTP_PORT=8871 node experiments/indoor10-20261201/gelato-shop/tests/render_shots.mjs
```
