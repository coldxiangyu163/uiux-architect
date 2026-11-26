#!/usr/bin/env node
/**
 * visual-capture.mjs — Multi-Viewport Sliced Visual Capture & DOM Geometry Telemetry Adapter.
 *
 * Engine auto-discovery (zero mandatory npm dependencies, zero hardcoded user paths):
 *   1. Playwright (local/global node_modules, NODE_PATH, mise npm-playwright)
 *   2. Headless Chrome/Chromium via Node 22+ built-in WebSocket CDP (full slices + DOM telemetry!)
 *   3. Headless Chrome/Chromium CLI (--headless --screenshot fallback)
 *   4. No browser found -> exits code 2 with explicit DEGRADED JSON (never fakes visual PASS!)
 *
 * Usage:
 *   node visual-capture.mjs <url-or-local-html> [--out DIR] [--viewports 1440x900,1024x768,390x844,480x800] [--slices] [--json]
 */

import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';

const DEFAULT_VIEWPORTS = '1440x900,1024x768,390x844,480x800';
const MAX_FOLDS_DEFAULT = 4;

const HELP_TEXT = `visual-capture.mjs — Multi-Viewport Sliced Screenshot & DOM Geometry Telemetry

Usage:
  visual-capture.mjs <url-or-local-html> [options]

Options:
  --out <dir>            Output directory for PNGs & capture-report.json (default: ./.beauti-capture)
  --viewports <list>     Comma-separated WxH list (default: ${DEFAULT_VIEWPORTS})
  --slices               Capture full-resolution viewport-sliced folds (fold1..foldN, enabled by default)
  --no-slices            Capture only fold1 (above-the-fold) per viewport
  --max-folds <n>        Maximum vertical viewport slices per breakpoint (default: ${MAX_FOLDS_DEFAULT})
  --wait-ms <ms>         Settle delay after load & fonts ready (default: 500)
  --timeout-ms <ms>      Navigation/capture timeout per viewport (default: 25000)
  --json                 Print capture-report.json to stdout
  -h, --help             Show this help message

Environment:
  BEAUTI_CHROME_BIN      Optional path to Chromium/Chrome binary (set to "none" to test DEGRADED mode)

Exit codes:
  0  Captures completed successfully
  1  Runtime capture error
  2  DEGRADED (no browser engine found) or invalid CLI arguments
`;

function parseArgs(argv) {
  const opts = {
    target: null,
    out: path.resolve('.beauti-capture'),
    viewportsRaw: DEFAULT_VIEWPORTS,
    slices: true,
    maxFolds: MAX_FOLDS_DEFAULT,
    waitMs: 500,
    timeoutMs: 25000,
    json: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      opts.help = true;
    } else if (arg === '--json') {
      opts.json = true;
    } else if (arg === '--slices') {
      opts.slices = true;
    } else if (arg === '--no-slices') {
      opts.slices = false;
    } else if (arg === '--out') {
      opts.out = path.resolve(argv[++i] || '');
    } else if (arg.startsWith('--out=')) {
      opts.out = path.resolve(arg.slice('--out='.length));
    } else if (arg === '--viewports') {
      opts.viewportsRaw = argv[++i] || '';
    } else if (arg.startsWith('--viewports=')) {
      opts.viewportsRaw = arg.slice('--viewports='.length);
    } else if (arg === '--max-folds') {
      opts.maxFolds = Number(argv[++i]);
    } else if (arg.startsWith('--max-folds=')) {
      opts.maxFolds = Number(arg.slice('--max-folds='.length));
    } else if (arg === '--wait-ms') {
      opts.waitMs = Number(argv[++i]);
    } else if (arg.startsWith('--wait-ms=')) {
      opts.waitMs = Number(arg.slice('--wait-ms='.length));
    } else if (arg === '--timeout-ms') {
      opts.timeoutMs = Number(argv[++i]);
    } else if (arg.startsWith('--timeout-ms=')) {
      opts.timeoutMs = Number(arg.slice('--timeout-ms='.length));
    } else if (arg.startsWith('-')) {
      throw new Error(`Unknown option: ${arg}`);
    } else if (!opts.target) {
      opts.target = arg;
    } else {
      throw new Error(`Unexpected extra positional argument: ${arg}`);
    }
  }
  return opts;
}

function parseViewports(raw) {
  const list = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((pair) => {
      const m = pair.match(/^(\d+)x(\d+)$/i);
      if (!m) throw new Error(`Invalid viewport "${pair}". Expected WxH (e.g. 1440x900).`);
      return { width: Number(m[1]), height: Number(m[2]), label: `${m[1]}x${m[2]}` };
    });
  if (list.length === 0) throw new Error('At least one viewport is required.');
  return list;
}

function resolveTargetUrl(input) {
  if (/^https?:\/\//i.test(input) || /^file:\/\//i.test(input)) {
    return input;
  }
  const abs = path.resolve(input);
  if (!fs.existsSync(abs)) {
    throw new Error(`Local target file does not exist: ${abs}`);
  }
  return pathToFileURL(abs).href;
}

// ---------------------------------------------------------------------------
// DOM geometry telemetry script (shared identically across Playwright & CDP)
// ---------------------------------------------------------------------------

const DOM_TELEMETRY_EXPR = `(() => {
  const docEl = document.documentElement;
  const body = document.body;
  const scrollWidth = Math.max(docEl ? docEl.scrollWidth : 0, body ? body.scrollWidth : 0);
  const clientWidth = docEl ? docEl.clientWidth : window.innerWidth;
  const scrollHeight = Math.max(docEl ? docEl.scrollHeight : 0, body ? body.scrollHeight : 0);

  const pickStyle = (el) => {
    if (!el) return null;
    const cs = window.getComputedStyle(el);
    return {
      fontFamily: cs.fontFamily,
      fontSize: cs.fontSize,
      lineHeight: cs.lineHeight,
      fontWeight: cs.fontWeight,
      letterSpacing: cs.letterSpacing,
      color: cs.color,
      backgroundColor: cs.backgroundColor,
    };
  };

  const isVisible = (el) => {
    const cs = window.getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };

  const fontSet = new Map();
  if (document.fonts) {
    for (const f of document.fonts) {
      const key = f.family + '|' + f.weight + '|' + f.style + '|' + f.status;
      if (!fontSet.has(key)) {
        fontSet.set(key, { family: f.family, weight: f.weight, style: f.style, status: f.status });
      }
    }
  }

  const h1 = [...document.querySelectorAll('h1')].find(isVisible) || document.querySelector('h1');

  const interactiveSel = 'a[href], button, input:not([type="hidden"]), select, textarea, [role="button"]';
  const smallTouchTargets = [];
  for (const el of document.querySelectorAll(interactiveSel)) {
    if (!isVisible(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 44 || r.height < 44) {
      smallTouchTargets.push({
        tag: el.tagName.toLowerCase(),
        text: (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 48),
        width: Math.round(r.width * 10) / 10,
        height: Math.round(r.height * 10) / 10,
      });
    }
  }

  const brokenImages = [];
  for (const img of document.querySelectorAll('img')) {
    if (!img.complete || img.naturalWidth === 0) {
      brokenImages.push({
        src: (img.getAttribute('src') || '').slice(0, 120),
        alt: (img.getAttribute('alt') || '').slice(0, 60),
      });
    }
  }

  let backdropFilterCount = 0;
  const zIndexOutliers = [];
  for (const el of document.querySelectorAll('*')) {
    const cs = window.getComputedStyle(el);
    const bf = cs.backdropFilter || cs.webkitBackdropFilter || 'none';
    if (bf && bf !== 'none') backdropFilterCount += 1;
    const z = parseInt(cs.zIndex, 10);
    if (!Number.isNaN(z) && z >= 999) {
      zIndexOutliers.push({
        tag: el.tagName.toLowerCase(),
        className: typeof el.className === 'string' ? el.className.slice(0, 80) : '',
        zIndex: z,
      });
    }
  }

  return {
    title: document.title || '',
    scrollWidth,
    clientWidth,
    scrollHeight,
    horizontalOverflow: scrollWidth > clientWidth + 1,
    overflowPx: Math.max(0, scrollWidth - clientWidth),
    documentFonts: [...fontSet.values()],
    computedBodyStyle: pickStyle(body),
    computedH1Style: pickStyle(h1),
    smallTouchTargetsCount: smallTouchTargets.length,
    smallTouchTargets: smallTouchTargets.slice(0, 15),
    brokenImagesCount: brokenImages.length,
    brokenImages: brokenImages.slice(0, 10),
    backdropFilterCount,
    zIndexOutliers: zIndexOutliers.slice(0, 15),
  };
})()`;

// ---------------------------------------------------------------------------
// Engine discovery (Playwright -> Chrome/Chromium binary -> DEGRADED)
// ---------------------------------------------------------------------------

async function discoverPlaywright() {
  if (process.env.BEAUTI_CHROME_BIN === 'none') return null;

  for (const pkg of ['playwright', 'playwright-core']) {
    try {
      const mod = await import(pkg);
      if (mod?.chromium || mod?.default?.chromium) {
        return { pkg, chromium: mod.chromium || mod.default.chromium };
      }
    } catch {
      // continue searching
    }
  }

  // Search standard global & tool-manager paths without hardcoding any username
  const searchRoots = [];
  if (process.env.NODE_PATH) {
    searchRoots.push(...process.env.NODE_PATH.split(path.delimiter).filter(Boolean));
  }
  searchRoots.push(path.resolve('node_modules'));

  const xdgData = process.env.XDG_DATA_HOME || path.join(os.homedir(), '.local', 'share');
  const misePwRoot = path.join(xdgData, 'mise', 'installs', 'npm-playwright');
  if (fs.existsSync(misePwRoot)) {
    try {
      for (const ver of fs.readdirSync(misePwRoot)) {
        searchRoots.push(path.join(misePwRoot, ver, 'lib', 'node_modules'));
      }
    } catch {
      // ignore
    }
  }

  try {
    const npmRoot = execFileSync('npm', ['root', '-g'], { encoding: 'utf8', timeout: 3000, stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    if (npmRoot) searchRoots.push(npmRoot);
  } catch {
    // ignore
  }

  const req = createRequire(import.meta.url);
  for (const root of searchRoots) {
    for (const pkg of ['playwright', 'playwright-core']) {
      const entry = path.join(root, pkg);
      if (fs.existsSync(entry)) {
        try {
          const mod = req(entry);
          if (mod?.chromium) return { pkg: entry, chromium: mod.chromium };
        } catch {
          // continue
        }
      }
    }
  }
  return null;
}

function discoverChromeBinary() {
  if (process.env.BEAUTI_CHROME_BIN !== undefined) {
    const envBin = process.env.BEAUTI_CHROME_BIN.trim();
    if (!envBin || envBin.toLowerCase() === 'none') return null;
    if (fs.existsSync(envBin)) return envBin;
    return null;
  }

  const candidates = [
    'chromium',
    'chromium-browser',
    'google-chrome-stable',
    'google-chrome',
    'chrome',
  ];

  const pathDirs = (process.env.PATH || '').split(path.delimiter).filter(Boolean);
  for (const name of candidates) {
    for (const dir of pathDirs) {
      const full = path.join(dir, name);
      try {
        fs.accessSync(full, fs.constants.X_OK);
        if (fs.statSync(full).isFile()) return full;
      } catch {
        // continue
      }
    }
  }

  // Standard OS fallback locations
  const fixedPaths = [
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/google-chrome',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
  ];
  for (const p of fixedPaths) {
    try {
      fs.accessSync(p, fs.constants.X_OK);
      return p;
    } catch {
      // continue
    }
  }

  return null;
}

function computeFoldOffsets(scrollHeight, vpHeight, slices, maxFolds) {
  if (!slices || scrollHeight <= vpHeight + 20) return [0];
  const offsets = [0];
  const maxScroll = Math.max(0, scrollHeight - vpHeight);
  for (let i = 1; i < maxFolds; i += 1) {
    const y = Math.min(i * vpHeight, maxScroll);
    if (y - offsets[offsets.length - 1] < 40) break;
    offsets.push(y);
    if (y >= maxScroll) break;
  }
  return offsets;
}

// ---------------------------------------------------------------------------
// Engine 1: Playwright capture
// ---------------------------------------------------------------------------

async function runPlaywrightCapture(pw, targetUrl, viewports, opts) {
  const browser = await pw.chromium.launch({ headless: true });
  const viewportReports = [];
  try {
    for (const vp of viewports) {
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        deviceScaleFactor: 1,
      });
      const page = await context.newPage();
      const consoleErrors = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text());
      });
      page.on('pageerror', (err) => {
        consoleErrors.push(String(err.message || err));
      });

      await page.goto(targetUrl, { waitUntil: 'networkidle', timeout: opts.timeoutMs }).catch(async () => {
        await page.goto(targetUrl, { waitUntil: 'load', timeout: opts.timeoutMs });
      });
      await page.evaluate(() => document.fonts ? document.fonts.ready : Promise.resolve());
      if (opts.waitMs > 0) await page.waitForTimeout(opts.waitMs);

      const telemetry = await page.evaluate(`(${DOM_TELEMETRY_EXPR})`);
      const offsets = computeFoldOffsets(telemetry.scrollHeight, vp.height, opts.slices, opts.maxFolds);
      const files = [];

      for (let idx = 0; idx < offsets.length; idx += 1) {
        const y = offsets[idx];
        await page.evaluate((scrollY) => window.scrollTo(0, scrollY), y);
        await page.waitForTimeout(120);
        const filename = `${vp.label}-fold${idx + 1}.png`;
        const fullPath = path.join(opts.out, filename);
        await page.screenshot({ path: fullPath, fullPage: false });
        files.push({ fold: idx + 1, scrollY: y, path: fullPath });
      }

      viewportReports.push({
        viewport: vp.label,
        width: vp.width,
        height: vp.height,
        screenshots: files,
        telemetry: { ...telemetry, consoleErrors },
      });

      await context.close();
    }
  } finally {
    await browser.close();
  }
  return viewportReports;
}

// ---------------------------------------------------------------------------
// Engine 2a: Built-in Node 22+ WebSocket CDP over Headless Chrome/Chromium
// ---------------------------------------------------------------------------

class SimpleCDP {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.ws = null;
    this.nextId = 1;
    this.pending = new Map();
    this.eventHandlers = new Map();
  }

  async connect(timeoutMs = 10000) {
    if (typeof WebSocket !== 'function') {
      throw new Error('Global WebSocket unavailable in this Node runtime');
    }
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('CDP WebSocket connect timeout')), timeoutMs);
      const ws = new WebSocket(this.wsUrl);
      this.ws = ws;
      ws.addEventListener('open', () => {
        clearTimeout(timer);
        resolve();
      });
      ws.addEventListener('error', (ev) => {
        clearTimeout(timer);
        reject(new Error(`CDP WebSocket error: ${ev.message || 'connection failed'}`));
      });
      ws.addEventListener('message', (ev) => {
        const msg = JSON.parse(typeof ev.data === 'string' ? ev.data : ev.data.toString());
        if (msg.id && this.pending.has(msg.id)) {
          const { resolve: res, reject: rej } = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          if (msg.error) rej(new Error(`CDP ${msg.error.code}: ${msg.error.message}`));
          else res(msg.result);
        } else if (msg.method) {
          const handlers = this.eventHandlers.get(msg.method) || [];
          for (const h of handlers) h(msg.params, msg.sessionId);
        }
      });
    });
  }

  on(method, fn) {
    if (!this.eventHandlers.has(method)) this.eventHandlers.set(method, []);
    this.eventHandlers.get(method).push(fn);
  }

  send(method, params = {}, sessionId = undefined, timeoutMs = 20000) {
    const id = this.nextId++;
    const payload = { id, method, params };
    if (sessionId) payload.sessionId = sessionId;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`CDP timeout calling ${method}`));
      }, timeoutMs);
      this.pending.set(id, {
        resolve: (v) => {
          clearTimeout(timer);
          resolve(v);
        },
        reject: (e) => {
          clearTimeout(timer);
          reject(e);
        },
      });
      this.ws.send(JSON.stringify(payload));
    });
  }

  close() {
    if (this.ws) {
      try {
        this.ws.close();
      } catch {
        // ignore
      }
    }
  }
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function launchChromeForCdp(chromeBin, userDataDir) {
  const args = [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    '--disable-background-networking',
    '--disable-extensions',
    '--hide-scrollbars',
    'about:blank',
  ];

  const proc = spawn(chromeBin, args, { stdio: ['ignore', 'pipe', 'pipe'] });
  const wsUrl = await new Promise((resolve, reject) => {
    let stderrBuf = '';
    const timer = setTimeout(() => {
      proc.kill('SIGKILL');
      reject(new Error(`Timed out waiting for Chromium DevTools WS URL. stderr: ${stderrBuf.slice(-300)}`));
    }, 12000);

    proc.stderr.on('data', (chunk) => {
      stderrBuf += chunk.toString('utf8');
      const m = stderrBuf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) {
        clearTimeout(timer);
        resolve(m[1]);
      }
    });
    proc.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Chromium exited early (${code}). stderr: ${stderrBuf.slice(-300)}`));
    });
  });
  return { proc, wsUrl };
}

async function runChromiumCdpCapture(chromeBin, targetUrl, viewports, opts) {
  const tmpProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'beauti-cdp-'));
  let proc = null;
  let cdp = null;

  try {
    const launched = await launchChromeForCdp(chromeBin, tmpProfile);
    proc = launched.proc;
    cdp = new SimpleCDP(launched.wsUrl);
    await cdp.connect(10000);

    const viewportReports = [];

    for (const vp of viewports) {
      const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
      const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
      const consoleErrors = [];

      cdp.on('Runtime.consoleAPICalled', (params, sid) => {
        if (sid === sessionId && params.type === 'error') {
          const txt = (params.args || []).map((a) => a.value ?? a.description ?? '').join(' ');
          consoleErrors.push(txt.trim() || 'console.error');
        }
      });
      cdp.on('Runtime.exceptionThrown', (params, sid) => {
        if (sid === sessionId) {
          const ex = params.exceptionDetails || {};
          consoleErrors.push(ex.exception?.description || ex.text || 'Uncaught exception');
        }
      });

      await cdp.send('Page.enable', {}, sessionId);
      await cdp.send('Runtime.enable', {}, sessionId);
      await cdp.send(
        'Emulation.setDeviceMetricsOverride',
        { width: vp.width, height: vp.height, deviceScaleFactor: 1, mobile: vp.width <= 480 },
        sessionId
      );

      let loadedResolve;
      const loadedPromise = new Promise((r) => {
        loadedResolve = r;
      });
      cdp.on('Page.loadEventFired', (_, sid) => {
        if (sid === sessionId && loadedResolve) {
          loadedResolve();
          loadedResolve = null;
        }
      });

      await cdp.send('Page.navigate', { url: targetUrl }, sessionId);
      let loadTimer;
      const loadTimeout = new Promise((r) => {
        loadTimer = setTimeout(r, Math.min(opts.timeoutMs, 15000));
        loadTimer.unref();
      });
      await Promise.race([loadedPromise, loadTimeout]);
      clearTimeout(loadTimer);

      // Wait for web fonts & settle
      await cdp.send(
        'Runtime.evaluate',
        {
          expression: 'document.fonts ? document.fonts.ready.then(() => true) : true',
          awaitPromise: true,
          returnByValue: true,
        },
        sessionId,
        10000
      );
      if (opts.waitMs > 0) await sleep(opts.waitMs);

      const evalRes = await cdp.send(
        'Runtime.evaluate',
        { expression: DOM_TELEMETRY_EXPR, returnByValue: true },
        sessionId,
        10000
      );
      const telemetry = evalRes?.result?.value || {};
      const offsets = computeFoldOffsets(telemetry.scrollHeight || vp.height, vp.height, opts.slices, opts.maxFolds);
      const files = [];

      for (let idx = 0; idx < offsets.length; idx += 1) {
        const y = offsets[idx];
        await cdp.send('Runtime.evaluate', { expression: `window.scrollTo(0, ${y})`, returnByValue: true }, sessionId);
        await sleep(120);
        const shot = await cdp.send('Page.captureScreenshot', { format: 'png' }, sessionId, 15000);
        const filename = `${vp.label}-fold${idx + 1}.png`;
        const fullPath = path.join(opts.out, filename);
        fs.writeFileSync(fullPath, Buffer.from(shot.data, 'base64'));
        files.push({ fold: idx + 1, scrollY: y, path: fullPath });
      }

      viewportReports.push({
        viewport: vp.label,
        width: vp.width,
        height: vp.height,
        screenshots: files,
        telemetry: { ...telemetry, consoleErrors },
      });

      await cdp.send('Target.closeTarget', { targetId }).catch(() => {});
    }

    return viewportReports;
  } finally {
    if (cdp) cdp.close();
    if (proc) {
      if (!proc.killed) {
        proc.kill('SIGTERM');
        await sleep(150);
        if (!proc.killed) proc.kill('SIGKILL');
      }
      proc.stdout?.destroy();
      proc.stderr?.destroy();
      proc.unref();
    }
    fs.rmSync(tmpProfile, { recursive: true, force: true });
  }
}

// ---------------------------------------------------------------------------
// Engine 2b: Chromium CLI --headless --screenshot fallback
// ---------------------------------------------------------------------------

function runChromiumCliFallback(chromeBin, targetUrl, viewports, opts) {
  const viewportReports = [];
  for (const vp of viewports) {
    const filename = `${vp.label}-fold1.png`;
    const fullPath = path.join(opts.out, filename);
    execFileSync(
      chromeBin,
      [
        '--headless=new',
        '--disable-gpu',
        '--hide-scrollbars',
        '--no-first-run',
        `--window-size=${vp.width},${vp.height}`,
        `--screenshot=${fullPath}`,
        targetUrl,
      ],
      { timeout: opts.timeoutMs, stdio: ['ignore', 'ignore', 'pipe'] }
    );
    viewportReports.push({
      viewport: vp.label,
      width: vp.width,
      height: vp.height,
      screenshots: [{ fold: 1, scrollY: 0, path: fullPath }],
      telemetry: {
        status: 'unavailable-cli-fallback',
        note: 'Captured via Chromium CLI fallback without CDP/Playwright DOM telemetry.',
      },
    });
  }
  return viewportReports;
}

function formatHuman(report) {
  const lines = [
    `Visual Capture Complete | engine=${report.engine} | target=${report.target}`,
    `Output: ${report.outputDir} | Report: ${report.reportPath}`,
  ];
  for (const v of report.viewports) {
    const t = v.telemetry || {};
    const overflow = t.horizontalOverflow ? `OVERFLOW +${t.overflowPx}px` : 'ok';
    const broken = t.brokenImagesCount ?? '-';
    const small = t.smallTouchTargetsCount ?? '-';
    const errs = Array.isArray(t.consoleErrors) ? t.consoleErrors.length : '-';
    lines.push(
      `  • ${v.viewport}: ${v.screenshots.length} fold(s) | overflow=${overflow} | smallTouch(<44px)=${small} | brokenImg=${broken} | consoleErr=${errs}`
    );
    for (const s of v.screenshots) {
      lines.push(`      - fold${s.fold} (y=${s.scrollY}): ${s.path}`);
    }
  }
  return lines.join('\n');
}

async function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`Error: ${err.message}`);
    console.error('Run with --help for usage.');
    process.exitCode = 2;
    return;
  }

  if (opts.help) {
    console.log(HELP_TEXT);
    process.exitCode = 0;
    return;
  }

  if (!opts.target) {
    console.error('Error: missing <url-or-local-html> argument.');
    process.exitCode = 2;
    return;
  }

  let viewports;
  let targetUrl;
  try {
    viewports = parseViewports(opts.viewportsRaw);
    targetUrl = resolveTargetUrl(opts.target);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exitCode = 2;
    return;
  }

  const pw = await discoverPlaywright();
  const chromeBin = pw ? null : discoverChromeBinary();

  if (!pw && !chromeBin) {
    const degraded = {
      status: 'DEGRADED',
      reason: 'No Playwright runtime or Chromium/Chrome binary found on PATH or standard install locations.',
      next_step:
        'Install Chromium/Chrome or Playwright, or inspect the rendered page using your host agent native browser tool. Do NOT report visual verification as PASS while DEGRADED.',
    };
    console.log(JSON.stringify(degraded, null, 2));
    process.exitCode = 2;
    return;
  }

  fs.mkdirSync(opts.out, { recursive: true });

  let engine = '';
  let viewportReports = [];

  try {
    if (pw) {
      engine = `playwright (${pw.pkg})`;
      viewportReports = await runPlaywrightCapture(pw, targetUrl, viewports, opts);
    } else {
      try {
        engine = `chromium-cdp (${chromeBin})`;
        viewportReports = await runChromiumCdpCapture(chromeBin, targetUrl, viewports, opts);
      } catch (cdpErr) {
        engine = `chromium-cli-fallback (${chromeBin})`;
        viewportReports = runChromiumCliFallback(chromeBin, targetUrl, viewports, opts);
        viewportReports.fallbackReason = cdpErr.message;
      }
    }
  } catch (err) {
    const failure = {
      status: 'ERROR',
      engine,
      target: targetUrl,
      error: err.message,
    };
    if (opts.json) console.log(JSON.stringify(failure, null, 2));
    else console.error(`Capture failed (${engine}): ${err.message}`);
    process.exitCode = 1;
    return;
  }

  const reportPath = path.join(opts.out, 'capture-report.json');
  const report = {
    status: 'OK',
    timestamp: new Date().toISOString(),
    engine,
    target: targetUrl,
    outputDir: opts.out,
    reportPath,
    slices: opts.slices,
    viewports: viewportReports,
  };

  fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');

  if (opts.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(formatHuman(report));
  }
  process.exitCode = 0;
}

main();
