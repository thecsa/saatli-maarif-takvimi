import { toMonthDayKey } from './date';
import { getFolkEventsForDate } from './folkCalendar';
import { ALL_DAYS_CONTENT } from '../data';
import type { DateKey, DayContent, MonthDayKey, SearchResult } from './types';

export function normalizeTurkish(text: string): string {
  return text.trim().toLocaleLowerCase('tr-TR').replace(/\s+/g, ' ');
}

export function getDayContent(key: DateKey | MonthDayKey): DayContent {
  const md: MonthDayKey = key.length === 10 ? toMonthDayKey(key) : key;
  const entry = ALL_DAYS_CONTENT[md];
  if (!entry) {
    throw new Error(`İçerik bulunamadı: ${md}`);
  }
  return entry;
}

export function searchArchiveContent(
  query: string,
  dateKeys: DateKey[],
  notes: Record<DateKey, string>,
): SearchResult[] {
  const normalizedQuery = normalizeTurkish(query);
  if (!normalizedQuery) return [];

  const results: SearchResult[] = [];

  for (const dateKey of dateKeys) {
    const md = toMonthDayKey(dateKey);
    const content = ALL_DAYS_CONTENT[md];
    if (!content) continue;

    const note = notes[dateKey] ?? '';
    const folk = getFolkEventsForDate(dateKey);
    const matchedFields: string[] = [];
    let snippet = '';

    const check = (label: string, text: string) => {
      if (normalizeTurkish(text).includes(normalizedQuery)) {
        if (!matchedFields.includes(label)) matchedFields.push(label);
        if (!snippet) snippet = text.length > 90 ? `${text.slice(0, 87)}…` : text;
      }
    };

    check('Günün Yemeği', `${content.dish.name} — ${content.dish.ingredients.join(', ')}`);
    check('Kız İsmi', `${content.girlName.name}: ${content.girlName.meaning}`);
    check('Erkek İsmi', `${content.boyName.name}: ${content.boyName.meaning}`);
    check('Kitaptan Alıntı', `${content.bookQuote.text} (${content.bookQuote.author}, ${content.bookQuote.book})`);
    check('Günün Sözü', content.dayQuote);

    for (const h of content.history) {
      check('Tarihte Bugün', `${h.year}: ${h.text}`);
    }
    for (const f of folk) {
      check('Halk Takvimi', `${f.title}: ${f.description}`);
    }
    if (note) {
      check('Kurşun Kalem Notu', note);
    }

    if (matchedFields.length > 0) {
      results.push({
        dateKey,
        monthDayKey: md,
        matchedFields,
        snippet,
      });
    }
  }

  return results;
}
