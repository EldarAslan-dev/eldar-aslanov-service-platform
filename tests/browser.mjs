import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const origin = 'http://127.0.0.1:4173';
const chrome = process.env.CHROME_PATH || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium',
].find(existsSync);
assert.ok(chrome, 'Set CHROME_PATH to a Chromium executable');
assert.equal((await (await fetch(`${origin}/api/config`)).json()).mode, 'demo');
await mkdir('.wrangler/tmp', { recursive: true });
await mkdir('docs/screenshots', { recursive: true });
const profile = await mkdtemp(resolve('.wrangler/tmp/browser-'));
const browser = spawn(chrome, [
  '--headless', '--disable-gpu', '--disable-background-networking', '--no-first-run',
  '--remote-debugging-port=0', `--user-data-dir=${profile}`,
  ...(process.env.CHROME_LOCAL_TEST_NO_SANDBOX === '1' ? ['--no-sandbox'] : []),
  'about:blank',
], { stdio: 'ignore', windowsHide: true });

async function waitFor(check) {
  for (let attempt = 0; attempt < 120; attempt++) {
    const result = await check();
    if (result) return result;
    await delay(50);
  }
  throw Error(`Timed out: ${check.toString().slice(0, 250)}`);
}

try {
  const port = await waitFor(async () => {
    try { return (await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split(/\s/)[0]; }
    catch { return ''; }
  });
  const tabs = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const socket = new WebSocket(tabs.find((tab) => tab.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  let next = 0;
  const pending = new Map();
  const exceptions = [];
  const errors = [];
  socket.addEventListener('message', ({ data }) => {
    const { id, result, error, method, params } = JSON.parse(data);
    if (pending.has(id)) {
      const { resolve, reject } = pending.get(id);
      pending.delete(id);
      if (error) reject(Error(error.message));
      else resolve(result);
    }
    if (method === 'Runtime.exceptionThrown') exceptions.push(params.exceptionDetails.text);
    if (method === 'Runtime.consoleAPICalled' && params.type === 'error') errors.push(params.args.map((arg) => arg.value).join(' '));
  });
  function send(method, params = {}) {
    const id = ++next;
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params }));
    });
  }
  async function run(expression) {
    const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (exceptionDetails) throw Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  }
  const script = (fn, ...args) => run(`(${fn})(...${JSON.stringify(args)})`);
  const click = (selector) => script((selector) => document.querySelector(selector).click(), selector);
  const fill = (selector, value) => script((selector, value) => {
    const field = document.querySelector(selector);
    field.value = value;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
  }, selector, value);
  const wait = (selector) => waitFor(() => script((selector) => Boolean(document.querySelector(selector)), selector));
  const size = (width) => send('Emulation.setDeviceMetricsOverride', { width, height: width < 600 ? 780 : 900, deviceScaleFactor: 1, mobile: width < 600 });
  async function screenshot(name) {
    await delay(500);
    const { data } = await send('Page.captureScreenshot', { format: 'png' });
    await writeFile(`docs/screenshots/${name}.png`, Buffer.from(data, 'base64'));
  }
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `
    window.layoutShifts = 0;
    window.heroPaint = null;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.layoutShifts += entry.value;
    }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) window.heroPaint = entry.startTime;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
  ` });
  for (const width of [390, 1440]) {
    await size(width);
    await send('Page.navigate', { url: `${origin}/?lab_width=${width}` });
    await wait('#detailsForm');
    await delay(850);
    const metrics = await script(() => ({
      fcp: Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0),
      lcp: Math.round(window.heroPaint ?? 0),
      cls: Number(window.layoutShifts.toFixed(4)),
    }));
    console.log(`Chromium lab ${width}px`, metrics);
  }
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await size(320);
  await send('Page.navigate', { url: `${origin}/?utm_source=browser-regression` });
  await wait('#detailsForm');
  for (const width of [320, 360, 375, 390, 414, 430, 768, 1024, 1440, 1920]) {
    await size(width);
    for (const lang of ['az', 'en', 'tr']) {
      await fill('#language', lang);
      for (const theme of ['light', 'dark']) {
        if (await run('document.documentElement.dataset.theme') !== theme) await click('#theme');
        const layout = await script(() => {
          const box = (s) => document.querySelector(s).getBoundingClientRect();
          const brandName = document.querySelector('.brand-copy').firstChild;
          const range = document.createRange();
          range.selectNodeContents(brandName);
          const nameRows = new Set([...range.getClientRects()].map((rect) => rect.top)).size;
          const wordRows = [...brandName.textContent.matchAll(/\S+/g)].map((word) => {
            range.setStart(brandName, word.index);
            range.setEnd(brandName, word.index + word[0].length);
            return range.getClientRects().length;
          });
          const header = document.querySelector('.header');
          const nav = box('.nav');
          const logo = box('.brand .brand-mark');
          const brand = box('.brand-copy');
          const actions = box('.nav-actions');
          const controls = ['#language', '#theme', '#menu'].map(box).filter((rect) => rect.width > 0);
          return {
            lang: document.documentElement.lang,
            viewport: innerWidth,
            scrollWidth: document.documentElement.scrollWidth,
            headerWidth: header.clientWidth,
            headerScrollWidth: header.scrollWidth,
            navHeight: nav.height,
            logo: logo.width,
            brandGap: brand.left - logo.right,
            brandFits: logo.left >= nav.left && brand.right < actions.left && actions.right <= nav.right,
            centered: [logo, brand, actions, ...controls].every((rect) =>
              Math.abs((rect.top + rect.bottom) / 2 - (nav.top + nav.bottom) / 2) < 1),
            controlsFit: controls.every((rect) => rect.width >= 44 && rect.height >= 44),
            controlCount: controls.length,
            nameRows,
            wordRows,
            font: getComputedStyle(document.querySelector('textarea[name=description]')).fontSize,
            cards: document.querySelectorAll('.service').length,
          };
        });
        const context = `${width}px/${lang}/${theme}`;
        assert.equal(layout.lang, lang);
        assert.equal(layout.viewport, width);
        assert.ok(layout.scrollWidth <= width, `Page overflow at ${context}: ${layout.scrollWidth}`);
        assert.ok(layout.headerScrollWidth <= layout.headerWidth && layout.brandFits, `Header overflow at ${context}`);
        assert.deepEqual(layout.wordRows, [1, 1], `Broken name at ${context}`);
        assert.ok(layout.logo > 0 && layout.controlsFit, `Logo or touch target at ${context}`);
        if (width <= 1000) {
          assert.ok(layout.navHeight >= 60 && layout.navHeight <= 72, `Header height at ${context}`);
          assert.equal(layout.brandGap, 8, `Logo gap at ${context}`);
          assert.equal(layout.controlCount, 3, `Mobile controls at ${context}`);
          assert.ok(layout.centered, `Header alignment at ${context}`);
          assert.ok(layout.nameRows <= 2, `Name lines at ${context}`);
        } else {
          assert.equal(layout.nameRows, 1, `Desktop name at ${context}`);
        }
        assert.equal(layout.font, '16px');
        assert.equal(layout.cards, 6);
        if (lang === 'az' && ((width === 1440 && theme === 'light') || (width === 390 && theme === 'dark'))) {
          await run('scrollTo(0, 0)');
          await screenshot(`home-${width}-${theme}`);
        }
      }
    }
  }

  await size(320);
  await run('document.querySelector("#services").scrollIntoView()');
  await waitFor(() => run('!document.querySelector(".mobile-order").hidden'));
  assert.equal(await run('document.querySelector(".header").getBoundingClientRect().top'), 0);
  assert.equal(await run('document.querySelector("nav [aria-current]").hash'), '#services');
  await run('document.querySelector("#order").scrollIntoView()');
  await waitFor(() => run('document.querySelector(".mobile-order").hidden'));
  await click('#menu');
  assert.equal(await run('document.querySelector("#menu").getAttribute("aria-expanded")'), 'true');
  await waitFor(() => run('getComputedStyle(document.querySelector("#navLinks")).visibility === "visible"'));
  await click('#navLinks a[href="#services"]');
  assert.equal(await run('document.querySelector("#menu").getAttribute("aria-expanded")'), 'false');
  await click('#menu');
  await script(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
  assert.equal(await run('document.activeElement.id'), 'menu');
  await click('#expand');
  assert.equal(await run('document.querySelectorAll(".service").length'), 25);
  assert.equal(await run('document.documentElement.scrollWidth'), 320);
  await click('[data-category="web"]');
  assert.equal(await run('document.activeElement.dataset.category'), 'web');
  const landingPrice = await run('document.querySelector("[data-order=landing]").closest(".service").querySelector(".price").textContent');
  await click('[data-order="landing"]');
  assert.match(await run('document.querySelector(".selected").textContent'), new RegExp(landingPrice));
  assert.equal(await run('document.querySelector("[name=service]").value'), 'landing');
  await click('#detailsForm [type="submit"]');
  assert.equal(await run('document.querySelector("#detailsForm").checkValidity()'), false);
  await fill('[name="name"]', 'Demo Customer');
  await fill('[name="contact"]', 'demo@example.test');
  await fill('textarea[name="description"]', 'This is a local browser smoke test with a project brief. ' + 'longreference'.repeat(15));
  await click('[name="briefFeature"]');
  await click('#detailsForm [type="submit"]');
  await wait('#accept');
  await click('#accept');
  await click('#review');
  await wait('#send');
  assert.equal(await run('document.documentElement.scrollWidth'), 320);
  await click('[data-back]');
  assert.equal(await run('document.querySelector("#accept").checked'), true);
  await click('[data-back]');
  assert.equal(await run('document.querySelector("[name=contact]").value'), 'demo@example.test');
  assert.equal(await run('document.querySelector("[name=briefFeature]").checked'), true);
  await click('#detailsForm [type="submit"]');
  await click('#review');
  await screenshot('review-320-dark');
  await click('#send');
  await wait('.receipt-id');
  assert.match(await run('document.querySelector(".receipt-id code").textContent'), /^[\da-f-]{36}$/);

  const mock = () => {
    const realFetch = window.fetch;
    window.testCalls = [];
    window.widgetRenders = [];
    window.fetch = (url, options) => {
      if (url === '/api/config') return Promise.resolve(Response.json({ mode: 'live', siteKey: 'local-mock' }));
      if (url !== '/api/order') return realFetch(url, options);
      const payload = JSON.parse(options.body);
      window.testCalls.push(payload);
      return window.testCalls.length === 1
        ? Promise.resolve(Response.json({ ok: false }, { status: 503 }))
        : Promise.resolve(Response.json({ ok: true, id: payload.order.id, demo: false }));
    };
    const append = Element.prototype.append;
    Element.prototype.append = function (node, ...rest) {
      if (this !== document.head || !node.src?.startsWith('https://challenges.cloudflare.com/')) {
        return append.call(this, node, ...rest);
      }
      window.turnstile = {
        render(el, options) {
          window.widgetRenders.push(options.size);
          const stub = document.createElement('div');
          stub.style.width = options.size === 'compact' ? '150px' : '300px';
          el.append(stub);
          window.verify = () => options.callback('synthetic-turnstile-token');
          window.failVerification = () => options['error-callback']('100001');
          return 'mock-widget';
        },
        remove() {},
        reset() {},
      };
      setTimeout(window.onOrderTurnstileLoad, 50);
    };
  };
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `(${mock})();` });
  await send('Page.navigate', { url: `${origin}/?utm_source=mock-turnstile` });
  await wait('#detailsForm');
  assert.equal(await run('document.documentElement.dataset.theme'), 'dark');
  await fill('#language', 'en');
  await click('[data-order="telegram"]');
  await fill('[name="name"]', 'Mock Customer');
  await fill('[name="contact"]', 'mock@example.test');
  await fill('textarea[name="description"]', 'This verifies retry with the same identifier on a mock endpoint.');
  await click('[name="briefReceipt"]');
  await click('#detailsForm [type="submit"]');
  await click('#accept');
  await click('#review');
  await waitFor(() => run('window.widgetRenders.length === 1'));
  assert.deepEqual(await run('window.widgetRenders'), ['compact']);
  assert.equal(await run('document.querySelector("#send").disabled'), true);
  assert.equal(await run('document.documentElement.scrollWidth'), 320);
  await run('window.staleVerify = window.verify');
  await run('window.failVerification()');
  assert.equal(await run('document.querySelector("#securityStatus").dataset.state'), 'failed');
  await click('#securityRetry');
  await waitFor(() => run('window.widgetRenders.length === 2'));
  await run('window.staleVerify()');
  assert.equal(await run('document.querySelector("#send").disabled'), true);
  await run('window.verify()');
  await click('#theme');
  await click('[data-category="systems"]');
  assert.equal(await run('window.widgetRenders.length'), 2);
  await run('document.querySelector("#send").click(); document.querySelector("#send").click()');
  await waitFor(() => run('window.widgetRenders.length === 3'));
  assert.equal(await run('window.testCalls.length'), 1);
  assert.ok(await run('document.querySelector("#error").textContent.length > 0'));
  await run('window.verify()');
  await click('#send');
  await wait('.receipt-id');
  const requests = await run('window.testCalls');
  assert.deepEqual(requests[0], requests[1]);
  assert.equal(requests[0].order.utm, 'mock-turnstile');
  assert.equal(requests[0].order.service, 'telegram');
  assert.equal(requests[0].order.brief.receipt, true);
  assert.deepEqual(await run('Object.keys(localStorage).sort()'), ['language', 'theme']);
  assert.deepEqual(exceptions, []);
  assert.deepEqual(errors, ['[Turnstile] Challenge error: 100001']);
  socket.close();
  console.log('60 layout combinations, demo order, and mocked Turnstile retry passed.');
} finally {
  browser.kill();
}
