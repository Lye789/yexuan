/* ============ 夜暄 · 核心工具 ============ */
(function () {
  'use strict';

  const GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  const ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  const GAN_WX = { 甲: '木', 乙: '木', 丙: '火', 丁: '火', 戊: '土', 己: '土', 庚: '金', 辛: '金', 壬: '水', 癸: '水' };
  const ZHI_WX = { 子: '水', 丑: '土', 寅: '木', 卯: '木', 辰: '土', 巳: '火', 午: '火', 未: '土', 申: '金', 酉: '金', 戌: '土', 亥: '水' };
  const WX = ['木', '火', '土', '金', '水'];
  const SHENG = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' };
  const KE = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' };

  const GUA = window.GUA_DATA || [];
  const BY_BITS = {};
  GUA.forEach(g => { BY_BITS[g.bits] = g; });

  /* 三爻卦：bits 自下而上（初爻在左） */
  const TRI = {
    '111': { name: '乾', symbol: '☰', wx: '金', nature: '天', num: 1 },
    '110': { name: '兑', symbol: '☱', wx: '金', nature: '泽', num: 2 },
    '101': { name: '离', symbol: '☲', wx: '火', nature: '火', num: 3 },
    '100': { name: '震', symbol: '☳', wx: '木', nature: '雷', num: 4 },
    '011': { name: '巽', symbol: '☴', wx: '木', nature: '风', num: 5 },
    '010': { name: '坎', symbol: '☵', wx: '水', nature: '水', num: 6 },
    '001': { name: '艮', symbol: '☶', wx: '土', nature: '山', num: 7 },
    '000': { name: '坤', symbol: '☷', wx: '土', nature: '地', num: 8 }
  };
  const TRI_BY_NAME = {};
  const TRI_BY_NUM = {};
  Object.keys(TRI).forEach(b => { TRI_BY_NAME[TRI[b].name] = Object.assign({ bits: b }, TRI[b]); TRI_BY_NUM[TRI[b].num] = Object.assign({ bits: b }, TRI[b]); });

  const GONG_WX = { 乾: '金', 兑: '金', 离: '火', 震: '木', 巽: '木', 坎: '水', 艮: '土', 坤: '土' };

  /* 八宫卦世应表：以本宫卦为起点逐爻变出 */
  const PALACE_MAP = {};
  (function () {
    const pure = { 乾: '111', 兑: '110', 离: '101', 震: '100', 巽: '011', 坎: '010', 艮: '001', 坤: '000' };
    const names = ['本宫', '一世', '二世', '三世', '四世', '五世', '游魂', '归魂'];
    Object.keys(pure).forEach(p => {
      const base = pure[p] + pure[p];
      const seq = [];
      let cur = base;
      seq.push({ bits: cur, shi: 6 });
      const flip = (s, i) => { const a = s.split(''); a[i] = a[i] === '1' ? '0' : '1'; return a.join(''); };
      for (let i = 0; i < 5; i++) { cur = flip(cur, i); seq.push({ bits: cur, shi: i + 1 }); }
      cur = flip(cur, 3); seq.push({ bits: cur, shi: 4 });
      cur = base.slice(0, 3) + cur.slice(3); seq.push({ bits: cur, shi: 3 });
      seq.forEach((s, idx) => {
        PALACE_MAP[s.bits] = { gong: p, wx: GONG_WX[p], seq: idx, shi: s.shi, ying: ((s.shi + 2) % 6) + 1, kind: names[idx] };
      });
    });
  })();

  /* 纳甲：内卦 / 外卦 三爻干支 */
  const NAJIA = {
    乾: { inn: [['甲', '子'], ['甲', '寅'], ['甲', '辰']], out: [['壬', '午'], ['壬', '申'], ['壬', '戌']] },
    坎: { inn: [['戊', '寅'], ['戊', '辰'], ['戊', '午']], out: [['戊', '申'], ['戊', '戌'], ['戊', '子']] },
    艮: { inn: [['丙', '辰'], ['丙', '午'], ['丙', '申']], out: [['丙', '戌'], ['丙', '子'], ['丙', '寅']] },
    震: { inn: [['庚', '子'], ['庚', '寅'], ['庚', '辰']], out: [['庚', '午'], ['庚', '申'], ['庚', '戌']] },
    巽: { inn: [['辛', '丑'], ['辛', '亥'], ['辛', '酉']], out: [['辛', '未'], ['辛', '巳'], ['辛', '卯']] },
    离: { inn: [['己', '卯'], ['己', '丑'], ['己', '亥']], out: [['己', '酉'], ['己', '未'], ['己', '巳']] },
    坤: { inn: [['乙', '未'], ['乙', '巳'], ['乙', '卯']], out: [['癸', '丑'], ['癸', '亥'], ['癸', '酉']] },
    兑: { inn: [['丁', '巳'], ['丁', '卯'], ['丁', '丑']], out: [['丁', '亥'], ['丁', '酉'], ['丁', '未']] }
  };

  const YAO_POS = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'];
  const YAO_NUM = ['初', '二', '三', '四', '五', '上'];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function wxSpan(ch) {
    const wx = GAN_WX[ch] || ZHI_WX[ch] || (WX.indexOf(ch) >= 0 ? ch : null);
    return wx ? '<span class="wx-' + wx + '">' + esc(ch) + '</span>' : esc(ch);
  }
  function wxOfChar(ch) { return GAN_WX[ch] || ZHI_WX[ch] || null; }

  /* 五行关系：以 me 为“我” */
  function wxRelation(me, other) {
    if (me === other) return '比和';
    if (SHENG[other] === me) return '生我';
    if (SHENG[me] === other) return '我生';
    if (KE[other] === me) return '克我';
    if (KE[me] === other) return '我克';
    return '';
  }
  function liuqin(me, other) {
    const r = wxRelation(me, other);
    return { 比和: '兄弟', 生我: '父母', 我生: '子孙', 克我: '官鬼', 我克: '妻财' }[r] || '';
  }
  /* 月令旺相休囚死 */
  function wangState(wx, monthWx) {
    if (wx === monthWx) return '旺';
    if (SHENG[monthWx] === wx) return '相';
    if (SHENG[wx] === monthWx) return '休';
    if (KE[wx] === monthWx) return '囚';
    if (KE[monthWx] === wx) return '死';
    return '';
  }

  /* 六十甲子 */
  const JIAZI = [];
  for (let i = 0; i < 60; i++) JIAZI.push(GAN[i % 10] + ZHI[i % 12]);
  function gzIndex(gz) { return JIAZI.indexOf(gz); }
  function xunOf(gz) {
    const idx = gzIndex(gz);
    if (idx < 0) return null;
    const start = idx - (idx % 10);
    const head = JIAZI[start];
    const xun = start / 10;
    return { index: idx, startIndex: start, head: head, xun: xun, yi: ['戊', '己', '庚', '辛', '壬', '癸'][xun], kong: [ZHI[(start + 10) % 12], ZHI[(start + 11) % 12]] };
  }
  function branchChong(a, b) { return (ZHI.indexOf(a) - ZHI.indexOf(b) + 12) % 12 === 6; }

  function guaFromBits(bits) { return BY_BITS[bits] ? Object.assign({}, gzMeta(bits)) : null; }
  function gzMeta(bits) { return Object.assign({}, BY_BITS[bits], PALACE_MAP[bits]); }
  function hexByUpperLower(upper, lower) {
    const ub = TRI_BY_NAME[upper] && TRI_BY_NAME[upper].bits;
    const lb = TRI_BY_NAME[lower] && TRI_BY_NAME[lower].bits;
    return ub && lb ? guaFromBits(lb + ub) : null;
  }
  function hexByNums(upperNum, lowerNum) {
    const u = TRI_BY_NUM[upperNum], l = TRI_BY_NUM[lowerNum];
    return u && l ? guaFromBits(l.bits + u.bits) : null;
  }
  function najiaFor(g) {
    const low = NAJIA[g.lower].inn, up = NAJIA[g.upper].out;
    return low.concat(up).map(p => ({ gan: p[0], zhi: p[1], wx: ZHI_WX[p[1]] }));
  }
  function huGua(bits) {
    const lb = bits[1] + bits[2] + bits[3];
    const ub = bits[2] + bits[3] + bits[4];
    return guaFromBits(lb + ub);
  }
  function cuoGua(bits) { return guaFromBits(bits.split('').map(c => c === '1' ? '0' : '1').join('')); }
  function zongGua(bits) { return guaFromBits(bits.split('').reverse().join('')); }
  function bianGua(bits, moving) {
    const a = bits.split('');
    moving.forEach(i => { a[i] = a[i] === '1' ? '0' : '1'; });
    return guaFromBits(a.join(''));
  }
  function guaSymbol(g) { return String.fromCodePoint(0x4DC0 + g.id - 1); }

  /* 卦画：默认自上而下渲染（上爻在最上） */
  function guaHTML(bits, opt) {
    opt = opt || {};
    const moving = opt.moving || [];
    const cls = ['gua'];
    if (opt.mini) cls.push('mini');
    if (opt.big) cls.push('big');
    if (opt.cls) cls.push(opt.cls);
    let html = '<div class="' + cls.join(' ') + '">';
    for (let i = 5; i >= 0; i--) {
      const yang = bits[i] === '1';
      const mv = moving.indexOf(i) >= 0;
      html += '<div class="line ' + (yang ? 'yang' : 'yin') + (mv ? ' moving' : '') + '" data-yao="' + (i + 1) + '">' + (yang ? '<i></i>' : '<i></i><i></i>') + '</div>';
    }
    html += '</div>';
    return html;
  }


  /* 单爻条：阳为一整条，阴为两短条 */
  function yaoBar(yang, moving) {
    return '<div class="yao-single ' + (yang ? 'yang' : 'yin') + (moving ? ' moving' : '') + '"><i></i>' + (yang ? '' : '<i></i>') + '</div>';
  }

  /* 历法：datetime-local 字符串 -> Solar */
  function solarFromInput(val) {
    const m = /^(\d{4})-(\d{1,2})-(\d{1,2})[T ](\d{1,2}):(\d{1,2})/.exec(val || '');
    if (!m) return null;
    try { return Solar.fromYmdHms(+m[1], +m[2], +m[3], +m[4], +m[5], 0); } catch (e) { return null; }
  }
  function inputFromDate(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + 'T' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  function gzOf(solar) {
    const l = solar.getLunar();
    const ec = l.getEightChar();
    if (ec.setSect) ec.setSect(1); // 统一口径：23 时后作次日子时（日柱、时柱同换）
    return {
      solar: solar, lunar: l, ec: ec,
      year: ec.getYear(), month: ec.getMonth(), day: ec.getDay(), time: ec.getTime(),
      timeZhi: ec.getTimeZhi()
    };
  }
  function fmtSolar(solar) {
    return solar.getYear() + '年' + pad2(solar.getMonth()) + '月' + pad2(solar.getDay()) + '日 ' + pad2(solar.getHour()) + ':' + pad2(solar.getMinute());
  }
  function lunarText(l) {
    const mn = ['', '正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '腊'];
    const m = l.getMonth(); const absM = Math.abs(m);
    const dn = ['', '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十', '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十', '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'];
    return (m < 0 ? '闰' : '') + (mn[absM] || absM) + '月' + (dn[l.getDay()] || l.getDay());
  }

  const LEGAL = '本工具基于《周易》文本作文化与哲学意涵解读，仅供文化参考与娱乐体验，不构成对未来吉凶的预测，不提供改运消灾服务。';
  function legalNote(cls) {
    return '<p class="legal-note' + (cls ? ' ' + cls : '') + '"><b>免责声明</b>' + LEGAL + '</p>';
  }

  window.XJ = {
    GAN, ZHI, GAN_WX, ZHI_WX, WX, SHENG, KE, TRI, TRI_BY_NAME, TRI_BY_NUM, GONG_WX,
    PALACE_MAP, NAJIA, YAO_POS, YAO_NUM, JIAZI, GUA, BY_BITS, LEGAL, legalNote,
    esc, pad2, wxSpan, wxOfChar, wxRelation, liuqin, wangState, gzIndex, xunOf, branchChong,
    guaFromBits, gzMeta, hexByUpperLower, hexByNums, najiaFor, huGua, cuoGua, zongGua, bianGua, guaSymbol,
    guaHTML, yaoBar, solarFromInput, inputFromDate, gzOf, fmtSolar, lunarText
  };
})();
