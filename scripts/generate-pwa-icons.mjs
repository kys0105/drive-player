import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

// Use an already installed sharp package; no image library is shipped in the app.
// node scripts/generate-pwa-icons.mjs [absolute-path-to-existing-sharp-package]
const require = createRequire(import.meta.url);
const sharp = require(process.argv[2] ? resolve(process.argv[2]) : 'sharp');
const icons = new URL('../public/icons/', import.meta.url);
const svg = await readFile(new URL('app-icon.svg', icons), 'utf8');
function replaceOnce(source, original, replacement) {
  if (source.split(original).length !== 2) throw new Error(`Icon source changed: ${original}`);
  return source.replace(original, replacement);
}
const fullBleed = replaceOnce(svg, 'rx="112"', 'rx="0"');
// A 282px square fits within the maskable 40%-radius safe circle on a 512px canvas.
const maskable = replaceOnce(fullBleed,
  'x="104" y="104" width="304" height="304"',
  'x="115" y="115" width="282" height="282"');
for (const [name, size, source] of [
  ['icon-192.png', 192, svg],
  ['icon-512.png', 512, svg],
  ['icon-maskable-512.png', 512, maskable],
  ['apple-touch-icon.png', 180, fullBleed],
]) {
  const output = fileURLToPath(new URL(name, icons));
  await sharp(Buffer.from(source), { density: 288 }).resize(size, size).png().toFile(output);
  console.log(`${name}: ${size}x${size}`);
}
