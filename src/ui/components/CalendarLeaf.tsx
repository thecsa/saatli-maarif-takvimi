import type { CSSProperties } from 'react';
import type {
  CalendarDates,
  DayContent,
  FolkEvent,
  IzmirAstronomy,
  IzmirPrayerTimes,
  NextPrayerInfo,
} from '../../core/types';
import { BackLeaf } from './BackLeaf';
import { FrontLeaf } from './FrontLeaf';

interface CalendarLeafProps {
  dates: CalendarDates;
  folkEvents: FolkEvent[];
  astronomy: IzmirAstronomy;
  prayerTimes: IzmirPrayerTimes;
  nextPrayer: NextPrayerInfo | null;
  content: DayContent;
  note: string;
  isFlipped: boolean;
  isTearing: boolean;
  isSaved: boolean;
  isTodayLeaf: boolean;
  isLiveSky: boolean;
  tearLabel: string;
  onToggleLiveSky: () => void;
  onFlip: () => void;
  onTear: () => void;
  onToggleSave: () => void;
  onNoteChange: (next: string) => void;
}

export function CalendarLeaf(props: CalendarLeafProps) {
  // Subtle dynamic pad thickness reflecting remaining leaves in the calendar year (4px..14px)
  const ratio = Math.max(0, Math.min(1, props.dates.daysRemaining / props.dates.daysInYear));
  const stackDepthPx = Math.round(4 + ratio * 10);
  const stackStyle = { '--stack-depth': `${stackDepthPx}px` } as CSSProperties;

  return (
    <div className={`leaf-pad-wrap${props.isTearing ? ' is-tearing' : ''}`} style={stackStyle}>
      {/* Flush sheared cut-paper stack showing remaining thickness of the calendar block */}
      <div className="leaf-stack-layers" aria-hidden="true" />

      <div className={`leaf-flipper${props.isFlipped ? ' is-flipped' : ''}`}>
        <FrontLeaf
          dates={props.dates}
          folkEvents={props.folkEvents}
          astronomy={props.astronomy}
          prayerTimes={props.prayerTimes}
          nextPrayer={props.nextPrayer}
          content={props.content}
          isSaved={props.isSaved}
          isTodayLeaf={props.isTodayLeaf}
          isLiveSky={props.isLiveSky}
          isHidden={props.isFlipped}
          tearLabel={props.tearLabel}
          onToggleLiveSky={props.onToggleLiveSky}
          onFlip={props.onFlip}
          onTear={props.onTear}
          onToggleSave={props.onToggleSave}
        />
        <BackLeaf
          dates={props.dates}
          content={props.content}
          note={props.note}
          isSaved={props.isSaved}
          isHidden={!props.isFlipped}
          onNoteChange={props.onNoteChange}
          onFlip={props.onFlip}
          onToggleSave={props.onToggleSave}
        />
      </div>
    </div>
  );
}
