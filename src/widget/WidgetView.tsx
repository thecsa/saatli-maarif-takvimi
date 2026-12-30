import { getNextPrayer } from '../core/prayerTimes';
import type { CalendarDates, IzmirAstronomy, IzmirPrayerTimes } from '../core/types';
import { MoonPhaseSvg } from '../ui/components/MoonPhaseSvg';
import { SvgFilters } from '../ui/components/SvgFilters';

interface WidgetViewProps {
  dates: CalendarDates;
  astronomy: IzmirAstronomy;
  prayerTimes: IzmirPrayerTimes;
  nowHHMM: string;
  transparent: boolean;
}

export function WidgetView({
  dates,
  astronomy,
  prayerTimes,
  nowHHMM,
  transparent,
}: WidgetViewProps) {
  const nextPrayer = getNextPrayer(prayerTimes, nowHHMM);

  return (
    <div className="widget-root" data-transparent={transparent ? 'true' : 'false'}>
      <SvgFilters />
      <article className="widget-card" aria-label="Saatli Maarif Takvimi kompakt görünüm">
        <header className="widget-card-header">
          <span>SAATLİ MAARİF TAKVİMİ</span>
          <span>İZMİR</span>
        </header>

        <div className="widget-card-body">
          <div className="paper-grain-overlay" aria-hidden="true" />
          <div className="widget-inner">
            <div className="widget-top-row">
              <div className="widget-day-block">
                <span className={`widget-day-num${dates.isWeekend ? ' is-red' : ''}`}>
                  {dates.day}
                </span>
                <div className="widget-date-meta">
                  <span className="widget-month">{dates.monthName}</span>
                  <span className="widget-weekday">
                    {dates.dayOfWeekName} · {dates.year}
                  </span>
                </div>
              </div>
            </div>

            <div className="widget-old-dates">
              <span>Hicri: {dates.hijri.formatted}</span>
              <span>Rumi: {dates.rumi.formatted}</span>
            </div>

            <div className="widget-moon-row">
              <MoonPhaseSvg
                phaseAngleDeg={astronomy.moonPhaseAngleDeg}
                size={48}
                label={astronomy.moonPhaseLabel}
              />
              <div className="widget-moon-info">
                <strong>{astronomy.moonPhaseLabel}</strong>
                <span>
                  Aydınlanma: %{astronomy.moonIlluminationPercent} · {astronomy.referenceTimeLabel}
                </span>
              </div>
            </div>

            <div className="widget-stats">
              <div className="widget-stat-box">
                <span>Güneş Doğuşu</span>
                <strong>{astronomy.sunrise ?? '—'}</strong>
              </div>
              <div className="widget-stat-box">
                <span>Güneş Batışı</span>
                <strong>{astronomy.sunset ?? '—'}</strong>
              </div>
            </div>

            <div className="widget-next-prayer">
              <span>
                Sıradaki Vakit: {nextPrayer.name}
                {nextPrayer.isTomorrow ? ' (yarın)' : ''}
              </span>
              <strong>{nextPrayer.time}</strong>
            </div>

            <a className="widget-open-link" href="/">
              Tam Yaprağı Aç
            </a>
          </div>
        </div>
      </article>
    </div>
  );
}
