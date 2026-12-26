/* ============ 夜暄 · 今日运势（抽签） ============ */
(function () {
  'use strict';

  /* 签等：3 上上签 / 2 上签 / 1 中签 / 0 下签 */
  var GRADES = {
    3: { name: '上上签', cls: 'g3' },
    2: { name: '上签', cls: 'g2' },
    1: { name: '中签', cls: 'g1' },
    0: { name: '下签', cls: 'g0' }
  };

  /* 24 支原创签（前三签上上、中八签上、再八签中、末四签下） */
  /* 100 支百签数据（统一由 yunshi_data.js 提供，已按规则洗牌） */
  var LOTS = (window.YUNSHI_ALL || []).slice();;

  var KEY = 'yx_daily_lot_v1';

  function todayStr() {
    var d = new Date();
    var m = d.getMonth() + 1, dd = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (dd < 10 ? '0' + dd : dd);
  }

  function pickLot() {
    /* 传统百签：100 支等概率抽取（签等占比即支数占比：上上6 / 上24 / 中55 / 下15） */
    return LOTS[Math.floor(Math.random() * LOTS.length)];
  }

  function loadToday() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return null;
      var o = JSON.parse(raw);
      if (!o || o.d !== todayStr()) return null;
      var lot = LOTS[o.n - 1];
      if (!lot) return null;
      return lot;
    } catch (e) { return null; }
  }

  function saveToday(lot) {
    try { localStorage.setItem(KEY, JSON.stringify({ d: todayStr(), n: lot.n })); } catch (e) { /* 忽略 */ }
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function cnDate() {
    var d = new Date();
    return d.getFullYear() + ' 年 ' + (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日';
  }

  function lotHTML(lot) {
    var g = GRADES[lot.g];
    return '<div class="card ys-card ' + g.cls + '">' +
      '<div class="card-pad">' +
        '<div class="ys-top">' +
          '<div class="ys-stamp"><b>' + esc(g.name.replace('签', '')) + '</b><small>签</small></div>' +
          '<div class="ys-top-info">' +
            '<div class="ys-no">第 ' + lot.n + ' 签 · ' + esc(g.name) + '</div>' +
            '<h3 class="ys-lot-title">' + esc(lot.t) + '</h3>' +
            '<div class="ys-date">今日运势签 · ' + cnDate() + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="ys-poem">' + lot.p.map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') + '</div>' +
        '<div class="ys-jie"><div class="ys-label">解 曰</div><p>' + esc(lot.j) + '</p></div>' +
        '<div class="ys-yiji">' +
          '<div class="ys-yi"><span class="ys-tag">宜</span>' + lot.yi.map(esc).join(' · ') + '</div>' +
          '<div class="ys-ji"><span class="ys-tag">忌</span>' + lot.ji.map(esc).join(' · ') + '</div>' +
        '</div>' +
        '<div class="kv-row ys-lucky">' +
          '<span class="kv"><i>幸运色</i><b>' + esc(lot.c) + '</b></span>' +
          '<span class="kv"><i>幸运数字</i><b>' + esc(lot.num) + '</b></span>' +
          '<span class="kv"><i>幸运方位</i><b>' + esc(lot.d) + '</b></span>' +
        '</div>' +
        '<div class="note">签文与解语为本站原创，取传统求签形式作轻松的文化体验，仅供娱乐参考；运势好坏，终究靠自己一步步走出来。</div>' +
      '</div>' +
    '</div>';
  }

  function render(lot) {
    var box = document.getElementById('ysResult');
    if (!box) return;
    box.innerHTML = lotHTML(lot);
  }

  function setButtonDrawn() {
    var btn = document.getElementById('ysDrawBtn');
    if (btn) { btn.disabled = true; btn.textContent = '今 日 已 抽 签'; }
    var again = document.getElementById('ysAgainBtn');
    if (again) again.hidden = false;
  }

  function draw(withAnim) {
    var lot = pickLot();
    saveToday(lot);
    var tube = document.getElementById('ysTube');
    if (withAnim && tube) {
      tube.classList.remove('shake');
      void tube.offsetWidth;
      tube.classList.add('shake');
    }
    var delay = withAnim ? 650 : 0;
    var btn = document.getElementById('ysDrawBtn');
    if (btn) btn.disabled = true;
    setTimeout(function () {
      render(lot);
      setButtonDrawn();
    }, delay);
  }

  function init() {
    var btn = document.getElementById('ysDrawBtn');
    var again = document.getElementById('ysAgainBtn');
    if (!btn) return;
    var saved = loadToday();
    if (saved) {
      render(saved);
      setButtonDrawn();
    }
    btn.addEventListener('click', function () { if (!btn.disabled) draw(true); });
    if (again) again.addEventListener('click', function () { draw(true); });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { var s = loadToday(); if (s) { render(s); setButtonDrawn(); } });
  }

  window.YUNSHI = { lots: LOTS, pick: pickLot, draw: draw, todayStr: todayStr };
  init();
})();
