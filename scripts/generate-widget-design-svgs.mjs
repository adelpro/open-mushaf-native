import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const outDir = path.join(root, 'design', 'widgets');
fs.mkdirSync(outDir, { recursive: true });

const ARABIC_FONT = "'Tajawal', 'Noto Naskh Arabic', 'Segoe UI', sans-serif";
const LATIN_FONT = "'Tajawal', 'Segoe UI', sans-serif";

const palette = {
  bg: '#F9F6EF',
  emerald: '#1E5243',
  sage: '#62A49B',
  text: '#2E2B26',
  muted: '#726D60',
  gold: '#B59B63',
  goldText: '#8C7350',
  track: '#E9E3D6',
  hairline: '#E5DFD2',
};

function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function extractPath(name, weight = 'regular') {
  const src = fs.readFileSync(
    path.join(
      root,
      'node_modules',
      'phosphor-react-native',
      'src',
      'defs',
      name + '.tsx',
    ),
    'utf8',
  );
  const i = src.indexOf("'" + weight + "'");
  if (i < 0) throw new Error('missing weight ' + name + ' ' + weight);
  const keys = ['thin', 'light', 'regular', 'bold', 'fill', 'duotone'];
  let end = src.length;
  for (const k of keys) {
    const idx = src.indexOf("'" + k + "'", i + 1);
    if (idx !== -1 && idx < end) end = idx;
  }
  const seg = src.slice(i, end);
  const ds = [...seg.matchAll(/d="([^"]+)"/g)].map((m) => m[1]);
  if (ds.length === 0) throw new Error('no path for ' + name);
  return ds[0];
}

const ICON_PATHS = {
  bookBookmark: extractPath('BookBookmark', 'regular'),
  drop: extractPath('Drop', 'regular'),
  arrowLeft: extractPath('ArrowLeft', 'regular'),
};

const DATA_APP_ICON =
  'data:image/png;base64,' +
  fs
    .readFileSync(path.join(root, 'assets', 'images', 'icon.png'))
    .toString('base64');
// Page 57 is in Surah 3 (Aal-Imran) — glyph must match the text label.
const DATA_SURAH_3 =
  'data:image/png;base64,' +
  fs
    .readFileSync(
      path.join(root, 'assets', 'widgets', 'surahs', 'surah-003-light.png'),
    )
    .toString('base64');

function icon(name, x, y, size, fill = palette.gold) {
  const scale = size / 256;
  return `<g transform="translate(${x} ${y}) scale(${scale})"><path d="${ICON_PATHS[name]}" fill="${fill}"/></g>`;
}
function appIcon(x, y, size) {
  return `<image href="${DATA_APP_ICON}" x="${x}" y="${y}" width="${size}" height="${size}" preserveAspectRatio="xMidYMid meet"/>`;
}
function surahGlyph(x, y, w, h) {
  return `<image href="${DATA_SURAH_3}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`;
}
function text(content, opts) {
  const {
    x,
    y,
    size = 12,
    weight = 500,
    fill = palette.text,
    anchor = 'start',
    rtl = true,
    family = ARABIC_FONT,
    spacing,
  } = opts;
  const dir = rtl ? 'rtl' : 'ltr';
  const ls = spacing != null ? ` letter-spacing="${spacing}"` : '';
  return `<text x="${x}" y="${y}" font-family="${family}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" direction="${dir}"${ls}>${esc(content)}</text>`;
}
function cardShell(w, h, rx, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w * 2}" height="${h * 2}" viewBox="0 0 ${w} ${h}" fill="none">
  <rect width="${w}" height="${h}" rx="${rx}" fill="${palette.bg}"/>
${body}
</svg>
`;
}

// ---------- Continue Reading (2x2, 170x170) ----------
const continueSvg = cardShell(
  170,
  170,
  26,
  [
    appIcon(136, 12, 20),
    text('المصحف المفتوح', {
      x: 129,
      y: 26.5,
      size: 10.5,
      weight: 600,
      fill: palette.emerald,
    }),
    surahGlyph(88, 43, 68, 35),
    text('57', {
      x: 156,
      y: 120,
      size: 49,
      weight: 700,
      fill: palette.emerald,
      anchor: 'end',
      rtl: false,
      family: LATIN_FONT,
      spacing: -1.5,
    }),
    text('سورة آل عمران', {
      x: 156,
      y: 139,
      size: 11.5,
      weight: 600,
      fill: palette.text,
    }),
    `<line x1="14" y1="145" x2="156" y2="145" stroke="${palette.hairline}" stroke-width="1"/>`,
    icon('arrowLeft', 77, 147, 13, palette.gold),
    text('متابعة القراءة', {
      x: 156,
      y: 158,
      size: 9.5,
      weight: 600,
      fill: palette.goldText,
    }),
  ].join('\n'),
);

// ---------- Reading Position (4x2, 360x170) ----------
const readingSvg = cardShell(
  360,
  170,
  28,
  [
    text('موضع القراءة', {
      x: 317,
      y: 26.5,
      size: 12,
      weight: 600,
      fill: palette.emerald,
    }),
    icon('bookBookmark', 324, 10.5, 18, palette.gold),

    text('57', {
      x: 18,
      y: 124,
      size: 53,
      weight: 700,
      fill: palette.emerald,
      anchor: 'start',
      rtl: false,
      family: LATIN_FONT,
      spacing: -1.5,
    }),

    surahGlyph(256, 38, 86, 44),
    text('سورة آل عمران', {
      x: 342,
      y: 109,
      size: 19,
      weight: 700,
      fill: palette.emerald,
    }),
    text('الحزب 5  ·  الجزء 3', {
      x: 342,
      y: 131,
      size: 11.5,
      weight: 500,
      fill: palette.muted,
    }),
  ].join('\n'),
);

// ---------- Daily Wird (4x2) with 3 concentric rings: day / month / 90 days ----------
const CX = 297,
  CY = 102;
const RINGS = [
  {
    label: 'اليوم',
    value: '50٪',
    pct: 0.5,
    r: 42,
    stroke: 5.5,
    color: palette.emerald,
    y: 82,
  },
  {
    label: 'الشهر',
    value: '37٪',
    pct: 0.37,
    r: 33,
    stroke: 4.5,
    color: palette.gold,
    y: 112,
  },
  {
    label: '90 يوم',
    value: '62٪',
    pct: 0.62,
    r: 24,
    stroke: 4.5,
    color: palette.sage,
    y: 142,
  },
];
const ringSvg = RINGS.flatMap((ring) => {
  const circ = 2 * Math.PI * ring.r;
  const dash = circ * ring.pct;
  return [
    `<circle cx="${CX}" cy="${CY}" r="${ring.r}" stroke="${palette.track}" stroke-width="${ring.stroke}"/>`,
    `<circle cx="${CX}" cy="${CY}" r="${ring.r}" stroke="${ring.color}" stroke-width="${ring.stroke}" stroke-linecap="round" stroke-dasharray="${dash.toFixed(2)} ${circ.toFixed(2)}" transform="rotate(-90 ${CX} ${CY})"/>`,
  ];
}).join('\n');

const legendSvg = RINGS.map((ring) => {
  const dotY = ring.y - 4.2;
  return [
    // value column (left edge of the legend block)
    text(ring.value, {
      x: 18,
      y: ring.y,
      size: 15,
      weight: 700,
      fill: ring.color,
      anchor: 'start',
      rtl: false,
      family: LATIN_FONT,
    }),
    // colored dot + label on the right side of the legend block
    `<circle cx="180" cy="${dotY}" r="3.6" fill="${ring.color}"/>`,
    text(ring.label, {
      x: 169,
      y: ring.y,
      size: 12.5,
      weight: 600,
      fill: palette.text,
    }),
  ].join('\n');
}).join('\n');

const dailySvg = cardShell(
  360,
  170,
  28,
  [
    text('الورد اليومي', {
      x: 317,
      y: 26.5,
      size: 12,
      weight: 600,
      fill: palette.emerald,
    }),
    icon('drop', 324, 10.5, 18, palette.gold),

    ringSvg,
    text('50٪', {
      x: CX,
      y: CY + 5.5,
      size: 15.5,
      weight: 700,
      fill: palette.emerald,
      anchor: 'middle',
    }),

    legendSvg,
  ].join('\n'),
);

fs.writeFileSync(path.join(outDir, 'continue-reading.svg'), continueSvg);
fs.writeFileSync(path.join(outDir, 'reading-position.svg'), readingSvg);
fs.writeFileSync(path.join(outDir, 'daily-wird.svg'), dailySvg);
for (const stale of ['khatm.svg', 'khatm.png']) {
  const p = path.join(outDir, stale);
  if (fs.existsSync(p)) fs.rmSync(p);
}

// ---------- Overview (3 widgets on dark backdrop) ----------
function place(svg, x, y, w, h) {
  const inner = svg
    .replace(/^[\s\S]*?<svg[^>]*>/, '')
    .replace(/<\/svg>\s*$/, '');
  return `<g transform="translate(${x} ${y})">${inner}</g>`;
}
const W = 620,
  H = 452;
const padX = 35,
  padY = 36,
  gap = 20;
const overviewSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="${W}" y2="${H}" gradientUnits="userSpaceOnUse">
      <stop stop-color="#0E1514"/>
      <stop offset="1" stop-color="#1B2421"/>
    </linearGradient>
    <filter id="shadow" x="-10%" y="-10%" width="120%" height="130%">
      <feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#000" flood-opacity="0.35"/>
    </filter>
  </defs>
  <rect width="${W}" height="${H}" rx="34" fill="url(#wall)"/>
  <g filter="url(#shadow)">
    ${place(continueSvg, padX, padY, 170, 170)}
    ${place(readingSvg, padX + 170 + gap, padY, 360, 170)}
    ${place(dailySvg, padX + 170 + gap, padY + 170 + gap, 360, 170)}
  </g>
  <text x="${padX}" y="${H - 28}" font-family="${LATIN_FONT}" font-size="11.5" font-weight="600" fill="#8FA39C" letter-spacing="0.4">OPEN MUSHAF · WIDGET FAMILY — LIGHT · RTL · IVORY &amp; EMERALD</text>
</svg>`;
fs.writeFileSync(path.join(outDir, 'overview.svg'), overviewSvg);
console.log('Wrote 3 widget SVGs + overview (removed Khatm)');
