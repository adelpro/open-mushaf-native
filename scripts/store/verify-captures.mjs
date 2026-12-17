import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
let mappings = 0;
const missing = [];

for (const name of ['shots.json', 'shots-b.json']) {
  const manifest = JSON.parse(
    fs.readFileSync(path.join(scriptDir, name), 'utf8'),
  );
  for (const slide of manifest.slides) {
    for (const [family, rel] of Object.entries(slide.captures)) {
      mappings += 1;
      if (!fs.existsSync(path.resolve(scriptDir, rel))) {
        missing.push(family + ': ' + rel);
      }
    }
  }
}

if (missing.length) {
  console.error('Missing store captures:\n' + missing.join('\n'));
  process.exit(1);
}

console.log('All raw captures are present (' + mappings + ' mappings).');
