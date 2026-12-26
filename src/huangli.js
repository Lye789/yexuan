/* ============ 夜暄 · 黄历 ============ */
(function () {
  'use strict';

  var SHICHEN = [
    ['子时', '23–01'], ['丑时', '01–03'], ['寅时', '03–05'], ['卯时', '05–07'],
    ['辰时', '07–09'], ['巳时', '09–11'], ['午时', '11–13'], ['未时', '13–15'],
    ['申时', '15–17'], ['酉时', '17–19'], ['戌时', '19–21'], ['亥时', '21–23']
  ];

  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function todayStr() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }

  function emptyHTML() {
    return '<div class="empty"><div class="glyph seal-glyph">历</div><h3>今 日 黄 历</h3><p>选择左侧日期，查看当日农历、干支、宜忌、冲煞方位与十二时辰吉凶。</p></div>';
  }

  function render(dateStr) {
    var box = document.getElementById('hlResult');
    if (!box) return;
    var parts = String(dateStr || '').split('-');
    if (parts.length !== 3) { box.innerHTML = emptyHTML(); return; }
    var y = parseInt(parts[0], 10), m = parseInt(parts[1], 10), d = parseInt(parts[2], 10);
    if (!y || !m || !d) { box.innerHTML = emptyHTML(); return; }

    var solar, lunar;
    try {
      solar = Solar.fromYmd(y, m, d);
      lunar = solar.getLunar();
    } catch (e) { box.innerHTML = emptyHTML(); return; }

    var week = '星期' + solar.getWeekInChinese();
    var lunarTxt = '农历 ' + lunar.getMonthInChinese() + '月' + lunar.getDayInChinese();
    var gzTxt = lunar.getYearInGanZhiExact() + '年 ' + lunar.getMonthInGanZhiExact() + '月 ' + lunar.getDayInGanZhi() + '日';
    var naYin = lunar.getDayNaYin();
    var sx = lunar.getYearShengXiaoExact();
    var zhiXing = lunar.getZhiXing();
    var tianShen = lunar.getDayTianShen();
    var tianType = lunar.getDayTianShenType();
    var luck = lunar.getDayTianShenLuck();
    var isGood = luck === '吉';
    var yi = lunar.getDayYi() || [];
    var ji = lunar.getDayJi() || [];
    var chong = lunar.getDayChongShengXiao();
    var chongDesc = lunar.getDayChongDesc();
    var sha = lunar.getDaySha();
    var xi = lunar.getDayPositionXiDesc();
    var cai = lunar.getDayPositionCaiDesc();
    var fu = lunar.getDayPositionFuDesc();
    var jiShen = lunar.getDayJiShen() || [];
    var xiongSha = lunar.getDayXiongSha() || [];

    /* 十二时辰：按地支顺序重组 */
    var timeMap = {};
    try {
      (lunar.getTimes() || []).forEach(function (t) {
        timeMap[t.getZhi()] = {
          gz: t.getGanZhi(), ts: t.getTianShen(), luck: t.getTianShenLuck(), type: t.getTianShenType()
        };
      });
    } catch (e) { /* 忽略 */ }

    var slots = SHICHEN.map(function (sc) {
      var zhi = sc[0].charAt(0);
      var t = timeMap[zhi] || {};
      var good = t.luck === '吉';
      return '<div class="hl-slot ' + (good ? 'good' : 'bad') + '">' +
        '<span class="hs-zhi">' + esc(sc[0]) + '</span>' +
        '<span class="hs-hm">' + esc(sc[1]) + '</span>' +
        '<span class="hs-gz">' + esc(t.gz || '—') + '</span>' +
        '<span class="hs-ts">' + esc(t.ts || '—') + '</span>' +
        '<em>' + (t.luck ? esc(t.luck) : '—') + '</em>' +
      '</div>';
    }).join('');

    var html =
      '<div class="card hl-card">' +
        '<div class="card-pad">' +
          '<div class="hl-head">' +
            '<div class="hl-head-l">' +
              '<div class="hl-main">' + y + ' 年 ' + m + ' 月 ' + d + ' 日 <small>' + esc(week) + '</small></div>' +
              '<div class="hl-sub">' + esc(lunarTxt) + ' · ' + esc(gzTxt) + ' · 属' + esc(sx) + ' · 纳音' + esc(naYin) + '</div>' +
            '</div>' +
            '<div class="hl-badge ' + (isGood ? 'good' : 'bad') + '">' +
              '<b>' + esc(tianShen) + '</b><span>' + esc(tianType) + '日 · ' + (isGood ? '宜行事' : '大事缓办') + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="kv-row hl-meta">' +
            '<span class="kv"><i>值日</i><b>' + esc(zhiXing) + '日</b></span>' +
            '<span class="kv"><i>值神</i><b>' + esc(tianShen) + '（' + esc(tianType) + '）</b></span>' +
          '</div>' +
          '<div class="hl-yiji">' +
            '<div class="hl-line hl-yi"><span class="hl-tag">宜</span><div class="hl-words">' +
              (yi.length ? yi.map(function (w) { return '<span class="w">' + esc(w) + '</span>'; }).join('') : '<span class="hl-none">诸事平平</span>') +
            '</div></div>' +
            '<div class="hl-line hl-ji"><span class="hl-tag">忌</span><div class="hl-words">' +
              (ji.length ? ji.map(function (w) { return '<span class="w">' + esc(w) + '</span>'; }).join('') : '<span class="hl-none">无忌</span>') +
            '</div></div>' +
          '</div>' +
          '<div class="rd-heading"><i></i>冲 煞 与 方 位<i></i></div>' +
          '<div class="kv-row">' +
            '<span class="kv"><i>冲煞</i><b>冲' + esc(chong) + esc(chongDesc) + ' · 煞' + esc(sha) + '</b></span>' +
            '<span class="kv"><i>喜神</i><b>' + esc(xi) + '</b></span>' +
            '<span class="kv"><i>财神</i><b>' + esc(cai) + '</b></span>' +
            '<span class="kv"><i>福神</i><b>' + esc(fu) + '</b></span>' +
          '</div>' +
          '<div class="hl-gods">' +
            '<div><b>吉神宜趋</b><span>' + (jiShen.length ? jiShen.map(esc).join(' · ') : '—') + '</span></div>' +
            '<div><b>凶煞宜忌</b><span>' + (xiongSha.length ? xiongSha.map(esc).join(' · ') : '—') + '</span></div>' +
          '</div>' +
          '<div class="rd-heading"><i></i>十 二 时 辰 吉 凶<i></i></div>' +
          '<div class="hl-slots">' + slots + '</div>' +
          '<div class="note">黄历依公历农历与干支历法规则推算（宜忌、值神、冲煞等取自开源历法库 lunar-javascript），属传统民俗文化内容，仅供参考与研习，不构成任何现实决策依据。</div>' +
        '</div>' +
      '</div>';

    box.innerHTML = html;
  }

  function init() {
    var input = document.getElementById('hlDate');
    if (!input) return;
    var today = todayStr();
    input.value = today;
    render(today);
    input.addEventListener('change', function () {
      if (input.value) render(input.value);
    });
    var btn = document.getElementById('hlTodayBtn');
    if (btn) btn.addEventListener('click', function () {
      var t = todayStr();
      input.value = t;
      render(t);
    });
  }

  window.HUANGLI = { render: render, todayStr: todayStr };
  init();
})();
