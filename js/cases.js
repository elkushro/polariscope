// Validation cases. Expected values are independent hand calculations (VALIDATION.md).
export const STRESS_CASES = [
  {
    id: 'S1', name: 'General plane stress',
    input: { sx: 80, sy: -40, txy: 25, theta: 30 },
    expect: { s1: 85, s2: -45, thetaP1: 11.31, tauMax: 65, sxp: 71.65, syp: -31.65, txyp: -39.46 },
  },
  {
    id: 'S2', name: 'Pure shear',
    input: { sx: 0, sy: 0, txy: 50, theta: 45 },
    expect: { s1: 50, s2: -50, thetaP1: 45, tauMax: 50, sxp: 50, syp: -50, txyp: 0 },
  },
  {
    id: 'S3', name: 'Uniaxial tension, 45° plane',
    input: { sx: 100, sy: 0, txy: 0, theta: 45 },
    expect: { s1: 100, s2: 0, thetaP1: 0, tauMax: 50, sxp: 50, syp: 50, txyp: -50 },
  },
];

export const ROSETTE_CASES = [
  {
    id: 'R1', name: 'Rectangular rosette, steel',
    input: { type: 'rect', ea: 600, eb: 500, ec: -200, E: 200, nu: 0.3 },
    expect: { ex: 600, ey: -200, gxy: 600, e1: 700, e2: -300, thetaP1: 18.43, s1: 134.07, s2: -19.78 },
  },
  {
    id: 'R2', name: 'Delta rosette, aluminium',
    input: { type: 'delta', ea: 500, eb: 300, ec: -100, E: 70, nu: 0.33 },
    expect: { ex: 500, ey: -33.33, gxy: 461.88, e1: 586.10, e2: -119.44, thetaP1: 20.45, s1: 42.94, s2: 5.81 },
  },
];
