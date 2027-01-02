// node scripts/inspect.mjs juice  — prints each named part's position and size
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { getBounds } from '@gltf-transform/functions'; import { MeshoptDecoder } from 'meshoptimizer';
await MeshoptDecoder.ready; const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const d = await io.read(`public/models/${process.argv[2]}.glb`), f = (a) => a.map((v) => v.toFixed(2)).join(' ');
for (const n of d.getRoot().listScenes()[0].listChildren()) { const b = getBounds(n); console.log(n.getName().padEnd(18), f(b.min), '|', f(b.max)); }
for (const m of d.getRoot().listMaterials()) console.log('mat', m.getName(), 'metal', m.getMetallicFactor(), 'rough', m.getRoughnessFactor(), 'base', f(m.getBaseColorFactor()), m.getBaseColorTexture() ? 'map' : '', m.getMetallicRoughnessTexture() ? 'mr' : '');
