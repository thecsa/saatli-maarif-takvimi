import type { Server } from 'node:http';

export interface DetectedBrowser {
  command: string;
  kind: 'chromium' | 'fallback';
  platform: string;
}

export interface LaunchSpec {
  command: string;
  args: string[];
}

export function detectAppBrowser(
  platform?: string,
  existsFn?: (path: string) => boolean,
  whichFn?: (cmd: string) => string | null,
): DetectedBrowser;

export function buildLaunchSpec(
  detected: DetectedBrowser,
  url: string,
  options?: { width?: number; height?: number },
): LaunchSpec;

export function getMimeType(filePath: string): string;

export function resolveStaticFilePath(distDir: string, reqUrl: string): string | null;

export function createStaticServer(distDir: string): Server;

export function resolvePlaywrightExecutablePath(
  platform?: string,
  existsFn?: (path: string) => boolean,
): string | undefined;
