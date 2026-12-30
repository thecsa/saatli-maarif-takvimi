import { describe, expect, it } from 'vitest';
import {
  addDays,
  diffDays,
  getCalendarDates,
  getLocalTodayDateKey,
  isFutureDate,
  isLeapYear,
  parseDateKey,
  toDateKey,
  toMonthDayKey,
} from '../../src/core/date';

describe('core date utilities', () => {
  it('formats local computer dates as YYYY-MM-DD without UTC drift', () => {
    const localLateNight = new Date(2026, 11, 30, 23, 55, 0);
    expect(toDateKey(localLateNight)).toBe('2026-12-30');
    expect(getLocalTodayDateKey(localLateNight)).toBe('2026-12-30');
  });

  it('parses date keys and extracts MM-DD keys', () => {
    expect(parseDateKey('2026-12-30')).toEqual({ year: 2026, month: 12, day: 30 });
    expect(toMonthDayKey('2026-01-05')).toBe('01-05');
    expect(toMonthDayKey('2028-02-29')).toBe('02-29');
  });

  it('detects leap years accurately', () => {
    expect(isLeapYear(2024)).toBe(true);
    expect(isLeapYear(2026)).toBe(false);
    expect(isLeapYear(2028)).toBe(true);
    expect(isLeapYear(1900)).toBe(false);
    expect(isLeapYear(2000)).toBe(true);
  });

  it('handles addDays across month, year, and leap-day boundaries', () => {
    expect(addDays('2026-12-30', 2)).toBe('2027-01-01');
    expect(addDays('2026-02-28', 1)).toBe('2026-03-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2028-02-29', 1)).toBe('2028-03-01');
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31');
  });

  it('computes signed day differences', () => {
    expect(diffDays('2026-12-28', '2026-12-30')).toBe(2);
    expect(diffDays('2026-12-30', '2026-12-28')).toBe(-2);
    expect(diffDays('2026-12-30', '2026-12-30')).toBe(0);
  });

  it('enforces the future-date seal rule', () => {
    expect(isFutureDate('2026-12-31', '2026-12-30')).toBe(true);
    expect(isFutureDate('2026-12-30', '2026-12-30')).toBe(false);
    expect(isFutureDate('2026-12-29', '2026-12-30')).toBe(false);
  });

  it('builds complete Turkish Gregorian, Rumi, and Hicri calendar dates', () => {
    const dates = getCalendarDates('2026-12-30');
    expect(dates.monthName).toBe('Aralık');
    expect(dates.dayOfWeekName).toBe('Çarşamba');
    expect(dates.gregorianLong).toBe('30 Aralık 2026, Çarşamba');
    expect(dates.dayOfYear).toBe(364);
    expect(dates.daysInYear).toBe(365);
    expect(dates.daysRemaining).toBe(1);
    expect(dates.isWeekend).toBe(false);

    // Rumi: Gregorian - 13 days, traditional year = Gregorian - 584 (Jan-Feb is -585)
    expect(dates.rumi.day).toBe(17);
    expect(dates.rumi.monthName).toBe('Kanunuevvel');
    expect(dates.rumi.year).toBe(1442);
    expect(dates.rumi.formatted).toBe('17 Kanunuevvel 1442');

    // Hicri: late December 2026 corresponds to Recep 1448
    expect(dates.hijri.monthName).toBe('Recep');
    expect(dates.hijri.year).toBe(1448);
    expect(dates.hijri.day).toBeGreaterThanOrEqual(19);
    expect(dates.hijri.day).toBeLessThanOrEqual(22);
    expect(dates.hijri.isFromDiyanet).toBe(false);
  });

  it('handles Rumi year rollover across 13 March (Rumi new year)', () => {
    const beforeNewYear = getCalendarDates('2026-03-10'); // 25 Şubat 1441
    expect(beforeNewYear.rumi.day).toBe(25);
    expect(beforeNewYear.rumi.monthName).toBe('Şubat');
    expect(beforeNewYear.rumi.year).toBe(1441);

    const newYear = getCalendarDates('2026-03-14'); // 1 Mart 1442
    expect(newYear.rumi.day).toBe(1);
    expect(newYear.rumi.monthName).toBe('Mart');
    expect(newYear.rumi.year).toBe(1442);
  });

  it('uses official Diyanet Hijri override string when provided', () => {
    const dates = getCalendarDates('2026-12-30', '21 Recep 1448');
    expect(dates.hijri.formatted).toBe('21 Recep 1448');
    expect(dates.hijri.day).toBe(21);
    expect(dates.hijri.monthName).toBe('Recep');
    expect(dates.hijri.year).toBe(1448);
    expect(dates.hijri.isFromDiyanet).toBe(true);
  });
});
