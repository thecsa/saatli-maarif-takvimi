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
  return (
    <div className={`leaf-pad-wrap${props.isTearing ? ' is-tearing' : ''}`}>
      {/* Visual stack showing remaining pad paper thickness */}
      <div className="leaf-stack-layers" aria-hidden="true">
        <div className="leaf-stack-layer" />
        <div className="leaf-stack-layer" />
        <div className="leaf-stack-layer" />
      </div>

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
          onNoteChange={props.onNoteChange}
          onFlip={props.onFlip}
          onToggleSave={props.onToggleSave}
        />
      </div>
    </div>
  );
}
