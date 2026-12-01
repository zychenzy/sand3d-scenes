# 棋牌室 · 麻将馆

Warm wood-paneled indoor mahjong parlor. Four square tables with green felt, stacked tile walls, wind indicators, dice and score drawers. Sixteen chairs face inward. Side tea stands hold teapots and cups. Low green cone pendants hang over each table. A back-wall tea counter has a kettle, thermoses and a wall plaque reading 棋牌室 / 麻将馆. The room is fully enclosed, with a beamed ceiling, dado, and finished wall returns.

Shared GLBs and the Three.js runtime are symlinks into `library/` and `cafe/`. Do not copy them and do not edit those folders.

## Open

From this directory, so the symlinks resolve:

```bash
cd experiments/indoor10-20261201/mahjong-parlor
python3 -m http.server 8871 --bind 127.0.0.1
```

http://127.0.0.1:8871/

`T` toon · `U` unlit · `?mode=unlit` · `?cam=default|corner|close` · `?shot=1` hides the HUD · keys `1` `2` `3` for cameras.

Default shading is a four-step toon ramp (nearest filter, darkest stop 0.42) and hard `PCFShadowMap` shadows. Unlit is `MeshBasicMaterial`.

## Check

From the repo root:

```bash
node --test experiments/indoor10-20261201/mahjong-parlor/tests/check_layout.mjs
HTTP_PORT=8871 node experiments/indoor10-20261201/mahjong-parlor/tests/render_shots.mjs
```
