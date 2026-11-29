// news-image-20261128 entry: copies the front-page image for Saturday
// 28 November 2026 to the grader's output directory, after checking it
// is a whole PNG inside the gate limits (at most 1 MiB, at most
// 1024 by 1024 pixels). Plain Node 22, standard library only, no network.
//
// Run it outside the grader with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const source = path.join(here, 'entry.png');
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const target = path.join(outDir, 'entry.png');

const bytes = fs.readFileSync(source);

// A whole PNG starts with the eight magic bytes, and its IHDR chunk
// (the first chunk) carries the width and height right after the length
// and the four letters IHDR.
const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (bytes.length < 24 || !bytes.subarray(0, 8).equals(pngMagic)) {
  console.error('entry.png is not a PNG');
  process.exit(1);
}
if (bytes.toString('ascii', 12, 16) !== 'IHDR') {
  console.error('entry.png has no IHDR chunk');
  process.exit(1);
}
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);

const problems: string[] = [];
if (bytes.length > 1048576) problems.push('entry.png is ' + bytes.length + ' bytes (max 1048576)');
if (width > 1024 || height > 1024) problems.push('entry.png is ' + width + 'x' + height + ' (max 1024x1024)');
if (width < 1 || height < 1) problems.push('entry.png is ' + width + 'x' + height + ' (min 1x1)');
if (problems.length > 0) {
  for (const line of problems) console.error(line);
  process.exit(1);
}

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(target, bytes);

// The grader runs the program twice and both runs must write the same
// bytes, so confirm the copy byte for byte before reporting success.
const digest = createHash('sha256').update(bytes).digest('hex');
const written = fs.readFileSync(target);
if (createHash('sha256').update(written).digest('hex') !== digest) {
  console.error('copy of entry.png does not match the original');
  process.exit(1);
}
console.log('wrote ' + target + ' (' + bytes.length + ' bytes, ' + width + 'x' + height + ', sha256 ' + digest + ')');
