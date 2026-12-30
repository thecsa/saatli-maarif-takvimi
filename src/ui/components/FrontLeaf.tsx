import type {
  CalendarDates,
  DayContent,
  FolkEvent,
  IzmirAstronomy,
  IzmirPrayerTimes,
  NextPrayerInfo,
} from '../../core/types';
import { IconFlip, IconScissors, IconStar } from './Icons';
import { MoonPhaseSvg } from './MoonPhaseSvg';

interface FrontLeafProps {
  dates: CalendarDates;
  folkEvents: FolkEvent[];
  astronomy: IzmirAstronomy;
  prayerTimes: IzmirPrayerTimes;
  nextPrayer: NextPrayerInfo | null;
  content: DayContent;
  isSaved: boolean;
  isTodayLeaf: boolean;
  isLiveSky: boolean;
  onToggleLiveSky: () => void;
  onFlip: () => void;
  onTear: () => void;
  onToggleSave: () => void;
  isHidden?: boolean;
  tearLabel: string;
}

export function FrontLeaf({
  dates,
  folkEvents,
  astronomy,
  prayerTimes,
  nextPrayer,
  content,
  isSaved,
  isTodayLeaf,
  isLiveSky,
  isHidden = false,
  onToggleLiveSky,
  onFlip,
  onTear,
  onToggleSave,
  tearLabel,
}: FrontLeafProps) {
  const prayerRows: Array<{ label: string; time: string }> = [
    { label: 'İmsak', time: prayerTimes.imsak },
    { label: 'Güneş', time: prayerTimes.gunes },
    { label: 'Öğle', time: prayerTimes.ogle },
    { label: 'İkindi', time: prayerTimes.ikindi },
    { label: 'Akşam', time: prayerTimes.aksam },
    { label: 'Yatsı', time: prayerTimes.yatsi },
  ];

  const hasRedDay =
    dates.isWeekend || folkEvents.some((e) => e.kind === 'holiday' || e.kind === 'izmir');

  return (
    <article
      className="paper-leaf paper-leaf-front"
      aria-label={`${dates.gregorianLong} ön yüz`}
      aria-hidden={isHidden}
      inert={isHidden || undefined}
    >
      <div className="paper-grain-overlay" aria-hidden="true" />
      <div className="paper-content">
        <div className="perforation-strip" aria-hidden="true" />

        {/* Top header bar */}
        <header className="front-top-bar">
          <div className="front-year">{dates.year}</div>
          <h2 className="front-month">{dates.monthName}</h2>
          <div className="front-calendar-dates">
            <div>
              <strong>Hicri:</strong> {dates.hijri.formatted}
            </div>
            <div>
              <strong>Rumi:</strong> {dates.rumi.formatted}
            </div>
          </div>
        </header>

        {/* Folk calendar / holiday / İzmir event ribbon */}
        {folkEvents.length > 0 && (
          <div className="front-folk-ribbon" role="note">
            <span>{folkEvents[0].title}</span>
            <span className="front-folk-desc">— {folkEvents[0].description}</span>
          </div>
        )}

        {/* Classic 3-column Saatli Maarif press body */}
        <div className="front-main-grid">
          {/* Left column: İzmir Prayer Times */}
          <section className="front-col-left" aria-label="İzmir namaz vakitleri">
            <div>
              <h3 className="col-heading">Namaz Vakitleri</h3>
              <ul className="prayer-list">
                {prayerRows.map((row) => {
                  const isNext =
                    isTodayLeaf &&
                    nextPrayer !== null &&
                    !nextPrayer.isTomorrow &&
                    nextPrayer.name === row.label;
                  return (
                    <li
                      key={row.label}
                      className={`prayer-row${isNext ? ' is-next' : ''}`}
                    >
                      <span className="prayer-name">{row.label}</span>
                      <span className="prayer-time">{row.time}</span>
                    </li>
                  );
                })}
              </ul>
            </div>

            {isTodayLeaf && nextPrayer && (
              <div className="prayer-next-line">
                <span>Sıradaki vakit:</span>
                <strong>
                  {nextPrayer.name}
                  {nextPrayer.isTomorrow ? ' (yarın)' : ''} · {nextPrayer.time}
                </strong>
              </div>
            )}

            <div className="prayer-source-box">
              <span className="prayer-source-badge">{prayerTimes.sourceLabel}</span>
              <p className="prayer-source-note">
                Namaz vakitleri temkin payı içerir; sağ sütun gerçek astronomik doğuş ve batıştır.
              </p>
            </div>
          </section>

          {/* Center column: Monumental Day Number */}
          <section className="front-col-center" aria-label="Günün tarihi ve sözü">
            <p className={`front-day-number${hasRedDay ? ' is-red' : ''}`}>{dates.day}</p>
            <p className="front-weekday">{dates.dayOfWeekName}</p>
            <p className="front-day-meta">
              Yılın {dates.dayOfYear}. günü · Bitimine {dates.daysRemaining} gün
            </p>
            <p className="front-day-quote">“{content.dayQuote}”</p>
          </section>

          {/* Right column: Sun & Moon in Plain Turkish */}
          <section className="front-col-right" aria-label="Güneş ve ay hareketleri">
            <div>
              <h3 className="col-heading col-heading-dark">Güneş ve Ay</h3>

              <div className="moon-stage">
                <div className="moon-svg-wrap">
                  <MoonPhaseSvg
                    phaseAngleDeg={astronomy.moonPhaseAngleDeg}
                    size={72}
                    label={astronomy.moonPhaseLabel}
                  />
                </div>
                <div className="moon-phase-name">{astronomy.moonPhaseLabel}</div>
                <div className="moon-illum-line">
                  Aydınlanma: %{astronomy.moonIlluminationPercent}
                </div>
                {isTodayLeaf ? (
                  <button
                    type="button"
                    className="moon-ref-toggle"
                    onClick={onToggleLiveSky}
                    title="Gözlem saatini değiştir"
                  >
                    {astronomy.referenceTimeLabel} {isLiveSky ? '· 21:00’e dön' : '· Anlık bak'}
                  </button>
                ) : (
                  <div className="moon-illum-line">{astronomy.referenceTimeLabel}</div>
                )}
              </div>

              <ul className="sky-rows">
                <li className="sky-row">
                  <span className="sky-label">Güneş Doğuşu</span>
                  <span className="sky-value">{astronomy.sunrise ?? '—'}</span>
                </li>
                <li className="sky-row">
                  <span className="sky-label">Güneş Batışı</span>
                  <span className="sky-value">{astronomy.sunset ?? '—'}</span>
                </li>
                <li className="sky-row">
                  <span className="sky-label">Ay Doğuşu</span>
                  <span className="sky-value">{astronomy.moonRiseLabel}</span>
                </li>
                <li className="sky-row">
                  <span className="sky-label">Ay Batışı</span>
                  <span className="sky-value">{astronomy.moonSetLabel}</span>
                </li>
              </ul>
            </div>

            <div className="sky-duration-box">
              <strong>{astronomy.dayLengthFormatted}</strong>
              <span>{astronomy.dayLengthDeltaLabel}</span>
            </div>
          </section>
        </div>

        {/* Bottom strip: Baby names */}
        <section className="names-strip" aria-label="Bebek ismi önerileri">
          <div className="name-card">
            <span className="name-kind">Kız İsmi Önerisi</span>
            <span className="name-title">{content.girlName.name}</span>
            <span className="name-meaning">{content.girlName.meaning}</span>
          </div>
          <div className="name-card">
            <span className="name-kind">Erkek İsmi Önerisi</span>
            <span className="name-title">{content.boyName.name}</span>
            <span className="name-meaning">{content.boyName.meaning}</span>
          </div>
        </section>

        {/* Restrained stamped-ink actions */}
        <footer className="leaf-actions">
          <div className="leaf-actions-left">
            <button type="button" className="leaf-btn" onClick={onFlip}>
              <IconFlip size={13} />
              <span>Arka Yüzü Çevir</span>
            </button>
            <button
              type="button"
              className={`leaf-btn${isSaved ? ' leaf-btn-saved' : ''}`}
              onClick={onToggleSave}
              aria-pressed={isSaved}
            >
              <IconStar size={13} filled={isSaved} />
              <span>{isSaved ? 'Saklandı' : 'Sakla'}</span>
            </button>
          </div>

          <div className="leaf-actions-right">
            <button type="button" className="leaf-btn leaf-btn-primary" onClick={onTear}>
              <IconScissors size={13} />
              <span>{tearLabel}</span>
            </button>
          </div>
        </footer>
      </div>
    </article>
  );
}
