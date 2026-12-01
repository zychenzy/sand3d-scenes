# 香舞 incense (Three.js + sand3d)

A traditional East-Asian incense shop: hanging spiral coils, joss-stick bundles in jars, sandalwood and agarwood log slices, a burner-testing counter with ash, and a 香舞 / INCENSE plaque. Distinct from an herbal pharmacy or a perfumery.

## Open

```bash
cd experiments/indoor20-20261201/incense-shop
python3 -m http.server 8875 --bind 127.0.0.1
```

`T` toon · `U` unlit · `1` / `2` / `3` cameras · `?mode=unlit` · `?cam=default|corner|close` · `?shot=1` hides the HUD.

## Check and render

```bash
node --test tests/check_layout.mjs
node tests/render_shots.mjs
```

GLBs are symlinks. Do not copy them or Three.js.
