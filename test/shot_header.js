const { chromium } = require('playwright-core');
const path = require('path');
const { pathToFileURL } = require('url');
(async () => {
  const url = pathToFileURL(path.join(path.resolve(__dirname, '..'), '夜暄.html')).href;
  const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 })).newPage();
  await page.goto(url, { waitUntil: 'load' }); await page.waitForTimeout(500);
  await page.locator('.topbar').screenshot({ path: path.join(__dirname, 'shots', 'hdr-new.png') });
  const m = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true })).newPage();
  await m.goto(url, { waitUntil: 'load' }); await m.waitForTimeout(500);
  await m.locator('.topbar').screenshot({ path: path.join(__dirname, 'shots', 'hdr-new-m.png') });
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  console.log('sw/iw mobile:', await m.evaluate(() => document.documentElement.scrollWidth + '/' + window.innerWidth));
  await browser.close();
})();
