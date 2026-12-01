// Render 96px display cels from the campaign's 64px character artwork.
// Run with Node and ImageMagick after rebuilding any of the source sheets.
import {execFileSync} from 'node:child_process';
import {mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const root = new URL('../assets/worldtree-plush/', import.meta.url);
const output = new URL('96/', root);
mkdirSync(output, {recursive: true});
const sheets = [
  ['butter-plush-64.png', 'butter.webp', 64],
  ['../worldtree-elias/apostles.png', 'shop-portraits.webp', 64],
  ['cast-turns.webp', 'cast-turns.webp', 64],
  ['foe-turns.webp', 'foe-turns.webp', 80],
  ['small-foes.webp', 'small-foes.webp', 80],
  ['field-monster-turns.webp', 'field-monster-turns.webp', 64],
];

// Scale2x rounds a corner only where its two adjacent neighbours agree.
// Crossing lines and isolated one-pixel details keep the original centre color.
function roundCorners(pixels, width, height, cell) {
  const stride = width * 2;
  const out = new Uint32Array(stride * height * 2);
  for (let y = 0; y < height; y++) {
    const above = y % cell === 0 ? 0 : -width;
    const below = (y + 1) % cell === 0 ? 0 : width;
    for (let x = 0; x < width; x++) {
      const i = y * width + x, j = 2 * y * stride + 2 * x;
      const center = pixels[i], top = pixels[i + above], bottom = pixels[i + below];
      const left = x % cell === 0 ? center : pixels[i - 1];
      const right = (x + 1) % cell === 0 ? center : pixels[i + 1];
      const corner = top !== bottom && left !== right;
      out[j] = corner && left === top ? left : center;
      out[j + 1] = corner && top === right ? top : center;
      out[j + stride] = corner && left === bottom ? left : center;
      out[j + stride + 1] = corner && bottom === right ? right : center;
    }
  }
  return out;
}

for (const [filename, target, cell] of sheets) {
  const path = fileURLToPath(new URL(filename, root));
  const [width, height] = execFileSync('identify', ['-format', '%w %h', path], {encoding:'utf8'}).split(' ').map(Number);
  if (width % cell || height % cell) throw new Error('Partial character cel in ' + filename);
  const rgba = execFileSync('convert', [path, '-depth', '8', 'rgba:-'], {maxBuffer: width * height * 4 + 1024});
  const pixels = new Uint32Array(rgba.buffer, rgba.byteOffset, width * height);
  // Equalize invisible RGB before comparing palette neighbours.
  for (let i = 0; i < pixels.length; i++) if (rgba[i * 4 + 3] === 0) pixels[i] = 0;
  const rounded = roundCorners(pixels, width, height, cell);
  // Area sampling records fractional edge coverage, including transparency.
  execFileSync('convert', ['-size', width * 2 + 'x' + height * 2, '-depth', '8', 'rgba:-',
    '-scale', '75%', '+dither', '-posterize', '56', '-define', 'webp:lossless=true', fileURLToPath(new URL(target, output))],
    {input: Buffer.from(rounded.buffer)});
}
