const { chromium } = require('playwright-core');
const path = require('path');
const { pathToFileURL } = require('url');
(async () => {
  const root = path.resolve(__dirname, '..');
  const url = pathToFileURL(path.join(root, 'site', 'index.html')).href;
  const shots = path.join(__dirname, 'shots');
  const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await page.goto(url, { waitUntil: 'load' }); await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(shots, 'site-top.png') });
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 700) { await page.evaluate(v => window.scrollTo(0, v), y); await page.waitForTimeout(160); }
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(shots, 'site-full.png'), fullPage: true });
  // 每日文案区块：截图 + 演示胶囊单击复制 / 双击换一句
  const dailyTxt = (await page.textContent('#demoPillText')).trim();
  await page.locator('#daily').scrollIntoViewIfNeeded(); await page.waitForTimeout(650);
  await page.locator('#daily').screenshot({ path: path.join(shots, 'site-daily.png') });
  await page.click('#demoPill'); await page.waitForTimeout(520);
  const dState1 = (await page.textContent('#demoState')).trim();
  const kept = (await page.textContent('#demoPillText')).trim() === dailyTxt;
  await page.waitForTimeout(1700);
  const idx0 = Number(await page.locator('#demoPill').getAttribute('data-idx'));
  await page.dblclick('#demoPill'); await page.waitForTimeout(160);
  const dailyTxt2 = (await page.textContent('#demoPillText')).trim();
  const dState2 = (await page.textContent('#demoState')).trim();
  const idx1 = Number(await page.locator('#demoPill').getAttribute('data-idx'));
  const dInfo = await page.evaluate(() => ({ navDaily: document.querySelectorAll('a[href="#daily"]').length, sampleCount: document.querySelectorAll('.dsample li').length, facts: Array.from(document.querySelectorAll('.dfact b')).map(b => b.textContent) }));
  console.log('daily demo:', JSON.stringify({ clickState: dState1, kept: kept, dblChanged: dailyTxt2 !== dailyTxt, dblState: dState2, idx0: idx0, idx1: idx1, notSame: idx1 !== idx0, navDaily: dInfo.navDaily, sampleCount: dInfo.sampleCount, facts: dInfo.facts, sample: dailyTxt2.slice(0, 18) }));
  const info = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth, iw: window.innerWidth,
    dl: Array.from(document.querySelectorAll('a[href^="download/"]')).map(a => a.getAttribute('href')),
    web: Array.from(document.querySelectorAll('a[href^="https://www.workbuddy.cn"]')).length,
    imgs: Array.from(document.images).filter(i => !i.complete || !i.naturalWidth).map(i => i.getAttribute('src')),
    dupIds: (() => { const seen = {}, d = []; document.querySelectorAll('[id]').forEach(e => { if (seen[e.id]) d.push(e.id); seen[e.id] = 1; }); return d; })(),
    clLinks: document.querySelectorAll('a[href="changelog.html"]').length,
  }));
  console.log('desktop', JSON.stringify(info));
  // click download to verify it triggers a download of the zip
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 8000 }).catch(() => null), page.click('.btn-dl')]);
  console.log('download event:', dl ? dl.suggestedFilename() : 'none');
  // 更新日志页
  const clUrl = pathToFileURL(path.join(root, 'site', 'changelog.html')).href;
  const cp = await ctx.newPage();
  cp.on('pageerror', e => errs.push('CL PAGEERROR ' + e.message));
  cp.on('console', m => { if (m.type() === 'error') errs.push('CL CONSOLE ' + m.text()); });
  await cp.goto(clUrl, { waitUntil: 'load' }); await cp.waitForTimeout(500);
  const clInfo = await cp.evaluate(() => ({
    title: document.title,
    vers: Array.from(document.querySelectorAll('.ver-num')).map(e => e.textContent),
    cards: document.querySelectorAll('.ver').length,
    curTags: Array.from(document.querySelectorAll('.ver-tag:not(.old)')).map(e => e.textContent),
    items: document.querySelectorAll('.ver-body li').length,
    back: Array.from(document.querySelectorAll('a[href^="index.html"]')).length,
    sw: document.documentElement.scrollWidth, iw: window.innerWidth,
    imgs: Array.from(document.images).filter(i => !i.complete || !i.naturalWidth).map(i => i.getAttribute('src')),
  }));
  console.log('changelog desktop:', JSON.stringify(clInfo));
  await cp.screenshot({ path: path.join(shots, 'site-changelog.png'), fullPage: true });
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true });
  const mp = await mctx.newPage();
  await mp.goto(url, { waitUntil: 'load' }); await mp.waitForTimeout(700);
  const mh = await mp.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < mh; y += 600) { await mp.evaluate(v => window.scrollTo(0, v), y); await mp.waitForTimeout(120); }
  await mp.evaluate(() => window.scrollTo(0, 0)); await mp.waitForTimeout(500);
  console.log('mobile sw/iw:', await mp.evaluate(() => document.documentElement.scrollWidth + '/' + window.innerWidth), 'height', mh);
  await mp.locator('#daily').scrollIntoViewIfNeeded(); await mp.waitForTimeout(550);
  await mp.locator('#daily').screenshot({ path: path.join(shots, 'site-daily-m.png') });
  console.log('mobile daily width:', await mp.evaluate(() => { const s = document.querySelector('#demoPill').getBoundingClientRect(); const c = document.querySelector('.daily-card').getBoundingClientRect(); return { pillLeft: Math.round(s.left), pillRight: Math.round(s.right), cardLeft: Math.round(c.left), cardRight: Math.round(c.right), winW: innerWidth, sw: document.documentElement.scrollWidth }; }));
  await mp.screenshot({ path: path.join(shots, 'site-mobile.png'), fullPage: true });
  const mcp = await mctx.newPage();
  mcp.on('pageerror', e => errs.push('CL M PAGEERROR ' + e.message));
  mcp.on('console', m => { if (m.type() === 'error') errs.push('CL M CONSOLE ' + m.text()); });
  await mcp.goto(clUrl, { waitUntil: 'load' }); await mcp.waitForTimeout(500);
  console.log('changelog mobile sw/iw:', await mcp.evaluate(() => document.documentElement.scrollWidth + '/' + window.innerWidth), 'cards', await mcp.evaluate(() => document.querySelectorAll('.ver').length));
  await mcp.screenshot({ path: path.join(shots, 'site-changelog-m.png'), fullPage: true });
  console.log('errors:', errs.length ? errs.join(' | ') : 'none');
  await browser.close();
})();
