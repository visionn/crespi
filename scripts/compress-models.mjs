import fs from 'node:fs/promises';
import path from 'node:path';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import {
  dedup,
  flatten,
  join,
  meshopt,
  prune,
  textureCompress,
  weld,
} from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';

const MODELS = [
  'centro',
  'fabbrica',
  'cimitero',
  'case',
  'chiesa',
  'casaMedico',
];

const INPUT_DIR = path.resolve('src/assets/3d');
const OUTPUT_DIR = path.resolve('public/models');

async function main() {
  await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready]);
  await fs.mkdir(OUTPUT_DIR, { recursive: true });

  const io = new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({
      'meshopt.decoder': MeshoptDecoder,
      'meshopt.encoder': MeshoptEncoder,
    });

  let totalIn = 0;
  let totalOut = 0;

  for (const name of MODELS) {
    const inputPath = path.join(INPUT_DIR, `${name}.gltf`);
    const outputPath = path.join(OUTPUT_DIR, `${name}.glb`);

    const inStat = await fs.stat(inputPath);
    const doc = await io.read(inputPath);

    await doc.transform(
      dedup(),
      weld(),
      flatten(),
      join(),
      prune(),
      textureCompress({
        encoder: sharp,
        targetFormat: 'webp',
        resize: [1024, 1024],
      }),
      meshopt({
        encoder: MeshoptEncoder,
        level: 'medium',
      }),
    );

    await io.write(outputPath, doc);
    const outStat = await fs.stat(outputPath);

    totalIn += inStat.size;
    totalOut += outStat.size;

    const ratio = ((1 - outStat.size / inStat.size) * 100).toFixed(1);
    console.log(
      `${name}: ${(inStat.size / 1024 / 1024).toFixed(2)} MB -> ${(outStat.size / 1024).toFixed(1)} KB (${ratio}% smaller)`,
    );
  }

  const totalRatio = ((1 - totalOut / totalIn) * 100).toFixed(1);
  console.log(
    `Total: ${(totalIn / 1024 / 1024).toFixed(2)} MB -> ${(totalOut / 1024 / 1024).toFixed(2)} MB (${totalRatio}% smaller)`,
  );
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
