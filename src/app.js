/* ============ 夜暄 · 界面交互 ============ */
(function () {
  'use strict';
  const X = window.XJ;
  const $ = s => document.querySelector(s);
  const $$ = s => Array.prototype.slice.call(document.querySelectorAll(s));
  let toastTimer = null;

  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }
  function radioVal(name) {
    const el = document.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : '';
  }
  function nowSolar() {
    try { return Solar.fromDate(new Date()); }
    catch (e) { const d = new Date(); return Solar.fromYmdHms(d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getHours(), d.getMinutes(), 0); }
  }

  /* ---------- 顶栏此刻干支 ---------- */
  function updateTopNow() {
    try {
      const gz = X.gzOf(nowSolar());
      const l = gz.lunar;
      $('#topNow').innerHTML = '<span class="dot"></span>' + gz.year + '年　' + gz.month + '月　' + gz.day + '日　' + gz.time + '时' +
        '<br><span style="opacity:.68;font-size:11.5px;letter-spacing:.1em">农历' + X.lunarText(l) + ' · 属' + l.getYearShengXiaoExact() + '</span>';
    } catch (e) { /* ignore */ }
  }

  /* ---------- 顶栏每日文案（五百二十句：每天随机开篇，双击随机抽下一句不重复；状态存本地，刷新不重置） ---------- */
  const DAILY_COPY = window.XJ_DAILY || [];
  const DAILY_KEY = 'yx.daily.v1';
  let dailyState = null;
  let dailyMem = null;
  function dailyDateKey(d) {
    const p = n => (n < 10 ? '0' : '') + n;
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function dailyRead() {
    try {
      const raw = window.localStorage.getItem(DAILY_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return dailyMem; }
  }
  function dailyWrite(st) {
    dailyMem = st;
    try { window.localStorage.setItem(DAILY_KEY, JSON.stringify(st)); } catch (e) { /* 本地存储不可用时退回内存态 */ }
  }
  function dailyAll() {
    const all = [];
    for (let i = 0; i < DAILY_COPY.length; i++) all.push(i);
    return all;
  }
  function dailyShuffle(arr, avoid) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    if (avoid != null && a.length > 1 && a[0] === avoid) {
      const k = 1 + Math.floor(Math.random() * (a.length - 1));
      const t = a[0]; a[0] = a[k]; a[k] = t;
    }
    return a;
  }
  function dailyValid(st, today) {
    return !!(st && st.date === today && st.n === DAILY_COPY.length && typeof st.idx === 'number' && st.idx >= 0 && st.idx < DAILY_COPY.length && Array.isArray(st.deck));
  }
  function dailyEnsure(d) {
    const today = dailyDateKey(d);
    const st = dailyState || dailyRead();
    if (dailyValid(st, today)) { dailyState = st; return st; }
    const avoid = (st && typeof st.idx === 'number' && st.idx >= 0 && st.idx < DAILY_COPY.length) ? st.idx : null;
    const deck = dailyShuffle(dailyAll(), avoid);
    dailyState = { date: today, n: DAILY_COPY.length, idx: deck.shift(), deck: deck };
    dailyWrite(dailyState);
    return dailyState;
  }
  function dailyCopyOf(d) {
    if (!DAILY_COPY.length) return '';
    return DAILY_COPY[dailyEnsure(d).idx];
  }
  function dailyNext(d) {
    if (DAILY_COPY.length < 2) return false;
    const st = dailyEnsure(d);
    if (!st.deck.length) {
      const rest = dailyAll().filter(i => i !== st.idx);
      st.deck = dailyShuffle(rest, null);
    }
    let next = st.deck.shift();
    if (next === st.idx) { st.deck.push(next); next = st.deck.shift(); }
    st.idx = next;
    dailyWrite(st);
    return true;
  }
  function legacyCopy(s) {
    const ta = document.createElement('textarea');
    ta.value = s; ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
  function copyPlain(s) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(s).then(() => true, () => legacyCopy(s));
    }
    return Promise.resolve(legacyCopy(s));
  }
  function updateTopDaily(flip) {
    const tx = $('#topDailyText'), el = $('#topDaily');
    if (!tx) return;
    const txt = dailyCopyOf(new Date());
    if (txt && tx.textContent !== txt) {
      tx.textContent = txt;
      if (flip && el) {
        el.classList.remove('td-flip');
        void el.offsetWidth;
        el.classList.add('td-flip');
      }
    }
    if (el) el.title = '单击复制 · 双击换一句：' + txt;
  }
  (function initDaily() {
    const el = $('#topDaily');
    if (!el) return;
    let clickTimer = null;
    el.addEventListener('click', () => {
      clearTimeout(clickTimer);
      clickTimer = setTimeout(() => {
        clickTimer = null;
        const tx = $('#topDailyText');
        const txt = tx ? tx.textContent : '';
        if (!txt) return;
        copyPlain(txt).then(ok => toast(ok ? '已复制今日文案' : '复制失败，请手动选择文字'));
      }, 260);
    });
    el.addEventListener('animationend', e => {
      if (e.animationName === 'tdFlip') el.classList.remove('td-flip');
    });
    el.addEventListener('dblclick', e => {
      e.preventDefault();
      if (clickTimer) { clearTimeout(clickTimer); clickTimer = null; }
      if (!dailyNext(new Date())) return;
      updateTopDaily(true);
      const sel = window.getSelection && window.getSelection();
      if (sel && sel.removeAllRanges) sel.removeAllRanges();
      toast('已换一句 · 双击可继续换');
    });
  })();

  /* ---------- 标签切换 ---------- */
  function activateView(name) {
    const btn = document.querySelector('.tab[data-view="' + name + '"]');
    if (!btn) return false;
    $$('.tab').forEach(b => b.classList.toggle('active', b === btn));
    $$('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + name));
    return true;
  }
  $$('.tab').forEach(btn => {
    btn.addEventListener('click', () => {
      activateView(btn.dataset.view);
      if (history.replaceState) history.replaceState(null, '', '#' + btn.dataset.view);
      window.scrollTo(0, 0);
    });
  });
  (function initHash() {
    const h = (location.hash || '').replace('#', '');
    if (h) activateView(h);
    window.addEventListener('hashchange', () => {
      const hh = (location.hash || '').replace('#', '');
      if (hh) activateView(hh);
    });
  })();

  /* ---------- 通用：铜钱摇卦面板 ---------- */
  /* 摇卦槽位：自上而下为上爻→初爻（初爻在最底，自下而上成卦） */
  function slotsHTML(lines) {
    let h = '';
    for (let i = 5; i >= 0; i--) {
      const c = lines[i];
      const cur = i === lines.length && lines.length < 6;
      const coinTxt = c ? c.coins.map(x => x ? '正' : '反').join(' ') : '';
      h += '<div class="coin-slot' + (c ? ' done' : '') + (cur ? ' cur' : '') + (c && c.moving ? ' moving' : '') + '" data-yao="' + (i + 1) + '">' +
        '<div class="sl-idx">' + X.YAO_POS[i] + '</div>' +
        '<div class="sl-res">' + (c ? c.label + (c.yang ? ' · 阳' : ' · 阴') + (c.moving ? ' · 动' : '') + '<small>' + coinTxt + '</small>' : (cur ? '待 摇' : '—')) + '</div>' +
        '<div class="sl-bar">' + (c ? X.yaoBar(c.yang, c.moving) : '') + '</div>' +
        '</div>';
    }
    return h;
  }
  function coinsHTML(c) {
    return c.coins.map((x, i) => '<div class="coin ' + (x ? '' : 'tail ') + 'tossing" style="animation-delay:' + (i * 90) + 'ms"><span>' + (x ? '正' : '反') + '</span></div>').join('') +
      '<div class="coin-note">' + c.label + '（' + (c.yang ? '阳' : '阴') + (c.moving ? ' · 动爻' : ' · 静') + '）</div>';
  }
  function tossBtnText(n) {
    return n >= 6 ? '六 爻 已 成' : '摇 ' + ['初', '二', '三', '四', '五', '上'][n] + ' 爻';
  }

  /* ---------- 周易占筮 ---------- */
  const ZY = { lines: [] };
  const ZY_EMPTY = $('#zyResult').innerHTML;
  function zyMode() {
    const m = radioVal('zyMode');
    $('#zyCoinBox').hidden = m !== 'coins';
    $('#zyTimeBox').hidden = m !== 'time';
    return m;
  }
  function renderZySlots() {
    $('#zySlots').innerHTML = slotsHTML(ZY.lines);
    const btn = $('#zyTossBtn');
    btn.disabled = ZY.lines.length >= 6;
    btn.textContent = tossBtnText(ZY.lines.length);
  }
  function zyQuestionLabel(mode) {
    const q = $('#zyQuestion').value.trim();
    return (q ? '占：' + q + ' · ' : '') + mode;
  }
  function zyRunCoins(snapshot) {
    $('#zyResult').innerHTML = X.zhouyi.renderResult(snapshot, { label: zyQuestionLabel('铜钱摇卦'), solar: nowSolar(), coins: snapshot });
    $('#zyResult').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  $$('input[name="zyMode"]').forEach(r => r.addEventListener('change', zyMode));
  function zyToss() {
    if (ZY.lines.length >= 6) return;
    const c = X.liuyao.castCoins();
    ZY.lines.push(c);
    renderZySlots();
    $('#zyCoins').innerHTML = coinsHTML(c);
    if (ZY.lines.length === 6) {
      const snapshot = ZY.lines.slice();
      setTimeout(() => zyRunCoins(snapshot), 420);
    }
  }
  function zyReset() {
    ZY.lines = [];
    $('#zyCoins').innerHTML = '';
    renderZySlots();
    $('#zyResult').innerHTML = ZY_EMPTY;
  }
  $('#zyTossBtn').addEventListener('click', zyToss);
  $('#zyAutoBtn').addEventListener('click', () => {
    if (ZY.lines.length >= 6) return;
    while (ZY.lines.length < 6) ZY.lines.push(X.liuyao.castCoins());
    renderZySlots();
    $('#zyCoins').innerHTML = coinsHTML(ZY.lines[5]);
    zyRunCoins(ZY.lines.slice());
  });
  $('#zyResetBtn').addEventListener('click', zyReset);
  $('#zyTimeBtn').addEventListener('click', () => {
    const solar = X.solarFromInput($('#zyTime').value);
    if (!solar) { toast('请选择起卦时间'); return; }
    const r = X.zhouyi.castByTime(solar);
    ZY.lines = [];
    $('#zyCoins').innerHTML = '';
    renderZySlots();
    $('#zyResult').innerHTML = X.zhouyi.renderResult(r.lines, { label: zyQuestionLabel('时间起卦'), solar: solar, formula: r.r.formula });
    $('#zyResult').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  /* ---------- 六爻纳甲 ---------- */
  const LY = { mode: 'coins', lines: [] };
  const LY_EMPTY = $('#lyResult').innerHTML;
  X.liuyao.YONGSHEN_TYPES.forEach((t, i) => {
    const o = document.createElement('option');
    o.value = t.key; o.textContent = t.label;
    $('#lyType').appendChild(o);
  });
  $('#lyType').value = 'self';

  function renderLySlots() {
    $('#lySlots').innerHTML = slotsHTML(LY.lines);
    const btn = $('#lyTossBtn');
    btn.disabled = LY.lines.length >= 6;
    btn.textContent = tossBtnText(LY.lines.length);
  }
  function showCoins(c) {
    $('#lyCoins').innerHTML = coinsHTML(c);
  }
  function runLiuyao(lines, solar, modeLabel) {
    const bench = X.liuyao.paipan(lines, solar || nowSolar());
    const analysis = X.liuyao.analyze(bench, $('#lyType').value);
    const all = X.liuyao.analyzeAll(bench);
    const q = $('#lyQuestion').value.trim();
    const title = [(q ? '占：' + q : ''), modeLabel].filter(Boolean).join(' · ');
    $('#lyResult').innerHTML = X.liuyao.render(bench, analysis, title, all);
    $('#lyResult').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  function lyReset() {
    LY.lines = [];
    $('#lyCoins').innerHTML = '';
    renderLySlots();
    $('#lyResult').innerHTML = LY_EMPTY;
  }
  function lyToss() {
    if (LY.lines.length >= 6) return;
    const c = X.liuyao.castCoins();
    LY.lines.push(c);
    renderLySlots();
    showCoins(c);
    if (LY.lines.length === 6) {
      const snapshot = LY.lines.slice();
      setTimeout(() => runLiuyao(snapshot, nowSolar(), '铜钱摇卦'), 420);
    }
  }
  $('#lyTossBtn').addEventListener('click', lyToss);
  $('#lyAutoBtn').addEventListener('click', () => {
    if (LY.lines.length >= 6) return;
    while (LY.lines.length < 6) LY.lines.push(X.liuyao.castCoins());
    renderLySlots();
    showCoins(LY.lines[5]);
    runLiuyao(LY.lines.slice(), nowSolar(), '铜钱摇卦');
  });
  $('#lyResetBtn').addEventListener('click', lyReset);
  $('#lyTimeBtn').addEventListener('click', () => {
    const solar = X.solarFromInput($('#lyTime').value);
    if (!solar) { toast('请选择起卦时间'); return; }
    const r = X.meihua.castByTime(solar);
    const bits = X.TRI_BY_NUM[r.lowerNum].bits + X.TRI_BY_NUM[r.upperNum].bits;
    const lines = bits.split('').map((b, i) => ({ yang: b === '1', moving: i === r.moving - 1 }));
    LY.lines = [];
    $('#lyCoins').innerHTML = '';
    renderLySlots();
    runLiuyao(lines, solar, '时间起卦');
  });
  $$('input[name="lyMode"]').forEach(r => r.addEventListener('change', () => {
    LY.mode = radioVal('lyMode');
    $('#lyCoinBox').hidden = LY.mode !== 'coins';
    $('#lyTimeBox').hidden = LY.mode !== 'time';
  }));

  /* ---------- 梅花易数 ---------- */
  const MH_EMPTY = $('#mhResult').innerHTML;
  function mhMode() {
    const m = radioVal('mhMode');
    $('#mhTimeField').hidden = m !== 'time';
    $('#mhNumBox').hidden = m !== 'num';
    return m;
  }
  $$('input[name="mhMode"]').forEach(r => r.addEventListener('change', mhMode));
  $('#mhBtn').addEventListener('click', () => {
    const m = mhMode();
    let res;
    if (m === 'time') {
      const solar = X.solarFromInput($('#mhTime').value);
      if (!solar) { toast('请选择起卦时间'); return; }
      const r = X.meihua.castByTime(solar);
      res = X.meihua.analyze(r.upperNum, r.lowerNum, r.moving, { gz: r.gz, formula: r.formula });
    } else {
      const n1 = parseInt($('#mhN1').value, 10), n2 = parseInt($('#mhN2').value, 10);
      if (!(n1 > 0) || !(n2 > 0)) { toast('请输入两个正整数'); return; }
      const r = X.meihua.castByNums(n1, n2);
      res = X.meihua.analyze(r.upperNum, r.lowerNum, r.moving, { formula: r.formula });
    }
    $('#mhResult').innerHTML = X.meihua.render(res);
  });

  /* ---------- 奇门遁甲 ---------- */
  function qmRun() {
    const solar = X.solarFromInput($('#qmTime').value);
    if (!solar) { toast('请选择起局时间'); return; }
    $('#qmResult').innerHTML = X.qimen.render(X.qimen.compute(solar));
  }
  $('#qmBtn').addEventListener('click', qmRun);

  /* ---------- 八字 ---------- */
  function bzRun() {
    const solar = X.solarFromInput($('#bzTime').value);
    if (!solar) { toast('请选择出生时间'); return; }
    const gender = radioVal('bzGender');
    $('#bzResult').innerHTML = X.bazi.render(X.bazi.compute(solar, gender));
  }
  $('#bzBtn').addEventListener('click', bzRun);

  /* ---------- 六十四卦典 ---------- */
  const GD = X.GUA.map(g => Object.assign({}, g, X.PALACE_MAP[g.bits]));
  function gdRender(kw) {
    kw = (kw || '').trim();
    const list = GD.filter(g => !kw || g.fullName.indexOf(kw) >= 0 || g.name.indexOf(kw) >= 0 || String(g.id) === kw ||
      (g.gong + '宫').indexOf(kw) >= 0 || g.upper.indexOf(kw) >= 0 || g.lower.indexOf(kw) >= 0 || g.guaCi.indexOf(kw) >= 0);
    $('#gdCount').textContent = '共 ' + list.length + ' 卦';
    if (!list.length) {
      $('#gdGrid').innerHTML = '<div class="empty" style="grid-column:1/-1;min-height:220px"><div class="glyph">☰</div><h3>无 匹 配</h3><p>换个关键词试试，如「乾」「坎宫」「12」。</p></div>';
      return;
    }
    $('#gdGrid').innerHTML = list.map(g =>
      '<div class="gd-card" data-id="' + g.id + '">' +
      '<span class="gd-no">第 ' + g.id + ' 卦</span><span class="gd-gong">' + g.gong + '宫</span>' +
      X.guaHTML(g.bits, { mini: true }) +
      '<div class="gd-name">' + g.fullName + '</div>' +
      '<div class="gd-sub">' + g.upper + '上 ' + g.lower + '下 · ' + (g.kind || '') + '卦</div>' +
      '</div>').join('');
  }
  $('#gdSearch').addEventListener('input', e => gdRender(e.target.value));
  $('#gdGrid').addEventListener('click', e => {
    const card = e.target.closest('.gd-card');
    if (!card) return;
    const g = GD.filter(x => x.id === Number(card.dataset.id))[0];
    if (!g) return;
    $('#modalBody').innerHTML = X.zhouyi.renderDetailBody(g);
    $('#modal').classList.add('open');
    $('#modal').setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    $('.modal-card').scrollTop = 0;
  });
  function closeModal() {
    $('#modal').classList.remove('open');
    $('#modal').setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  $$('#modal [data-close]').forEach(el => el.addEventListener('click', closeModal));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  /* ---------- 初始化 ---------- */
  (function init() {
    const nowStr = X.inputFromDate(new Date());
    ['#zyTime', '#lyTime', '#mhTime', '#qmTime'].forEach(sel => { $(sel).value = nowStr; });
    $('#bzTime').value = '1995-08-15T14:30';
    updateTopNow();
    updateTopDaily();
    setInterval(() => { updateTopNow(); updateTopDaily(); }, 60000);
    renderZySlots();
    renderLySlots();
    gdRender('');
    zyMode(); mhMode();
    try { qmRun(); } catch (e) { console.error(e); }
    try { bzRun(); } catch (e) { console.error(e); }
  })();
})();
