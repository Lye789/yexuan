const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

(async () => {
  const root = path.resolve(__dirname, '..');
  const url = pathToFileURL(path.join(root, '夜暄.html')).href;
  const shots = path.join(__dirname, 'shots');
  fs.mkdirSync(shots, { recursive: true });
  const browser = await chromium.launch({
    executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    headless: true
  });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });

  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(500);
  console.log('title:', await page.title());
  await page.screenshot({ path: path.join(shots, '01-zhouyi-empty.png') });

  // 顶栏每日文案：520 句、状态存本地；单击复制、双击随机抽下一句（不重复、不按列表顺序）、刷新不重置、跨天自动换新
  const dailyTxt = (await page.textContent('#topDailyText')).trim();
  const dailyInfo = await page.evaluate(() => {
    const st = JSON.parse(localStorage.getItem('yx.daily.v1') || 'null');
    return { n: (window.XJ_DAILY || []).length, tag: document.querySelector('#topDaily .td-tag').textContent, inList: window.XJ_DAILY.indexOf(document.querySelector('#topDailyText').textContent), date: st && st.date, deck: st && st.deck ? st.deck.length : -1, idx: st && st.idx };
  });
  console.log('daily: tag=' + dailyInfo.tag, 'list=' + dailyInfo.n, 'idx=' + dailyInfo.inList, 'stateIdx=' + dailyInfo.idx, 'stateDate=' + dailyInfo.date, 'deck=' + dailyInfo.deck, 'text=' + dailyTxt.slice(0, 16) + '…', 'nonEmpty=' + (dailyTxt.length >= 8));
  await page.click('#topDaily'); await page.waitForTimeout(520);
  console.log('daily click copy toast:', (await page.textContent('#toast')).trim(), '| shown:', (await page.locator('#toast').getAttribute('class')).includes('show'), '| text kept:', (await page.textContent('#topDailyText')).trim() === dailyTxt);
  await page.waitForTimeout(2100);
  const seq = [dailyTxt]; let deckLeft = dailyInfo.deck;
  for (let k = 0; k < 7; k++) {
    await page.dblclick('#topDaily'); await page.waitForTimeout(90);
    seq.push((await page.textContent('#topDailyText')).trim());
    deckLeft = await page.evaluate(() => JSON.parse(localStorage.getItem('yx.daily.v1')).deck.length);
  }
  const seqIdx = await page.evaluate(s => s.map(t => window.XJ_DAILY.indexOf(t)), seq);
  const seqOk = seqIdx.every(v => v >= 0) && new Set(seqIdx).size === seqIdx.length;
  const seqSteps = seqIdx.slice(1).filter((v, i) => v === (seqIdx[i] + 1) % dailyInfo.n).length;
  console.log('daily random draws idx:', seqIdx.join(','), '| allInList&noRepeat=' + seqOk, '| sequentialSteps=' + seqSteps + '/' + (seqIdx.length - 1), '| deckLeft=' + deckLeft, '| deckDec=' + (dailyInfo.deck - deckLeft === 7), '| toast=' + (await page.textContent('#toast')).trim(), '| noSelect=' + await page.evaluate(() => getSelection().toString() === ''));
  const afterTxt = seq[seq.length - 1];
  // 刷新后保持当前这句（不再跳回开头）
  await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(550);
  const reloadTxt = (await page.textContent('#topDailyText')).trim();
  console.log('daily reload keeps current:', reloadTxt === afterTxt, '| text=' + reloadTxt.slice(0, 16) + '…');
  // 跨天：把本地日期改成昨天后重载，应自动换成新一天、重新洗满整副牌，且不与昨天最后一句相同
  await page.evaluate(() => { const st = JSON.parse(localStorage.getItem('yx.daily.v1')); st.date = '2000-01-01'; localStorage.setItem('yx.daily.v1', JSON.stringify(st)); });
  await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(500);
  const roll = await page.evaluate(() => { const st = JSON.parse(localStorage.getItem('yx.daily.v1')); return { date: st.date, deck: st.deck.length, idx: st.idx, text: document.querySelector('#topDailyText').textContent, idxOk: st.idx === window.XJ_DAILY.indexOf(document.querySelector('#topDailyText').textContent) }; });
  console.log('daily rollover new day:', 'date=' + roll.date, 'deck=' + roll.deck, 'idx=' + roll.idx, 'idxOk=' + roll.idxOk, 'fresh=' + (roll.text !== afterTxt && roll.deck === dailyInfo.n - 1));

  // 周易 面板初始状态：铜钱模式显示摇卦区、不显示时间输入
  console.log('zhouyi coin visible/time hidden:', await page.locator('#zyCoinBox').isVisible(), !(await page.locator('#zyTimeBox').isVisible()), 'slots:', await page.locator('#zySlots .coin-slot').count());
  // 周易 铜钱：先逐爻摇两次，再一键成卦
  await page.click('#zyTossBtn'); await page.waitForTimeout(260);
  await page.click('#zyTossBtn'); await page.waitForTimeout(260);
  console.log('zhouyi toss btn:', (await page.textContent('#zyTossBtn')).trim(), 'done slots:', await page.locator('#zySlots .coin-slot.done').count());
  const zySlotOrder = await page.evaluate(() => Array.from(document.querySelectorAll('#zySlots .coin-slot')).map(e => ({ y: Math.round(e.getBoundingClientRect().top), pos: e.querySelector('.sl-idx').textContent, cur: e.classList.contains('cur'), done: e.classList.contains('done') })).sort((a, b) => a.y - b.y).map(o => o.pos + (o.cur ? '★' : o.done ? '✓' : '·')));
  console.log('zhouyi slots top->bottom:', zySlotOrder.join(' '), '| bottomUp=' + (zySlotOrder.join(',') === '上爻·,五爻·,四爻·,三爻★,二爻✓,初爻✓'));
  await page.click('#zyAutoBtn');
  await page.waitForTimeout(700);
  console.log('zhouyi result head:', (await page.textContent('#zyResult .result-head h2')).trim());
  console.log('zhouyi sub:', (await page.textContent('#zyResult .result-head .sub')).trim());
  const zyCastOrder = await page.evaluate(() => Array.from(document.querySelectorAll('#zyResult .zy-line')).map(e => e.querySelector('b').textContent));
  console.log('zhouyi cast list top->bottom:', zyCastOrder.join(' '), '| bottomUp=' + (zyCastOrder.join(',') === '上爻,五爻,四爻,三爻,二爻,初爻'), '| caption=' + (await page.textContent('#zyResult .zy-cast-cap')).trim());
  console.log('zhouyi cast lines:', await page.locator('#zyResult .zy-line').count(), 'method note:', await page.locator('#zyResult .method-note').count());
  console.log('zhouyi reading aspects:', await page.locator('#zyResult .rd-aspects .asp-card').count(), 'masters:', await page.locator('#zyResult .rd-masters details').count());
  const zyText = await page.textContent('#zyResult');
  console.log('zhouyi reading tokens:', ['名家', '诸家', '传统解卦', '运势', '事业', '财运', '情感', '学业', '健康', '出行'].map(k => k + ':' + zyText.includes(k)).join(' '));
  console.log('zhouyi plain block:', await page.locator('#zyResult .rd-plain').count(), 'asp-plain:', await page.locator('#zyResult .asp-plain').count(), 'gy-plain:', await page.locator('#zyResult .gy-plain').count(), 'yao baihua:', await page.locator('#zyResult .gy-plain-inline').count(), 'sample:', (await page.locator('#zyResult .rd-plain p').first().textContent()).slice(0, 26));
  // 周易 时间起卦：切换后只显示时间输入，不显示摇卦区
  await page.click('input[name="zyMode"][value="time"]', { force: true });
  await page.waitForTimeout(150);
  console.log('zhouyi time mode -> coin hidden/time visible:', !(await page.locator('#zyCoinBox').isVisible()), await page.locator('#zyTimeBox').isVisible());
  await page.fill('#zyTime', '2026-12-20T22:30');
  await page.click('#zyTimeBtn');
  await page.waitForTimeout(500);
  console.log('zhouyi time sub:', (await page.textContent('#zyResult .result-head .sub')).trim(), 'cast rows:', await page.locator('#zyResult .zy-line').count(), 'formula:', await page.locator('#zyResult .mh-formula').count());
  await page.screenshot({ path: path.join(shots, '02-zhouyi-result.png'), fullPage: true });

  // 六爻
  await page.click('.tab[data-view="liuyao"]');
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(shots, '03-liuyao-empty.png') });
  console.log('liuyao mode default coin visible/time hidden:', await page.locator('#lyCoinBox').isVisible(), !(await page.locator('#lyTimeBox').isVisible()));
  // 逐爻摇 2 次
  await page.click('#lyTossBtn'); await page.waitForTimeout(250);
  await page.click('#lyTossBtn'); await page.waitForTimeout(250);
  console.log('liuyao toss btn:', (await page.textContent('#lyTossBtn')).trim());
  const lySlotOrder = await page.evaluate(() => Array.from(document.querySelectorAll('#lySlots .coin-slot')).map(e => ({ y: Math.round(e.getBoundingClientRect().top), pos: e.querySelector('.sl-idx').textContent, cur: e.classList.contains('cur'), done: e.classList.contains('done') })).sort((a, b) => a.y - b.y).map(o => o.pos + (o.cur ? '★' : o.done ? '✓' : '·')));
  console.log('liuyao slots top->bottom:', lySlotOrder.join(' '), '| bottomUp=' + (lySlotOrder.join(',') === '上爻·,五爻·,四爻·,三爻★,二爻✓,初爻✓'));
  await page.screenshot({ path: path.join(shots, '04-liuyao-tossing.png') });
  await page.click('#lyAutoBtn');
  await page.waitForTimeout(600);
  console.log('liuyao result head:', (await page.textContent('#lyResult .result-head h2')).trim());
  console.log('liuyao rows:', await page.locator('#lyResult .ly-row').count());
  console.log('liuyao aspect cards:', await page.locator('#lyResult .ly-asp').count(), 'method note:', await page.locator('#lyResult .method-note').count());
  console.log('liuyao coin sub:', (await page.textContent('#lyResult .result-head .sub')).trim());
  await page.screenshot({ path: path.join(shots, '05-liuyao-result.png'), fullPage: true });

  // 六爻 时间起卦 + 用神类别
  await page.click('input[name="lyMode"][value="time"]', { force: true });
  await page.selectOption('#lyType', 'wealth');
  await page.click('#lyTimeBtn');
  await page.waitForTimeout(600);
  console.log('liuyao time mode -> coin hidden/time visible:', !(await page.locator('#lyCoinBox').isVisible()), await page.locator('#lyTimeBox').isVisible());
  console.log('liuyao time head:', (await page.textContent('#lyResult .result-head h2')).trim());
  console.log('liuyao time sub:', (await page.textContent('#lyResult .result-head .sub')).trim());
  console.log('liuyao verdict:', (await page.textContent('#lyResult .jd-title')).trim());
  await page.screenshot({ path: path.join(shots, '06-liuyao-time.png'), fullPage: true });

  // 梅花
  await page.click('.tab[data-view="meihua"]');
  await page.waitForTimeout(200);
  await page.click('#mhBtn');
  await page.waitForTimeout(500);
  console.log('meihua head:', (await page.textContent('#mhResult .result-head h2')).trim());
  console.log('meihua reading aspects:', await page.locator('#mhResult .rd-aspects .asp-card').count(), 'method note:', await page.locator('#mhResult .method-note').count());
  await page.screenshot({ path: path.join(shots, '07-meihua-result.png'), fullPage: true });
  // 数字起卦 3,5
  await page.click('input[name="mhMode"][value="num"]', { force: true });
  await page.fill('#mhN1', '3'); await page.fill('#mhN2', '5');
  await page.click('#mhBtn'); await page.waitForTimeout(500);
  console.log('meihua num head:', (await page.textContent('#mhResult .result-head h2')).trim());
  const mhText = await page.textContent('#mhResult');
  console.log('meihua contains 火风鼎:', mhText.includes('火风鼎'), 'contains 二爻:', mhText.includes('二爻'));

  // 奇门
  await page.click('.tab[data-view="qimen"]');
  await page.waitForTimeout(300);
  console.log('qimen default head:', (await page.textContent('#qmResult .result-head h2')).trim());
  await page.fill('#qmTime', '2026-12-11T11:33');
  await page.click('#qmBtn');
  await page.waitForTimeout(500);
  console.log('qimen test head:', (await page.textContent('#qmResult .result-head h2')).trim());
  console.log('qimen cells:', await page.locator('#qmResult .qm-cell').count(), 'method note:', await page.locator('#qmResult .method-note').count());
  console.log('qimen plain:', await page.locator('#qmResult .qm-plain').count(), 'paragraphs:', await page.locator('#qmResult .qm-plain p').count());
  const qmText = await page.textContent('#qmResult');
  ['天蓬', '休门', '值符', '阴遁', '大雪', '下元', '己', '空', '马', '刑', '迫'].forEach(k => { if (!qmText.includes(k)) console.log('  missing qimen token:', k); });
  await page.screenshot({ path: path.join(shots, '08-qimen-result.png'), fullPage: true });

  // 八字
  await page.click('.tab[data-view="bazi"]');
  await page.waitForTimeout(400);
  console.log('bazi head:', (await page.textContent('#bzResult .result-head h2')).trim());
  await page.fill('#bzTime', '2024-05-06T10:00');
  await page.click('#bzBtn'); await page.waitForTimeout(500);
  console.log('bazi test head:', (await page.textContent('#bzResult .result-head h2')).trim());
  console.log('bazi dayun cards:', await page.locator('#bzResult .dy-card').count());
  console.log('bazi detail aspects:', await page.locator('#bzResult .bz-asp').count(), 'summary:', await page.locator('#bzResult .bz-summary').count(), 'method note:', await page.locator('#bzResult .method-note').count());
  const bzText = await page.textContent('#bzResult');
  console.log('bazi tokens:', ['格局', '喜用', '忌神', '当 前 大 运', '今 年 流 年', '性格'].map(k => k + ':' + bzText.includes(k)).join(' '));
  await page.screenshot({ path: path.join(shots, '09-bazi-result.png'), fullPage: true });

  // 卦典
  await page.click('.tab[data-view="gudian"]');
  await page.waitForTimeout(300);
  console.log('gd cards:', await page.locator('#gdGrid .gd-card').count());
  await page.fill('#gdSearch', '坎');
  await page.waitForTimeout(200);
  console.log('gd search 坎:', (await page.textContent('#gdCount')).trim());
  await page.fill('#gdSearch', '');
  await page.waitForTimeout(200);
  await page.click('#gdGrid .gd-card[data-id="1"]');
  await page.waitForTimeout(400);
  console.log('modal open:', await page.locator('#modal.open').count(), 'title:', (await page.textContent('#modalBody h3')).trim());
  console.log('modal reading aspects:', await page.locator('#modalBody .rd-aspects .asp-card').count(), 'masters:', await page.locator('#modalBody .rd-masters details').count(), 'yao folds:', await page.locator('#modalBody .yao-fold').count());
  console.log('modal plain:', await page.locator('#modalBody .rd-plain').count(), 'asp-plain:', await page.locator('#modalBody .asp-plain').count());
  await page.screenshot({ path: path.join(shots, '10-gudian-modal.png') });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(shots, '11-gudian-grid.png') });

  // 移动端
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true });
  const mp = await mctx.newPage();
  mp.on('pageerror', e => errors.push('MOBILE PAGEERROR: ' + e.message));
  await mp.goto(url + '#qimen', { waitUntil: 'load' });
  await mp.waitForTimeout(500);
  await mp.screenshot({ path: path.join(shots, '12-mobile-qimen.png'), fullPage: true });
  await mp.goto(url + '#liuyao', { waitUntil: 'load' });
  await mp.waitForTimeout(400);
  await mp.click('#lyAutoBtn');
  await mp.waitForTimeout(700);
  await mp.screenshot({ path: path.join(shots, '13-mobile-liuyao.png'), fullPage: true });

  console.log('ERRORS:', errors.length ? '\n' + errors.join('\n') : 'none');
  await browser.close();
})().catch(e => { console.error('TEST FAILED', e); process.exit(1); });
