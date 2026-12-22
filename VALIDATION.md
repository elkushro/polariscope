# Validation: app results vs hand calculations

Each case below was worked by hand from the equations in the README. The app runs the same inputs live in its **Validation** view (key `3`), and in Node with `node tests/run-tests.mjs` (45 checks). The tolerance is ±0.05, because the hand values are rounded to 2 decimal places.

Units: stresses in MPa, strains in microstrain (µε), angles in degrees, counter-clockwise from x.

---

## S1: General plane stress

**Inputs:** σx = 80, σy = −40, τxy = 25 MPa, θ = 30°

**Hand calculation**

- σavg = (80 + (−40)) / 2 = **20**
- (σx − σy)/2 = 60
- R = √(60² + 25²) = √4225 = **65**
- σ1 = 20 + 65 = **85**, σ2 = 20 − 65 = **−45**, τmax = R = **65**
- tan 2θp = 2·25 / 120 = 0.4167, so 2θp = 22.62° and θp1 = **11.31°**
- At θ = 30°, 2θ = 60°, with cos 60° = 0.5 and sin 60° = 0.8660:
  - σx′ = 20 + 60(0.5) + 25(0.866) = **71.65**
  - σy′ = 20 − 30 − 21.65 = **−31.65**
  - τx′y′ = −60(0.866) + 25(0.5) = **−39.46**

| Quantity | Hand | App | Pass |
|---|---|---|---|
| σ1 | 85.00 | 85.0000 | ✓ |
| σ2 | −45.00 | −45.0000 | ✓ |
| θp1 | 11.31° | 11.3099° | ✓ |
| τmax | 65.00 | 65.0000 | ✓ |
| σx′ | 71.65 | 71.6506 | ✓ |
| σy′ | −31.65 | −31.6506 | ✓ |
| τx′y′ | −39.46 | −39.4615 | ✓ |

## S2: Pure shear

**Inputs:** σx = 0, σy = 0, τxy = 50 MPa, θ = 45°

- σavg = 0, R = √(0 + 50²) = 50, so σ1 = **50**, σ2 = **−50** and τmax = **50**
- tan 2θp = 100/0, so 2θp = 90° and θp1 = **45°**
- At θ = 45°, 2θ = 90°: σx′ = 0 + 0 + 50(1) = **50**, σy′ = **−50**, τx′y′ = −0 + 50(0) = **0**. The 45° plane is a principal plane.

| Quantity | Hand | App | Pass |
|---|---|---|---|
| σ1 / σ2 | 50 / −50 | 50.0000 / −50.0000 | ✓ |
| θp1 | 45° | 45.0000° | ✓ |
| τmax | 50 | 50.0000 | ✓ |
| σx′ / σy′ / τx′y′ | 50 / −50 / 0 | 50.0000 / −50.0000 / 0.0000 | ✓ |

## S3: Uniaxial tension, 45° plane

**Inputs:** σx = 100, σy = 0, τxy = 0 MPa, θ = 45°

- σavg = 50, R = 50, so σ1 = **100**, σ2 = **0**, τmax = **50** and θp1 = **0°**
- At θ = 45°: σx′ = 50 + 50·cos 90° = **50**, σy′ = **50**, τx′y′ = −50·sin 90° = **−50**. This is the classic result that the 45° plane carries the maximum shear, equal to half the axial stress.

| Quantity | Hand | App | Pass |
|---|---|---|---|
| σ1 / σ2 | 100 / 0 | 100.0000 / 0.0000 | ✓ |
| θp1 | 0° | 0.0000° | ✓ |
| τmax | 50 | 50.0000 | ✓ |
| σx′ / σy′ / τx′y′ | 50 / 50 / −50 | 50.0000 / 50.0000 / −50.0000 | ✓ |

---

## R1: Rectangular rosette (0°/45°/90°), steel

**Inputs:** εa = 600, εb = 500, εc = −200 µε, E = 200 GPa, ν = 0.3

- εx = εa = **600**, εy = εc = **−200**
- γxy = 2εb − εa − εc = 1000 − 600 + 200 = **600**
- εavg = 200, R = √(400² + 300²) = 500, so ε1 = **700** and ε2 = **−300**
- tan 2θp = 600/800 = 0.75, so 2θp = 36.87° and θp1 = **18.43°**
- E/(1−ν²) = 200 000 / 0.91 = 219 780 MPa
  - σ1 = 219 780 × (700 + 0.3·(−300))×10⁻⁶ = 219 780 × 610×10⁻⁶ = **134.07 MPa**
  - σ2 = 219 780 × (−300 + 0.3·700)×10⁻⁶ = 219 780 × (−90)×10⁻⁶ = **−19.78 MPa**

| Quantity | Hand | App | Pass |
|---|---|---|---|
| εx / εy / γxy | 600 / −200 / 600 | 600 / −200 / 600 | ✓ |
| ε1 / ε2 | 700 / −300 | 700.00 / −300.00 | ✓ |
| θp1 | 18.43° | 18.4349° | ✓ |
| σ1 / σ2 | 134.07 / −19.78 | 134.0659 / −19.7802 | ✓ |

## R2: Delta rosette (0°/60°/120°), aluminium

**Inputs:** εa = 500, εb = 300, εc = −100 µε, E = 70 GPa, ν = 0.33

- εx = εa = **500**
- εy = (2(εb + εc) − εa)/3 = (400 − 500)/3 = **−33.33**
- γxy = (2/√3)(εb − εc) = 1.1547 × 400 = **461.88**
- εavg = 233.33, (εx − εy)/2 = 266.67, γxy/2 = 230.94
- R = √(266.67² + 230.94²) = 352.77, so ε1 = **586.10** and ε2 = **−119.44**
- tan 2θp = 461.88/533.33 = 0.8660, so 2θp = 40.89° and θp1 = **20.45°**
- E/(1−ν²) = 70 000 / 0.8911 = 78 555 MPa
  - σ1 = 78 555 × (586.10 − 0.33·119.44)×10⁻⁶ = **42.94 MPa**
  - σ2 = 78 555 × (−119.44 + 0.33·586.10)×10⁻⁶ = **5.81 MPa**

| Quantity | Hand | App | Pass |
|---|---|---|---|
| εx / εy / γxy | 500 / −33.33 / 461.88 | 500 / −33.33 / 461.88 | ✓ |
| ε1 / ε2 | 586.10 / −119.44 | 586.10 / −119.44 | ✓ |
| θp1 | 20.45° | 20.45° | ✓ |
| σ1 / σ2 | 42.94 / 5.81 | 42.94 / 5.81 | ✓ |

---

## Extra consistency checks (in `tests/run-tests.mjs`)

These checks don't depend on any hand-rounded numbers:

- Transforming (εx, εy, γxy) back to each gauge angle reproduces all three gauge readings exactly.
- Feeding the rosette's σx, σy, τxy into the stress solver gives the same σ1 and principal angle as the strain route.
- At θ = θs, the transformed shear equals +τmax.
