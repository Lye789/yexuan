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
  // 周易
  await page.click('#zyCastBtn');
  await page.waitForTimeout(600);
  console.log('zhouyi aspects:', await page.locator('#zyResult .rd-aspects .asp-card').count(), 'masters:', await page.locator('#zyResult .rd-masters details').count(), 'yao details:', await page.locator('#zyResult .rd-yao').count());
  // clamp height of rd-wrap screenshots via clip on bounding box chunks
  const box = await page.locator('#zyResult .rd-wrap').boundingBox();
  console.log('rd-wrap box', box);
  await page.evaluate(() => document.querySelector('#zyResult .rd-wrap').scrollIntoView());
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(shots, 'i-zy-rd-top.png') });
  // scroll down within page to aspects
  await page.evaluate(() => { const el = document.querySelector('#zyResult .rd-aspects'); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 90); });
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(shots, 'i-zy-aspects.png') });
  await page.evaluate(() => { const el = document.querySelector('#zyResult .rd-masters'); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 90); });
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(shots, 'i-zy-masters.png') });
  // open first master fold
  await page.click('#zyResult .rd-masters details summary');
  await page.waitForTimeout(200);
  await page.evaluate(() => { const el = document.querySelector('#zyResult .rd-masters'); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 90); });
  await page.screenshot({ path: path.join(shots, 'i-zy-masters-open.png') });
  // liuyao
  await page.click('.tab[data-view="liuyao"]'); await page.waitForTimeout(200);
  await page.click('#lyAutoBtn'); await page.waitForTimeout(700);
  console.log('liuyao aspect cards:', await page.locator('#lyResult .ly-asp').count());
  await page.evaluate(() => { const el = document.querySelector('#lyResult .ly-aspects'); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 90); });
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(shots, 'i-ly-aspects.png') });
  // bazi
  await page.click('.tab[data-view="bazi"]'); await page.waitForTimeout(500);
  console.log('bazi aspects:', await page.locator('#bzResult .bz-asp').count(), 'summary:', await page.locator('#bzResult .bz-summary').count());
  await page.evaluate(() => { const el = document.querySelector('#bzResult .bz-summary'); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 90); });
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(shots, 'i-bz-summary.png') });
  await page.evaluate(() => { const el = document.querySelector('#bzResult .bz-aspects'); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 90); });
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(shots, 'i-bz-aspects.png') });
  await page.evaluate(() => { const el = document.querySelector('#bzResult .dy-scroll'); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 150); });
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(shots, 'i-bz-dayun.png') });
  // meihua
  await page.click('.tab[data-view="meihua"]'); await page.waitForTimeout(200);
  await page.click('#mhBtn'); await page.waitForTimeout(500);
  await page.evaluate(() => { const el = document.querySelector('#mhResult .rd-wrap'); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 90); });
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(shots, 'i-mh-rd.png') });
  // modal
  await page.click('.tab[data-view="gudian"]'); await page.waitForTimeout(200);
  await page.click('#gdGrid .gd-card[data-id="1"]'); await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(shots, 'i-gd-modal.png') });
  await page.evaluate(() => { const el = document.querySelector('#modalBody .rd-aspects'); if (el) el.scrollIntoView(); });
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(shots, 'i-gd-modal-rd.png') });
  // overflow check desktop
  const ov = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll('#modalBody *').forEach(el => { if (el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflowX === 'visible') out.push(el.className + ':' + el.scrollWidth + '>' + el.clientWidth); });
    return out.slice(0, 8);
  });
  console.log('modal overflow:', ov);
  // mobile
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true });
  const mp = await mctx.newPage();
  mp.on('pageerror', e => errors.push('MOBILE PAGEERROR: ' + e.message));
  await mp.goto(url + '#zhouyi', { waitUntil: 'load' });
  await mp.waitForTimeout(400);
  await mp.click('#zyCastBtn'); await mp.waitForTimeout(600);
  const mob = await mp.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
  console.log('mobile zy scrollWidth/innerWidth:', mob);
  await mp.evaluate(() => { const el = document.querySelector('#zyResult .rd-wrap'); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 80); });
  await mp.waitForTimeout(200);
  await mp.screenshot({ path: path.join(shots, 'i-m-zy-top.png') });
  await mp.evaluate(() => { const el = document.querySelector('#zyResult .rd-aspects'); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 80); });
  await mp.waitForTimeout(200);
  await mp.screenshot({ path: path.join(shots, 'i-m-zy-aspects.png') });
  await mp.goto(url + '#bazi', { waitUntil: 'load' });
  await mp.waitForTimeout(500);
  const mob2 = await mp.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
  console.log('mobile bazi scrollWidth/innerWidth:', mob2);
  await mp.evaluate(() => { const el = document.querySelector('#bzResult .bz-summary'); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 80); });
  await mp.waitForTimeout(200);
  await mp.screenshot({ path: path.join(shots, 'i-m-bz-summary.png') });
  await mp.evaluate(() => { const el = document.querySelector('#bzResult .bz-aspects'); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 80); });
  await mp.waitForTimeout(200);
  await mp.screenshot({ path: path.join(shots, 'i-m-bz-aspects.png') });
  await mp.goto(url + '#liuyao', { waitUntil: 'load' });
  await mp.waitForTimeout(400);
  await mp.click('#lyAutoBtn'); await mp.waitForTimeout(700);
  const mob3 = await mp.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
  console.log('mobile ly scrollWidth/innerWidth:', mob3);
  await mp.evaluate(() => { const el = document.querySelector('#lyResult .ly-aspects'); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 80); });
  await mp.waitForTimeout(200);
  await mp.screenshot({ path: path.join(shots, 'i-m-ly-aspects.png') });
  console.log('ERRORS:', errors.length ? errors.join('\n') : 'none');
  await browser.close();
})().catch(e => { console.error('INSPECT FAILED', e); process.exit(1); });
