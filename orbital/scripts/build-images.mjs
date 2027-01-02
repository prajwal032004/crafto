// Turns the downloaded originals into the site's WebP files and writes lib/images.ts (sizes, alt text, credits).
// Nothing is retouched: only crops, resizing and compression.
import sharp from 'sharp'; import { writeFileSync, mkdirSync } from 'node:fs';
const N = (id) => `https://images.nasa.gov/details/${id}`, C = 'https://commons.wikimedia.org/wiki/File:', E = 'https://www.esa.int/ESA_Multimedia/Images/';
const PD = 'NASA media, public domain', GODL = 'GODL-India', SA = 'CC BY-SA 3.0 IGO', CC0 = 'CC0 1.0';
const ROLL = 'PSLV-C57_Aditya-L1_-_Launch_Vehicle_being_transferred_from_Vehicle_Assembly_Building_VAB_to_Second_Launch_Pad_SLP_';
const rollUrl = (n) => `${C}PSLV-C57,_Aditya-L1_-_Launch_Vehicle_being_transferred_from_Vehicle_Assembly_Building_(VAB)_to_Second_Launch_Pad_(SLP)_${n}.webp`;
// name: [source, alt, title, credit, licence, page, crop?{t,b,l,r as fractions removed}]
const I = {
  'isro-rollout': [ROLL + '10.webp', 'Looking down on a PSLV standing inside its assembly building, red and white stages framed by green platforms', 'PSLV-C57 in the Vehicle Assembly Building', 'ISRO', GODL, rollUrl('10')],
  'isro-night': [ROLL + '03.webp', 'A PSLV on its mobile platform under floodlights, rolling to the launch pad at night', 'PSLV-C57 rolls out at night', 'ISRO', GODL, rollUrl('03')],
  'isro-dusk': [ROLL + '13.webp', 'A PSLV silhouetted against a pink evening sky in front of its assembly building', 'PSLV-C57 at dusk', 'ISRO', GODL, rollUrl('13')],
  'isro-fairing': [ROLL + '09.webp', 'The white payload fairing and red third stage of a PSLV seen from above', 'PSLV-C57 payload fairing', 'ISRO', GODL, rollUrl('09')],
  'isro-pad': ['PSLV_C-61_grand_view.webp', 'A PSLV-XL standing beside its umbilical tower in daylight', 'PSLV-C61 on the pad', 'ISRO, Department of Space, Government of India', GODL, C + 'PSLV_C-61_grand_view.webp'],
  'vikram': ['Chandrayaan-3_Image_of_Vikram_lander_on_lunar_surface_taken_by_Pragyan_rover_navcam_at_1104_IST_30_August_2023_from_15_meters_away_without_text_.webp', 'The Vikram lander on the cratered surface of the Moon, photographed by the Pragyan rover', 'Vikram on the Moon, seen by Pragyan', 'ISRO', GODL, 'https://commons.wikimedia.org/wiki/Category:Chandrayaan-3_on_the_Moon'],
  'chandrayaan': ['Chandrayaan-3_Integrated_Module_in_clean-room_01.webp', 'Chandrayaan-3 lander stacked on its propulsion module, wrapped in gold insulation, in a clean room', 'Chandrayaan-3 integrated module', 'ISRO', GODL, C + 'Chandrayaan-3_Integrated_Module_in_clean-room_01.webp'],
  'webb-mirror': ['GSFC_20171208_Archive_e000079.jpg', 'The gold hexagonal segments of the Webb telescope primary mirror in a darkened clean room', 'Webb primary mirror at Goddard', 'NASA/Goddard/Chris Gunn', PD, N('GSFC_20171208_Archive_e000079')],
  'webb-mirror-top': ['GSFC_20171208_Archive_e000368.jpg', 'The full Webb primary mirror seen from above, eighteen gold hexagons around the instrument housing', 'Webb mirror revealed', 'NASA/Goddard/Chris Gunn', PD, N('GSFC_20171208_Archive_e000368')],
  'webb-sunshield': ['GSFC_20171208_Archive_e001023.jpg', 'Engineers in white suits stand below a full-size Webb sunshield stretched open in a clean room', 'Sunshield test article, fully open', 'NASA/Goddard/Chris Gunn', PD, N('GSFC_20171208_Archive_e001023')],
  'webb-layers': ['GSFC_20171208_Archive_e000189.jpg', 'Side view of the separated layers of the Webb sunshield', 'The five separated sunshield layers', 'NASA', PD, N('GSFC_20171208_Archive_e000189')],
  'webb-isim': ['GSFC_20171208_Archive_e001960.jpg', 'A technician beside the black composite frame that carries the Webb instruments', 'Webb instrument module structure', 'NASA/GSFC/Chris Gunn', PD, N('GSFC_20171208_Archive_e001960')],
  'webb-chamber': ['GSFC_20171208_Archive_e001402.jpg', 'The Webb instrument module being lowered into a round thermal vacuum chamber', 'Instrument module entering its vacuum test', 'NASA/Chris Gunn', PD, N('GSFC_20171208_Archive_e001402')],
  'webb-launch': ['NHQ202112250012.jpg', 'The twin boosters of an Ariane 5 glowing as it launches the Webb telescope', 'Ariane 5 lifts off with Webb', 'NASA/Bill Ingalls', PD, N('NHQ202112250012')],
  'carina': ['carina_nebula.jpg', 'Amber cliffs of gas and dust below a deep blue field of young stars in the Carina Nebula', 'Cosmic Cliffs, Carina Nebula', 'NASA, ESA, CSA, STScI', PD, N('carina_nebula')],
  'southern-ring': ['southern_ring_nebula.jpg', 'Two infrared views of the Southern Ring planetary nebula side by side', 'Southern Ring Nebula in near and mid infrared', 'NASA, ESA, CSA, STScI', PD, N('southern_ring_nebula')],
  'f9-landing': ['SES-10_Mission_-_Falcon_9_First_Stage_Landing_32996435084_.jpg', 'A Falcon 9 first stage descending on one engine with its legs open against evening cloud', 'SES-10 booster returns', 'SpaceX', CC0, C + 'SES-10_Mission_-_Falcon_9_First_Stage_Landing_(32996435084).jpg'],
  'f9-droneship': ['CRS-8_26239020092_.jpg', 'A Falcon 9 first stage standing on a drone ship in a dark blue ocean', 'CRS-8 booster on the drone ship', 'SpaceX', CC0, C + 'CRS-8_(26239020092).jpg'],
  'f9-heavy': ['Falcon_Heavy_Side_Boosters_landing_on_LZ1_and_LZ2_-_2018_25254688767_.jpg', 'Two Falcon Heavy side boosters landing together at Cape Canaveral', 'Falcon Heavy side boosters, 2018', 'SpaceX', CC0, C + 'Falcon_Heavy_Side_Boosters_landing_on_LZ1_and_LZ2_-_2018_(25254688767).jpg'],
  'f9-liftoff': ['KSC-20190302-PH_AWG05_0009.jpg', 'A Falcon 9 lifting off at night, lighting the exhaust cloud around its pad', 'Demo-1 lifts off', 'NASA/Tony Gray', PD, N('KSC-20190302-PH_AWG05_0009')],
  'f9-crew': ['KSC-20190302-PH_KLS01_0028.jpg', 'A Falcon 9 carrying Crew Dragon climbing past its launch tower at night', 'Demo-1 clears the tower', 'NASA/Kim Shiflett', PD, N('KSC-20190302-PH_KLS01_0028')],
  'f9-static': ['KSC-2010-5770.jpg', 'An early Falcon 9 venting during an engine test on its pad under a blue sky', 'Falcon 9 engine test, December 2010', 'NASA', PD, N('KSC-2010-5770')],
  'engine-test': ['SSC20210116_GR6385.jpg', 'A crowd watches steam pour from a rocket test stand', 'RS-25 engine test at Stennis', 'NASA/Michael Badon', PD, N('SSC20210116_GR6385')],
  'juice-leaves': ['juice_leaves.png', 'Crescent Earth seen past the gold-wrapped body of the Juice spacecraft', 'Juice leaves Earth', 'ESA/Juice/JMC', SA, E + '2023/04/Juice_leaves_Earth2'],
  'juice-earth': ['juice_earth26.jpg', 'Earth photographed by a Juice monitoring camera during the September 2026 flyby', 'Juice over Earth, September 2026', 'ESA/Juice/JMC. Acknowledgement: Simeon Schmauß', SA, E + '2026/09/Juice_images_Earth_during_Earth_flyby'],
  'juice-moon': ['juice_ahead.png', 'The Moon seen past the structure of Juice, with a sliver of Earth at the top', 'Earth ahead, August 2024', 'ESA/Juice/JMC. Acknowledgement: Simeon Schmauß, Mark McCaughrean', SA, E + '2024/08/Earth_ahead'],
  'comet': ['Comet_67P_on_19_September_2014_NavCam_mosaic.jpg', 'The double-lobed nucleus of comet 67P in black and white', 'Comet 67P from Rosetta', 'ESA/Rosetta/NAVCAM', SA, C + 'Comet_67P_on_19_September_2014_NavCam_mosaic.jpg'],
  'malargue': ['malargue.jpg', 'The large white dish of the ESA deep-space antenna at Malargüe, Argentina', 'ESA deep-space antenna, Malargüe', 'ESA', SA, C + 'ESA_Malargüe_tracking_station_ESA15562091.jpeg'],
  'goldstone': ['PIA17790.jpg', 'The 70-metre Goldstone antenna lit at night below a bright Moon', 'Goldstone 70-metre antenna', 'NASA/JPL-Caltech', PD, N('PIA17790')],
  'sunrise': ['iss063e058598.jpg', 'The Sun breaking over the thin blue edge of Earth, seen from orbit', 'Orbital sunrise, Expedition 63', 'NASA', PD, N('iss063e058598')],
  'limb': ['iss073e1068530.jpg', 'A starburst of sunlight on the curved blue horizon of Earth', 'Sunrise above the horizon, Expedition 73', 'NASA', PD, N('iss073e1068530')],
  'aurora': ['iss030e119777.jpg', 'Green and red aurora along the edge of Earth, seen from the space station', 'Aurora from Expedition 30', 'NASA', PD, N('iss030e119777')],
  'earth-night': ['iss058e005282.jpg', 'City lights scattered over a snowy night landscape, seen from orbit', 'Night side of Earth', 'NASA', PD, N('iss058e005282')],
  'earthrise': ['GSFC_20171208_Archive_e000496.jpg', 'Earth rising over the dark, ridged horizon of the Moon', 'Earthrise from Lunar Reconnaissance Orbiter', 'NASA/Goddard/Arizona State University', PD, N('GSFC_20171208_Archive_e000496')],
  'moon': ['GSFC_20171208_Archive_e001861.jpg', 'The full near side of the Moon', 'The near side', 'NASA/Goddard Scientific Visualization Studio', PD, N('GSFC_20171208_Archive_e001861')],
  'mars': ['PIA02000.jpg', 'The full disc of Mars with pale clouds over its volcanoes', 'Mars from Mars Global Surveyor', 'NASA/JPL/MSSS', PD, N('PIA02000')],
  'perseverance': ['PIA26344.jpg', 'The Perseverance rover photographed by its own arm among rust-coloured rocks', 'Perseverance at Cheyava Falls', 'NASA/JPL-Caltech/MSSS', PD, N('PIA26344')],
  'jupiter': ['PIA21382.jpg', 'Blue and cream storms crowding the south pole of Jupiter', 'The south pole of Jupiter', 'NASA/JPL-Caltech/SwRI/MSSS/John Landino', PD, N('PIA21382')],
  'jupiter-spot': ['PIA01370.jpg', 'The Great Red Spot near the edge of Jupiter', 'Great Red Spot from Voyager', 'NASA/JPL', PD, N('PIA01370')],
  'europa': ['PIA19048.jpg', 'The cracked, ice-covered face of Europa', 'Europa', 'NASA/JPL-Caltech/SETI Institute', PD, N('PIA19048')],
  'ganymede': ['PIA24681.jpg', 'Ganymede half lit, with bright impact craters and dark plains', 'Ganymede from Juno', 'NASA/JPL-Caltech/SwRI/MSSS', PD, N('PIA24681')],
  'callisto': ['PIA03456.jpg', 'Callisto covered in bright impact scars', 'Callisto in colour', 'NASA/JPL/DLR', PD, N('PIA03456')],
  'io': ['PIA02308.jpg', 'The yellow, volcano-pocked disc of Io', 'Io', 'NASA/JPL/University of Arizona', PD, N('PIA02308')],
  'saturn': ['PIA14934.jpg', 'Saturn and its rings backlit by the Sun', 'Saturn, backlit', 'NASA/JPL-Caltech/Space Science Institute', PD, N('PIA14934')],
  'andromeda': ['PIA26276.jpg', 'The Andromeda galaxy in infrared, with red dust lanes around a pale core', 'Andromeda in infrared', 'NASA/JPL-Caltech', PD, N('PIA26276')],
  'hubble': ['STS-125_departing_the_Hubble_Space_Telescope.jpg', 'The Hubble Space Telescope drifting above Earth after its last servicing mission', 'Hubble released, 2009', 'NASA', PD, C + 'STS-125_departing_the_Hubble_Space_Telescope.jpg'],
  'iss': ['STS-134_International_Space_Station_after_undocking.jpg', 'The International Space Station above a cloudy Earth', 'International Space Station, 2011', 'NASA', PD, C + 'STS-134_International_Space_Station_after_undocking.jpg'],
  'orion': ['art001e000675.jpg', 'The Orion spacecraft with Earth and the Moon small in the distance', 'Orion, Earth and Moon', 'NASA', PD, N('art001e000675')],
};
mkdirSync('public/img', { recursive: true }); const out = {}; let total = 0;
await Promise.all(Object.entries(I).map(async ([name, [src, alt, title, credit, licence, page]]) => {
  const r = await sharp('assets-src/img/' + src).rotate().resize({ width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82, effort: 5 }).toFile(`public/img/${name}.webp`);
  const t = await sharp('assets-src/img/' + src).resize(16, 16, { fit: 'inside' }).webp({ quality: 40 }).toBuffer(); total += r.size;
  out[name] = { src: `/img/${name}.webp`, width: r.width, height: r.height, alt, title, credit, licence, page, blur: `data:image/webp;base64,${t.toString('base64')}` };
}));
const body = Object.keys(I).map((k) => `  ${JSON.stringify(k)}: ${JSON.stringify(out[k])},`).join('\n');
writeFileSync('lib/images.ts', `// Written by scripts/build-images.mjs. Edit the list there, not here.\nexport type Photo = { src: string; width: number; height: number; alt: string; title: string; credit: string; licence: string; page: string; blur: string };\nexport const IMG = {\n${body}\n} satisfies Record<string, Photo>;\nexport type PhotoId = keyof typeof IMG;\n`);
console.log(Object.keys(out).length, 'images', (total / 1e6).toFixed(1) + 'MB');
// Earth: colour map, and a packed map (R city lights, G clouds, B ocean)
const e = 'assets-src/earth/';
for (const [w, s] of [[4096, ''], [2048, '-sm']]) {
  const size = { width: w, height: w / 2 }, g = (f, ch) => sharp(e + f).resize({ ...size, fit: 'fill' }).extractChannel(ch).raw().toBuffer();
  const [lights, clouds, rough] = await Promise.all([g('sss_night.jpg', 0), g('sss_clouds.jpg', 0), g('brc.jpg', 1)]); const px = Buffer.alloc(w * w / 2 * 3);
  for (let i = 0; i < lights.length; i++) { px[i * 3] = lights[i]; px[i * 3 + 1] = clouds[i]; px[i * 3 + 2] = 255 - rough[i]; }
  const a = await sharp(px, { raw: { ...size, channels: 3 } }).webp({ quality: w > 3000 ? 74 : 72, smartSubsample: true }).toFile(`public/tex/earth-maps${s}.webp`);
  const b = await sharp(e + 'sss_day.jpg').resize({ ...size, fit: 'fill' }).webp({ quality: 76 }).toFile(`public/tex/earth-day${s}.webp`); console.log(w, (a.size / 1e3) | 0, 'KB maps', (b.size / 1e3) | 0, 'KB day');
}
