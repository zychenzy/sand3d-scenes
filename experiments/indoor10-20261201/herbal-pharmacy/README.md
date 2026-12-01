# 济世堂 · 中药房

Traditional Chinese herbal pharmacy, intentionally distinct from a western perfumery. A floor-to-ceiling 百子柜 fills the back wall with dozens of labeled drawers, brass ring pulls and readable canvas names. A long dark-wood dispensing counter holds a 戥秤 (steelyard scale), mortar and pestle, and paper 药包. Dried herb bundles hang from the ceiling beams. Ceramic jars line the upper shelf. A wooden plaque reads 济世堂 / 中药房. Waiting bench, chairs and stools face the counter. The room is fully enclosed, with a beamed ceiling and finished wall returns.

Shared GLBs and the Three.js runtime are symlinks into `museum/`, `library/` and `cafe/`. Do not copy them and do not edit those folders.

## Open

```bash
cd experiments/indoor10-20261201/herbal-pharmacy
python3 -m http.server 8871 --bind 127.0.0.1
```

http://127.0.0.1:8871/

`T` toon · `U` unlit · `?mode=unlit` · `?cam=default|corner|close` · `?shot=1` hides the HUD · keys `1` `2` `3`.

## Check

```bash
node --test experiments/indoor10-20261201/herbal-pharmacy/tests/check_layout.mjs
HTTP_PORT=8871 node experiments/indoor10-20261201/herbal-pharmacy/tests/render_shots.mjs
```
