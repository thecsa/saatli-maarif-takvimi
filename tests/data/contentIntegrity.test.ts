import { describe, expect, it } from 'vitest';
import { ALL_DAYS_CONTENT } from '../../src/data';
import type { TurkishSeason } from '../../src/core/types';

const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function expectedSeason(month: number): TurkishSeason {
  if (month === 12 || month === 1 || month === 2) return 'Kış';
  if (month >= 3 && month <= 5) return 'İlkbahar';
  if (month >= 6 && month <= 8) return 'Yaz';
  return 'Sonbahar';
}

function normTr(s: string): string {
  return s.trim().toLocaleLowerCase('tr-TR').replace(/\s+/g, ' ');
}

describe('366-day Turkish dataset integrity', () => {
  it('contains all 366 days from 01-01 through 12-31 including 02-29', () => {
    const keys = Object.keys(ALL_DAYS_CONTENT).sort();
    expect(keys.length).toBe(366);

    for (let m = 1; m <= 12; m++) {
      for (let d = 1; d <= DAYS_IN_MONTH[m - 1]; d++) {
        const key = `${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        expect(ALL_DAYS_CONTENT[key], `Missing day ${key}`).toBeDefined();
      }
    }
  });

  it('has complete, valid, season-appropriate fields for every single day', () => {
    for (const [key, day] of Object.entries(ALL_DAYS_CONTENT)) {
      const month = Number(key.slice(0, 2));
      expect(day.monthDayKey, `${key} monthDayKey mismatch`).toBe(key);
      expect(day.dayQuote.trim().length, `${key} dayQuote too short`).toBeGreaterThanOrEqual(12);

      expect(day.girlName.name.trim().length, `${key} girlName empty`).toBeGreaterThanOrEqual(2);
      expect(day.girlName.meaning.trim().length, `${key} girlName meaning too short`).toBeGreaterThanOrEqual(6);
      expect(day.boyName.name.trim().length, `${key} boyName empty`).toBeGreaterThanOrEqual(2);
      expect(day.boyName.meaning.trim().length, `${key} boyName meaning too short`).toBeGreaterThanOrEqual(6);

      expect(day.history.length, `${key} history count`).toBeGreaterThanOrEqual(2);
      expect(day.history.length, `${key} history count`).toBeLessThanOrEqual(4);
      for (const h of day.history) {
        expect(Number.isInteger(h.year), `${key} history year int`).toBe(true);
        expect(h.year, `${key} history year range`).toBeGreaterThanOrEqual(-3000);
        expect(h.year, `${key} history year range`).toBeLessThanOrEqual(2025);
        expect(h.text.trim().length, `${key} history text short`).toBeGreaterThanOrEqual(18);
      }

      expect(day.dish.name.trim().length, `${key} dish name`).toBeGreaterThanOrEqual(3);
      expect(day.dish.season, `${key} dish season`).toBe(expectedSeason(month));
      expect(day.dish.prepTime.trim().length, `${key} dish prepTime`).toBeGreaterThanOrEqual(3);
      expect(day.dish.ingredients.length, `${key} ingredients count`).toBeGreaterThanOrEqual(3);
      expect(day.dish.steps.length, `${key} steps count`).toBeGreaterThanOrEqual(3);
      expect(day.dish.steps.length, `${key} steps count`).toBeLessThanOrEqual(5);

      expect(day.bookQuote.text.trim().length, `${key} bookQuote text short`).toBeGreaterThanOrEqual(18);
      expect(day.bookQuote.book.trim().length, `${key} bookQuote book empty`).toBeGreaterThanOrEqual(2);
      expect(day.bookQuote.author.trim().length, `${key} bookQuote author empty`).toBeGreaterThanOrEqual(3);
    }
  });

  it('enforces global uniqueness across all 366 dishes, book quotes, front quotes, girl names, and boy names', () => {
    const checkUnique = (label: string, values: string[]) => {
      const seen = new Map<string, number>();
      const dupes: string[] = [];
      values.forEach((raw, i) => {
        const k = normTr(raw);
        if (seen.has(k)) dupes.push(`${raw} (#${seen.get(k)} & #${i})`);
        else seen.set(k, i);
      });
      expect(dupes, `Duplicate ${label}: ${dupes.slice(0, 10).join(', ')}`).toEqual([]);
    };

    const days = Object.values(ALL_DAYS_CONTENT);
    checkUnique('dish names', days.map((d) => d.dish.name));
    checkUnique('book quotes', days.map((d) => d.bookQuote.text));
    checkUnique('front day quotes', days.map((d) => d.dayQuote));
    checkUnique('girl names', days.map((d) => d.girlName.name));
    checkUnique('boy names', days.map((d) => d.boyName.name));
  });

  it('includes nostalgic anchors requested by the user (Hünkar Beğendi, Ece, Yiğit, İzmir 9 Eylül)', () => {
    const days = Object.values(ALL_DAYS_CONTENT);
    expect(days.some((d) => normTr(d.dish.name) === 'hünkar beğendi')).toBe(true);
    expect(days.some((d) => normTr(d.girlName.name) === 'ece')).toBe(true);
    expect(days.some((d) => normTr(d.boyName.name) === 'yiğit')).toBe(true);

    const sep9 = ALL_DAYS_CONTENT['09-09'];
    expect(sep9.history.some((h) => h.year === 1922 && normTr(h.text).includes('izmir'))).toBe(true);
  });
});
