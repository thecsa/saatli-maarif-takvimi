import type { CalendarDates, DayContent } from '../../core/types';
import { IconFlip, IconStar } from './Icons';
import { PencilNote } from './PencilNote';

interface BackLeafProps {
  dates: CalendarDates;
  content: DayContent;
  note: string;
  isSaved: boolean;
  isHidden?: boolean;
  onNoteChange: (next: string) => void;
  onFlip: () => void;
  onToggleSave: () => void;
}

export function BackLeaf({
  dates,
  content,
  note,
  isSaved,
  isHidden = false,
  onNoteChange,
  onFlip,
  onToggleSave,
}: BackLeafProps) {
  return (
    <article
      className="paper-leaf paper-leaf-back"
      aria-label={`${dates.gregorianLong} arka yüz`}
      aria-hidden={isHidden}
      inert={isHidden || undefined}
    >
      <div className="paper-grain-overlay" aria-hidden="true" />
      <div className="back-ghost-number" aria-hidden="true">
        {dates.day}
      </div>

      <div className="paper-content">
        <div className="perforation-strip" aria-hidden="true" />

        <header className="back-header">
          <div className="back-date">{dates.gregorianLong}</div>
          <div className="back-brand">SAATLİ MAARİF TAKVİMİ</div>
        </header>

        {/* Tarihte Bugün */}
        <section className="back-section" aria-label="Tarihte bugün">
          <h3 className="back-section-title">TARİHTE BUGÜN</h3>
          <ul className="history-list">
            {content.history.map((item, idx) => (
              <li key={`${item.year}-${idx}`} className="history-item">
                <span className="history-year">{item.year}</span>
                <span>{item.text}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Günün Yemeği ve Basit Tarifi */}
        <section className="back-section" aria-label="Günün yemeği ve basit tarifi">
          <h3 className="back-section-title">GÜNÜN YEMEĞİ VE BASİT TARİFİ</h3>
          <div className="dish-header">
            <h4 className="dish-name">{content.dish.name}</h4>
            <span className="dish-meta">
              {content.dish.season} · {content.dish.prepTime}
            </span>
          </div>

          <div className="dish-grid">
            <div className="dish-ingredients-col">
              <p className="dish-subhead">Malzemeler</p>
              <ul className="dish-ingredients">
                {content.dish.ingredients.map((ing, i) => (
                  <li key={i}>{ing}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="dish-subhead">Yapılışı</p>
              <ol className="dish-steps">
                {content.dish.steps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Kitaplardan Alıntı */}
        <section className="back-section" aria-label="Kitaplardan alıntı">
          <h3 className="back-section-title">KİTAPLARDAN ALINTI</h3>
          <blockquote className="book-quote-block">
            <p className="book-quote-text">“{content.bookQuote.text}”</p>
            <footer className="book-quote-source">
              — {content.bookQuote.author}, <em>{content.bookQuote.book}</em>
            </footer>
          </blockquote>
        </section>

        {/* Kurşun Kalem Notu */}
        <section aria-label="Kişisel not alanı">
          <PencilNote dateKey={dates.dateKey} value={note} onChange={onNoteChange} />
        </section>

        <footer className="leaf-actions">
          <button type="button" className="leaf-btn" onClick={onFlip}>
            <IconFlip size={13} />
            <span>Ön Yüze Dön</span>
          </button>
          <button
            type="button"
            className={`leaf-btn${isSaved ? ' leaf-btn-saved' : ''}`}
            onClick={onToggleSave}
            aria-pressed={isSaved}
          >
            <IconStar size={13} filled={isSaved} />
            <span>{isSaved ? 'Saklananlarda' : 'Özel Olarak Sakla'}</span>
          </button>
        </footer>
      </div>
    </article>
  );
}
