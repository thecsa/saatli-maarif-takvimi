import { toMonthDayKey } from './date';
import type { DateKey, FolkEvent, MonthDayKey } from './types';

const SINGLE_DAY_EVENTS: Record<MonthDayKey, FolkEvent[]> = {
  '01-01': [
    {
      title: 'Yılbaşı',
      description: 'Yeni yılın ilk günü; halk takviminde erbain soğuklarının ortası.',
      kind: 'holiday',
    },
  ],
  '01-14': [
    {
      title: 'Rumi Yılbaşı (1 Kanunusani)',
      description: '1917 düzenlemesinden sonra Rumi takvimin yılbaşı (1 Kanunusani) olarak anılan gün.',
      kind: 'folk',
    },
  ],
  '01-31': [
    {
      title: 'Hamsin Günleri Başlangıcı',
      description: 'Kışın elli gün süren ikinci soğuk dönemi başlar.',
      kind: 'folk',
    },
  ],
  '02-20': [
    {
      title: 'Birinci Cemre (Havaya)',
      description: 'Halk inanışına göre ilk cemre havaya düşer, baharın ilk habercisi sayılır.',
      kind: 'folk',
    },
  ],
  '02-27': [
    {
      title: 'İkinci Cemre (Suya)',
      description: 'İkinci cemre suya düşer; suların yavaş yavaş ısınmaya başladığına inanılır.',
      kind: 'folk',
    },
  ],
  '03-06': [
    {
      title: 'Üçüncü Cemre (Toprağa)',
      description: 'Üçüncü cemre toprağa düşer; doğanın uyanışı ve ekim hazırlıkları hızlanır.',
      kind: 'folk',
    },
  ],
  '03-14': [
    {
      title: 'Mart Dokuzu (Rumi 1 Mart)',
      description: 'Eski halk takviminde baharın ve mali yılın başlangıç günü.',
      kind: 'folk',
    },
  ],
  '03-21': [
    {
      title: 'İlkbahar Ekinoksu · Nevruz',
      description: 'Gece ile gündüzün eşitlendiği bahar bayramı ve doğanın diriliş günü.',
      kind: 'season',
    },
  ],
  '03-26': [
    {
      title: 'Kırlangıç Fırtınası',
      description: 'Kırlangıçların dönüşüyle anılan geleneksel bahar fırtınası.',
      kind: 'folk',
    },
  ],
  '04-23': [
    {
      title: 'Ulusal Egemenlik ve Çocuk Bayramı',
      description: 'TBMM’nin açılışının yıldönümü ve dünya çocuklarına armağan edilen bayram.',
      kind: 'holiday',
    },
  ],
  '05-01': [
    {
      title: 'Emek ve Dayanışma Günü',
      description: 'Baharın ortasında emeğin ve alın terinin anıldığı gün.',
      kind: 'holiday',
    },
  ],
  '05-06': [
    {
      title: 'Hıdırellez',
      description: 'Hızır ile İlyas’ın buluştuğu, yaz mevsiminin ve dileklerin başladığı gün.',
      kind: 'folk',
    },
  ],
  '05-19': [
    {
      title: 'Atatürk’ü Anma, Gençlik ve Spor Bayramı',
      description: '19 Mayıs 1919’da Samsun’a çıkışın yıldönümü.',
      kind: 'holiday',
    },
  ],
  '06-21': [
    {
      title: 'Yaz Gündönümü',
      description: 'Kuzey yarım kürede yılın en uzun gündüzü ve en kısa gecesi.',
      kind: 'season',
    },
  ],
  '07-15': [
    {
      title: 'Demokrasi ve Milli Birlik Günü',
      description: 'Resmi anma ve tatil günü.',
      kind: 'holiday',
    },
  ],
  '08-30': [
    {
      title: 'Zafer Bayramı',
      description: '30 Ağustos 1922 Başkomutanlık Meydan Muharebesi’nin yıldönümü.',
      kind: 'holiday',
    },
  ],
  '09-09': [
    {
      title: 'İzmir’in Kurtuluşu',
      description: '9 Eylül 1922’de İzmir’in düşman işgalinden kurtuluşunun gururlu yıldönümü.',
      kind: 'izmir',
    },
  ],
  '09-23': [
    {
      title: 'Sonbahar Ekinoksu',
      description: 'Gece ile gündüzün yeniden eşitlendiği, güz mevsiminin başlangıcı.',
      kind: 'season',
    },
  ],
  '10-29': [
    {
      title: 'Cumhuriyet Bayramı',
      description: '29 Ekim 1923’te Cumhuriyetimizin ilanının yıldönümü.',
      kind: 'holiday',
    },
  ],
  '11-08': [
    {
      title: 'Kasım Günleri Başlangıcı',
      description: 'Halk takviminde 179 gün sürecek kış yarısının başlangıcı.',
      kind: 'folk',
    },
  ],
  '11-10': [
    {
      title: 'Atatürk’ü Anma Günü',
      description: 'Gazi Mustafa Kemal Atatürk’ü sevgi, saygı ve özlemle anma günü.',
      kind: 'holiday',
    },
  ],
  '12-21': [
    {
      title: 'Kış Gündönümü (Şeb-i Yelda)',
      description: 'Yılın en uzun gecesi; bugünden itibaren gündüzler yeniden uzamaya başlar.',
      kind: 'season',
    },
  ],
  '12-22': [
    {
      title: 'Zemheri (Erbain) Başlangıcı',
      description: 'Kışın en sert kırk günlük soğuk döneminin başlangıcı.',
      kind: 'folk',
    },
  ],
};

interface RangeEvent {
  start: MonthDayKey;
  end: MonthDayKey;
  event: FolkEvent;
}

const RANGE_EVENTS: RangeEvent[] = [
  {
    start: '03-11',
    end: '03-17',
    event: {
      title: 'Kocakarı Soğukları (Berdü’l-Acuz)',
      description: 'Mart ayının ortasında kısa süreli sert soğukların beklendiği halk takvimi dönemi.',
      kind: 'folk',
    },
  },
  {
    start: '07-31',
    end: '08-07',
    event: {
      title: 'Eyyam-ı Bahur Sıcakları',
      description: 'Yazın en sıcak ve bunaltıcı günleri olarak bilinen geleneksel dönem.',
      kind: 'folk',
    },
  },
];

export function getFolkEventsForDate(dateKey: DateKey): FolkEvent[] {
  const md = toMonthDayKey(dateKey);
  const events: FolkEvent[] = [...(SINGLE_DAY_EVENTS[md] ?? [])];

  for (const range of RANGE_EVENTS) {
    if (md >= range.start && md <= range.end) {
      events.push(range.event);
    }
  }

  return events;
}
