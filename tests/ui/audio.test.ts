import { describe, expect, it, vi, beforeEach } from 'vitest';
import { playPageFlipSound, playPaperTearSound } from '../../src/ui/audio';

describe('real CC0 paper audio manager', () => {
  const playMock = vi.fn().mockResolvedValue(undefined);
  const createdSrcs: string[] = [];

  beforeEach(() => {
    playMock.mockClear();
    createdSrcs.length = 0;

    class MockAudio {
      src: string;
      volume = 1;
      preload = 'auto';
      currentTime = 0;
      constructor(src: string) {
        this.src = src;
        createdSrcs.push(src);
      }
      play = playMock;
    }

    vi.stubGlobal('Audio', MockAudio);
  });

  it('plays real paper-tear MP3 recording when sound is enabled', async () => {
    const played = await playPaperTearSound(true);
    expect(played).toBe(true);
    expect(playMock).toHaveBeenCalledTimes(1);
    expect(createdSrcs.some((s) => s.includes('/audio/paper-tear.mp3'))).toBe(true);
  });

  it('plays real page-flip MP3 recording when sound is enabled', async () => {
    const played = await playPageFlipSound(true);
    expect(played).toBe(true);
    expect(playMock).toHaveBeenCalledTimes(1);
    expect(createdSrcs.some((s) => s.includes('/audio/page-flip.mp3'))).toBe(true);
  });

  it('stays completely silent when sound is disabled', async () => {
    const tear = await playPaperTearSound(false);
    const flip = await playPageFlipSound(false);
    expect(tear).toBe(false);
    expect(flip).toBe(false);
    expect(playMock).not.toHaveBeenCalled();
  });

  it('handles browser autoplay rejection gracefully without throwing', async () => {
    playMock.mockRejectedValueOnce(new Error('Autoplay blocked'));
    await expect(playPaperTearSound(true)).resolves.toBe(false);
  });
});
