import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { WidgetView } from '../../src/widget/WidgetView';
import { calculateOfflineIzmirPrayerTimes } from '../../src/core/prayerTimes';
import { computeIzmirAstronomy } from '../../src/core/astronomy';
import { getCalendarDates } from '../../src/core/date';

describe('WidgetView (?mode=widget compact card)', () => {
  it('renders date, Hicri/Rumi, İzmir moon SVG + plain Turkish label, sunrise/sunset, and next prayer', () => {
    const dates = getCalendarDates('2026-12-30');
    const astro = computeIzmirAstronomy('2026-12-30');
    const prayer = calculateOfflineIzmirPrayerTimes('2026-12-30');

    const { container } = render(
      <WidgetView
        dates={dates}
        astronomy={astro}
        prayerTimes={prayer}
        nowHHMM="14:00"
        transparent={false}
      />,
    );

    expect(screen.getByText('30')).toBeInTheDocument();
    expect(screen.getByText(/Aralık/i)).toBeInTheDocument();
    expect(screen.getByText(astro.moonPhaseLabel)).toBeInTheDocument();
    expect(screen.getByText(/Güneş Doğuşu/i)).toBeInTheDocument();
    expect(screen.getByText(/Güneş Batışı/i)).toBeInTheDocument();
    expect(screen.getByText(/Sıradaki Vakit/i)).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/\bEvre\b/);
    expect(container.textContent).not.toMatch(/D\/B/);
  });

  it('supports transparent background mode for future desktop wallpaper overlays', () => {
    const dates = getCalendarDates('2026-12-30');
    const astro = computeIzmirAstronomy('2026-12-30');
    const prayer = calculateOfflineIzmirPrayerTimes('2026-12-30');

    const { container } = render(
      <WidgetView
        dates={dates}
        astronomy={astro}
        prayerTimes={prayer}
        nowHHMM="14:00"
        transparent={true}
      />,
    );

    const root = container.firstElementChild as HTMLElement;
    expect(root.dataset.transparent).toBe('true');
  });
});
