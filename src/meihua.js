/* ============ 梅花易数 ============ */
(function () {
  'use strict';
  const X = window.XJ;

  /* 时间起卦：年支数 + 农历月 + 农历日 取上卦；再加时支数 取下卦、动爻 */
  function castByTime(solar) {
    const gz = X.gzOf(solar);
    const l = gz.lunar;
    const yearZhi = gz.year[1];
    const yearNum = X.ZHI.indexOf(yearZhi) + 1;
    const month = Math.abs(l.getMonth());
    const monthName = l.getMonth() < 0 ? '闰' + month + '月' : month + '月';
    const day = l.getDay();
    const dayCN = ['', '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十', '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十', '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'][day] || day;
    const timeZhi = gz.timeZhi;
    const timeNum = X.ZHI.indexOf(timeZhi) + 1;
    const a = yearNum + month + day;
    const b = a + timeNum;
    const upperNum = ((a - 1) % 8 + 8) % 8 + 1;
    const lowerNum = ((b - 1) % 8 + 8) % 8 + 1;
    const moving = ((b - 1) % 6 + 6) % 6 + 1; // 1..6
    return {
      mode: 'time', gz: gz, upperNum: upperNum, lowerNum: lowerNum, moving: moving,
      formula: [
        '年支 ' + yearZhi + '（数 ' + yearNum + '）＋ 农历' + monthName + '（' + month + '）＋ ' + dayCN + '（' + day + '）＝ ' + a + '　　' + a + ' ÷ 8 余 <b>' + upperNum + '</b> → 上卦 ' + X.TRI_BY_NUM[upperNum].name + '（' + X.TRI_BY_NUM[upperNum].wx + '）',
        '再加时支 ' + timeZhi + '（数 ' + timeNum + '）：' + a + ' ＋ ' + timeNum + ' ＝ ' + b + '　　' + b + ' ÷ 8 余 <b>' + lowerNum + '</b> → 下卦 ' + X.TRI_BY_NUM[lowerNum].name + '（' + X.TRI_BY_NUM[lowerNum].wx + '）',
        b + ' ÷ 6 余 <b>' + moving + '</b> → 第 ' + moving + ' 爻动（' + X.YAO_POS[moving - 1] + '）'
      ]
    };
  }

  /* 数字起卦：第一数取上卦，第二数取下卦，两数之和取动爻 */
  function castByNums(n1, n2) {
    const upperNum = ((n1 - 1) % 8 + 8) % 8 + 1;
    const lowerNum = ((n2 - 1) % 8 + 8) % 8 + 1;
    const sum = n1 + n2;
    const moving = ((sum - 1) % 6 + 6) % 6 + 1;
    return {
      mode: 'num', upperNum: upperNum, lowerNum: lowerNum, moving: moving,
      formula: [
        '上卦：' + n1 + ' ÷ 8 余 <b>' + upperNum + '</b> → ' + X.TRI_BY_NUM[upperNum].name + '（' + X.TRI_BY_NUM[upperNum].wx + '）',
        '下卦：' + n2 + ' ÷ 8 余 <b>' + lowerNum + '</b> → ' + X.TRI_BY_NUM[lowerNum].name + '（' + X.TRI_BY_NUM[lowerNum].wx + '）',
        '动爻：(' + n1 + ' ＋ ' + n2 + ') = ' + sum + '，' + sum + ' ÷ 6 余 <b>' + moving + '</b> → 第 ' + moving + ' 爻动'
      ]
    };
  }

  function relJudge(tiWx, otherWx) {
    const r = X.wxRelation(tiWx, otherWx); // me = 体
    switch (r) {
      case '生我': return { type: '用生体', score: 2.2, tone: 'good', text: '用生体，外来生助，贵人相扶，事多顺遂（大吉）' };
      case '比和': return { type: '体用比和', score: 1.2, tone: 'good', text: '体用比和，同气相求，彼此相得（吉）' };
      case '我克': return { type: '体克用', score: 0.8, tone: 'mid', text: '体克用，我能制事，可成但须费力争取' };
      case '我生': return { type: '体生用', score: -0.7, tone: 'mid', text: '体生用，我去生他，耗神破费，付出多于回报' };
      case '克我': return { type: '用克体', score: -2.2, tone: 'bad', text: '用克体，外力相制，阻力较大，宜避其锋（凶）' };
    }
    return { type: '', score: 0, tone: 'mid', text: '' };
  }

  function analyze(upperNum, lowerNum, moving, extra) {
    const U = X.TRI_BY_NUM[upperNum], L = X.TRI_BY_NUM[lowerNum];
    const bits = L.bits + U.bits;
    const ben = X.guaFromBits(bits);
    const mi = moving - 1; // 0..5
    const isLowerYong = mi < 3;
    const tiTri = isLowerYong ? U : L;
    const yongTri = isLowerYong ? L : U;
    const bian = X.bianGua(bits, [mi]);
    const hu = X.huGua(bits);
    const cuo = X.cuoGua(bits);
    const zong = X.zongGua(bits);

    /* 变卦之用卦：动爻所在的那一半变了 */
    const bianYong = isLowerYong ? X.TRI_BY_NAME[bian.lower] : X.TRI_BY_NAME[bian.upper];
    const huUpper = X.TRI_BY_NAME[hu.upper], huLower = X.TRI_BY_NAME[hu.lower];

    const rYong = relJudge(tiTri.wx, yongTri.wx);
    const rBian = relJudge(tiTri.wx, bianYong.wx);
    const rHuU = relJudge(tiTri.wx, huUpper.wx);
    const rHuL = relJudge(tiTri.wx, huLower.wx);

    let monthWx = null, state = null;
    if (extra && extra.gz) {
      monthWx = X.ZHI_WX[extra.gz.month[1]];
      state = X.wangState(tiTri.wx, monthWx);
    }
    const stateScore = { 旺: 1.3, 相: 0.7, 休: -0.1, 囚: -0.7, 死: -1.3 };
    let score = rYong.score + rBian.score * 0.55 + rHuU.score * 0.25 + rHuL.score * 0.25;
    if (state) score += stateScore[state];
    let tone, verdict;
    if (score >= 2) { tone = 'good'; verdict = '卦气相助，较为顺遂'; }
    else if (score >= 0.6) { tone = 'good'; verdict = '整体偏顺，循序渐进'; }
    else if (score >= -0.6) { tone = 'mid'; verdict = '利弊参半，视人事进退'; }
    else if (score >= -2) { tone = 'bad'; verdict = '外力偏强，宜守待时'; }
    else { tone = 'bad'; verdict = '克泄交加，宜放慢节奏、量力而行'; }

    return {
      upperNum: upperNum, lowerNum: lowerNum, upperTri: U, lowerTri: L,
      bits: bits, ben: ben, bian: bian, hu: hu, cuo: cuo, zong: zong, moving: moving,
      tiTri: tiTri, yongTri: yongTri, isLowerYong: isLowerYong, bianYong: bianYong,
      rYong: rYong, rBian: rBian, rHuU: rHuU, rHuL: rHuL,
      monthWx: monthWx, state: state, tone: tone, verdict: verdict,
      extra: extra || {}
    };
  }

  function hexMini(g, tag, opt) {
    opt = opt || {};
    return '<div class="mh-card' + (opt.primary ? ' primary' : '') + '">' +
      (tag ? '<span class="mc-tag hex-tag ' + (opt.tagCls || '') + '">' + tag + '</span>' : '') +
      '<h4>' + g.fullName + '</h4>' +
      '<div class="mc-flex">' +
      '<div class="mc-text">' +
      (opt.sub ? '<div>' + opt.sub + '</div>' : '') +
      '<div class="mc-poem">' + X.esc(g.guaCi) + '</div>' +
      '</div>' +
      X.guaHTML(g.bits, { moving: opt.moving || [], cls: 'mini' }) +
      '</div></div>';
  }

  function render(res, moving) {
    const ben = res.ben, bian = res.bian, hu = res.hu;
    const ti = res.tiTri, yong = res.yongTri;
    let h = '';
    h += '<div class="card"><div class="card-pad">';
    h += '<div class="result-head"><h2>' + ben.fullName + (res.moving ? ' <span style="font-weight:400;color:var(--ink-3);font-size:15px">之</span> ' + bian.fullName : '') + '</h2>' +
      '<span class="sub">' + (res.extra.gz ? X.fmtSolar(res.extra.gz.solar) + ' · 农历' + X.lunarText(res.extra.gz.lunar) : '数字起卦') + '</span></div>';

    if (res.extra.formula) {
      h += '<div class="mh-formula">' + res.extra.formula.map(s => '· ' + s).join('<br>') + '</div>';
    }

    h += '<div class="judgement ' + (res.tone === 'bad' ? 'bad' : res.tone === 'mid' ? 'mid' : '') + '">' +
      '<div class="jd-badge">' + (res.tone === 'bad' ? '慎' : res.tone === 'mid' ? '平' : '吉') + '</div>' +
      '<div><div class="jd-title">' + res.rYong.type + '：' + res.verdict + '</div>' +
      '<div class="jd-desc">体卦 ' + ti.name + '（' + ti.wx + '）为我，用卦 ' + yong.name + '（' + yong.wx + '）为事；' + res.rYong.text + '。' + (res.state ? '体卦于月令为「' + res.state + '」。' : '') + '</div></div></div>';

    /* 体用链条 */
    h += '<div class="rel-chain">' +
      '<span class="rc-node body">体 · ' + ti.name + ti.symbol + ' ' + ti.wx + (res.state ? '（' + res.state + '）' : '') + '</span>' +
      '<span class="rc-arrow">←</span><span class="rc-node">用 · ' + yong.name + ' ' + res.rYong.type + '</span>' +
      '<span class="rc-arrow">·</span><span class="rc-node">互 · 上' + hu.upper + '/' + res.rHuU.type + '，下' + hu.lower + '/' + res.rHuL.type + '</span>' +
      '<span class="rc-arrow">·</span><span class="rc-node">变 · ' + res.bianYong.name + ' ' + res.rBian.type + '</span>' +
      '</div>';

    /* 四卦卡片 */
    h += '<div class="section-gap"></div><div class="mh-grid">' +
      hexMini(ben, '本卦 · ' + (res.isLowerYong ? '上体下用' : '上用下体'), {
        primary: true, moving: [res.moving - 1],
        sub: '<b>体</b> ' + ti.name + '（' + ti.wx + '）　<b>用</b> ' + yong.name + '（' + yong.wx + '）'
      }) +
      hexMini(hu, '互卦 · 事之中程', {
        sub: '上互 ' + hu.upper + '（' + res.rHuU.type + '），下互 ' + hu.lower + '（' + res.rHuL.type + '）'
      }) +
      hexMini(bian, '变卦 · 事之结局', {
        sub: '动爻 ' + X.YAO_POS[res.moving - 1] + '，变用卦 ' + res.bianYong.name + '：' + res.rBian.type
      }) +
      '<div class="mh-card"><h4>错综参看</h4>' +
      '<div class="mc-text" style="margin-top:2px">' +
      '<div><b>错卦</b>（阴阳全反）：' + res.cuo.fullName + '　<span class="hex-tag">' + X.esc(res.cuo.guaCi.slice(0, 22)) + (res.cuo.guaCi.length > 22 ? '…' : '') + '</span></div>' +
      '<div style="margin-top:8px"><b>综卦</b>（上下倒置）：' + res.zong.fullName + '　<span class="hex-tag">' + X.esc(res.zong.guaCi.slice(0, 22)) + (res.zong.guaCi.length > 22 ? '…' : '') + '</span></div>' +
      '<div style="margin-top:8px;color:var(--ink-3);font-size:12.5px">错卦观其反面，综卦观其换位。梅花之法，以体用为主，互变参之，卦辞爻辞证之。</div>' +
      '</div></div>' +
      '</div>';

    /* 卦爻辞 */
    h += '<div class="section-gap"></div><div class="text-box"><div class="tb-label">本 卦 卦 辞</div><p>' + X.esc(ben.name) + '：' + X.esc(ben.guaCi) + '</p>' +
      '<p style="color:var(--ink-2);font-size:13px">象曰：' + X.esc(ben.xiang) + '</p></div>';
    const yao = ben.yaoCi[res.moving - 1];
    if (yao) {
      h += '<div class="text-box section-gap"><div class="tb-label">动 爻 爻 辞 · ' + yao.position + '</div><p>' + X.esc(yao.text) + '</p>' +
        (yao.xiang ? '<p style="color:var(--ink-2);font-size:13px">象曰：' + X.esc(yao.xiang) + '</p>' : '') +
        X.reading.yaoReading(ben, res.moving - 1, { noText: true, noXiang: true }) + '</div>';
    }
    h += '<div class="text-box section-gap"><div class="tb-label">变 卦 卦 辞 · 参 看</div><p>' + X.esc(bian.name) + '：' + X.esc(bian.guaCi) + '</p>' +
      (bian.xiang ? '<p style="color:var(--ink-2);font-size:13px">象曰：' + X.esc(bian.xiang) + '</p>' : '') + '</div>';
    h += X.reading.briefSection(ben, { title: '本卦白话参考 · ' + ben.fullName });
    h += '<div class="method-note"><b>口径说明</b>本页以梅花易数体用五行生克为传统推演框架（本卦、互卦、变卦参看），与周易占筮的义理读法、六爻纳甲的用神断法口径均不相同，同一卦的参考角度可能不一致，宜各取其长；所附白话与分项为本站原创文化参考，仅供文化研读与娱乐体验。</div>';
    h += X.legalNote();
    h += '</div></div>';
    return h;
  }

  window.XJ.meihua = { castByTime, castByNums, analyze, render };
})();
