import '@fontsource/space-grotesk/400.css';
import '@fontsource/space-grotesk/500.css';
import '@fontsource/space-grotesk/600.css';
import '@fontsource/space-grotesk/700.css';
import '@fontsource/patrick-hand/400.css';
import './ui/styles/tokens.css';
import './ui/styles/global.css';
import './ui/styles/calendar.css';

import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { computeIzmirAstronomy } from './core/astronomy';
import { getCalendarDates, getLocalTodayDateKey } from './core/date';
import { calculateOfflineIzmirPrayerTimes, getIzmirPrayerTimes } from './core/prayerTimes';
import { App } from './ui/App';
import { WidgetView } from './widget/WidgetView';

function WidgetBootstrap({ transparent }: { transparent: boolean }) {
  const now = new Date();
  const today = getLocalTodayDateKey(now);
  const nowHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const [prayerTimes, setPrayerTimes] = useState(() => calculateOfflineIzmirPrayerTimes(today));

  useEffect(() => {
    document.body.classList.add('widget-body');
    let active = true;
    void getIzmirPrayerTimes(today).then((res) => {
      if (active) setPrayerTimes(res);
    });
    return () => {
      active = false;
      document.body.classList.remove('widget-body');
    };
  }, [today]);

  const dates = getCalendarDates(today, prayerTimes.hijriFromDiyanet);
  const astronomy = computeIzmirAstronomy(today);

  return (
    <WidgetView
      dates={dates}
      astronomy={astronomy}
      prayerTimes={prayerTimes}
      nowHHMM={nowHHMM}
      transparent={transparent}
    />
  );
}

const params = new URLSearchParams(window.location.search);
const isWidget = params.get('mode') === 'widget';
const isTransparent = params.get('bg') === 'transparent';

createRoot(document.getElementById('root')!).render(
  <StrictMode>{isWidget ? <WidgetBootstrap transparent={isTransparent} /> : <App />}</StrictMode>,
);
