const { chromium } = require('playwright-core');
const path = require('path');
const { pathToFileURL } = require('url');
(async () => {
  const url = pathToFileURL(path.join(path.resolve(__dirname, '..'), '夜暄.html')).href;
  const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 6 })).newPage();
  await page.goto(url, { waitUntil: 'load' }); await page.waitForTimeout(400);
  const el = page.locator('.seal').first();
  if (!(await el.count())) { console.log('no .seal'); await browser.close(); return; }
  const box = await el.boundingBox();
  console.log('seal box', JSON.stringify(box));
  await el.screenshot({ path: path.join(__dirname, 'shots', 'seal-zoom.png') });
  await browser.close();
})();
