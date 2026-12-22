// Approximate isochromatic colours of a dark-field polariscope under white light.
// Stops are relative retardation in nm (the Michel-Lévy sequence); fringe order N maps
// to retardation N × 575 nm, so N = 1 lands on the purple "tint of passage".
// This is a visual aid, not a colorimetric model.
const STOPS = [
  [0, '#000000'], [40, '#18181a'], [97, '#4a4a4e'], [158, '#8a8f9c'], [218, '#b7bfcd'],
  [259, '#eeeee6'], [275, '#f2e68a'], [332, '#f0c94d'], [430, '#e8972f'], [505, '#d4592c'],
  [536, '#b8283a'], [565, '#6b2b8a'], [589, '#3c3fae'], [664, '#2c5fc0'], [728, '#2f8aa8'],
  [747, '#3aa58e'], [826, '#9cc64a'], [843, '#e6d84a'], [910, '#e98a3e'], [948, '#d85a5a'],
  [998, '#bb3a78'], [1101, '#6a3a9a'], [1128, '#3d55b0'], [1151, '#3a7fc0'], [1258, '#48b090'],
  [1334, '#8fd06a'], [1376, '#d8d06a'], [1426, '#e8a090'], [1495, '#c86a9a'], [1534, '#9a6aa8'],
  [1621, '#6a8ab0'], [1652, '#7ab09a'], [1711, '#c8d8b0'], [1744, '#e0c0b8'], [1811, '#d0a8b8'],
  [1927, '#c0c8c0'], [2400, '#d6d6cf'],
];
const LAMBDA = 575;

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (c) => '#' + c.map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');

export function fringeColor(N) {
  const d = Math.max(0, N) * LAMBDA;
  if (d >= STOPS[STOPS.length - 1][0]) return STOPS[STOPS.length - 1][1]; // high orders wash out to near-white
  for (let i = 1; i < STOPS.length; i++) {
    const [d1, c1] = STOPS[i];
    if (d <= d1) {
      const [d0, c0] = STOPS[i - 1], t = (d - d0) / (d1 - d0);
      const a = hex(c0), b = hex(c1);
      return toHex(a.map((x, k) => x + (b[k] - x) * t));
    }
  }
  return STOPS[0][1];
}
