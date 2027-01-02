// node scripts/fetch-polyhaven.mjs : downloads the CC0 sky, ground textures and tree models used on the launch pad (about 300 MB, kept out of git)
import { mkdir, writeFile, stat } from 'node:fs/promises'; import path from 'node:path';
const out = 'assets-src/polyhaven', H = { headers: { 'user-agent': 'asset-fetch' } }, files = (a) => fetch(`https://api.polyhaven.com/files/${a}`, H).then((r) => r.json());
const jobs = []; const want = (url, to) => jobs.push([url, path.join(out, to)]);
for (const a of ['kloppenheim_06_puresky', 'kloofendal_48d_partly_cloudy_puresky']) want((await files(a)).hdri['4k'].hdr.url, `${a}.hdr`);
for (const a of ['aerial_grass_rock', 'sparse_grass', 'coast_sand_01', 'concrete_floor_worn_001', 'asphalt_02']) { const f = await files(a); want(f.Diffuse['2k'].jpg.url, `${a}.jpg`); if (/concrete|grass_rock/.test(a)) want(f.nor_gl['2k'].jpg.url, `${a}-nor.jpg`); }
for (const a of ['island_tree_02', 'tree_small_02', 'searsia_burchellii', 'searsia_lucida']) { const g = (await files(a)).gltf['1k'].gltf; want(g.url, `${a}/${a}.gltf`); for (const [k, v] of Object.entries(g.include)) want(v.url, `${a}/${k}`); }
for (const a of ['moon_01', 'moon_dusted_03']) { const f = await files(a); want(f.Diffuse['2k'].jpg.url, `${a}.jpg`); want(f.nor_gl['2k'].jpg.url, `${a}-nor.jpg`); }
for (const a of ['moon_rock_01', 'moon_rock_02', 'moon_rock_04', 'moon_rock_06']) { const g = (await files(a)).gltf['1k'].gltf; want(g.url, `${a}/${a}.gltf`); for (const [k, v] of Object.entries(g.include)) want(v.url, `${a}/${k}`); }
await Promise.all(Array.from({ length: 5 }, async () => { while (jobs.length) { const [u, to] = jobs.shift(); if (await stat(to).catch(() => 0)) continue; await mkdir(path.dirname(to), { recursive: true }); const r = await fetch(u, H); if (!r.ok) throw new Error(r.status + ' ' + u); const b = Buffer.from(await r.arrayBuffer()); await writeFile(to, b); console.log(to, (b.length / 1e6).toFixed(1)); } }));
