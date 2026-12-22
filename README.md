# Polariscope

An interactive web app for 2D stress analysis and strain-gauge rosette reduction: Mohr's circle, principal stresses, the rotated element, rectangular and delta rosettes, validation against hand calculations, and a dark-field polariscope view that tints the element with the photoelastic fringe colour for its stress.

| | |
|---|---|
| **Unit** | EMT 5203 Experimental Stress Analysis |
| **Assignment** | Practical Exercise: 2D stress and strain rosette analyser |
| **Name** | ELLIS IKUNDO |
| **Reg. number** | E022-01-1285/2022 |
| **Date** | 22 December 2026 |

**Live app:** https://elkushro.github.io/polariscope/
**Source:** https://github.com/elkushro/polariscope

No build step, no dependencies. Plain HTML, CSS and ES modules.

## Features

**Stress mode (key `1`)**
- Inputs: σx, σy, τxy (MPa) and a plane angle θ, set by typing, by the slider, by `[` / `]`, or by dragging the point on Mohr's circle.
- Outputs:
  - principal stresses σ1, σ2 and their directions θp1, θp2
  - maximum in-plane shear τmax, its plane θs and the normal stress σavg on that plane
  - σx′, σy′ and τx′y′ on the chosen plane, with the invariant check σx′ + σy′ = σx + σy
- Interactive Mohr's circle with points X and Y, the principal points, the τmax point and the current plane.
- Rotated stress element drawn at θ, with the global x and y axes, the θ arc, and arrows in the true direction of each stress.

**Rosette mode (key `2`)**
- Rectangular (0°/45°/90°) and delta (0°/60°/120°) rosettes.
- Inputs: three gauge readings (µε), E (GPa) and ν.
- Outputs:
  - εx, εy and the engineering shear strain γxy
  - principal strains ε1, ε2 and their directions θp1, θp2
  - γmax and εz
  - principal stresses σ1, σ2, plus σx, σy, τxy, τmax and G
- Mohr's circle of strain with the three gauges marked on it, and the rosette with the principal strain directions.

**Validation (key `3`):** runs the hand-calculated cases live in the browser and shows pass or fail for every value (see [VALIDATION.md](VALIDATION.md)). **Load on the bench** opens any case in Stress or Rosette mode. The footer repeats the result as a one-line self-check.

**Polariscope model:** fringe order N = (σ1 − σ2)·t / fσ, shown as an approximate white-light isochromatic colour (Michel-Lévy sequence, dark field). It is a visual aid, not a colorimetric model. Set the model thickness t and the material fringe value fσ under "Polariscope model".

**Developer bits**
- State lives in the URL hash, so **Copy link** (`L`) reopens exactly what you see.
- **Copy JSON** (`J`) gives the inputs and every computed value.
- `?` lists the keyboard shortcuts.

## Sign conventions

- Tensile normal stress and strain are **positive**.
- **τxy is positive** when it acts in the +y direction on the +x face (and so in +x on the +y face).
- **Angles** are measured **counter-clockwise from the x-axis**, in degrees. θ is the angle of the outward normal of the plane (the x′ axis).
- **Mohr's circle:** σ (or ε) is plotted to the right and τ (or γ/2) **positive downward**. With this choice, an element rotation of θ counter-clockwise moves the point 2θ counter-clockwise on the circle. Point X = (σx, τxy) and Y = (σy, −τxy).
- Principal angles are given in the range (−90°, 90°]. θp1 is the direction of σ1 (or ε1).
- Strain gauge a lies along the x-axis (0°). Gauges b and c are at 45°/90° (rectangular) or 60°/120° (delta), counter-clockwise.

## Equations

### Stress transformation (plane stress)

$$\sigma_{avg}=\frac{\sigma_x+\sigma_y}{2},\qquad R=\sqrt{\left(\frac{\sigma_x-\sigma_y}{2}\right)^2+\tau_{xy}^2}$$

$$\sigma_{x'}=\sigma_{avg}+\frac{\sigma_x-\sigma_y}{2}\cos2\theta+\tau_{xy}\sin2\theta$$

$$\sigma_{y'}=\sigma_{avg}-\frac{\sigma_x-\sigma_y}{2}\cos2\theta-\tau_{xy}\sin2\theta$$

$$\tau_{x'y'}=-\frac{\sigma_x-\sigma_y}{2}\sin2\theta+\tau_{xy}\cos2\theta$$

### Principal stresses and maximum shear

$$\sigma_{1,2}=\sigma_{avg}\pm R,\qquad \tan2\theta_p=\frac{2\tau_{xy}}{\sigma_x-\sigma_y},\qquad \tau_{max}=R,\qquad \theta_s=\theta_{p1}-45^\circ$$

The code uses `atan2(τxy, (σx−σy)/2)`, so θp1 always points to σ1, the larger principal stress, with no quadrant ambiguity.

### Strain rosettes

Gauge reading at angle θ: εθ = εx cos²θ + εy sin²θ + γxy sinθ cosθ. Solving this for the three gauges gives:

| Rosette | εx | εy | γxy |
|---|---|---|---|
| Rectangular 0/45/90 | εa | εc | 2εb − εa − εc |
| Delta 0/60/120 | εa | (2(εb + εc) − εa)/3 | (2/√3)(εb − εc) |

Principal strains:

$$\varepsilon_{1,2}=\frac{\varepsilon_x+\varepsilon_y}{2}\pm\sqrt{\left(\frac{\varepsilon_x-\varepsilon_y}{2}\right)^2+\left(\frac{\gamma_{xy}}{2}\right)^2},\qquad \tan2\theta_p=\frac{\gamma_{xy}}{\varepsilon_x-\varepsilon_y},\qquad \gamma_{max}=\varepsilon_1-\varepsilon_2$$

### Hooke's law (plane stress, isotropic)

$$\sigma_1=\frac{E}{1-\nu^2}(\varepsilon_1+\nu\varepsilon_2),\qquad \sigma_2=\frac{E}{1-\nu^2}(\varepsilon_2+\nu\varepsilon_1)$$

$$\tau_{xy}=G\gamma_{xy},\qquad G=\frac{E}{2(1+\nu)},\qquad \varepsilon_z=-\frac{\nu}{1-\nu}(\varepsilon_x+\varepsilon_y)$$

### Photoelastic fringe order

$$N=\frac{(\sigma_1-\sigma_2)\,t}{f_\sigma}$$

With σ in MPa (N/mm²), t in mm and fσ in N/mm per fringe, N is dimensionless.

## Assumptions

- Plane stress (σz = τxz = τyz = 0), for example a free surface where gauges are bonded.
- The material is homogeneous, isotropic and linear elastic, so the stress conversion holds only below yield.
- Small strains. Gauge readings are taken as the true strain along each gauge axis, with no transverse-sensitivity or temperature correction.
- The principal directions of stress and strain coincide, which holds for isotropic materials.
- Any consistent stress unit works in Stress mode; the labels show MPa. In Rosette mode, E is entered in GPa and stresses come out in MPa.
- Inputs are checked: every field must be a number, E > 0 and −1 < ν < 0.5.
- The fringe colour is an approximation for display only and is not used in any calculation.

## Project structure

```
index.html          page layout (Stress, Rosette, Validation)
css/style.css       styling (tokens in DESIGN.md)
js/mechanics.js     all the calculations: pure functions, no page code
js/fringe.js        fringe order to colour
js/cases.js         validation cases (inputs + hand-calculated values)
js/app.js           inputs, SVG drawing, URL state, shortcuts, validation view
tests/run-tests.mjs Node test runner (45 checks)
VALIDATION.md       worked hand calculations
```

## Running

- **Online:** open the live app link above.
- **Locally:** ES modules need a web server, for example `python -m http.server`, then open http://localhost:8000.
- **Tests:** `node tests/run-tests.mjs` (needs Node 18 or later).
- **Deep links:** `#m=stress`, `#m=rosette` and `#m=validation` open a mode directly; a copied link also carries every input.

## Validation

Three 2D stress cases (general, pure shear, uniaxial) and one case for each rosette type (rectangular on steel, delta on aluminium) were worked by hand and agree with the app to within ±0.05. All 45 automated checks pass, and the 37 hand-worked values shown in the Validation view all match. Full working is in [VALIDATION.md](VALIDATION.md).
