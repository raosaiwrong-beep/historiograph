// Sun, Moon and Sirius for the horizon of Egypt, and the Egyptian civil calendar.
// Positions follow J. Meeus, Astronomical Algorithms (2nd ed. 1998): chapter 25 for the Sun, the
// largest terms of chapter 47 for the Moon, chapter 21 for precession. That is good to about a
// hundredth of a degree for the Moon today and to a few hundredths for the second millennium BCE,
// where the uncertainty of the Earth's rotation (delta T) matters more. An Egyptian month begins
// on the first morning on which the old crescent can no longer be seen.
const R = Math.PI / 180, sin = (d) => Math.sin(d * R), cos = (d) => Math.cos(d * R), mod = (x, m = 360) => ((x % m) + m) % m;
// Multiples of D, M, M' and F, then the coefficient in millionths of a degree.
const LONGITUDE = [[0,0,1,0,6288774], [2,0,-1,0,1274027], [2,0,0,0,658314], [0,0,2,0,213618], [0,1,0,0,-185116], [0,0,0,2,-114332], [2,0,-2,0,58793], [2,-1,-1,0,57066], [2,0,1,0,53322], [2,-1,0,0,45758], [0,1,-1,0,-40923], [1,0,0,0,-34720], [0,1,1,0,-30383], [2,0,0,-2,15327], [0,0,1,2,-12528], [0,0,1,-2,10980], [4,0,-1,0,10675], [0,0,3,0,10034], [4,0,-2,0,8548], [2,1,-1,0,-7888], [2,1,0,0,-6766], [1,0,-1,0,-5163], [1,1,0,0,4987], [2,-1,1,0,4036], [2,0,2,0,3994], [4,0,0,0,3861], [2,0,-3,0,3665], [0,1,-2,0,-2689], [2,0,-1,2,-2602], [2,-1,-2,0,2390], [1,0,1,0,-2348], [2,-2,0,0,2236]];
const LATITUDE = [[0,0,0,1,5128122], [0,0,1,1,280602], [0,0,1,-1,277693], [2,0,0,-1,173237], [2,0,-1,1,55413], [2,0,-1,-1,46271], [2,0,0,1,32573], [0,0,2,1,17198], [2,0,1,-1,9266], [0,0,2,-1,8822], [2,-1,0,-1,8216], [2,0,-2,-1,4324], [2,0,1,1,4200], [2,1,0,-1,-3359]];

let shift = 0;
/** Changes delta T by some hours, to see how much depends on it. */
export const setShift = (hours) => { shift = hours / 24; };
/** Terrestrial minus universal time in days, after the parabola of Morrison and Stephenson (2004). */
export const deltaT = (jd) => { const u = ((jd - 2451545) / 36525 + 1.8); return (-20 + 32 * u * u) / 86400 + shift; };

export function sunMoon(jd) {
  const T = (jd + deltaT(jd) - 2451545) / 36525, T2 = T * T, T3 = T2 * T, T4 = T3 * T;
  const mean = 218.3164477 + 481267.88123421 * T - 0.0015786 * T2 + T3 / 538841 - T4 / 65194000, D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T2 + T3 / 545868 - T4 / 113065000;
  const M = 357.5291092 + 35999.0502909 * T - 0.0001536 * T2 + T3 / 24490000, Mm = 134.9633964 + 477198.8675055 * T + 0.0087414 * T2 + T3 / 69699 - T4 / 14712000, F = 93.272095 + 483202.0175233 * T - 0.0036539 * T2 - T3 / 3526000 + T4 / 863310000;
  const E = 1 - 0.002516 * T - 0.0000074 * T2, sum = (terms) => terms.reduce((s, [d, m, p, f, c]) => s + c * (m ? E ** Math.abs(m) : 1) * sin(d * D + m * M + p * Mm + f * F), 0);
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T2, C = (1.914602 - 0.004817 * T - 0.000014 * T2) * sin(M) + (0.019993 - 0.000101 * T) * sin(2 * M) + 0.000289 * sin(3 * M);
  return { moon: mod(mean + sum(LONGITUDE) / 1e6), latitude: sum(LATITUDE) / 1e6, sun: mod(L0 + C), obliquity: 23.4392911 - 0.0130042 * T - 1.64e-7 * T2 + 5.04e-7 * T3 };
}
const sidereal = (jd, lon) => { const T = (jd - 2451545) / 36525; return 280.46061837 + 360.98564736629 * (jd - 2451545) + 0.000387933 * T * T + lon; };
function horizon(jd, l, b, eps, lat, lon) {
  const ra = Math.atan2(sin(l) * cos(eps) - Math.tan(b * R) * sin(eps), cos(l)) / R, de = Math.asin(sin(b) * cos(eps) + cos(b) * sin(eps) * sin(l)) / R, H = sidereal(jd, lon) - ra;
  return { alt: Math.asin(sin(lat) * sin(de) + cos(lat) * cos(de) * cos(H)) / R, az: Math.atan2(sin(H), cos(H) * sin(lat) - Math.tan(de * R) * cos(lat)) / R + 180 };
}

/** Least height of the Moon above the setting or rising Sun, by difference in azimuth. */
export const RULES = { schoch: (x) => 10.3743 - 0.0137 * x - 0.0097 * x * x, maunder: (x) => 11 - 0.05 * x - 0.01 * x * x };
export const LAHUN = { lat: 29.2, lon: 31, rule: 'schoch', add: 0 };

/** Height of the Moon at sunrise beyond what the rule asks for. Positive: the old crescent can be seen. `day` is a Julian day number. */
export function oldCrescent(day, where = {}) {
  const { lat, lon, rule, add } = { ...LAHUN, ...where };
  let a = day - 0.5 - lon / 360 + 0.08, b = day - lon / 360 + 0.02;
  const height = (j) => { const s = sunMoon(j); return horizon(j, s.sun, 0, s.obliquity, lat, lon).alt; };
  for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (height(m) < 0) a = m; else b = m; }
  const j = (a + b) / 2, s = sunMoon(j), S = horizon(j, s.sun, 0, s.obliquity, lat, lon), M = horizon(j, s.moon, s.latitude, s.obliquity, lat, lon);
  return mod(s.sun - s.moon) < 180 ? M.alt - S.alt - (RULES[rule](Math.abs(((M.az - S.az + 540) % 360) - 180)) + add) : -99;
}
/** First morning without the old crescent: day 1 of an Egyptian lunar month. */
export const isFirst = (day, where) => oldCrescent(day, where) < 0 && oldCrescent(day - 1, where) >= 0;
/** Days from `day` to the nearest beginning of a lunar month; 0 is a hit. */
export function offset(day, where) { for (let k = 0; k < 17; k++) for (const x of k ? [-k, k] : [0]) if (isFirst(day + x, where)) return x; return undefined; }

export const julian = (jd) => { const c = jd + 32082, d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor(1461 * d / 4), m = Math.floor((5 * e + 2) / 153); return { year: d - 4800 + Math.floor(m / 10), month: m + 3 - 12 * Math.floor(m / 10), day: e - Math.floor((153 * m + 2) / 5) + 1 }; };
/**
 * Julian day number of a day of the Egyptian civil calendar, months 1 to 12 (5 is I prt, 9 is I Smw).
 * `bce` is the Julian year in which day 201 of the Egyptian year falls. Fixed by 1 I Axt of year 1
 * of Nabonassar, 26 February 747 BCE, day 1448638.
 */
export function civil(bce, month, day) {
  let n = 1448638 - 365 * (bce - 747);
  while (julian(n + 200).year > 1 - bce) n -= 365;
  while (julian(n + 200).year < 1 - bce) n += 365;
  return n + (month - 1) * 30 + day - 1;
}

/** Depth of the Sun below the horizon when Sirius rises on that morning, in degrees. */
export function sirius(day, lat, lon = 31) {
  const T = (day - 2451545) / 36525, ra0 = 101.28715533 + (T * 100 * -0.54601) / 3600 / cos(16.71611586), de0 = -16.71611586 + (T * 100 * -1.22307) / 3600;
  const z1 = (2306.2181 * T + 0.30188 * T * T + 0.017998 * T ** 3) / 3600, z2 = (2306.2181 * T + 1.09468 * T * T + 0.018203 * T ** 3) / 3600, th = (2004.3109 * T - 0.42665 * T * T - 0.041833 * T ** 3) / 3600;
  const A = cos(de0) * sin(ra0 + z1), B = cos(th) * cos(de0) * cos(ra0 + z1) - sin(th) * sin(de0), C = sin(th) * cos(de0) * cos(ra0 + z1) + cos(th) * sin(de0);
  const ra = Math.atan2(A, B) / R + z2, de = Math.asin(C) / R, H = -Math.acos((sin(-0.6) - sin(lat) * sin(de)) / (cos(lat) * cos(de))) / R;
  const j = day - 0.5 + mod(ra + H - sidereal(day - 0.5, lon)) / 360.98564736629, s = sunMoon(j);
  return -horizon(j, s.sun, 0, s.obliquity, lat, lon).alt;
}
