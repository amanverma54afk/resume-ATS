import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const projectRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const source = join(projectRoot, 'frontEnd', 'public');
const destination = join(projectRoot, 'public');

if (!existsSync(join(source, 'index.html'))) {
  throw new Error('Frontend build output is missing frontEnd/public/index.html.');
}

rmSync(destination, { recursive: true, force: true });
mkdirSync(destination, { recursive: true });
cpSync(source, destination, {
  recursive: true,
  filter: path => !path.endsWith('.map')
});

console.log('Copied frontend assets to the Vercel public directory.');
