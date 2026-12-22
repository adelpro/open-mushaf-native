import { execFileSync } from 'node:child_process';
import { mkdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const DEFAULT_PAGES = [1, 2, 5, 50, 603, 604];
const VALID_BOOK_VIEWS = ['single', 'double', 'tafseer'];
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

function parseBooleanFlag(name, raw) {
  if (raw === 'true') return true;
  if (raw === 'false') return false;
  throw new Error(
    `Invalid value for ${name}: "${raw}". Expected true or false.`,
  );
}

export function buildDeepLinkUrl(
  scheme,
  page,
  { bookView, ahkamPanel, audioPlayer } = {},
) {
  const params = [`page=${page}`, 'temporary=true'];
  if (bookView) params.push(`bookView=${bookView}`);
  if (typeof ahkamPanel === 'boolean') params.push(`ahkamPanel=${ahkamPanel}`);
  if (typeof audioPlayer === 'boolean') {
    params.push(`audioPlayer=${audioPlayer}`);
  }
  return `${scheme}:///?${params.join('&')}`;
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
    bookView: undefined,
    ahkamPanel: undefined,
    audioPlayer: undefined,
    foldable: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      options.help = true;
      continue;
    }
    if (arg === '--foldable') {
      options.foldable = true;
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
    } else if (arg === '--book-view') {
      const value = readValue();
      if (!VALID_BOOK_VIEWS.includes(value)) {
        throw new Error(
          `Invalid value for --book-view: "${value}". Expected ${VALID_BOOK_VIEWS.join('|')}.`,
        );
      }
      options.bookView = value;
    } else if (arg === '--ahkam-panel') {
      options.ahkamPanel = parseBooleanFlag('--ahkam-panel', readValue());
    } else if (arg === '--audio-player') {
      options.audioPlayer = parseBooleanFlag('--audio-player', readValue());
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
      '  --package <id>      Android package ID (default: ${DEFAULT_PACKAGE})',
      `  --scheme <scheme>   Deep-link URL scheme (default: ${DEFAULT_SCHEME})`,
      '  --book-view <mode>  Override book view mode (single|double|tafseer)',
      '  --ahkam-panel <b>   Show or hide the Ahkam bottom bar (true|false)',
      '  --audio-player <b>  Show or hide the Audio mini player (true|false)',
      '  --foldable          Also capture unfolded landscape book & tafseer views',
      '  -h, --help          Show this help message',
    ].join('\n'),
  );
}

function adb(serial, args) {
  return execFileSync('adb', ['-s', serial, ...args], {
    encoding: 'utf8',
    stdio: 'pipe',
  });
}

async function captureShot({
  serial,
  outDir,
  fileName,
  page,
  options,
  label,
  urlParams,
}) {
  const remotePath = `/sdcard/mushaf_test_${fileName}`;
  const dest = path.join(outDir, fileName);
  const url = buildDeepLinkUrl(options.scheme, page, urlParams);

  // Quote the URL inside one shell string because adb shell joins args
  // before passing them to /system/bin/sh, which splits on unquoted '&'.
  adb(serial, [
    'shell',
    `am start -a android.intent.action.VIEW -d '${url}' ${options.packageName}`,
  ]);

  let size = 0;
  for (let attempt = 0; attempt < options.retries; attempt += 1) {
    await sleep(options.delay);
    adb(serial, ['shell', `screencap -p ${remotePath}`]);
    adb(serial, ['pull', remotePath, dest]);
    size = statSync(dest).size;
    if (size >= options.minBytes) break;
  }

  adb(serial, ['shell', `rm -f ${remotePath}`]);

  const ok = size >= options.minBytes;
  const relPath = path.relative(process.cwd(), dest);
  const kb = (size / 1024).toFixed(1);
  const status = ok ? 'OK' : `WARN (below ${options.minBytes} bytes)`;
  console.log(`  ${label}: ${relPath} (${kb} KB) - ${status}`);
  return { label, page, relPath, size, ok };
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
    const fileName = `page-${String(page).padStart(3, '0')}.png`;
    results.push(
      await captureShot({
        serial,
        outDir,
        fileName,
        page,
        options,
        label: `page ${String(page).padStart(3, ' ')}`,
        urlParams: {
          bookView: options.bookView,
          ahkamPanel: options.ahkamPanel,
          audioPlayer: options.audioPlayer,
        },
      }),
    );
  }

  if (options.foldable) {
    console.log(
      'Switching Resizable emulator to unfolded landscape for foldable book & tafseer captures...',
    );
    try {
      adb(serial, ['emu', 'resize-display', '1']);
      adb(serial, ['emu', 'unfold']);
      adb(serial, ['emu', 'posture', '3']);
      adb(serial, ['shell', 'settings put system accelerometer_rotation 0']);
      adb(serial, ['shell', 'settings put system user_rotation 1']);
      await sleep(Math.max(options.delay, 3000));

      const foldableCases = [
        {
          page: 2,
          fileName: 'foldable-double-page-002.png',
          label: 'foldable double p2',
          urlParams: {
            bookView: 'double',
            ahkamPanel: false,
            audioPlayer: false,
          },
        },
        {
          page: 50,
          fileName: 'foldable-double-page-050.png',
          label: 'foldable double p50',
          urlParams: {
            bookView: 'double',
            ahkamPanel: false,
            audioPlayer: false,
          },
        },
        {
          page: 603,
          fileName: 'foldable-double-page-603.png',
          label: 'foldable double p603',
          urlParams: {
            bookView: 'double',
            ahkamPanel: false,
            audioPlayer: false,
          },
        },
        {
          page: 2,
          fileName: 'foldable-tafseer-page-002.png',
          label: 'foldable tafseer p2',
          urlParams: {
            bookView: 'tafseer',
            ahkamPanel: false,
            audioPlayer: false,
          },
        },
        {
          page: 50,
          fileName: 'foldable-tafseer-page-050.png',
          label: 'foldable tafseer p50',
          urlParams: {
            bookView: 'tafseer',
            ahkamPanel: false,
            audioPlayer: false,
          },
        },
        {
          page: 2,
          fileName: 'foldable-double-ahkam-page-002.png',
          label: 'foldable double + ahkam p2',
          urlParams: {
            bookView: 'double',
            ahkamPanel: true,
            audioPlayer: false,
          },
        },
        {
          page: 2,
          fileName: 'foldable-tafseer-ahkam-audio-page-002.png',
          label: 'foldable tafseer + ahkam + audio p2',
          urlParams: {
            bookView: 'tafseer',
            ahkamPanel: true,
            audioPlayer: true,
          },
        },
      ];

      for (const testCase of foldableCases) {
        results.push(
          await captureShot({
            serial,
            outDir,
            options,
            ...testCase,
          }),
        );
      }
    } finally {
      try {
        adb(serial, ['shell', 'settings put system user_rotation 0']);
      } catch {
        // Ignore teardown rotation errors if device disconnected.
      }
    }
  }

  const failed = results.filter((entry) => !entry.ok);
  if (failed.length > 0) {
    console.error(
      `${failed.length} capture(s) stayed below ${options.minBytes} bytes: ${failed.map((f) => f.label).join(', ')}`,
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
