import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import {
  buildLaunchSpec,
  detectAppBrowser,
  getMimeType,
  resolvePlaywrightExecutablePath,
  resolveStaticFilePath,
} from '../../scripts/desktop-launcher.mjs';

describe('cross-platform desktop launcher', () => {
  it('detects Windows Edge first, then Chrome, then Brave, then cmd start fallback', () => {
    const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
    const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

    expect(
      detectAppBrowser(
        'win32',
        (p: string) => p === edgePath || p === chromePath,
        () => null,
      ),
    ).toEqual({ command: edgePath, kind: 'chromium', platform: 'win32' });

    expect(
      detectAppBrowser(
        'win32',
        (p: string) => p === chromePath,
        () => null,
      ),
    ).toEqual({ command: chromePath, kind: 'chromium', platform: 'win32' });

    expect(
      detectAppBrowser(
        'win32',
        () => false,
        () => null,
      ),
    ).toEqual({ command: 'cmd.exe', kind: 'fallback', platform: 'win32' });
  });

  it('detects macOS Chrome, then Edge, then Brave, then Chromium, then open fallback', () => {
    const chromeApp = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
    const edgeApp = '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge';

    expect(
      detectAppBrowser(
        'darwin',
        (p: string) => p === chromeApp || p === edgeApp,
        () => null,
      ),
    ).toEqual({ command: chromeApp, kind: 'chromium', platform: 'darwin' });

    expect(
      detectAppBrowser(
        'darwin',
        (p: string) => p === edgeApp,
        () => null,
      ),
    ).toEqual({ command: edgeApp, kind: 'chromium', platform: 'darwin' });

    expect(
      detectAppBrowser(
        'darwin',
        () => false,
        () => null,
      ),
    ).toEqual({ command: 'open', kind: 'fallback', platform: 'darwin' });
  });

  it('detects Linux chromium first, then google-chrome, then xdg-open fallback', () => {
    expect(
      detectAppBrowser(
        'linux',
        () => false,
        (cmd: string) => (cmd === 'chromium' || cmd === 'google-chrome' ? `/usr/bin/${cmd}` : null),
      ),
    ).toEqual({ command: '/usr/bin/chromium', kind: 'chromium', platform: 'linux' });

    expect(
      detectAppBrowser(
        'linux',
        () => false,
        (cmd: string) => (cmd === 'google-chrome' ? '/usr/bin/google-chrome' : null),
      ),
    ).toEqual({ command: '/usr/bin/google-chrome', kind: 'chromium', platform: 'linux' });

    expect(
      detectAppBrowser(
        'linux',
        () => false,
        () => null,
      ),
    ).toEqual({ command: 'xdg-open', kind: 'fallback', platform: 'linux' });
  });

  it('builds standalone --app launch arguments and clean OS fallbacks', () => {
    const url = 'http://127.0.0.1:4173/';

    expect(
      buildLaunchSpec({ command: '/usr/bin/chromium', kind: 'chromium', platform: 'linux' }, url),
    ).toEqual({
      command: '/usr/bin/chromium',
      args: ['--app=http://127.0.0.1:4173/', '--window-size=980,960', '--class=SaatliMaarifTakvimi'],
    });

    expect(
      buildLaunchSpec({ command: 'msedge.exe', kind: 'chromium', platform: 'win32' }, url),
    ).toEqual({
      command: 'msedge.exe',
      args: ['--app=http://127.0.0.1:4173/', '--window-size=980,960'],
    });

    expect(
      buildLaunchSpec({ command: 'cmd.exe', kind: 'fallback', platform: 'win32' }, url),
    ).toEqual({
      command: 'cmd.exe',
      args: ['/c', 'start', '', url],
    });

    expect(
      buildLaunchSpec({ command: 'open', kind: 'fallback', platform: 'darwin' }, url),
    ).toEqual({
      command: 'open',
      args: [url],
    });

    expect(
      buildLaunchSpec({ command: 'xdg-open', kind: 'fallback', platform: 'linux' }, url),
    ).toEqual({
      command: 'xdg-open',
      args: [url],
    });
  });

  it('resolves static dist files safely and blocks path traversal attacks', () => {
    const dist = resolve('/tmp/sm-dist');

    expect(resolveStaticFilePath(dist, '/')).toBe(resolve(dist, 'index.html'));
    expect(resolveStaticFilePath(dist, '/?mode=widget&bg=transparent')).toBe(
      resolve(dist, 'index.html'),
    );
    expect(resolveStaticFilePath(dist, '/audio/paper-tear.mp3')).toBe(
      resolve(dist, 'audio/paper-tear.mp3'),
    );
    expect(resolveStaticFilePath(dist, '/../etc/passwd')).toBeNull();
    expect(resolveStaticFilePath(dist, '/%2e%2e/package.json')).toBeNull();
  });

  it('maps asset extensions to exact MIME types', () => {
    expect(getMimeType('index.html')).toBe('text/html; charset=utf-8');
    expect(getMimeType('app.js')).toBe('text/javascript; charset=utf-8');
    expect(getMimeType('styles.css')).toBe('text/css; charset=utf-8');
    expect(getMimeType('Excalifont-Regular.woff2')).toBe('font/woff2');
    expect(getMimeType('font.woff')).toBe('font/woff');
    expect(getMimeType('paper-tear.mp3')).toBe('audio/mpeg');
    expect(getMimeType('paper-tear.ogg')).toBe('audio/ogg');
    expect(getMimeType('icon.svg')).toBe('image/svg+xml');
    expect(getMimeType('manifest.webmanifest')).toBe('application/manifest+json; charset=utf-8');
    expect(getMimeType('backup.json')).toBe('application/json; charset=utf-8');
  });

  it('detects Playwright system Chromium/Chrome/Edge executable cross-platform', () => {
    expect(
      resolvePlaywrightExecutablePath('linux', (p: string) => p === '/usr/bin/chromium'),
    ).toBe('/usr/bin/chromium');
    expect(
      resolvePlaywrightExecutablePath(
        'darwin',
        (p: string) => p === '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      ),
    ).toBe('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
    expect(resolvePlaywrightExecutablePath('win32', () => false)).toBeUndefined();
  });
});
