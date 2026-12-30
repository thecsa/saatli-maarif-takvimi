const PAPER_TEAR_MP3 = '/audio/paper-tear.mp3';
const PAPER_TEAR_OGG = '/audio/paper-tear.ogg';
const PAGE_FLIP_MP3 = '/audio/page-flip.mp3';
const PAGE_FLIP_OGG = '/audio/page-flip.ogg';

function pickSupportedAudioUrl(mp3Url: string, oggUrl: string): string {
  try {
    if (typeof document !== 'undefined') {
      const probe = document.createElement('audio');
      if (typeof probe.canPlayType === 'function') {
        const canMp3 = probe.canPlayType('audio/mpeg');
        if (canMp3 === '' && probe.canPlayType('audio/ogg; codecs="vorbis"') !== '') {
          return oggUrl;
        }
      }
    }
  } catch {
    // Default to MP3.
  }
  return mp3Url;
}

async function playAudioFile(
  mp3Url: string,
  oggUrl: string,
  volume: number,
  enabled: boolean,
): Promise<boolean> {
  if (!enabled) return false;
  if (typeof Audio === 'undefined') return false;

  try {
    const src = pickSupportedAudioUrl(mp3Url, oggUrl);
    const clip = new Audio(src);
    clip.preload = 'auto';
    clip.volume = volume;
    clip.currentTime = 0;
    await clip.play();
    return true;
  } catch {
    return false;
  }
}

export async function playPaperTearSound(enabled: boolean): Promise<boolean> {
  return playAudioFile(PAPER_TEAR_MP3, PAPER_TEAR_OGG, 0.85, enabled);
}

export async function playPageFlipSound(enabled: boolean): Promise<boolean> {
  return playAudioFile(PAGE_FLIP_MP3, PAGE_FLIP_OGG, 0.65, enabled);
}
