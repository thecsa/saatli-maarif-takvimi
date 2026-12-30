import { describe, expect, it } from 'vitest';
import { getFolkEventsForDate } from '../../src/core/folkCalendar';

describe('Turkish folk calendar and holidays', () => {
  it('recognizes all three cemre dates', () => {
    expect(getFolkEventsForDate('2026-02-20').some((e) => e.title.includes('Birinci Cemre'))).toBe(true);
    expect(getFolkEventsForDate('2026-02-27').some((e) => e.title.includes('İkinci Cemre'))).toBe(true);
    expect(getFolkEventsForDate('2026-03-06').some((e) => e.title.includes('Üçüncü Cemre'))).toBe(true);
  });

  it('recognizes Hıdırellez, Kasım Günleri, Zemheri, and equinox/solstice', () => {
    expect(getFolkEventsForDate('2026-05-06').some((e) => e.title.includes('Hıdırellez'))).toBe(true);
    expect(getFolkEventsForDate('2026-06-21').some((e) => e.title.includes('Yaz Gündönümü'))).toBe(true);
    expect(getFolkEventsForDate('2026-09-23').some((e) => e.title.includes('Sonbahar Ekinoksu'))).toBe(true);
    expect(getFolkEventsForDate('2026-11-08').some((e) => e.title.includes('Kasım'))).toBe(true);
    expect(getFolkEventsForDate('2026-12-22').some((e) => e.title.includes('Zemheri'))).toBe(true);
  });

  it('includes Kocakarı Soğukları and Eyyam-ı Bahur ranges', () => {
    expect(getFolkEventsForDate('2026-03-13').some((e) => e.title.includes('Kocakarı'))).toBe(true);
    expect(getFolkEventsForDate('2026-08-03').some((e) => e.title.includes('Eyyam-ı Bahur'))).toBe(true);
  });

  it('includes Turkish national days and İzmir Liberation Day (9 Eylül)', () => {
    expect(getFolkEventsForDate('2026-04-23').some((e) => e.kind === 'holiday')).toBe(true);
    expect(getFolkEventsForDate('2026-05-19').some((e) => e.kind === 'holiday')).toBe(true);
    expect(getFolkEventsForDate('2026-08-30').some((e) => e.kind === 'holiday')).toBe(true);
    expect(getFolkEventsForDate('2026-09-09').some((e) => e.kind === 'izmir' && e.title.includes('İzmir'))).toBe(true);
    expect(getFolkEventsForDate('2026-10-29').some((e) => e.title.includes('Cumhuriyet'))).toBe(true);
    expect(getFolkEventsForDate('2026-11-10').some((e) => e.title.includes('Atatürk'))).toBe(true);
  });
});
