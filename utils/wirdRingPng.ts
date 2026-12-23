import { zlibSync } from 'fflate';

import type { WidgetThemeColors } from '@/utils/widgetSnapshot';
import { RING_GLYPHS } from '@/widgets/ringGlyphs';

export type WirdRingInput = {
  dailyProgress: number;
  monthProgress: number;
  ninetyDayProgress: number;
  palette: Pick<WidgetThemeColors, 'accent' | 'gold' | 'sage' | 'hairline'>;
};

type RGB = [number, number, number];

const BASE64_CHARS =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function decodeBase64(input: string): Uint8Array {
  const clean = input.replace(/[^A-Za-z0-9+/=]/g, '');
  const out = new Uint8Array((clean.length * 3) >> 2);
  let p = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const a = BASE64_CHARS.indexOf(clean[i]);
    const b = BASE64_CHARS.indexOf(clean[i + 1]);
    const c = clean[i + 2] === '=' ? 0 : BASE64_CHARS.indexOf(clean[i + 2]);
    const d = clean[i + 3] === '=' ? 0 : BASE64_CHARS.indexOf(clean[i + 3]);
    const triple = (a << 18) | (b << 12) | (c << 6) | d;
    out[p++] = (triple >> 16) & 255;
    if (clean[i + 2] !== '=') out[p++] = (triple >> 8) & 255;
    if (clean[i + 3] !== '=') out[p++] = triple & 255;
  }
  return out.subarray(0, p);
}

let glyphCache: Record<
  string,
  { w: number; h: number; minY: number; maxY: number; alpha: Uint8Array }
> | null = null;

function getGlyph(char: string) {
  if (!glyphCache) {
    glyphCache = {};
    for (const [key, glyph] of Object.entries(RING_GLYPHS)) {
      const alpha = decodeBase64(glyph.data);
      let minY = glyph.height;
      let maxY = -1;
      for (let y = 0; y < glyph.height; y++) {
        const rowOffset = y * glyph.width;
        for (let x = 0; x < glyph.width; x++) {
          if (alpha[rowOffset + x] > 8) {
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxY < minY) {
        minY = 0;
        maxY = glyph.height - 1;
      }
      glyphCache[key] = {
        w: glyph.width,
        h: glyph.height,
        minY,
        maxY,
        alpha,
      };
    }
  }
  return glyphCache[char];
}

function hexToRgb(hex: string): RGB {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [0, 0, 0];
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function blendPixel(
  buffer: Uint8Array,
  size: number,
  x: number,
  y: number,
  rgb: RGB,
  alpha: number,
) {
  if (alpha <= 0 || x < 0 || y < 0 || x >= size || y >= size) return;
  const idx = (y * size + x) * 4;
  const srcA = clamp01(alpha);
  const dstA = buffer[idx + 3] / 255;
  const outA = srcA + dstA * (1 - srcA);
  if (outA <= 0) return;
  buffer[idx] = Math.round(
    (rgb[0] * srcA + buffer[idx] * dstA * (1 - srcA)) / outA,
  );
  buffer[idx + 1] = Math.round(
    (rgb[1] * srcA + buffer[idx + 1] * dstA * (1 - srcA)) / outA,
  );
  buffer[idx + 2] = Math.round(
    (rgb[2] * srcA + buffer[idx + 2] * dstA * (1 - srcA)) / outA,
  );
  buffer[idx + 3] = Math.round(outA * 255);
}

function drawDisc(
  buffer: Uint8Array,
  size: number,
  cx: number,
  cy: number,
  radius: number,
  rgb: RGB,
) {
  const minX = Math.max(0, Math.floor(cx - radius - 1));
  const maxX = Math.min(size - 1, Math.ceil(cx + radius + 1));
  const minY = Math.max(0, Math.floor(cy - radius - 1));
  const maxY = Math.min(size - 1, Math.ceil(cy + radius + 1));
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const dist = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      const coverage = clamp01(radius + 0.5 - dist);
      if (coverage > 0) blendPixel(buffer, size, x, y, rgb, coverage);
    }
  }
}

function drawArc(
  buffer: Uint8Array,
  size: number,
  cx: number,
  cy: number,
  radius: number,
  strokeWidth: number,
  progress: number,
  color: RGB,
  trackColor: RGB,
) {
  const half = strokeWidth / 2;
  const p = clamp01(progress);
  const sweep = p * Math.PI * 2;
  const startX = cx;
  const startY = cy - radius;
  const endX = cx + Math.sin(sweep) * radius;
  const endY = cy - Math.cos(sweep) * radius;

  const minX = Math.max(0, Math.floor(cx - radius - half - 1));
  const maxX = Math.min(size - 1, Math.ceil(cx + radius + half + 1));
  const minY = Math.max(0, Math.floor(cy - radius - half - 1));
  const maxY = Math.min(size - 1, Math.ceil(cy + radius + half + 1));

  for (let y = minY; y <= maxY; y++) {
    const dy = y + 0.5 - cy;
    for (let x = minX; x <= maxX; x++) {
      const dx = x + 0.5 - cx;
      const dist = Math.hypot(dx, dy);
      const radial = Math.abs(dist - radius);
      const trackCov = clamp01(half + 0.5 - radial);
      if (trackCov <= 0) continue;
      blendPixel(buffer, size, x, y, trackColor, trackCov);
      if (p <= 0) continue;

      let arcCov = 0;
      if (p >= 0.9999) {
        arcCov = trackCov;
      } else {
        let angle = Math.atan2(dx, -dy);
        if (angle < 0) angle += Math.PI * 2;
        if (angle <= sweep) {
          arcCov = trackCov;
        } else {
          const capDistance = Math.min(
            Math.hypot(x + 0.5 - startX, y + 0.5 - startY),
            Math.hypot(x + 0.5 - endX, y + 0.5 - endY),
          );
          arcCov = clamp01(half + 0.5 - capDistance);
        }
      }
      if (arcCov > 0) blendPixel(buffer, size, x, y, color, arcCov);
    }
  }
}

function drawCenteredText(
  buffer: Uint8Array,
  size: number,
  cx: number,
  cy: number,
  label: string,
  rgb: RGB,
  maxWidth = 94,
  maxHeight = 48,
  maxScale = 1.5,
) {
  const glyphs = [...label]
    .map((char) => ({ char, glyph: getGlyph(char) }))
    .filter((item) => item.glyph);
  if (glyphs.length === 0) return;

  const spacing = 1;
  let totalWidth = 0;
  let minInkY = Number.POSITIVE_INFINITY;
  let maxInkY = Number.NEGATIVE_INFINITY;
  for (const item of glyphs) {
    totalWidth += item.glyph.w + spacing;
    if (item.glyph.minY < minInkY) minInkY = item.glyph.minY;
    if (item.glyph.maxY > maxInkY) maxInkY = item.glyph.maxY;
  }
  totalWidth -= spacing;
  const baseHeight = glyphs[0].glyph.h;
  const scale = Math.min(
    maxScale,
    maxWidth / totalWidth,
    maxHeight / baseHeight,
  );
  const width = totalWidth * scale;
  const inkCenterY =
    Number.isFinite(minInkY) && Number.isFinite(maxInkY)
      ? (minInkY + maxInkY + 1) / 2
      : baseHeight / 2;
  const startX = cx - width / 2;
  const topY = cy - inkCenterY * scale;

  let cursor = 0;
  for (const { glyph } of glyphs) {
    const gx0 = startX + cursor * scale;
    const gw = glyph.w * scale;
    const gh = glyph.h * scale;
    const minX = Math.max(0, Math.floor(gx0));
    const maxX = Math.min(size - 1, Math.ceil(gx0 + gw));
    const minY = Math.max(0, Math.floor(topY));
    const maxY = Math.min(size - 1, Math.ceil(topY + gh));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const sx = Math.min(
          glyph.w - 1,
          Math.max(0, Math.floor((x + 0.5 - gx0) / scale)),
        );
        const sy = Math.min(
          glyph.h - 1,
          Math.max(0, Math.floor((y + 0.5 - topY) / scale)),
        );
        const a = glyph.alpha[sy * glyph.w + sx] / 255;
        if (a > 0) blendPixel(buffer, size, x, y, rgb, a);
      }
    }
    cursor += glyph.w + spacing;
  }
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function u32(value: number): Uint8Array {
  return new Uint8Array([
    (value >>> 24) & 255,
    (value >>> 16) & 255,
    (value >>> 8) & 255,
    value & 255,
  ]);
}

function pngChunk(type: string, data: Uint8Array): Uint8Array {
  const typeBytes = new TextEncoder().encode(type);
  const body = new Uint8Array(typeBytes.length + data.length);
  body.set(typeBytes, 0);
  body.set(data, typeBytes.length);
  const crc = crc32(body);
  const out = new Uint8Array(4 + body.length + 4);
  out.set(u32(data.length), 0);
  out.set(body, 4);
  out.set(u32(crc), 4 + body.length);
  return out;
}

function encodeRgbaPng(buffer: Uint8Array, size: number): Uint8Array {
  const ihdr = new Uint8Array(13);
  ihdr.set(u32(size), 0);
  ihdr.set(u32(size), 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = size * 4 + 1;
  const raw = new Uint8Array(stride * size);
  for (let y = 0; y < size; y++) {
    raw[y * stride] = 0;
    raw.set(buffer.subarray(y * size * 4, (y + 1) * size * 4), y * stride + 1);
  }
  const idat = zlibSync(raw, { level: 1 });

  const signature = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const chunks = [
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', new Uint8Array(0)),
  ];
  const total = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const png = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    png.set(chunk, offset);
    offset += chunk.length;
  }
  return png;
}

export type RingPngOptions = {
  size?: number;
  /** 0..100 */
  progress: number;
  /** Ring radius in the 96-unit design grid. */
  radius?: number;
  /** Ring stroke in the 96-unit design grid. */
  stroke?: number;
  trackColor: string;
  arcColor: string;
  /** Optional filled centre disc, radius in the 96-unit design grid. */
  disc?: { color: string; radius: number };
  text?: string;
  textColor?: string;
  maxTextWidth?: number;
  maxTextHeight?: number;
  maxTextScale?: number;
};

/**
 * Renders a transparent PNG progress ring with optional centre disc and
 * baked-in digits (Western) using the shared ring glyph masks.
 */
export function renderRingPng(options: RingPngOptions): Uint8Array {
  const size = options.size ?? 256;
  const buffer = new Uint8Array(size * size * 4);
  const scale = size / 96;
  const cx = size / 2;
  const cy = size / 2;
  const progress = Number.isFinite(options.progress)
    ? Math.max(0, Math.min(100, options.progress))
    : 0;
  if (options.disc) {
    drawDisc(
      buffer,
      size,
      cx,
      cy,
      options.disc.radius * scale,
      hexToRgb(options.disc.color),
    );
  }
  drawArc(
    buffer,
    size,
    cx,
    cy,
    (options.radius ?? 40) * scale,
    (options.stroke ?? 8) * scale,
    progress / 100,
    hexToRgb(options.arcColor),
    hexToRgb(options.trackColor),
  );
  if (options.text) {
    drawCenteredText(
      buffer,
      size,
      cx,
      cy,
      options.text,
      hexToRgb(options.textColor ?? options.arcColor),
      options.maxTextWidth ?? 58,
      options.maxTextHeight ?? 38,
      options.maxTextScale ?? 1.5,
    );
  }
  return encodeRgbaPng(buffer, size);
}

export function renderWirdRingPng(
  input: WirdRingInput,
  size = 256,
): Uint8Array {
  const safeDaily = Number.isFinite(input.dailyProgress)
    ? Math.max(0, Math.min(100, Math.round(input.dailyProgress)))
    : 0;

  // One hero ring for today's wird; month and ninety-day progress are shown
  // as quiet capsule bars next to the ring on the widget itself.
  return renderRingPng({
    size,
    progress: safeDaily,
    radius: 40,
    stroke: 8,
    trackColor: input.palette.hairline,
    arcColor: input.palette.accent,
    text: safeDaily + '%',
    textColor: input.palette.accent,
    maxTextWidth: 58,
    maxTextHeight: 38,
  });
}
