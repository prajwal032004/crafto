// Builds ORBITAL as a static site and puts it where the Tevanza templates are served from: npm run template
import { spawnSync } from 'node:child_process'; import { cpSync, existsSync, mkdirSync, readdirSync, renameSync, rmSync } from 'node:fs'; import { join } from 'node:path'; import sharp from 'sharp';
const root = join(import.meta.dirname, '..'), to = join(root, '..', 'public', 'sites', 'orbital', 'app');
const run = spawnSync(process.execPath, [join(root, 'node_modules/next/dist/bin/next'), 'build'], { cwd: root, stdio: 'inherit', env: { ...process.env, NEXT_PUBLIC_BASE: '/sites/orbital/app' } });
if (run.status !== 0 || !existsSync(join(root, 'out', 'index.html'))) process.exit(run.status || 1);
rmSync(to, { recursive: true, force: true }); cpSync(join(root, 'out'), to, { recursive: true });
for (const f of readdirSync(to)) if (/^(404|_not-found)/.test(f)) rmSync(join(to, f), { recursive: true });
// On Windows the export writes the prefetch files as __next.a/b.txt, but the browser asks for __next.a.b.txt.
const flat = (dir, name) => readdirSync(dir, { withFileTypes: true }).forEach((f) => f.isDirectory() ? flat(join(dir, f.name), `${name}.${f.name}`) : renameSync(join(dir, f.name), `${name}.${f.name}`));
for (const d of readdirSync(to, { withFileTypes: true, recursive: true }).filter((d) => d.isDirectory() && d.name.startsWith('__next.') && !d.parentPath.includes('__next.'))) { const at = join(d.parentPath, d.name); flat(at, at); rmSync(at, { recursive: true }); }
const img = join(to, 'img'); mkdirSync(join(img, 's'));
await Promise.all(readdirSync(img).filter((f) => f.endsWith('.webp')).map((f) => sharp(join(img, f)).resize({ width: 828, withoutEnlargement: true }).webp({ quality: 74 }).toFile(join(img, 's', f))));
console.log('ORBITAL is in', to);
