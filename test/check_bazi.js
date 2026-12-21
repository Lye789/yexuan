const { chromium } = require('playwright-core');
const path = require('path'); const { pathToFileURL } = require('url');
(async () => {
  const url = pathToFileURL(path.join(__dirname, '..', '夜暄.html')).href;
  const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
  const page = await browser.newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto(url + '#bazi', { waitUntil: 'load' }); await page.waitForTimeout(400);
  const cases = [
    ['1995-08-15T14:30', 'male'], ['1990-01-01T00:10', 'female'], ['2000-06-06T23:30', 'male'],
    ['1988-02-04T10:00', 'female'], ['2024-05-06T10:00', 'male'], ['1975-11-20T06:20', 'female'],
    ['2003-03-21T18:45', 'male'], ['1962-07-08T12:00', 'female'], ['1999-12-31T22:00', 'male']
  ];
  for (const [t, g] of cases) {
    const out = await page.evaluate(([t, g]) => {
      const s = window.XJ.solarFromInput(t);
      const r = window.XJ.bazi.compute(s, g);
      const a = r.analysis;
      const html = window.XJ.bazi.render(r);
      return { gz: r.pillars.map(p => p.gz).join(' '), geju: a.geju, strength: r.strength, score: r.strengthScore, xi: a.xiTxt, ji: a.jiTxt, cur: a.cur ? a.cur.gz + ':' + a.cur.rating : 'none', ln: a.ln.gz + ':' + a.ln.rating, len: a.aspects.map(x => x.text.length).join(','), html: html.length };
    }, [t, g]);
    console.log(t, g, JSON.stringify(out));
  }
  const ly = await page.evaluate(() => {
    let bad = 0, n = 0;
    for (let k = 0; k < 300; k++) {
      const lines = []; for (let i = 0; i < 6; i++) lines.push(window.XJ.liuyao.castCoins());
      const b = window.XJ.liuyao.paipan(lines, Solar.fromYmdHms(2026, 12, 20, 21, 0, 0));
      const all = window.XJ.liuyao.analyzeAll(b);
      n += all.length;
      const html = window.XJ.liuyao.render(b, all[0], '', all);
      if (!html || html.indexOf('undefined') >= 0 || html.indexOf('NaN') >= 0) bad++;
    }
    return { n, bad };
  });
  console.log('liuyao random:', ly);
  console.log('errors:', errs.length ? errs : 'none');
  await browser.close();
})();
