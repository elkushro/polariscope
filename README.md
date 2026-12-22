# Polariscope

A plane-stress workbench in the browser: Mohr's circle, principal stresses, strain-gauge rosettes, and a dark-field polariscope view that tints the element with the photoelastic fringe colour for its stress.

**Live:** https://danny3929.github.io/polariscope/

No build step, no dependencies. Plain ES modules.

```
python -m http.server     # then open http://localhost:8000
node tests/run-tests.mjs  # 45 checks against hand-worked cases
```

## What it does

- **Stress**: σx, σy, τxy and a plane angle θ → σ1, σ2, principal directions, τmax and its plane, and the stresses on the θ plane. Drag the point on the circle to rotate the plane.
- **Rosette**: rectangular (0/45/90°) or delta (0/60/120°) readings, E and ν → εx, εy, γxy, principal strains and directions, γmax, εz, and the plane-stress σ1, σ2, τxy.
- **Polariscope**: fringe order N = (σ1 − σ2)·t / fσ, shown as an approximate white-light isochromatic colour (Michel-Lévy sequence, dark field). A visual aid, not a colorimetric model. Set t and fσ under "Polariscope model".

## Developer bits

- State lives in the URL hash, so **Copy link** (`L`) reproduces exactly what you see.
- **Copy JSON** (`J`) gives the inputs and every computed value.
- `1` / `2` switch modes, `[` / `]` rotate the plane by 1° (Shift for 5°), `?` lists shortcuts.
- The footer runs the hand-worked cases on load and shows how many match.

## Layout

```
js/mechanics.js   pure maths (stress transform, rosette reduction, Hooke's law)
js/fringe.js      fringe order → colour
js/cases.js       hand-worked reference cases
js/app.js         page, SVG drawing, URL state, shortcuts
tests/            Node test runner
```

## Conventions

Tension positive. τxy positive when it acts in +y on the +x face. Angles counter-clockwise from x, in degrees. Mohr's circle plots τ (or γ/2) positive downward, so the point turns 2θ in the same sense as the element. Gauge a lies on the x-axis.

## Brief view (key 3)

An extra view tells the story of where this started: the EMT 5203 Experimental Stress Analysis exercise. It lists what the brief asked for, the sign conventions, and runs the hand-worked validation cases live in the browser (37 values, tolerance ±0.05). **Load on the bench** opens any case in Stress or Rosette mode.
