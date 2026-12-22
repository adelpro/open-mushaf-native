import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scriptDir, '..', '..');

function run(args) {
  const res = spawnSync('capture-flow', args, {
    cwd: root,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (res.error) {
    if (res.error.code === 'ENOENT') {
      console.error(
        'capture-flow CLI not found on PATH. Install it globally with: npm install -g capture-flow',
      );
    } else {
      console.error(res.error);
    }
    process.exit(1);
  }
  if (res.status !== 0) process.exit(res.status ?? 1);
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'open-mushaf-store-'));
const first = path.join(tmp, 'first');
const second = path.join(tmp, 'second');

try {
  // Noor has 5 layouts, but its "pair" layout needs two captures. We render
  // slides 1-4 and 5-8 against the same 4 single-phone layouts in two builds,
  // merge the second build into the first shifted by 4 slide numbers, then
  // copy the verified RGB PNGs into store/.
  run([
    'build',
    '--manifest',
    path.join('scripts', 'store', 'shots.json'),
    '--out',
    first,
  ]);
  run([
    'build',
    '--manifest',
    path.join('scripts', 'store', 'shots-b.json'),
    '--out',
    second,
  ]);

  const firstReport = JSON.parse(
    fs.readFileSync(path.join(first, 'capture-flow-report.json'), 'utf8'),
  );
  const secondReport = JSON.parse(
    fs.readFileSync(path.join(second, 'capture-flow-report.json'), 'utf8'),
  );
  for (const file of secondReport.files) {
    const match = file.path.match(/^(.*\/)(\d+)\.png$/);
    if (!match) throw new Error('Unexpected file path: ' + file.path);
    const nextRel =
      match[1] + String(Number(match[2]) + 4).padStart(2, '0') + '.png';
    fs.mkdirSync(path.dirname(path.join(first, nextRel)), { recursive: true });
    fs.copyFileSync(path.join(second, file.path), path.join(first, nextRel));
    firstReport.files.push({ ...file, path: nextRel, slide: file.slide + 4 });
  }
  firstReport.files.sort((a, b) => a.path.localeCompare(b.path));
  fs.writeFileSync(
    path.join(first, 'capture-flow-report.json'),
    JSON.stringify(firstReport, null, 2) + '\n',
  );

  run(['verify', '--dir', first]);

  for (const [from, to] of [
    ['App Store', 'app-store'],
    ['Google Play', 'google-play'],
  ]) {
    const dest = path.join(root, 'store', to);
    fs.rmSync(dest, { recursive: true, force: true });
    fs.cpSync(path.join(first, from), dest, { recursive: true });
  }
  console.log(
    'Wrote ' +
      firstReport.files.length +
      ' store images into store/app-store and store/google-play.',
  );
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
