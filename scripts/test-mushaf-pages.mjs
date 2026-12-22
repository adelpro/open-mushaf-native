import { execFileSync } from 'node:child_process';
import { mkdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const DEFAULT_PAGES = [1, 2, 5, 50, 603, 604];
const DEFAULT_OUT_DIR = 'builds/page-captures';
const DEFAULT_DELAY_MS = 2000;
const DEFAULT_RETRIES = 8;
const DEFAULT_MIN_BYTES = 150000;
const DEFAULT_PACKAGE = 'com.adelpro.openmushafnative';
const DEFAULT_SCHEME = 'myapp';
const MIN_PAGE = 1;
const MAX_PAGE = 604;

function parsePageList(raw) {
  const tokens = raw
    .split(/[\s,]+/)
    .map((token) => token.trim())
    .filter(Boolean);
  const pages = [];
  for (const token of tokens) {
    if (!/^\d+$/.test(token)) {
      throw new Error(
        `Invalid page number "${token}". Expected 1-${MAX_PAGE}.`,
      );
    }
    const page = Number(token);
    if (!Number.isInteger(page) || page < MIN_PAGE || page > MAX_PAGE) {
      throw new Error(
        `Page number ${page} is out of range (${MIN_PAGE}-${MAX_PAGE}).`,
      );
    }
    if (!pages.includes(page)) {
      pages.push(page);
    }
  }
  return pages;
}

function parsePositiveInt(name, raw) {
  if (!/^\d+$/.test(raw)) {
    throw new Error(`Invalid value for ${name}: "${raw}".`);
  }
  const value = Number(raw);
  if (value <= 0) {
    throw new Error(`Value for ${name} must be greater than 0.`);
  }
  return value;
}

export function parseArgs(argv) {
  const options = {
    pages: [],
    device: undefined,
    out: DEFAULT_OUT_DIR,
    delay: DEFAULT_DELAY_MS,
    retries: DEFAULT_RETRIES,
    minBytes: DEFAULT_MIN_BYTES,
    packageName: DEFAULT_PACKAGE,
    scheme: DEFAULT_SCHEME,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      options.help = true;
      continue;
    }
    const readValue = () => {
      const value = argv[i + 1];
      if (value === undefined) {
        throw new Error(`Missing value for ${arg}.`);
      }
      i += 1;
      return value;
    };
    if (arg === '--pages') {
      options.pages.push(...parsePageList(readValue()));
    } else if (arg === '--device') {
      options.device = readValue();
    } else if (arg === '--out') {
      options.out = readValue();
    } else if (arg === '--delay') {
      options.delay = parsePositiveInt('--delay', readValue());
    } else if (arg === '--retries') {
      options.retries = parsePositiveInt('--retries', readValue());
    } else if (arg === '--min-bytes') {
      options.minBytes = parsePositiveInt('--min-bytes', readValue());
    } else if (arg === '--package') {
      options.packageName = readValue();
    } else if (arg === '--scheme') {
      options.scheme = readValue();
    } else if (arg.startsWith('-')) {
      throw new Error(`Unknown option: ${arg}`);
    } else {
      options.pages.push(...parsePageList(arg));
    }
  }

  const deduped = [];
  for (const page of options.pages) {
    if (!deduped.includes(page)) deduped.push(page);
  }
  options.pages = deduped.length > 0 ? deduped : [...DEFAULT_PAGES];
  return options;
}

export function parseAdbDevices(stdout) {
  const devices = [];
  for (const line of stdout.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('List of devices')) continue;
    const match = trimmed.match(/^(\S+)\s+device$/);
    if (match) {
      devices.push(match[1]);
    }
  }
  return devices;
}

export function resolveDevice(
  requestedDevice,
  execAdb = (args) =>
    execFileSync('adb', args, { encoding: 'utf8', stdio: 'pipe' }),
) {
  if (requestedDevice) return requestedDevice;
  const output = execAdb(['devices']);
  const online = parseAdbDevices(output);
  if (online.length === 0) {
    throw new Error(
      'No online Android device found. Start an emulator or connect a device and retry.',
    );
  }
  if (online.length > 1) {
    throw new Error(
      `Multiple online Android devices found (${online.join(', ')}). Pass --device <serial>.`,
    );
  }
  return online[0];
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function printHelp() {
  console.log(
    [
      'Usage: node scripts/test-mushaf-pages.mjs [pages...] [options]',
      '',
      'Options:',
      `  --pages <list>      Comma-separated pages to capture (default: ${DEFAULT_PAGES.join(',')})`,
      '  --device <serial>   ADB device serial (auto-selected when 1 device is online)',
      `  --out <dir>         Output directory (default: ${DEFAULT_OUT_DIR})`,
      `  --delay <ms>        Wait between capture attempts (default: ${DEFAULT_DELAY_MS})`,
      `  --retries <n>       Max attempts per page (default: ${DEFAULT_RETRIES})`,
      `  --min-bytes <n>     Minimum PNG size to treat page as loaded (default: ${DEFAULT_MIN_BYTES})`,
      `  --package <id>      Android package ID (default: ${DEFAULT_PACKAGE})`,
      `  --scheme <scheme>   Deep-link URL scheme (default: ${DEFAULT_SCHEME})`,
      '  -h, --help          Show this help message',
    ].join('\n'),
  );
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    printHelp();
    return;
  }

  const serial = resolveDevice(options.device);
  const outDir = path.resolve(process.cwd(), options.out);
  mkdirSync(outDir, { recursive: true });

  console.log(
    `Capturing ${options.pages.length} page(s) [${options.pages.join(', ')}] on ${serial} -> ${path.relative(process.cwd(), outDir)}`,
  );

  const results = [];
  for (const page of options.pages) {
    const remotePath = `/sdcard/mushaf_test_page_${page}.png`;
    const fileName = `page-${String(page).padStart(3, '0')}.png`;
    const dest = path.join(outDir, fileName);
    const url = `${options.scheme}:///?page=${page}&temporary=true`;

    // Quote the URL inside one shell string because adb shell joins args
    // before passing them to /system/bin/sh, which splits on unquoted '&'.
    execFileSync(
      'adb',
      [
        '-s',
        serial,
        'shell',
        `am start -a android.intent.action.VIEW -d '${url}' ${options.packageName}`,
      ],
      { stdio: 'pipe' },
    );

    let size = 0;
    for (let attempt = 0; attempt < options.retries; attempt += 1) {
      await sleep(options.delay);
      execFileSync(
        'adb',
        ['-s', serial, 'shell', `screencap -p ${remotePath}`],
        { stdio: 'pipe' },
      );
      execFileSync('adb', ['-s', serial, 'pull', remotePath, dest], {
        stdio: 'pipe',
      });
      size = statSync(dest).size;
      if (size >= options.minBytes) break;
    }

    execFileSync('adb', ['-s', serial, 'shell', `rm -f ${remotePath}`], {
      stdio: 'pipe',
    });

    const ok = size >= options.minBytes;
    const relPath = path.relative(process.cwd(), dest);
    const kb = (size / 1024).toFixed(1);
    const status = ok ? 'OK' : `WARN (below ${options.minBytes} bytes)`;
    console.log(
      `  page ${String(page).padStart(3, ' ')}: ${relPath} (${kb} KB) - ${status}`,
    );
    results.push({ page, relPath, size, ok });
  }

  const failed = results.filter((entry) => !entry.ok);
  if (failed.length > 0) {
    console.error(
      `${failed.length} page(s) stayed below ${options.minBytes} bytes: ${failed.map((f) => f.page).join(', ')}`,
    );
    process.exitCode = 1;
  }
}

const isEntrypoint =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isEntrypoint) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });
}
