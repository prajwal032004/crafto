import type { Light, Pose, V3 } from './stage';
import type { PhotoId } from './images';

export type CraftId = 'pslv' | 'jwst' | 'falcon9' | 'juice';
export type OrgId = 'isro' | 'nasa' | 'spacex' | 'esa';
export type Hotspot = { id: string; part?: string; at?: V3; title: string; text: string; pose: Pose };
export type Craft = {
  id: CraftId; org: OrgId; orgName: string; name: string; full: string; kind: string; lead: string; text: string;
  specs: [string, string][]; source: [string, string]; light: Light; home: Pose; orient?: V3;
  /** only meshes that exist as separate objects in the file; anything else is a plain hotspot */ parts: Record<string, string[]>;
  spots: Hotspot[]; size: [full: string, lite: string]; photo: PhotoId;
  model: { title: string; author: string; url: string; licence: string; licenceUrl?: string; note: string };
};

export const SRC = {
  pslv: 'https://www.isro.gov.in/PSLV_CON.html', pslvList: 'https://www.isro.gov.in/PSLV_Launchers.html',
  webb: 'https://science.nasa.gov/mission/webb/fact-sheet/', shield: 'https://science.nasa.gov/mission/webb/webbs-sunshield/', telescope: 'https://science.nasa.gov/mission/webb/science-overview/science-explainers/telescope-overview/',
  falcon: 'https://www.spacex.com/vehicles/falcon-9', guide: 'https://content.spacex.com/cms-assets/assets/falcon-users-guide-2025-05-09.pdf',
  juice: 'https://www.esa.int/Science_Exploration/Space_Science/Juice/Juice_factsheet', payload: 'https://www.cosmos.esa.int/web/juice/payload',
};
const BY4 = 'https://creativecommons.org/licenses/by/4.0/';

export const CRAFTS: Record<CraftId, Craft> = {
  pslv: {
    id: 'pslv', org: 'isro', orgName: 'ISRO', name: 'PSLV', full: 'Polar Satellite Launch Vehicle', kind: 'Launch vehicle', photo: 'isro-pad',
    lead: 'Four stages, solid and liquid in turn.',
    text: 'PSLV alternates solid and liquid propulsion from the pad to orbit. It has carried Indian missions to the Moon, Mars and the Sun, and once released 104 satellites on a single flight.',
    specs: [['Height', '44.4 m'], ['Diameter', '2.8 m'], ['Lift-off mass', '320 t (XL)'], ['Stages', '4'], ['Payload to 600 km polar orbit', '1,750 kg']], source: ['ISRO, PSLV', SRC.pslv],
    light: { key: [8, 6, 9], keyColor: '#ffe9cf', keyPower: 2.3, rim: [-9, 3, -7], rimColor: '#ff9d5c', rimPower: 1.8, env: 0.75, exposure: 0.95 },
    home: { dir: [1, 0.14, 1], fit: 1.02 }, parts: {},
    spots: [
      { id: 'fairing', at: [0.5, 0.91, 0.5], title: 'Payload fairing', text: 'The white shell around the satellites. It shields them during the climb through the atmosphere, then splits and falls away.', pose: { dir: [1, 0.1, 1], at: [0.5, 0.9, 0.5], fit: 1.5 } },
      { id: 'ps4', at: [0.5, 0.79, 0.5], title: 'Fourth stage, PS4', text: 'Two liquid engines of 7.3 kN each. They sit under the fairing and place each satellite in its final orbit. They are enclosed, so this marker shows their position only.', pose: { dir: [1, 0.05, 0.8], at: [0.5, 0.79, 0.5], fit: 1.3 } },
      { id: 'ps3', at: [0.5, 0.71, 0.5], title: 'Third stage, PS3', text: 'A solid motor with 240 kN of maximum thrust, used once the vehicle is above the dense atmosphere.', pose: { dir: [0.8, 0.05, 1], at: [0.5, 0.71, 0.5], fit: 1.3 } },
      { id: 'ps2', at: [0.5, 0.57, 0.5], title: 'Second stage, PS2', text: 'A single liquid-fuelled Vikas engine producing 799 kN. It burns UDMH with nitrogen tetroxide.', pose: { dir: [1, 0.05, 1], at: [0.5, 0.57, 0.5], fit: 1.5 } },
      { id: 'ps1', at: [0.5, 0.35, 0.5], title: 'First stage, PS1', text: 'The S139 solid motor holds 139 tonnes of propellant and reaches 4,800 kN of thrust.', pose: { dir: [0.8, 0.02, 1], at: [0.5, 0.36, 0.5], fit: 1.5 } },
      { id: 'xl', at: [0.5, 0.15, 0.5], title: 'Strap-on motors', text: 'Six solid boosters on the XL version, each with 12 tonnes of propellant and 719 kN of thrust.', pose: { dir: [1, -0.15, 1], at: [0.5, 0.14, 0.5], fit: 1.5 } },
    ], size: ['0.4 MB', '0.4 MB'],
    model: { title: 'PSLV C40', author: 'Neel3Dartist', url: 'https://sketchfab.com/3d-models/pslv-c40-c7066310704040a9bf0c86d7d21ab94f', licence: 'CC BY 4.0', licenceUrl: BY4, note: 'The model first chosen for this page is not offered for download, so this freely licensed PSLV-XL stands in. It is a single mesh, so parts are marked but not highlighted, and marker heights are approximate.' },
  },
  jwst: {
    id: 'jwst', org: 'nasa', orgName: 'NASA', name: 'Webb', full: 'James Webb Space Telescope', kind: 'Space observatory', photo: 'webb-mirror-top',
    lead: 'A mirror built to unfold in space.',
    text: 'Webb looks at the universe in infrared light from 1.5 million kilometres away. Its eighteen gold-coated segments work as one mirror, kept in the permanent shade of a sunshield the size of a tennis court.',
    specs: [['Primary mirror', '6.5 m'], ['Segments', '18, gold on beryllium'], ['Sunshield', '21.2 × 14.2 m'], ['Light it sees', '0.6 to 28.5 microns'], ['Distance from Earth', '1.5 million km']], source: ['NASA, Webb fact sheet', SRC.webb],
    light: { key: [-5, 7, 10], keyColor: '#fff1d6', keyPower: 1.9, rim: [9, 2, -6], rimColor: '#8fb4ff', rimPower: 1.6, env: 1.15, exposure: 1.1 },
    home: { dir: [0.55, 0.32, 1], fit: 0.86 },
    parts: { mirror: ['primary-mirror'], secondary: ['secondary-mirror'], shield: ['sunshield-1', 'sunshield-2', 'sunshield-3', 'sunshield-4', 'sunshield-5'], instruments: ['instrument-module'], solar: ['solar-panel'], bus: ['spacecraft-bus'] },
    spots: [
      { id: 'mirror', part: 'mirror', title: 'Primary mirror', text: 'Eighteen hexagonal segments, each 1.32 m across. Together they collect light over 25 square metres.', pose: { dir: [0.25, 0.08, 1], part: 'mirror', fit: 1.15 } },
      { id: 'secondary', part: 'secondary', title: 'Secondary mirror', text: 'Held out in front on three long struts, it gathers the light from the primary mirror and sends it back through the centre.', pose: { dir: [0.9, 0.35, 0.75], part: 'secondary', fit: 7 } },
      { id: 'shield', part: 'shield', at: [0.5, 0.6, 0.86], title: 'Sunshield', text: 'Five layers of coated Kapton, each thinner than a human hair. They separate a hot side near 85 °C from a cold side near −233 °C.', pose: { dir: [0.9, 0.5, 0.9], part: 'shield', fit: 0.85 } },
      { id: 'instruments', part: 'instruments', title: 'Instrument module', text: 'Behind the mirror sit four science instruments: NIRCam, NIRSpec, MIRI and FGS/NIRISS.', pose: { dir: [-0.8, 0.25, -1], part: 'instruments', fit: 2.5 } },
      { id: 'bus', part: 'bus', title: 'Spacecraft bus', text: 'The warm side of the observatory. Power, pointing, communications and propulsion all live here, in full sunlight.', pose: { dir: [0.7, -0.6, -0.8], part: 'bus', fit: 1.1 } },
    ], size: ['1.0 MB', '0.7 MB'],
    model: { title: 'JWST (james webb space telescope)', author: 'Paul (Sketchfab), from a NASA 3D model', url: 'https://sketchfab.com/3d-models/6c92c08a672640afb58ee44d248fd0fe', licence: 'CC BY 4.0', licenceUrl: BY4, note: 'Original geometry and materials. Meshes were grouped by component and compressed.' },
  },
  falcon9: {
    id: 'falcon9', org: 'spacex', orgName: 'SpaceX', name: 'Falcon 9', full: 'Falcon 9', kind: 'Reusable launch vehicle', photo: 'f9-landing',
    lead: 'The booster comes home.',
    text: 'Falcon 9 is a two-stage rocket whose first stage returns to Earth, lands upright and flies again. Nine Merlin engines lift it from the pad, and some of the same engines slow it down for landing.',
    specs: [['Height', '70 m'], ['Diameter', '3.7 m'], ['Mass', '549,054 kg'], ['Stages', '2'], ['First-stage thrust', '7,605 kN at sea level']], source: ['SpaceX, Falcon user’s guide', SRC.guide],
    light: { key: [9, 5, 8], keyColor: '#ffffff', keyPower: 2.1, rim: [-8, 3, -8], rimColor: '#bcd2f2', rimPower: 2.4, env: 0.7, exposure: 0.92 },
    home: { dir: [1, 0.14, 1], fit: 1.02 },
    parts: { fairing: ['fairing'], second: ['second-stage'], interstage: ['interstage'], fins: ['grid-fins'], first: ['first-stage'], legs: ['landing-legs'], merlin: ['merlin-engines'] },
    spots: [
      { id: 'fairing', part: 'fairing', title: 'Payload fairing', text: 'A composite shell that protects satellites on the way up. It separates once the rocket is above most of the atmosphere.', pose: { dir: [1, 0.08, 1], part: 'fairing', fit: 1.25 } },
      { id: 'second', part: 'second', title: 'Second stage', text: 'One Merlin Vacuum engine with 981 kN of thrust carries the payload on to orbit. Its tank is a shorter version of the first stage’s.', pose: { dir: [0.8, 0.05, 1], part: 'second', fit: 1.3 } },
      { id: 'fins', part: 'fins', title: 'Grid fins', text: 'Four fins fold out near the top of the booster and steer it through the air on the way down.', pose: { dir: [1, 0.35, 0.8], part: 'fins', fit: 1.9 } },
      { id: 'first', part: 'first', title: 'First stage', text: 'Aluminium-lithium tanks hold liquid oxygen and rocket-grade kerosene. This is the part that lands.', pose: { dir: [1, 0.06, 1], part: 'first', fit: 1.15 } },
      { id: 'legs', part: 'legs', title: 'Landing legs', text: 'Four legs lie flat against the base during flight and open just before touchdown.', pose: { dir: [1, 0.1, 0.9], part: 'legs', fit: 1.25 } },
      { id: 'merlin', part: 'merlin', title: 'Nine Merlin engines', text: 'Eight engines in a ring around one in the centre, each with up to 845 kN of thrust at sea level.', pose: { dir: [0.7, -0.9, 0.8], part: 'merlin', fit: 1.25 } },
    ], size: ['1.3 MB', '0.9 MB'],
    model: { title: 'Falcon 9 - SpaceX', author: 'Stanley Creative', url: 'https://sketchfab.com/3d-models/394f7cf52d124bbd9db69f24d1ff2f08', licence: 'CC BY 4.0', licenceUrl: BY4, note: 'Original geometry and materials. Meshes were grouped by component and compressed.' },
  },
  juice: {
    id: 'juice', org: 'esa', orgName: 'ESA', name: 'Juice', full: 'Jupiter Icy Moons Explorer', kind: 'Interplanetary spacecraft', photo: 'juice-leaves',
    lead: 'Eight years of travel to reach three oceans.',
    text: 'Juice left Earth in April 2023 and is due at Jupiter in July 2031. It will fly past Europa, Callisto and Ganymede 35 times, then settle into orbit around Ganymede.',
    specs: [['Launch mass', 'about 6,000 kg'], ['Solar arrays', '85 m² across two wings'], ['High-gain antenna', '2.5 m'], ['Instruments', '10'], ['Radar antenna', '16 m']], source: ['ESA, Juice factsheet', SRC.juice],
    light: { key: [-9, 5, 6], keyColor: '#fff3df', keyPower: 2.2, rim: [8, 4, -7], rimColor: '#8cc0ff', rimPower: 2.4, env: 1.9, exposure: 1.25 },
    home: { dir: [-1, 0.3, 0.55], fit: 0.84 },
    parts: { arrays: ['solar-array-py', 'solar-array-my'], mag: ['mag', 'rwi', 'scm'], rime: ['rimepx', 'rimemx'], optics: ['janus', 'majis', 'uvs', 'swi', 'gala'], probes: ['lpb1', 'lpb2', 'lpb3', 'lpb4'], mga: ['mga-dish', 'mga-apm'] },
    spots: [
      { id: 'arrays', part: 'arrays', at: [0.5, 0.5, 0.86], title: 'Solar arrays', text: 'Ten panels in two cross-shaped wings, about 85 square metres in all. Sunlight at Jupiter is so weak that they need to be this large.', pose: { dir: [-1, 0.25, 0.3], part: 'arrays', fit: 0.9 } },
      { id: 'hga', at: [0.02, 0.72, 0.5], title: 'High-gain antenna', text: 'The 2.5 m white dish sends the science home. It is part of the main body in this model, so it is marked rather than highlighted.', pose: { dir: [-1, 0.15, 0.35], part: 'bus', fit: 1.15 } },
      { id: 'optics', part: 'optics', title: 'Remote sensing deck', text: 'The camera JANUS, the spectrometers MAJIS, UVS and SWI and the GALA laser altimeter share one deck that will face the moons.', pose: { dir: [0.9, 0.7, 0.5], part: 'optics', fit: 1.5 } },
      { id: 'rime', part: 'rime', at: [0.9, 0.5, 0.5], title: 'RIME radar', text: 'A 16 m antenna that sounds through ice to depths of about 9 km.', pose: { dir: [0.3, 0.35, 1], part: 'rime', fit: 0.95 } },
      { id: 'mag', part: 'mag', at: [0.85, 0.15, 0.5], title: 'Magnetometer boom', text: 'This 10.6 m boom holds the magnetic sensors away from the spacecraft’s own field.', pose: { dir: [0.35, 0.1, 1], part: 'mag', fit: 1.1 } },
      { id: 'probes', part: 'probes', at: [0.95, 0.9, 0.9], title: 'Langmuir probes', text: 'Four small spheres on booms, part of the RPWI instrument, measure the thin plasma around the spacecraft.', pose: { dir: [1, 0.3, 0.4], part: 'probes', fit: 1.1 } },
    ], size: ['5.7 MB', '3.6 MB'],
    model: { title: 'Juice spacecraft model', author: 'ESA Juice Science Operations Centre, simplified from Airbus CAD', url: 'https://juicesoc.esac.esa.int/help/82_spacecraft_model.html', licence: '© ESA. No open licence stated', note: 'The model first chosen for this page is not offered for download, so ESA’s own model stands in. Parts are placed with ESA’s published mounting data. ESA does not publish surface materials for the booms and instruments, so those use a neutral metal. Ask ESA before any commercial use.' },
  },
};
export const CRAFT_LIST: CraftId[] = ['pslv', 'jwst', 'falcon9', 'juice'];
