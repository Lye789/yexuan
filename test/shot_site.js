const { chromium } = require('playwright-core');
const path = require('path');
const { pathToFileURL } = require('url');
(async () => {
  const root = path.resolve(__dirname, '..');
  const url = pathToFileURL(path.join(root, '夜暄.html')).href;
  const out = path.join(root, 'site', 'assets');
  const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5 });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(500);
  const snap = async (name) => { await page.waitForTimeout(350); await page.screenshot({ path: path.join(out, name), type: 'jpeg', quality: 88 }); console.log('shot', name); };
  const scrollTo = async (sel, off) => { await page.evaluate(([s, o]) => { const el = document.querySelector(s); if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - o); }, [sel, off]); };

  // 1 周易
  await page.click('#zyAutoBtn'); await page.waitForTimeout(700);
  await page.evaluate(() => window.scrollTo(0, 0)); await snap('s1-zhouyi.jpg');
  await scrollTo('#zyResult .rd-plain', 120); await snap('s2-zhouyi-plain.jpg');
  // 3 六爻
  await page.click('.tab[data-view="liuyao"]'); await page.waitForTimeout(250);
  await page.click('#lyAutoBtn'); await page.waitForTimeout(700);
  await scrollTo('#lyResult', 116); await snap('s3-liuyao.jpg');
  // 4 奇门
  await page.click('.tab[data-view="qimen"]'); await page.waitForTimeout(250);
  await page.click('#qmBtn'); await page.waitForTimeout(700);
  await scrollTo('#qmResult', 116); await snap('s4-qimen.jpg');
  // 5 八字
  await page.click('.tab[data-view="bazi"]'); await page.waitForTimeout(250);
  await page.fill('#bzTime', '1998-08-08T08:08'); await page.click('#bzBtn'); await page.waitForTimeout(800);
  await scrollTo('#bzResult', 116); await snap('s5-bazi.jpg');
  // 6 卦典
  await page.click('.tab[data-view="gudian"]'); await page.waitForTimeout(250);
  await page.click('#gdGrid .gd-card[data-id="1"]'); await page.waitForTimeout(700);
  await snap('s6-guadian.jpg');
  await page.evaluate(() => { const el = document.querySelector('#modalBody .rd-plain'); if (el) el.scrollIntoView(); window.scrollBy(0, -120); }); await snap('s7-gudian-plain.jpg');
  console.log('errors:', errs.length ? errs.join(' | ') : 'none');
  await browser.close();
})();
