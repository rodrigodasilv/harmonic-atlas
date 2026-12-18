import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const candidates = [
  join('dist', 'harmonic-atlas', 'browser'),
  join('dist', 'harmonic-atlas'),
];

const outputDir = candidates.find(directory => existsSync(join(directory, 'index.html')));
if (!outputDir) throw new Error('GitHub Pages build could not find dist/harmonic-atlas/index.html');

await copyFile(join(outputDir, 'index.html'), join(outputDir, '404.html'));
await writeFile(join(outputDir, '.nojekyll'), '');
console.log(`GitHub Pages output prepared at ${outputDir}`);
