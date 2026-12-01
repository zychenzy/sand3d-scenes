# 寿司 / Sushi (寿司台)

Edomae-style sushi bar: a long hinoki counter, iced fish case, chef's board and knives, and stools facing the chef.

## Open

```bash
cd experiments/indoor20-20261201/sushi-counter
python3 -m http.server 8874 --bind 127.0.0.1
```

`T` toon · `U` unlit · `1`/`2`/`3` cameras · `?shot=1` hides the HUD.

## Checks

```bash
node --test tests/check_layout.mjs
node tests/render_shots.mjs
```

GLBs are symlinks. Do not copy Three.js or GLBs.
