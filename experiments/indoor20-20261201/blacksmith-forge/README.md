# Blacksmith Forge (铁匠铺)

Working forge: a brick hearth with a glowing firepot and hood, an anvil on a stump, hammer and tong rack, slack tub, coal scuttle, stock-metal rack, and a work stool clear of the striking zone.

## Open

```bash
cd experiments/indoor20-20261201/blacksmith-forge
python3 -m http.server 8876 --bind 127.0.0.1
```

`http://127.0.0.1:8876/`

`T` toon · `U` unlit · `1`/`2`/`3` cameras · `?mode=unlit` · `?cam=corner|close` · `?shot=1` hides the HUD.

## Checks

```bash
node --test tests/check_layout.mjs
node tests/render_shots.mjs
```

GLBs are symlinks into `cafe/`, `workshop/`, and `library/`. Do not copy Three.js or GLBs.
