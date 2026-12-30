import { describe, expect, it } from 'vitest';
import {
  getDayContent,
  normalizeTurkish,
  searchArchiveContent,
} from '../../src/core/contentStore';
import { ALL_DAYS_CONTENT } from '../../src/data';

describe('content store and Turkish full-text search', () => {
  it('normalizes Turkish case folding accurately (İ/i, I/ı, Ğ/ğ, Ş/ş, Ö/ö, Ü/ü, Ç/ç)', () => {
    expect(normalizeTurkish('İZMİR')).toBe('izmir');
    expect(normalizeTurkish('YİĞİT')).toBe('yiğit');
    expect(normalizeTurkish('HÜNKAR BEĞENDİ')).toBe('hünkar beğendi');
    expect(normalizeTurkish('ISIRGAN')).toBe('ısırgan');
  });

  it('looks up content by YYYY-MM-DD or MM-DD key', () => {
    const fromFull = getDayContent('2026-12-30');
    const fromShort = getDayContent('12-30');
    expect(fromFull).toEqual(fromShort);
    expect(fromFull.monthDayKey).toBe('12-30');
  });

  it('finds entries across dishes, names, quotes, history, folk events, and personal pencil notes', () => {
    const allDates2024 = Object.keys(ALL_DAYS_CONTENT)
      .sort()
      .map((md) => `2024-${md}`);

    const hunkarLower = searchArchiveContent('hünkar', allDates2024, {});
    const hunkarUpper = searchArchiveContent('HÜNKAR', allDates2024, {});
    expect(hunkarLower.length).toBeGreaterThanOrEqual(1);
    expect(hunkarUpper).toEqual(hunkarLower);

    const yigitUpper = searchArchiveContent('YİĞİT', allDates2024, {});
    expect(yigitUpper.length).toBeGreaterThanOrEqual(1);

    const izmirUpper = searchArchiveContent('İZMİR', allDates2024, {});
    expect(izmirUpper.some((r) => r.monthDayKey === '09-09')).toBe(true);

    const withNote = searchArchiveContent('anneannemle', ['2024-12-30'], {
      '2024-12-30': 'Bugün anneannemle birlikte tarhana içtik.',
    });
    expect(withNote.length).toBe(1);
    expect(withNote[0].matchedFields).toContain('Kurşun Kalem Notu');
  });
});
