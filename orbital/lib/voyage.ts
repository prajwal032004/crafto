// The journey of Chandrayaan-3 as data and motion. Everything is a pure function of (chapter, progress), so any moment can be scrubbed to.
// Dates, orbits, launch events and descent phases: ISRO (see SOURCES on the page). Where the path between two published points is filled in, a comment says so.
export const R_E = 6371, R_M = 1737.4, MU_E = 398600, MU_M = 4902.8, rad = Math.PI / 180;
export type Stage = 'launch' | 'map' | 'moon';
export type Beat = [at: number, title: string, text: string];
export type Chapter = { id: string; stage: Stage; short: string; name: string; dates: string; secs: number; beats: Beat[] };
export const CHAPTERS: Chapter[] = [
  { id: 'launch', stage: 'launch', short: 'Launch', name: 'Lift-off from Sriharikota', dates: '14 July 2023, 14:35 IST', secs: 64, beats: [
    [0, 'Afternoon at Sriharikota', 'The LVM3 stands on the Second Launch Pad, on an island on India’s east coast. It is 43.5 m tall, and it carries 3.9 tonnes meant for the Moon.'],
    [0.09, 'Two boosters do the heavy lifting', 'The LVM3 weighs 642 tonnes on the pad. Two S200 boosters, each with about 200 tonnes of solid propellant, lift it. The middle stage does not burn yet.'],
    [0.55, 'The middle stage joins in', 'Nearly 45 km up, the two Vikas engines of the L110 stage light while the boosters are still firing. They burn liquid propellant.'],
    [0.618, 'The boosters fall away', 'They are empty a little after two minutes. They drop into the Bay of Bengal, inside an area kept clear of ships.'],
    [0.7, 'The fairing opens', 'Above 110 km the air is too thin to harm the spacecraft, so its cover splits in two and falls away.'],
    [0.79, 'India’s own cryogenic engine takes over', 'The C25 stage burns liquid hydrogen and liquid oxygen, kept far below zero. It does the longest burn, almost eleven minutes.'],
    [0.935, 'Chandrayaan-3 is on its own', 'Sixteen minutes after lift-off the spacecraft separates, 179 km up and moving at 10.3 km each second. That is fast enough for a long loop round the Earth, but not for the Moon.']] },
  { id: 'loops', stage: 'map', short: 'Earth loops', name: 'Five pushes, wider each time', dates: '14 to 31 July', secs: 50, beats: [
    [0, 'Why not fly straight there?', 'A bigger rocket could. India chose to let the spacecraft climb slowly with its own small engine, which needs a much smaller and cheaper rocket.'],
    [0.15, 'Push at the lowest point', 'The engine fires only when the spacecraft is closest to the Earth and moving fastest. A push there adds the most energy, and the far end of the loop swings further out.'],
    [0.46, 'The loop stretches', 'After the fourth burn on 20 July the far end reaches 71,351 km, more than five times the width of the Earth.'],
    [0.7, 'The last big loop', 'The fifth burn on 25 July stretches it to about 127,600 km. One more push, and the far end will reach the Moon.']] },
  { id: 'cross', stage: 'map', short: 'Crossing', name: 'Leaving Earth for the Moon', dates: '1 to 5 August', secs: 30, beats: [
    [0, 'The push towards the Moon', 'Just after midnight on 1 August the engine fires once more. The path now reaches 369,328 km out, to where the Moon will be in almost five days.'],
    [0.35, 'Aim at where the Moon will be', 'The Moon moves about one kilometre each second. ISRO aimed ahead of it, at an empty point in space, so that both would arrive together.'],
    [0.76, 'The Moon’s pull takes over', 'Close to the Moon its gravity becomes stronger than the Earth’s. Without braking, Chandrayaan-3 would swing past and be lost.']] },
  { id: 'lunar', stage: 'map', short: 'Moon orbit', name: 'Caught by the Moon', dates: '5 to 16 August', secs: 42, beats: [
    [0, 'Brake, or fly past', 'On 5 August at 19:12 IST the engine fires against the direction of travel for 1,835 seconds, about half an hour. The Moon catches the spacecraft in a long loop.'],
    [0.3, 'Now the same trick in reverse', 'Each burn at the low point takes energy away, so the high point drops: 18,074 km, then 4,313 km, then 1,437 km.'],
    [0.72, 'Almost a circle', 'By 16 August the orbit is 153 by 163 km. The spacecraft passes over both poles of the Moon about every two hours.']] },
  { id: 'part', stage: 'moon', short: 'Separation', name: 'Vikram goes alone', dates: '17 to 20 August', secs: 30, beats: [
    [0, 'Two spacecraft in one', 'The propulsion module, with the long solar panel, has done the travelling. Vikram sits on top of it with the Pragyan rover folded inside.'],
    [0.34, 'Thanks for the ride, mate', 'On 17 August the two let go of each other. ISRO posted these words in the lander’s name.'],
    [0.66, 'Lower, and lower again', 'Vikram fires its own engines against its motion on 18 August and again on 20 August. Its low point drops to just 25 km above the ground.']] },
  { id: 'descent', stage: 'moon', short: 'Landing', name: 'Nineteen minutes down', dates: '23 August, about 17:45 to 18:04 IST', secs: 104, beats: [
    [0, 'Rough braking', 'From 30 km up and 1.68 km each second sideways, four engines push against the motion for about eleven and a half minutes. Nobody on the ground can steer now. Vikram flies itself.'],
    [0.28, 'Attitude hold', 'For ten seconds Vikram keeps its tilt steady so its cameras and height sensors can work out exactly where it is.'],
    [0.325, 'Fine braking', 'In the next three minutes it turns upright and loses the last of its sideways speed. Chandrayaan-2 was lost in this phase in 2019. This time the lander had more fuel, stronger legs and better software.'],
    [0.5, 'A short hover at 800 m', 'Two of the four engines switch off. The other two carry the lander from here, now that so much fuel has been burnt.'],
    [0.665, 'Looking for a safe spot', 'At 150 m it hovers again. A camera searches the ground for boulders and craters, and Vikram picks where to go.'],
    [0.73, 'Down to the chosen place', 'It slides sideways to clear ground and sinks slowly. Below this, the engines begin to lift the dust.'],
    [0.885, 'The last ten metres', 'It comes down at a slow walking pace, one metre each second, until sensors in the legs feel the ground.'],
    [0.94, 'India is on the Moon', 'Touchdown at 18:04 IST, at 69.37° south. India became the fourth country to land softly on the Moon, and the first to do it this far south.']] },
  { id: 'rover', stage: 'moon', short: 'Pragyan', name: 'Pragyan rolls out', dates: '23 August to 2 September', secs: 46, beats: [
    [0, 'Down the ramp', 'Hours after the landing, when the dust had settled, a ramp opened and the 26 kg rover rolled down to the ground.'],
    [0.42, 'A hundred metres in ten days', 'Pragyan drove about 100 m, slowly, stopping to study the soil. Its solar panel gave it 50 watts, less than most laptops use.'],
    [0.62, 'A laser finds sulphur', 'It fired a laser at the soil and read the light that came back. It found sulphur, measured on the ground this far south for the first time, along with aluminium, calcium, iron and titanium.'],
    [0.82, 'Hot on top, cold just below', 'Vikram pushed a thermometer 10 cm into the soil. The surface reached 82 °C, far hotter than expected, and a few centimetres down it was much colder.']] },
  { id: 'hop', stage: 'moon', short: 'The hop', name: 'One more jump', dates: 'Early September', secs: 22, beats: [
    [0, 'An extra test', 'With its work done, Vikram fired its engines again, rose 40 to 50 cm and came down a short step to the side. It showed that a lander can lift off again, which a mission that brings rocks home will need.'],
    [0.66, 'Then night fell', 'Lander and rover were put to sleep by 4 September, before two weeks of darkness and deep cold. They did not wake again. They had been built for one lunar day.']] },
  { id: 'home', stage: 'map', short: 'The return', name: 'The part that came back', dates: '9 October to 22 November', secs: 32, beats: [
    [0, 'Fuel to spare', 'The propulsion module still had more than 100 kg of fuel. ISRO used it to practise the way home.'],
    [0.3, 'Out of Moon orbit', 'On 9 October it climbed to a longer loop. On 13 October it left for the Earth, passing the Moon four more times on the way.'],
    [0.64, 'Round the Earth again', 'It left the Moon’s influence on 10 November and came closest to the Earth on 22 November, 154,000 km away. The next Chandrayaan is planned to bring samples back.']] },
];

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = (x: number, a = 0, b = 1) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const lin = (x: number, T: [number, number][]) => { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) return T[i - 1][1] + ((T[i][1] - T[i - 1][1]) * (x - T[i - 1][0])) / (T[i][0] - T[i - 1][0]); return T[T.length - 1][1]; };
/** Smooth curve through points, with a slope at each point that never overshoots. */
function curve(P: [number, number, number?][]) {
  const n = P.length, d = P.slice(1).map((p, i) => (p[1] - P[i][1]) / (p[0] - P[i][0])), m = P.map((p, i) => p[2] ?? (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
  return (x: number) => { if (x <= P[0][0]) return P[0][1]; if (x >= P[n - 1][0]) return P[n - 1][1]; let i = 1; while (P[i][0] < x) i++; const a = P[i - 1], b = P[i], h = b[0] - a[0], t = (x - a[0]) / h, t2 = t * t, t3 = t2 * t; return a[1] * (2 * t3 - 3 * t2 + 1) + h * m[i - 1] * (t3 - 2 * t2 + t) + b[1] * (3 * t2 - 2 * t3) + h * m[i] * (t3 - t2); };
}

/* ---------- launch: ISRO's planned sequence for LVM3-M4. Points marked (fill) are mine, to shape the climb between published ones ---------- */
export const LAUNCH_T: [number, number][] = [[0, -7], [0.085, 0], [0.3, 15], [0.47, 62], [0.55, 108.1], [0.615, 127], [0.655, 134], [0.7, 195], [0.74, 204], [0.79, 305.6], [0.83, 318], [0.93, 954], [0.94, 969.4], [1, 992]];
export const launchTime = (p: number) => lin(p, LAUNCH_T);
const kAlt = curve([[0, 0.024, 0], [10, 0.32], [20, 1.35] /* fill */, [40, 5.8], [60, 13.2], [80, 23.6], [108.1, 44.668], [127, 62.171], [194.96, 114.805], [305.56, 175.352], [420, 190] /* fill */, [620, 176], [954.42, 174.695], [969.42, 179.192], [1000, 184]]);
const kVel = curve([[0, 0.452, 0], [20, 0.475] /* fill */, [40, 0.6], [60, 0.86], [80, 1.23], [108.1, 1.788], [127, 1.969], [194.96, 2.56], [305.56, 4.623], [307.96, 4.621], [954.42, 10.242], [969.42, 10.269], [1000, 10.27]]);
const DR = (() => { const a = [0]; for (let t = 1; t <= 1000; t++) { const vr = kAlt(t) - kAlt(t - 1), vh = Math.max(0, Math.sqrt(Math.max(0, kVel(t) ** 2 - vr * vr)) - 0.452); a.push(a[t - 1] + (vh * R_E) / (R_E + kAlt(t))); } return a; })();
/** km, km/s and the lean from vertical in radians at a mission time */
export function launchAt(t: number) { const T = clamp(t, 0, 999), i = Math.floor(T), down = DR[i] + (DR[i + 1] - DR[i]) * (T - i), dv = (kAlt(T + 0.5) - kAlt(Math.max(0, T - 0.5))) / (T < 0.5 ? T + 0.5 : 1), dh = DR[Math.min(1000, i + 1)] - DR[i]; return { t, alt: kAlt(T), vel: kVel(T), down, lean: T < 12 ? ease(T, 6, 30) * 0.05 : Math.min(1.62, Math.atan2(dh, Math.max(1e-4, dv)) * ease(T, 6, 30)) }; }

/* ---------- orbits, drawn to scale. Angles in degrees, in the plane of the Moon's path, which also holds our loops (the real ones were tilted by some degrees) ---------- */
export type Loop = { lo: number; hi: number; date: string; w: number };
export const EARTH: Loop[] = [{ lo: 170, hi: 36500, date: '14 July', w: 1 }, { lo: 173, hi: 41762, date: '15 July', w: 0.9 }, { lo: 226, hi: 41603, date: '17 July', w: 0.7 }, { lo: 228, hi: 51400, date: '18 July', w: 0.9 }, { lo: 233, hi: 71351, date: '20 July', w: 1.2 }, { lo: 236, hi: 127600, date: '25 July', w: 1.7 }];
export const MOON: Loop[] = [{ lo: 164, hi: 18074, date: '5 August', w: 1.5 }, { lo: 170, hi: 4313, date: '6 August', w: 1 }, { lo: 174, hi: 1437, date: '9 August', w: 0.8 }, { lo: 151, hi: 179, date: '14 August', w: 0.7 }, { lo: 153, hi: 163, date: '16 August', w: 1 }];
export const TLI: Loop = { lo: 288, hi: 369328, date: '1 August', w: 1 };
export const shape = (o: Loop, R: number) => { const rp = R + o.lo, ra = R + o.hi, a = (rp + ra) / 2; return { rp, ra, a, e: (ra - rp) / (ra + rp) }; };
/** Kepler: mean anomaly (0..2π from the low point) to true anomaly and distance */
export function kepler(o: Loop, R: number, M: number) { const { a, e } = shape(o, R); let E = M + e * Math.sin(M) * 0.85; for (let i = 0; i < 14; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); return { nu: 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2)), r: a * (1 - e * Math.cos(E)) }; }
/** which loop a chapter's progress is in, and how far round it */
export function inLoop(L: Loop[], p: number): [number, number] { const s = L.reduce((a, l) => a + l.w, 0); let x = clamp(p, 0, 0.99999) * s; for (let i = 0; i < L.length; i++) { if (x < L[i].w) return [i, x / L[i].w]; x -= L[i].w; } return [L.length - 1, 1]; }
export const speedAt = (mu: number, a: number, r: number) => Math.sqrt(mu * (2 / r - 1 / a));
export const MOON_R = 363000; // distance of the Moon when Chandrayaan-3 arrived, rounded; it was four days past its nearest point
/** Moon's angle for days before (negative) or after arrival. Zero points along +x. */
export const moonAngle = (days: number) => days * 13.18 * rad;

/* ---------- powered descent: ISRO's phases. Times are the planned lengths; heights, speeds and tilt at the joins are published, the curve between them is filled in ---------- */
export const DESCENT_T: [number, number][] = [[0, -6], [0.03, 0], [0.28, 690], [0.325, 700], [0.5, 875], [0.53, 887], [0.665, 1018], [0.73, 1040], [0.81, 1092], [0.885, 1130], [0.94, 1139.4], [1, 1148]];
export const DOWN = 1139;
export const descentTime = (p: number) => lin(p, DESCENT_T);
const dAlt = curve([[0, 30000, 0], [690, 7400, -61], [700, 6800, -59], [800, 2950, -30], [875, 800, 0], [887, 800, 0], [1018, 150, 0], [1040, 150, 0], [1092, 60, -1.2], [1130, 10, -1], [1139, 0, -1]]);
const dVh = curve([[0, 1680, -1.2], [690, 358], [700, 336], [875, 0, 0], [1040, 0, 0], [1060, 0.9], [1092, 0, 0]]);
const dTilt = curve([[0, 88], [300, 76], [690, 52, 0], [700, 50, 0], [800, 46], [860, 22], [880, 1], [890, 0, 0], [1040, 0, 0], [1052, 3], [1082, -3], [1092, 0, 0]]);
const RNG = (() => { const a = Array(1141).fill(0); for (let t = 1139; t >= 0; t--) a[t] = a[t + 1] + dVh(t + 0.5); return a; })();
export function descentAt(t: number) { const T = clamp(t, 0, 1139), i = Math.floor(T), alt = dAlt(T), down = t > 1139 ? 0 : Math.max(0, (dAlt(Math.max(0, T - 0.5)) - dAlt(Math.min(1139, T + 0.5))) / (T < 0.5 || T > 1138.5 ? 0.5 : 1)); return { t, alt, vh: dVh(T), vv: down, tilt: dTilt(T) * rad, range: (RNG[i] + (RNG[Math.min(1140, i + 1)] - RNG[i]) * (T - i)) / 1000, engines: t > 1139.2 ? 0 : t > 875 ? 2 : 4 }; }

export const beatAt = (c: Chapter, p: number) => { let b = 0; c.beats.forEach((x, i) => { if (p >= x[0]) b = i; }); return b; };
export const TOTAL = CHAPTERS.reduce((a, c) => a + c.secs, 0);
