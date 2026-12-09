import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { WEB_FILES, BUNDLED_FILES } from './app-assets.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assets = path.join(root, 'android/app/src/main/assets');
const destination = path.join(assets, 'www');
if (new Set(BUNDLED_FILES).size !== BUNDLED_FILES.length) throw new Error('Duplicate bundled asset');
for (const file of BUNDLED_FILES) {
  if (!/^[\w.-]+(?:\/[\w.-]+)*$/.test(file) || file.split('/').some(part => part.startsWith('.'))) throw new Error(`Invalid asset path: ${file}`);
  const target = path.join(destination, file);
  await mkdir(path.dirname(target), { recursive: true });
  await copyFile(path.join(root, file), target);
}
await writeFile(path.join(assets, 'app-assets.json'), JSON.stringify({ web: WEB_FILES, bundled: BUNDLED_FILES }));
console.log(`Bundled ${BUNDLED_FILES.length} offline files.`);
