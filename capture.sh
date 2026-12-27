#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd -P)"
: "${CAPTURE_URL:?Set CAPTURE_URL to the exact preview URL}"
: "${CAPTURE_DIR:?Set CAPTURE_DIR to the evidence output directory}"
mkdir -p "$CAPTURE_DIR"

# Use the worker's configured headed Chromium so screenshots match preview validation.
/usr/bin/time -p node - "$CAPTURE_URL" "$CAPTURE_DIR" <<'NODE'
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const { performance } = require('node:perf_hooks');
const runtime = path.join(process.env.HOME, '.local/share/omgithub-playwright');
const requireFromRuntime = createRequire(path.join(runtime, 'package.json'));
const { chromium } = requireFromRuntime('playwright');
const configPath = path.join(runtime, process.platform === 'darwin' ? 'metal.json' : 'linux.json');
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
if (process.platform === 'linux') {
  const displayPath = path.join(runtime, 'display');
  if (fs.existsSync(displayPath)) process.env.DISPLAY ||= `:${fs.readFileSync(displayPath, 'utf8').trim()}`;
}
const url = process.argv[2];
const outputDir = path.resolve(process.argv[3]);
const transient = error => Object.assign(error instanceof Error ? error : new Error(String(error)), { exitCode: 75 });
const elapsed = (label, start) => console.log(`${label}: ${(performance.now() - start).toFixed(0)}ms`);

(async () => {
  let browser;
  try {
    let start = performance.now();
    try {
      browser = await chromium.launch({ ...config.browser.launchOptions, timeout: 30000 });
    } catch (error) { throw transient(error); }
    elapsed('Browser launch', start);

    for (const [name, width, height] of [['desktop', 1440, 900], ['mobile', 390, 844]]) {
      start = performance.now();
      let page;
      try {
        page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
        page.setDefaultTimeout(30000);
      } catch (error) { throw transient(error); }
      const pageErrors = [];
      const appHttpErrors = [];
      page.on('pageerror', error => pageErrors.push(error.message));
      page.on('response', response => {
        try {
          if (response.status() >= 400 && new URL(response.url()).origin === new URL(url).origin) {
            appHttpErrors.push(`HTTP ${response.status()} ${response.url()}`);
          }
        } catch {}
      });
      let response;
      try {
        response = await page.goto(url, { waitUntil: 'load', timeout: 45000 });
      } catch (error) { throw transient(error); }
      if (!response || !response.ok()) {
        const status = response?.status();
        const error = new Error(`Preview navigation failed${status ? ` with HTTP ${status}` : ''}: ${url}`);
        error.exitCode = !status || [408, 425, 429, 500, 502, 503, 504].includes(status) ? 75 : 1;
        throw error;
      }
      try {
        await page.locator('body').waitFor({ state: 'visible' });
        await page.waitForFunction(() => document.readyState === 'complete' && document.body && document.body.children.length > 0);
        await page.waitForFunction(() => document.fonts.status === 'loaded');
        // Start this game so evidence shows actual gameplay instead of its title screen.
        const play = page.locator('#play');
        if (await play.count()) await play.click({ timeout: 5000 });
        await page.waitForFunction(() => {
          const canvas = document.querySelector('canvas');
          if (!canvas) return document.body.innerText.trim().length > 0;
          const rect = canvas.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0 && canvas.width > 0 && canvas.height > 0;
        }, { timeout: 30000 });
        await page.waitForTimeout(1200);
      } catch (error) {
        if (error.name === 'TimeoutError' && !pageErrors.length) {
          throw new Error(`The preview did not render usable content at ${url}: ${error.message}`);
        }
        throw error;
      }
      if (pageErrors.length) throw new Error(`Browser rendering error (${name}): ${pageErrors.join('; ')}`);
      if (appHttpErrors.length) throw new Error(`Preview asset request failed (${name}): ${appHttpErrors.join('; ')}`);
      try {
        await page.screenshot({ path: path.join(outputDir, `final-${name}.png`), fullPage: true, timeout: 30000 });
      } catch (error) {
        if (!browser.isConnected() || error.name === 'TimeoutError') throw transient(error);
        throw error;
      }
      await page.close();
      elapsed(`Rendered and captured ${name}`, start);
    }
  } catch (error) {
    console.error(error);
    process.exitCode = error.exitCode || 1;
  } finally {
    if (browser) {
      try { await browser.close(); }
      catch (error) { console.error(error); process.exitCode ||= 75; }
    }
  }
})();
NODE
