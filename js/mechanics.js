// Pure calculation functions (no page code here), so they can be tested in Node.
// Sign conventions (see README):
//   - Tensile normal stress/strain is positive.
//   - Shear stress tau_xy is positive when it acts in +y on the +x face.
//   - Angles are measured counter-clockwise (CCW) from the x-axis, in degrees.

const DEG = Math.PI / 180;

/** Normalise an angle in degrees to the range (-90, 90]. */
export function wrap90(deg) {
  let a = ((deg + 90) % 180 + 180) % 180 - 90;
  if (a <= -90) a += 180;
  return a;
}

/**
 * 2D stress transformation and principal values.
 * @param {number} sx  normal stress sigma_x
 * @param {number} sy  normal stress sigma_y
 * @param {number} txy shear stress tau_xy
 * @param {number} thetaDeg plane angle (normal of the plane, CCW from x)
 */
export function stress2D(sx, sy, txy, thetaDeg = 0) {
  const avg = (sx + sy) / 2;
  const half = (sx - sy) / 2;
  const R = Math.hypot(half, txy);
  const s1 = avg + R;
  const s2 = avg - R;
  // Angle from x-axis to the sigma_1 direction.
  // When R == 0 every direction is principal; report 0.
  const thetaP1 = R === 0 ? 0 : 0.5 * Math.atan2(txy, half) / DEG;
  const thetaP2 = wrap90(thetaP1 + 90);
  // Max in-plane shear acts on planes 45 deg from the principal planes.
  // At thetaS = thetaP1 - 45 the transformed shear is +R.
  const thetaS = wrap90(thetaP1 - 45);

  const t = 2 * thetaDeg * DEG;
  const sxp = avg + half * Math.cos(t) + txy * Math.sin(t);
  const syp = avg - half * Math.cos(t) - txy * Math.sin(t);
  const txyp = -half * Math.sin(t) + txy * Math.cos(t);

  return {
    avg, R,
    s1, s2,
    thetaP1, thetaP2,
    tauMax: R, thetaS,
    theta: thetaDeg,
    sxp, syp, txyp,
  };
}

/**
 * Turn three rosette gauge readings into epsilon_x, epsilon_y, gamma_xy.
 * Gauge a lies on the x-axis (0 deg).
 * @param {'rect'|'delta'} type rectangular 0/45/90 or delta 0/60/120
 */
export function rosetteToStrains(type, ea, eb, ec) {
  if (type === 'rect') {
    return { ex: ea, ey: ec, gxy: 2 * eb - ea - ec };
  }
  if (type === 'delta') {
    return {
      ex: ea,
      ey: (2 * (eb + ec) - ea) / 3,
      gxy: (2 / Math.sqrt(3)) * (eb - ec),
    };
  }
  throw new Error('Unknown rosette type: ' + type);
}

/** Normal strain in a direction at thetaDeg (strain transformation). */
export function strainAt(ex, ey, gxy, thetaDeg) {
  const t = 2 * thetaDeg * DEG;
  return (ex + ey) / 2 + (ex - ey) / 2 * Math.cos(t) + (gxy / 2) * Math.sin(t);
}

/**
 * Full rosette analysis.
 * Strains are plain numbers (e.g. 500e-6), E in the stress unit you want back
 * (MPa gives MPa), nu dimensionless. Plane stress, isotropic linear elastic.
 */
export function rosette(type, ea, eb, ec, E, nu) {
  const { ex, ey, gxy } = rosetteToStrains(type, ea, eb, ec);
  const avg = (ex + ey) / 2;
  const R = Math.hypot((ex - ey) / 2, gxy / 2);
  const e1 = avg + R;
  const e2 = avg - R;
  const thetaP1 = R === 0 ? 0 : 0.5 * Math.atan2(gxy, ex - ey) / DEG;
  const gammaMax = 2 * R;

  const k = E / (1 - nu * nu);
  const s1 = k * (e1 + nu * e2);
  const s2 = k * (e2 + nu * e1);
  const sx = k * (ex + nu * ey);
  const sy = k * (ey + nu * ex);
  const G = E / (2 * (1 + nu));
  const txy = G * gxy;
  // Out-of-plane strain under plane stress (useful extra).
  const ez = -nu / (1 - nu) * (ex + ey);

  return {
    ex, ey, gxy, avg, R, e1, e2, thetaP1,
    thetaP2: wrap90(thetaP1 + 90), gammaMax, ez,
    sx, sy, txy, s1, s2, G,
  };
}

export const GAUGE_ANGLES = { rect: [0, 45, 90], delta: [0, 60, 120] };
