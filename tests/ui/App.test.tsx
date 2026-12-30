import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { App } from '../../src/ui/App';
import { STORAGE_KEY } from '../../src/core/archiveStore';

describe('Saatli Maarif Takvimi App integration', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal('Audio', class {
      volume = 1;
      preload = 'auto';
      currentTime = 0;
      play = vi.fn().mockResolvedValue(undefined);
    });
  });

  it('renders front leaf with plain Turkish moon/sun labels and flips to back leaf', () => {
    const fixedNow = new Date(2026, 11, 30, 14, 0, 0);
    render(<App nowProvider={() => fixedNow} disableNetworkFetch={true} />);

    expect(document.querySelector('.front-day-number')?.textContent).toBe('30');
    expect(screen.getByText('Aralık')).toBeInTheDocument();
    expect(screen.getByText('Ece')).toBeInTheDocument();
    expect(screen.getByText('Yiğit')).toBeInTheDocument();
    expect(screen.getByText(/Güneş Doğuşu/i)).toBeInTheDocument();
    expect(screen.getByText(/Güneş Batışı/i)).toBeInTheDocument();
    expect(screen.getByText(/Gün Uzunluğu/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'SAATLİ MAARİF TAKVİMİ' })).toBeInTheDocument();
    expect(screen.getByText('Saatli Maarif Takvimi · İzmir')).toBeInTheDocument();
    expect(screen.getByText(/temkin payı içerir/i)).toBeInTheDocument();
    expect(screen.queryByText(/Astronomik Hesap · İzmir/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Diyanet · İzmir/i)).not.toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/\bEvre\b/);
    expect(document.body.textContent).not.toMatch(/D\/B/);

    fireEvent.click(screen.getByRole('button', { name: /Arka Yüzü Çevir/i }));
    expect(screen.getByText(/TARİHTE BUGÜN/i)).toBeInTheDocument();
    expect(screen.getByText(/Hünkar Beğendi/i)).toBeInTheDocument();
    expect(screen.getByText(/KİTAPLARDAN ALINTI/i)).toBeInTheDocument();
  });

  it('persists Excalifont graphite pencil notes per date', () => {
    const fixedNow = new Date(2026, 11, 30, 14, 0, 0);
    render(<App nowProvider={() => fixedNow} disableNetworkFetch={true} />);

    fireEvent.click(screen.getByRole('button', { name: /Arka Yüzü Çevir/i }));
    const noteArea = screen.getByLabelText(/Kurşun Kalem Notu/i);
    fireEvent.change(noteArea, { target: { value: 'Akşam balkondan hilale baktık.' } });

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    expect(saved.notes['2026-12-30']).toBe('Akşam balkondan hilale baktık.');
  });

  it('shows un-torn backlog from previous days and supports catching up to today', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        initializedDateKey: '2026-12-28',
        lastTornDateKey: null,
        tornDateKeys: [],
        savedDateKeys: [],
        notes: {},
        soundEnabled: true,
      }),
    );

    const fixedNow = new Date(2026, 11, 30, 14, 0, 0);
    render(<App nowProvider={() => fixedNow} disableNetworkFetch={true} />);

    expect(document.querySelector('.front-day-number')?.textContent).toBe('28');
    expect(screen.getByText(/bekleyen 2 yaprak/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Bugüne Kadar Kopar ve Sakla/i }));
    expect(document.querySelector('.front-day-number')?.textContent).toBe('30');
  });

  it('opens Saklanan Yapraklar Kutusu, searches with Turkish case folding, and seals future dates', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        initializedDateKey: '2026-12-29',
        lastTornDateKey: '2026-12-29',
        tornDateKeys: ['2026-12-29', '2026-12-30'],
        savedDateKeys: ['2026-12-30'],
        notes: { '2026-12-30': 'Hünkar beğendi nefis oldu!' },
        soundEnabled: true,
      }),
    );

    const fixedNow = new Date(2026, 11, 30, 14, 0, 0);
    render(<App nowProvider={() => fixedNow} disableNetworkFetch={true} />);

    fireEvent.click(screen.getAllByRole('button', { name: /Saklanan Yapraklar/i })[0]);
    const searchInput = screen.getByPlaceholderText(/Yemek, isim, alıntı/i);
    fireEvent.change(searchInput, { target: { value: 'HÜNKAR' } });

    expect(screen.getAllByText(/30 Aralık 2026/i).length).toBeGreaterThanOrEqual(1);
    const dateInput = screen.getByLabelText(/Geçmiş bir tarihe git/i) as HTMLInputElement;
    expect(dateInput.max).toBe('2026-12-30');

    // Clicking today inside ArchiveDrawer when today is already torn should open today's leaf!
    fireEvent.click(screen.getByRole('button', { name: /Hünkar Beğendi/i }));
    expect(document.querySelector('.front-day-number')?.textContent).toBe('30');
  });

  it('preserves trailing spaces and newlines while typing in PencilNote and hides inactive flip side', () => {
    const fixedNow = new Date(2026, 11, 30, 14, 0, 0);
    const { container } = render(<App nowProvider={() => fixedNow} disableNetworkFetch={true} />);

    // Back leaf should be hidden from keyboard/AT before flipping
    expect(container.querySelector('.paper-leaf-back')?.getAttribute('aria-hidden')).toBe('true');

    fireEvent.click(screen.getByRole('button', { name: /Arka Yüzü Çevir/i }));
    expect(container.querySelector('.paper-leaf-front')?.getAttribute('aria-hidden')).toBe('true');
    expect(container.querySelector('.paper-leaf-back')?.getAttribute('aria-hidden')).toBe('false');

    const noteArea = screen.getByLabelText(/Kurşun Kalem Notu/i) as HTMLTextAreaElement;
    fireEvent.change(noteArea, { target: { value: 'Bugün hava güzel ' } });
    expect(noteArea.value).toBe('Bugün hava güzel ');
    fireEvent.change(noteArea, { target: { value: 'Satır 1\n' } });
    expect(noteArea.value).toBe('Satır 1\n');
  });
});
