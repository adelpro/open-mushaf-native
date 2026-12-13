import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const TAFSEER_KEYS = [
  'baghawy',
  'earab',
  'katheer',
  'maany',
  'muyassar',
  'nozool-wahidy',
  'qortoby',
  'saady',
  'tabary',
  'tanweer',
  'waseet',
];

const SOURCE_GIT_REF = process.env.TAFSEER_SOURCE_REF || 'v4.0.0';
const outDir = path.resolve(process.cwd(), 'cdn', 'tafaseer');
fs.mkdirSync(outDir, { recursive: true });

for (const key of TAFSEER_KEYS) {
  const localJsonPath = path.resolve(
    process.cwd(),
    'assets',
    'tafaseer',
    `${key}.json`,
  );
  const rawBuffer = fs.existsSync(localJsonPath)
    ? fs.readFileSync(localJsonPath)
    : execFileSync(
        'git',
        ['show', `${SOURCE_GIT_REF}:assets/tafaseer/${key}.json`],
        {
          maxBuffer: 64 * 1024 * 1024,
        },
      );

  const gz = zlib.gzipSync(rawBuffer, { level: 9 });
  const destPath = path.join(outDir, `${key}.json.gz`);
  fs.writeFileSync(destPath, gz);

  const rawMb = (rawBuffer.length / (1024 * 1024)).toFixed(2);
  const gzMb = (gz.length / (1024 * 1024)).toFixed(2);
  const ratio = ((1 - gz.length / rawBuffer.length) * 100).toFixed(1);
  console.log(
    `${key}.json -> ${key}.json.gz: ${rawMb} MB -> ${gzMb} MB (-${ratio}%)`,
  );
}
