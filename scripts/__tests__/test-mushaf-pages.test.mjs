import { describe, expect, it } from 'vitest';

import {
  buildDeepLinkUrl,
  DEFAULT_PAGES,
  parseAdbDevices,
  parseArgs,
  resolveDevice,
} from '../test-mushaf-pages.mjs';

describe('test-mushaf-pages', () => {
  it('uses sensible defaults when no arguments are passed', () => {
    const parsed = parseArgs([]);
    expect(parsed.pages).toEqual(DEFAULT_PAGES);
    expect(parsed.out).toBe('builds/page-captures');
    expect(parsed.delay).toBe(2000);
    expect(parsed.retries).toBe(8);
    expect(parsed.minBytes).toBe(150000);
    expect(parsed.packageName).toBe('com.adelpro.openmushafnative');
    expect(parsed.scheme).toBe('myapp');
    expect(parsed.foldable).toBe(false);
    expect(parsed.bookView).toBeUndefined();
    expect(parsed.ahkamPanel).toBeUndefined();
    expect(parsed.audioPlayer).toBeUndefined();
    expect(parsed.help).toBe(false);
  });

  it('parses foldable, book-view, ahkam-panel, and audio-player flags', () => {
    const parsed = parseArgs([
      '--foldable',
      '--book-view',
      'tafseer',
      '--ahkam-panel',
      'true',
      '--audio-player',
      'false',
    ]);
    expect(parsed.foldable).toBe(true);
    expect(parsed.bookView).toBe('tafseer');
    expect(parsed.ahkamPanel).toBe(true);
    expect(parsed.audioPlayer).toBe(false);

    expect(() => parseArgs(['--book-view', 'invalid'])).toThrow(/--book-view/);
    expect(() => parseArgs(['--ahkam-panel', 'yes'])).toThrow(/--ahkam-panel/);
    expect(() => parseArgs(['--audio-player', '1'])).toThrow(/--audio-player/);
  });

  it('builds deep-link URLs with optional mode parameters', () => {
    expect(buildDeepLinkUrl('myapp', 2)).toBe(
      'myapp:///?page=2&temporary=true',
    );
    expect(
      buildDeepLinkUrl('myapp', 50, {
        bookView: 'tafseer',
        ahkamPanel: true,
        audioPlayer: false,
      }),
    ).toBe(
      'myapp:///?page=50&temporary=true&bookView=tafseer&ahkamPanel=true&audioPlayer=false',
    );
  });

  it('parses --pages, positional pages, and deduplicates in order', () => {
    expect(parseArgs(['--pages', '50,1,50,603']).pages).toEqual([50, 1, 603]);
    expect(parseArgs(['2', '5', '2', '604']).pages).toEqual([2, 5, 604]);
  });

  it('parses device, out, delay, retries, and min-bytes options', () => {
    const parsed = parseArgs([
      '--device',
      'emulator-5554',
      '--out',
      'tmp/shots',
      '--delay',
      '1500',
      '--retries',
      '5',
      '--min-bytes',
      '200000',
    ]);
    expect(parsed.device).toBe('emulator-5554');
    expect(parsed.out).toBe('tmp/shots');
    expect(parsed.delay).toBe(1500);
    expect(parsed.retries).toBe(5);
    expect(parsed.minBytes).toBe(200000);
  });

  it('rejects out-of-range or non-numeric page numbers', () => {
    expect(() => parseArgs(['--pages', '0'])).toThrow(/out of range/);
    expect(() => parseArgs(['--pages', '605'])).toThrow(/out of range/);
    expect(() => parseArgs(['abc'])).toThrow(/Invalid page number/);
  });

  it('parses online adb devices only', () => {
    const stdout = [
      'List of devices attached',
      'emulator-5554\tdevice',
      'emulator-5556\toffline',
      '123456\tunauthorized',
      'RF8M1234\tdevice',
      '',
    ].join('\n');
    expect(parseAdbDevices(stdout)).toEqual(['emulator-5554', 'RF8M1234']);
  });

  it('resolves device serial automatically or throws clearly', () => {
    expect(resolveDevice('explicit-1')).toBe('explicit-1');
    expect(
      resolveDevice(
        undefined,
        () => 'List of devices attached\nemu-1\tdevice\n',
      ),
    ).toBe('emu-1');
    expect(() =>
      resolveDevice(undefined, () => 'List of devices attached\n\n'),
    ).toThrow(/No online Android device/);
    expect(() =>
      resolveDevice(
        undefined,
        () => 'List of devices attached\nemu-1\tdevice\nemu-2\tdevice\n',
      ),
    ).toThrow(/Multiple online Android devices/);
  });
});
