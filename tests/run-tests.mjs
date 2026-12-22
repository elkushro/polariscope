// Run with: node tests/run-tests.mjs
// Expected values are hand calculations (see VALIDATION.md), rounded to 2 dp.
import { stress2D, rosette, strainAt, GAUGE_ANGLES } from '../js/mechanics.js';

let pass = 0, fail = 0;
function near(name, got, want, tol = 0.02) {
  const ok = Math.abs(got - want) <= tol;
  ok ? pass++ : fail++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}: got ${got.toFixed(4)}, expected ${want}`);
}

// ---- Stress case 1: general state ----
let r = stress2D(80, -40, 25, 30);
near('S1 sigma1', r.s1, 85);
near('S1 sigma2', r.s2, -45);
near('S1 thetaP1', r.thetaP1, 11.31);
near('S1 tauMax', r.tauMax, 65);
near('S1 thetaS', r.thetaS, -33.69);
near("S1 sigma_x' @30", r.sxp, 71.65);
near("S1 sigma_y' @30", r.syp, -31.65);
near("S1 tau_x'y' @30", r.txyp, -39.46);
// Shear on the max-shear plane must equal +tauMax.
near('S1 tau at thetaS = +R', stress2D(80, -40, 25, r.thetaS).txyp, 65);

// ---- Stress case 2: pure shear ----
r = stress2D(0, 0, 50, 45);
near('S2 sigma1', r.s1, 50);
near('S2 sigma2', r.s2, -50);
near('S2 thetaP1', r.thetaP1, 45);
near("S2 sigma_x' @45", r.sxp, 50);
near("S2 tau_x'y' @45", r.txyp, 0);

// ---- Stress case 3: uniaxial tension, plane at 45 deg ----
r = stress2D(100, 0, 0, 45);
near('S3 sigma1', r.s1, 100);
near('S3 sigma2', r.s2, 0);
near("S3 sigma_x' @45", r.sxp, 50);
near("S3 tau_x'y' @45", r.txyp, -50);
near('S3 tauMax', r.tauMax, 50);

// ---- Rosette case R1: rectangular, steel ----
// Readings in microstrain, E = 200 GPa = 200000 MPa, nu = 0.3
let q = rosette('rect', 600e-6, 500e-6, -200e-6, 200000, 0.3);
near('R1 eps_x (ue)', q.ex * 1e6, 600);
near('R1 eps_y (ue)', q.ey * 1e6, -200);
near('R1 gamma_xy (ue)', q.gxy * 1e6, 600);
near('R1 eps1 (ue)', q.e1 * 1e6, 700);
near('R1 eps2 (ue)', q.e2 * 1e6, -300);
near('R1 thetaP1', q.thetaP1, 18.43);
near('R1 sigma1 MPa', q.s1, 134.07);
near('R1 sigma2 MPa', q.s2, -19.78);

// ---- Rosette case R2: delta, aluminium ----
q = rosette('delta', 500e-6, 300e-6, -100e-6, 70000, 0.33);
near('R2 eps_x (ue)', q.ex * 1e6, 500);
near('R2 eps_y (ue)', q.ey * 1e6, -33.33);
near('R2 gamma_xy (ue)', q.gxy * 1e6, 461.88);
near('R2 eps1 (ue)', q.e1 * 1e6, 586.10, 0.05);
near('R2 eps2 (ue)', q.e2 * 1e6, -119.44, 0.05);
near('R2 thetaP1', q.thetaP1, 20.45);
near('R2 sigma1 MPa', q.s1, 42.94);
near('R2 sigma2 MPa', q.s2, 5.81);

// ---- Consistency checks (independent of hand numbers) ----
for (const [type, a, b, c] of [['rect', 600e-6, 500e-6, -200e-6], ['delta', 500e-6, 300e-6, -100e-6]]) {
  const z = rosette(type, a, b, c, 200000, 0.3);
  GAUGE_ANGLES[type].forEach((ang, i) => {
    near(`${type} gauge ${ang} deg reproduced (ue)`, strainAt(z.ex, z.ey, z.gxy, ang) * 1e6, [a, b, c][i] * 1e6, 1e-6);
  });
  const st = stress2D(z.sx, z.sy, z.txy, 0);
  near(`${type} sigma1 via stress Mohr = via strains`, st.s1, z.s1, 1e-6);
  near(`${type} principal angles agree`, st.thetaP1, z.thetaP1, 1e-6);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
