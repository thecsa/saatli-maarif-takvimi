#!/usr/bin/env node
import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildLaunchSpec, createStaticServer, detectAppBrowser } from './desktop-launcher.mjs';

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const PROJECT_DIR = resolve(SCRIPT_DIR, '..');
const DIST_DIR = resolve(PROJECT_DIR, 'dist');
const INDEX_HTML = resolve(DIST_DIR, 'index.html');
const PREFERRED_PORT = Number(process.env.SAATLI_MAARIF_PORT || 4173);

function ensureDistBuilt() {
  if (existsSync(INDEX_HTML)) return;
  console.log('Derlenmiş sürüm bulunamadı, npm run build çalıştırılıyor...');
  const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const result = spawnSync(npmCmd, ['run', 'build'], {
    cwd: PROJECT_DIR,
    stdio: 'inherit',
  });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

function listenOnPort(server, port) {
  return new Promise((resolvePromise, rejectPromise) => {
    const onError = (err) => {
      server.removeListener('listening', onListening);
      rejectPromise(err);
    };
    const onListening = () => {
      server.removeListener('error', onError);
      const addr = server.address();
      resolvePromise(typeof addr === 'object' && addr ? addr.port : port);
    };
    server.once('error', onError);
    server.once('listening', onListening);
    server.listen(port, '127.0.0.1');
  });
}

async function startServer() {
  const server = createStaticServer(DIST_DIR);
  try {
    const port = await listenOnPort(server, PREFERRED_PORT);
    return { server, port };
  } catch (err) {
    if (err && err.code === 'EADDRINUSE') {
      const port = await listenOnPort(server, 0);
      return { server, port };
    }
    throw err;
  }
}

async function main() {
  ensureDistBuilt();
  const { server, port } = await startServer();
  const url = `http://127.0.0.1:${port}/`;

  const detected = detectAppBrowser(process.platform);
  const spec = buildLaunchSpec(detected, url, { width: 980, height: 960 });

  console.log(`Saatli Maarif Takvimi çalışıyor: ${url}`);

  let closing = false;
  const shutdown = () => {
    if (closing) return;
    closing = true;
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 500).unref();
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  const startedAt = Date.now();
  const child = spawn(spec.command, spec.args, {
    stdio: 'ignore',
    windowsHide: false,
  });

  child.on('error', (err) => {
    console.error(`Tarayıcı başlatılamadı (${spec.command}):`, err.message);
    console.log(`Takvimi şu adresten açabilirsiniz: ${url}`);
  });

  child.on('exit', () => {
    const elapsedMs = Date.now() - startedAt;
    // On Windows/macOS, Edge/Chrome or OS `open` often hands off to an existing process
    // and exits immediately. Keep the local server alive until the user closes this window.
    if (elapsedMs < 1500) {
      console.log('Pencere açıldı. Takvimi kapatmak istediğinizde bu terminalde Ctrl+C basın.');
      return;
    }
    shutdown();
  });
}

main().catch((err) => {
  console.error('Saatli Maarif Takvimi başlatılırken hata oluştu:', err);
  process.exit(1);
});
