import { describe, expect, it } from 'vitest';
import {
  IZMIR_COORDS,
  computeIzmirAstronomy,
  computeMoonSvgPath,
  getMoonPhaseInfo,
} from '../../src/core/astronomy';

function hhmmToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

describe('İzmir astronomy engine', () => {
  it('uses İzmir coordinates and Europe/Istanbul UTC+3', () => {
    expect(IZMIR_COORDS.latitude).toBeCloseTo(38.4237, 3);
    expect(IZMIR_COORDS.longitude).toBeCloseTo(27.1428, 3);
    expect(IZMIR_COORDS.utcOffsetHours).toBe(3);
  });

  it('computes accurate İzmir winter sunrise, sunset, and lengthening delta for 2026-12-30', () => {
    const astro = computeIzmirAstronomy('2026-12-30');
    expect(astro.sunrise).not.toBeNull();
    expect(astro.sunset).not.toBeNull();
    const sr = hhmmToMinutes(astro.sunrise!);
    const ss = hhmmToMinutes(astro.sunset!);
    expect(sr).toBeGreaterThanOrEqual(hhmmToMinutes('08:23'));
    expect(sr).toBeLessThanOrEqual(hhmmToMinutes('08:33'));
    expect(ss).toBeGreaterThanOrEqual(hhmmToMinutes('17:54'));
    expect(ss).toBeLessThanOrEqual(hhmmToMinutes('18:04'));
    expect(astro.dayLengthMinutes).toBeGreaterThan(560);
    expect(astro.dayLengthMinutes).toBeLessThan(580);
    expect(astro.dayLengthDeltaMinutes).toBeGreaterThanOrEqual(0);
    expect(astro.referenceTimeLabel).toBe('21:00 İzmir gökyüzü');
    expect(astro.isLiveReference).toBe(false);
  });

  it('computes accurate İzmir summer solstice sunrise and sunset for 2026-06-21', () => {
    const astro = computeIzmirAstronomy('2026-06-21');
    const sr = hhmmToMinutes(astro.sunrise!);
    const ss = hhmmToMinutes(astro.sunset!);
    expect(sr).toBeGreaterThanOrEqual(hhmmToMinutes('05:40'));
    expect(sr).toBeLessThanOrEqual(hhmmToMinutes('05:52'));
    expect(ss).toBeGreaterThanOrEqual(hhmmToMinutes('20:30'));
    expect(ss).toBeLessThanOrEqual(hhmmToMinutes('20:42'));
    expect(astro.dayLengthMinutes).toBeGreaterThan(885);
    expect(astro.dayLengthMinutes).toBeLessThan(900);
  });

  it('identifies known 2026 moon phases accurately with plain Turkish labels', () => {
    const fullJan = computeIzmirAstronomy('2026-01-03');
    expect(fullJan.moonPhaseLabel).toBe('Dolunay');
    expect(fullJan.moonIlluminationPercent).toBeGreaterThanOrEqual(97);

    const newJan = computeIzmirAstronomy('2026-01-18');
    expect(newJan.moonPhaseLabel).toBe('Yeni Ay');
    expect(newJan.moonIlluminationPercent).toBeLessThanOrEqual(3);

    expect(getMoonPhaseInfo(0).label).toBe('Yeni Ay');
    expect(getMoonPhaseInfo(45).label).toBe('Büyüyen Hilal');
    expect(getMoonPhaseInfo(90).label).toBe('İlk Dördün (Yarım Ay)');
    expect(getMoonPhaseInfo(135).label).toBe('Büyüyen Şişkin Ay');
    expect(getMoonPhaseInfo(180).label).toBe('Dolunay');
    expect(getMoonPhaseInfo(225).label).toBe('Küçülen Şişkin Ay');
    expect(getMoonPhaseInfo(270).label).toBe('Son Dördün (Yarım Ay)');
    expect(getMoonPhaseInfo(315).label).toBe('Küçülen Hilal');
  });

  it('never emits cryptic abbreviations like Evre or D/B', () => {
    const astro = computeIzmirAstronomy('2026-12-30');
    const serialized = JSON.stringify(astro);
    expect(serialized).not.toMatch(/\bEvre\b/);
    expect(serialized).not.toMatch(/D\/B/);
  });

  it('handles days where moonrise or moonset skips the calendar day cleanly', () => {
    let sawNoRiseOrNoSet = false;
    for (let day = 1; day <= 31; day++) {
      const key = `2026-12-${String(day).padStart(2, '0')}`;
      const astro = computeIzmirAstronomy(key);
      if (astro.moonRise === null) {
        expect(astro.moonRiseLabel).toBe('Bugün doğmuyor');
        sawNoRiseOrNoSet = true;
      }
      if (astro.moonSet === null) {
        expect(astro.moonSetLabel).toBe('Bugün batmıyor');
        sawNoRiseOrNoSet = true;
      }
      expect(Number.isNaN(astro.moonIlluminationPercent)).toBe(false);
    }
    expect(sawNoRiseOrNoSet).toBe(true);
  });

  it('supports live observation reference time when requested', () => {
    const astro = computeIzmirAstronomy('2026-12-30', { hour: 14, minute: 30, isLive: true });
    expect(astro.isLiveReference).toBe(true);
    expect(astro.referenceTimeLabel).toBe('Anlık İzmir gökyüzü');
  });

  it('generates valid non-NaN SVG moon paths for all phase angles', () => {
    for (const deg of [0, 20, 45, 90, 135, 180, 225, 270, 315, 350]) {
      const result = computeMoonSvgPath(deg, 40);
      expect(result.litPath).not.toContain('NaN');
      expect(typeof result.isFull).toBe('boolean');
      expect(typeof result.isNew).toBe('boolean');
    }
    expect(computeMoonSvgPath(0, 40).isNew).toBe(true);
    expect(computeMoonSvgPath(180, 40).isFull).toBe(true);
  });
});
