const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');
(async () => {
  const root = path.resolve(__dirname, '..');
  const url = pathToFileURL(path.join(root, '夜暄.html')).href;
  const shots = path.join(__dirname, 'shots');
  fs.mkdirSync(shots, { recursive: true });
  const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(400);
  await page.click('#zyAutoBtn');
  await page.waitForTimeout(700);

  async function shot(sel, name, off) {
    await page.evaluate(([s, o]) => { const el = document.querySelector(s); if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - o); }, [sel, off || 90]);
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(shots, name) });
  }
  console.log('plain blocks:', await page.locator('#zyResult .rd-plain').count(), 'asp-plain:', await page.locator('#zyResult .asp-plain').count(), 'gy-plain:', await page.locator('#zyResult .gy-plain').count(), 'gy-inline:', await page.locator('#zyResult .gy-plain-inline').count());
  console.log('plain text sample:', (await page.locator('#zyResult .rd-plain p').first().textContent()).slice(0, 80));
  await shot('#zyResult .text-box', 'p-zy-guaci.png', 80);
  await shot('#zyResult .rd-wrap', 'p-zy-rd-top.png', 80);
  await shot('#zyResult .rd-aspects', 'p-zy-aspects.png', 80);
  await shot('#zyResult .rd-masters', 'p-zy-masters.png', 80);
  await page.evaluate(() => { const els = document.querySelectorAll('#zyResult .tb-label'); for (const e of els) { if (e.textContent.indexOf('六 爻 爻 辞（原文') >= 0) { window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 80); break; } } });
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(shots, 'p-zy-yaoci.png') });

  // qimen
  await page.click('.tab[data-view="qimen"]'); await page.waitForTimeout(200);
  await page.click('#qmBtn'); await page.waitForTimeout(600);
  console.log('qm-plain blocks:', await page.locator('#qmResult .qm-plain').count());
  console.log('qm-plain text:', (await page.locator('#qmResult .qm-plain').innerText()).slice(0, 260).replace(/\n/g, ' | '));
  await shot('#qmResult .qm-plain', 'p-qm-plain.png', 80);
  const qov = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
  console.log('qimen scroll:', qov);

  // modal
  await page.click('.tab[data-view="gudian"]'); await page.waitForTimeout(200);
  await page.click('#gdGrid .gd-card[data-id="1"]'); await page.waitForTimeout(500);
  await page.evaluate(() => { const el = document.querySelector('#modalBody .rd-overview'); if (el) el.scrollIntoView(); window.scrollBy(0, -90); });
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(shots, 'p-gd-overview.png') });
  const ov = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll('#modalBody *').forEach(el => { if (el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflowX === 'visible') out.push(el.className + ':' + el.scrollWidth + '>' + el.clientWidth); });
    return out.slice(0, 8);
  });
  console.log('modal overflow:', ov);

  // mobile
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true });
  const mp = await mctx.newPage();
  await mp.goto(url + '#zhouyi', { waitUntil: 'load' });
  await mp.waitForTimeout(400);
  await mp.click('#zyAutoBtn'); await mp.waitForTimeout(700);
  const mob = await mp.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
  console.log('mobile zy:', mob);
  await mp.evaluate(() => { const el = document.querySelector('#zyResult .rd-plain'); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 80); });
  await mp.waitForTimeout(250);
  await mp.screenshot({ path: path.join(shots, 'p-m-zy-plain.png') });
  await mp.goto(url + '#qimen', { waitUntil: 'load' });
  await mp.waitForTimeout(400);
  await mp.click('#qmBtn'); await mp.waitForTimeout(600);
  const mob2 = await mp.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
  console.log('mobile qimen:', mob2);
  await mp.evaluate(() => { const el = document.querySelector('#qmResult .qm-plain'); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 80); });
  await mp.waitForTimeout(250);
  await mp.screenshot({ path: path.join(shots, 'p-m-qm-plain.png') });
  console.log('ERRORS:', errors.length ? errors.join('\n') : 'none');
  await browser.close();
})().catch(e => { console.error('INSPECT FAILED', e); process.exit(1); });
