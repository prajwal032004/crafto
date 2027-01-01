// Builds AUREL as a static site and puts it where the Tevanza templates are served from: npm run template
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..'), to = join(root, '..', 'public', 'sites', 'aurel', 'app');
const run = spawnSync(process.execPath, [join(root, 'node_modules/next/dist/bin/next'), 'build'], { cwd: root, stdio: 'inherit', env: { ...process.env, NEXT_PUBLIC_BASE: '/sites/aurel/app', NEXT_PUBLIC_CONCEPT: '1' } });
if (run.status !== 0 || !existsSync(join(root, 'out', 'index.html'))) process.exit(run.status || 1);
rmSync(to, { recursive: true, force: true });
cpSync(join(root, 'out'), to, { recursive: true });
// pages of data and errors that a single framed page never asks for
for (const f of readdirSync(to)) if (/^(404|_not-found|__next|index\.txt|share\.jpg)/.test(f)) rmSync(join(to, f), { recursive: true });
console.log('AUREL is in', to);
