import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ASSETS_TO_COMPRESS = [
  'assets/quran-metadata/shared/quran.json',
  'assets/search/quran-morphology.json',
  'assets/search/word-map.json',
];

for (const relativePath of ASSETS_TO_COMPRESS) {
  const srcPath = path.resolve(process.cwd(), relativePath);
  const destPath = `${srcPath}.gz`;

  if (!fs.existsSync(srcPath)) {
    console.log(`Skipping missing ${relativePath}`);
    continue;
  }

  const raw = fs.readFileSync(srcPath);
  const gz = zlib.gzipSync(raw, { level: 9 });
  fs.writeFileSync(destPath, gz);

  const ratio = ((1 - gz.length / raw.length) * 100).toFixed(1);
  console.log(
    `${relativePath} -> ${path.basename(destPath)}: ${(raw.length / 1024).toFixed(1)} KB -> ${(gz.length / 1024).toFixed(1)} KB (-${ratio}%)`,
  );
}
