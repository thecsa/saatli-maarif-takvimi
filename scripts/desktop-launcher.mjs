import { existsSync, readFileSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
};

function defaultWhich(cmd) {
  try {
    const checker = process.platform === 'win32' ? 'where' : 'which';
    const out = execFileSync(checker, [cmd], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    const first = out.split(/\r?\n/).map((line) => line.trim()).find(Boolean);
    return first || null;
  } catch {
    return null;
  }
}

function getPlatformCandidates(platform) {
  if (platform === 'win32') {
    const localAppData = process.env.LOCALAPPDATA || '';
    const programFiles = process.env['ProgramFiles'] || 'C:\\Program Files';
    const programFilesX86 = process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';
    return {
      paths: [
        'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
        'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
        `${programFilesX86}\\Microsoft\\Edge\\Application\\msedge.exe`,
        `${programFiles}\\Microsoft\\Edge\\Application\\msedge.exe`,
        'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
        'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
        `${programFiles}\\Google\\Chrome\\Application\\chrome.exe`,
        `${programFilesX86}\\Google\\Chrome\\Application\\chrome.exe`,
        ...(localAppData ? [`${localAppData}\\Google\\Chrome\\Application\\chrome.exe`] : []),
        'C:\\Program Files\\BraveSoftware\\Brave-Browser\\Application\\brave.exe',
        ...(localAppData
          ? [`${localAppData}\\BraveSoftware\\Brave-Browser\\Application\\brave.exe`]
          : []),
      ],
      commands: ['msedge', 'chrome', 'brave'],
      fallback: 'cmd.exe',
    };
  }

  if (platform === 'darwin') {
    return {
      paths: [
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
        '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
        '/Applications/Chromium.app/Contents/MacOS/Chromium',
      ],
      commands: ['google-chrome', 'chromium'],
      fallback: 'open',
    };
  }

  return {
    paths: [
      '/usr/bin/chromium',
      '/usr/bin/chromium-browser',
      '/usr/bin/google-chrome',
      '/usr/bin/microsoft-edge',
      '/usr/bin/brave-browser',
    ],
    commands: ['chromium', 'chromium-browser', 'google-chrome', 'microsoft-edge', 'brave-browser'],
    fallback: 'xdg-open',
  };
}

/**
 * Detects the best Chromium-family browser (or OS default fallback) for app-mode launch.
 * @param {string} [platform]
 * @param {(path: string) => boolean} [existsFn]
 * @param {(cmd: string) => string | null} [whichFn]
 */
export function detectAppBrowser(
  platform = process.platform,
  existsFn = existsSync,
  whichFn = defaultWhich,
) {
  const { paths, commands, fallback } = getPlatformCandidates(platform);
  const seen = new Set();

  for (const candidate of paths) {
    if (!candidate || seen.has(candidate)) continue;
    seen.add(candidate);
    if (existsFn(candidate)) {
      return { command: candidate, kind: 'chromium', platform };
    }
  }

  for (const cmd of commands) {
    const found = whichFn(cmd);
    if (found) {
      return { command: found, kind: 'chromium', platform };
    }
  }

  return { command: fallback, kind: 'fallback', platform };
}

/**
 * Builds spawn command and arguments for standalone desktop app launch.
 * @param {{ command: string; kind: 'chromium' | 'fallback'; platform: string }} detected
 * @param {string} url
 * @param {{ width?: number; height?: number }} [options]
 */
export function buildLaunchSpec(detected, url, options = {}) {
  const width = options.width ?? 980;
  const height = options.height ?? 960;

  if (detected.kind === 'chromium') {
    const args = [`--app=${url}`, `--window-size=${width},${height}`];
    if (detected.platform === 'linux') {
      args.push('--class=SaatliMaarifTakvimi');
    }
    return { command: detected.command, args };
  }

  if (detected.platform === 'win32') {
    return { command: detected.command, args: ['/c', 'start', '', url] };
  }

  return { command: detected.command, args: [url] };
}

/**
 * Returns the MIME type for a static file path.
 * @param {string} filePath
 */
export function getMimeType(filePath) {
  return MIME_TYPES[extname(filePath).toLowerCase()] || 'application/octet-stream';
}

/**
 * Safely maps an HTTP request URL to a file inside distDir, blocking directory traversal.
 * @param {string} distDir
 * @param {string} reqUrl
 * @returns {string | null}
 */
export function resolveStaticFilePath(distDir, reqUrl) {
  const root = resolve(distDir);
  const rawPath = (reqUrl || '/').split('?')[0].split('#')[0];

  let decoded;
  try {
    decoded = decodeURIComponent(rawPath);
  } catch {
    return null;
  }

  const normalizedRel = decoded.replace(/^\/+/, '');
  const target = normalizedRel === '' ? resolve(root, 'index.html') : resolve(root, normalizedRel);

  if (target !== root && !target.startsWith(`${root}${sep}`)) {
    return null;
  }

  return target;
}

/**
 * Creates a lightweight built-in Node static server for dist/.
 * @param {string} distDir
 */
export function createStaticServer(distDir) {
  const root = resolve(distDir);

  return createServer((req, res) => {
    const candidate = resolveStaticFilePath(root, req.url || '/');
    if (!candidate) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }

    let filePath = candidate;
    if (!existsSync(filePath) || statSync(filePath).isDirectory()) {
      // SPA fallback only for extension-less routes
      if (!extname(filePath)) {
        filePath = resolve(root, 'index.html');
      } else {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }
    }

    try {
      const content = readFileSync(filePath);
      const mime = getMimeType(filePath);
      const isHtml = extname(filePath).toLowerCase() === '.html';
      res.writeHead(200, {
        'Content-Type': mime,
        'Cache-Control': isHtml ? 'no-cache' : 'public, max-age=3600',
      });
      res.end(content);
    } catch {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Internal Server Error');
    }
  });
}

/**
 * Returns an existing system Chromium/Chrome/Edge executable path for Playwright, or undefined.
 * @param {string} [platform]
 * @param {(path: string) => boolean} [existsFn]
 */
export function resolvePlaywrightExecutablePath(
  platform = process.platform,
  existsFn = existsSync,
) {
  const { paths } = getPlatformCandidates(platform);
  for (const candidate of paths) {
    if (candidate && existsFn(candidate)) {
      return candidate;
    }
  }
  return undefined;
}
