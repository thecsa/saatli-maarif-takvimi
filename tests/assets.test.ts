import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(process.cwd());

describe('local font and CC0 audio assets', () => {
  it('bundles a valid Excalifont WOFF2 font locally', () => {
    const fontPath = resolve(ROOT, 'public/fonts/Excalifont-Regular.woff2');
    expect(existsSync(fontPath)).toBe(true);
    expect(statSync(fontPath).size).toBeGreaterThan(20_000);
    const header = readFileSync(fontPath).subarray(0, 4).toString('ascii');
    expect(header).toBe('wOF2');
  });

  it('bundles real paper-tear MP3 and OGG sound effects', () => {
    const mp3Path = resolve(ROOT, 'public/audio/paper-tear.mp3');
    const oggPath = resolve(ROOT, 'public/audio/paper-tear.ogg');
    expect(existsSync(mp3Path)).toBe(true);
    expect(existsSync(oggPath)).toBe(true);
    expect(statSync(mp3Path).size).toBeGreaterThan(4_000);
    expect(statSync(oggPath).size).toBeGreaterThan(4_000);

    const mp3Head = readFileSync(mp3Path).subarray(0, 3);
    const isMp3 =
      mp3Head.toString('ascii') === 'ID3' ||
      (mp3Head[0] === 0xff && (mp3Head[1] & 0xe0) === 0xe0);
    expect(isMp3).toBe(true);

    const oggHead = readFileSync(oggPath).subarray(0, 4).toString('ascii');
    expect(oggHead).toBe('OggS');
  });

  it('bundles real page-flip MP3 and OGG sound effects', () => {
    const mp3Path = resolve(ROOT, 'public/audio/page-flip.mp3');
    const oggPath = resolve(ROOT, 'public/audio/page-flip.ogg');
    expect(existsSync(mp3Path)).toBe(true);
    expect(existsSync(oggPath)).toBe(true);
    expect(statSync(mp3Path).size).toBeGreaterThan(3_000);
    expect(statSync(oggPath).size).toBeGreaterThan(3_000);

    const mp3Head = readFileSync(mp3Path).subarray(0, 3);
    const isMp3 =
      mp3Head.toString('ascii') === 'ID3' ||
      (mp3Head[0] === 0xff && (mp3Head[1] & 0xe0) === 0xe0);
    expect(isMp3).toBe(true);

    const oggHead = readFileSync(oggPath).subarray(0, 4).toString('ascii');
    expect(oggHead).toBe('OggS');
  });

  it('documents CC0 licensing and source URLs in ATTRIBUTION.md', () => {
    const attrPath = resolve(ROOT, 'public/audio/ATTRIBUTION.md');
    expect(existsSync(attrPath)).toBe(true);
    const content = readFileSync(attrPath, 'utf8');
    expect(content).toMatch(/CC0/i);
    expect(content).toMatch(/https?:\/\//);
    expect(content).toContain('paper-tear');
    expect(content).toContain('page-flip');
  });
});
