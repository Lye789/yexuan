/* ============ 奇门遁甲 · 时家转盘（拆补法定局） ============ */
(function () {
  'use strict';
  const X = window.XJ;

  /* 二十四节气三元局数：[上元, 中元, 下元] */
  const JU = {
    冬至: [1, 7, 4], 小寒: [2, 8, 5], 大寒: [3, 9, 6],
    立春: [8, 5, 2], 雨水: [9, 6, 3], 惊蛰: [1, 7, 4],
    春分: [3, 9, 6], 清明: [4, 1, 7], 谷雨: [5, 2, 8],
    立夏: [4, 1, 7], 小满: [5, 2, 8], 芒种: [6, 3, 9],
    夏至: [9, 3, 6], 小暑: [8, 2, 5], 大暑: [7, 1, 4],
    立秋: [2, 5, 8], 处暑: [1, 4, 7], 白露: [9, 3, 6],
    秋分: [7, 1, 4], 寒露: [6, 9, 3], 霜降: [5, 8, 2],
    立冬: [6, 9, 3], 小雪: [5, 8, 2], 大雪: [4, 7, 1]
  };
  const YANG = ['冬至', '小寒', '大寒', '立春', '雨水', '惊蛰', '春分', '清明', '谷雨', '立夏', '小满', '芒种'];

  const RING = [1, 8, 3, 4, 9, 2, 7, 6]; // 洛书外八宫顺时针
  const PALACE = {
    1: { name: '坎', wx: '水', full: '坎一宫' }, 2: { name: '坤', wx: '土', full: '坤二宫' }, 3: { name: '震', wx: '木', full: '震三宫' },
    4: { name: '巽', wx: '木', full: '巽四宫' }, 5: { name: '中', wx: '土', full: '中五宫' }, 6: { name: '乾', wx: '金', full: '乾六宫' },
    7: { name: '兑', wx: '金', full: '兑七宫' }, 8: { name: '艮', wx: '土', full: '艮八宫' }, 9: { name: '离', wx: '火', full: '离九宫' }
  };
  const STAR_RING = ['天蓬', '天任', '天冲', '天辅', '天英', '天芮', '天柱', '天心'];
  const STAR_HOME = { 1: '天蓬', 2: '天芮', 3: '天冲', 4: '天辅', 5: '天禽', 6: '天心', 7: '天柱', 8: '天任', 9: '天英' };
  const GATE_RING = ['休门', '生门', '伤门', '杜门', '景门', '死门', '惊门', '开门'];
  const GATE_HOME = { 1: '休门', 2: '死门', 3: '伤门', 4: '杜门', 6: '开门', 7: '惊门', 8: '生门', 9: '景门' };
  const GATE_WX = { 休门: '水', 生门: '土', 伤门: '木', 杜门: '木', 景门: '火', 死门: '土', 惊门: '金', 开门: '金' };
  const GODS = ['值符', '螣蛇', '太阴', '六合', '白虎', '玄武', '九地', '九天'];
  const YIQI = ['戊', '己', '庚', '辛', '壬', '癸', '丁', '丙', '乙'];
  const JIXIONG = { 开门: 'ji', 休门: 'ji', 生门: 'ji', 死门: 'xiong', 惊门: 'xiong', 伤门: 'xiong', 杜门: 'ping', 景门: 'ping' };
  const JIXING = { 戊: 3, 己: 2, 庚: 8, 辛: 9, 壬: 4, 癸: 4 };

  function zhiPalace(z) {
    const mp = [1, 8, 8, 3, 4, 4, 9, 2, 2, 7, 6, 6];
    return mp[X.ZHI.indexOf(z)];
  }
  function maPalace(z) {
    if ('申子辰'.indexOf(z) >= 0) return 8;
    if ('寅午戌'.indexOf(z) >= 0) return 2;
    if ('巳酉丑'.indexOf(z) >= 0) return 6;
    return 4;
  }

  function compute(solar) {
    const gz = X.gzOf(solar);
    const lunar = gz.lunar;
    const jq = lunar.getPrevJieQi();
    const jqName = jq.getName();
    const jqSolar = jq.getSolar();
    const dun = YANG.indexOf(jqName) >= 0 ? '阳' : '阴';
    const dir = dun === '阳' ? 1 : -1;

    /* 拆补法：符头（甲/己日）地支定三元 */
    const dayIdx = X.gzIndex(gz.day);
    const offset = (dayIdx % 10) % 5;
    const futouIdx = dayIdx - offset;
    const futouZhiIdx = futouIdx % 12;
    const yuanIdx = [0, 2, 1][futouZhiIdx % 3];
    const yuanName = ['上元', '中元', '下元'][yuanIdx];
    const ju = JU[jqName][yuanIdx];

    /* 地盘三奇六仪 */
    const dipan = {};
    const stemPalace = {};
    YIQI.forEach((s, k) => {
      const p = ((ju - 1 + dir * k) % 9 + 9) % 9 + 1;
      dipan[p] = s; stemPalace[s] = p;
    });

    /* 旬首、值符、值使 */
    const timeIdx = X.gzIndex(gz.time);
    const xun = X.xunOf(gz.time);
    const xunPalace = stemPalace[xun.yi];
    const isQin = xunPalace === 5;
    const anchor = isQin ? 2 : xunPalace; // 中五寄坤二
    const zhifuStar = isQin ? '天禽' : STAR_HOME[xunPalace];
    const zhishiGate = GATE_HOME[anchor];

    /* 值符随时干 */
    const hourGan = gz.time[0];
    const targetStem = hourGan === '甲' ? xun.yi : hourGan;
    let targetPalace = stemPalace[targetStem];
    if (targetPalace === 5) targetPalace = 2;

    const starShift = (RING.indexOf(targetPalace) - RING.indexOf(anchor) + 8) % 8;
    const starAt = {};
    STAR_RING.forEach((st, i) => { starAt[RING[(i + starShift) % 8]] = st; });
    const tian = {};
    RING.forEach((home, i) => {
      const p = RING[(i + starShift) % 8];
      const st = STAR_RING[i];
      const stems = [dipan[home]];
      if (st === '天芮') stems.push(dipan[5]); // 天禽带中五之干同宫
      tian[p] = { star: st, stems: stems };
    });

    /* 值使随时宫 */
    const steps = timeIdx % 10;
    let gateLand = dir === 1 ? ((anchor - 1 + steps) % 9 + 9) % 9 + 1 : ((anchor - 1 - steps) % 9 + 9) % 9 + 1;
    if (gateLand === 5) gateLand = 2;
    const gateShift = (RING.indexOf(gateLand) - RING.indexOf(anchor) + 8) % 8;
    const gateAt = {};
    GATE_RING.forEach((gt, i) => { gateAt[RING[(i + gateShift) % 8]] = gt; });

    /* 八神：值符落宫起，阳顺阴逆 */
    const godStart = RING.indexOf(targetPalace);
    const godAt = {};
    GODS.forEach((g, k) => { godAt[RING[((godStart + dir * k) % 8 + 8) % 8]] = g; });

    /* 空亡、驿马 */
    const kongBranches = xun.kong;
    const kongPalaces = [];
    kongBranches.forEach(z => { const p = zhiPalace(z); if (kongPalaces.indexOf(p) < 0) kongPalaces.push(p); });
    const maP = maPalace(gz.time[1]);

    /* 九宫单元 */
    const cells = {};
    [1, 2, 3, 4, 5, 6, 7, 8, 9].forEach(p => {
      const c = { palace: p, info: PALACE[p], dipan: dipan[p], kong: kongPalaces.indexOf(p) >= 0, ma: maP === p, xing: false, po: false };
      if (p !== 5) {
        c.god = godAt[p];
        c.star = tian[p].star;
        c.stems = tian[p].stems;
        c.gate = gateAt[p];
        c.gateType = JIXIONG[c.gate];
        c.po = X.KE[GATE_WX[c.gate]] === PALACE[p].wx;
        c.xing = c.stems.some(s => JIXING[s] === p);
      }
      cells[p] = c;
    });

    return {
      gz: gz, jqName: jqName, jqTime: jqSolar.toYmdHms(), dun: dun, ju: ju, yuan: yuanName, yuanIdx: yuanIdx,
      futou: X.JIAZI[futouIdx], xun: xun, xunPalace: xunPalace,
      zhifuStar: zhifuStar, zhishiGate: zhishiGate, zhifuPalace: targetPalace, zhishiPalace: gateLand,
      kongBranches: kongBranches, kongPalaces: kongPalaces, maPalace: maP,
      cells: cells, juLabel: dun + '遁' + '一二三四五六七八九'[ju - 1] + '局'
    };
  }

  function cellHTML(c) {
    const p = c.palace, info = c.info;
    let flags = '';
    if (c.kong) flags += '<span class="qm-flag kong">空</span>';
    if (c.ma) flags += '<span class="qm-flag ma">马</span>';
    if (c.xing) flags += '<span class="qm-flag xing">刑</span>';
    if (c.po) flags += '<span class="qm-flag po">迫</span>';
    let h = '<div class="qm-cell' + (p === 5 ? ' center' : '') + '" data-palace="' + p + '">';
    h += '<div class="qm-top"><div class="qm-god' + (c.god === '值符' ? ' zf' : '') + '">' + (c.god || '') + '</div>' +
      '<div class="qm-pal"><b>' + info.name + (p === 5 ? '五' : ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'][p]) + '</b>' + info.wx + '</div></div>';
    if (p === 5) {
      h += '<div class="qm-mid"><span class="qm-stem"><span class="s-lbl">地盘</span>' + c.dipan + '</span></div>' +
        '<div class="qm-bottom"><span style="font-size:11px;color:var(--ink-3);letter-spacing:.05em">天禽寄坤二<br>中五无门无神</span></div>';
    } else {
      const starName = c.star === '天芮' ? '天芮·天禽' : c.star;
      h += '<div class="qm-mid"><span class="qm-star">' + starName + '</span>' +
        c.stems.map((s, i) => i ? '<span class="qm-stem secondary"><span class="s-lbl">寄</span>' + s + '</span>' : '<span class="qm-stem">' + s + '</span>').join('') +
        '</div>';
      if (flags) h += '<div class="qm-flags">' + flags + '</div>';
      h += '<div class="qm-bottom"><span class="qm-door ' + c.gateType + '">' + c.gate + '</span>' +
        '<span class="qm-dipan">地盘<b>' + c.dipan + '</b></span></div>';
    }
    h += '</div>';
    return h;
  }

  /* 白话读盘：用白话把盘面讲给不懂奇门的人听 */
  function plainSection(res) {
    const P = n => PALACE[n].full;
    const gateOf = t => {
      const arr = [];
      [1, 2, 3, 4, 6, 7, 8, 9].forEach(p => { if (res.cells[p].gateType === t) arr.push(P(p) + '·' + res.cells[p].gate); });
      return arr;
    };
    const good = gateOf('ji'), bad = gateOf('xiong');
    const kong = res.kongPalaces.map(P).join('、');
    const xingCells = [], poCells = [];
    [1, 2, 3, 4, 6, 7, 8, 9].forEach(p => { if (res.cells[p].xing) xingCells.push(P(p)); if (res.cells[p].po) poCells.push(P(p)); });
    let h = '<div class="qm-plain"><div class="qm-plain-head"><span class="rd-plain-tag">白话</span><b>这一盘怎么看</b></div>';
    h += '<p><b>先说定局：</b>这一盘是「' + res.juLabel + '」，用节气「' + res.jqName + ' · ' + res.yuan + '」按拆补法排出来的。';
    h += '你起盘的时间是 ' + X.esc(res.gz.year + '年 ' + res.gz.month + '月 ' + res.gz.day + '日 ' + res.gz.time + '时') + '。';
    h += '通俗讲，把这一盘想象成一张九宫格地图：每一格里都住着一位神、一颗星和一道门，看你问的事落在哪个宫、碰到什么，就能大致判断顺不顺。</p>';
    h += '<p><b>值符和值使：</b>这一局的「值符」是 ' + res.zhifuStar + '，落在' + P(res.zhifuPalace) + '；「值使」是 ' + res.zhishiGate + '，落在' + P(res.zhishiPalace) + '。';
    h += '值符好比这一局的总管，值使好比跑腿办事的人——两样都落在哪个宫，哪个宫就是这一局最热闹、最当先的地方，问事可以先看那里。</p>';
    h += '<p><b>吉门在哪：</b>' + (good.length ? good.join('，') + '。想求财、谈事、找人帮忙，优先往有吉门的宫位去靠（生门利求财、开门利事业、休门利休整与人情）。' : '这一局三吉门的位置比较分散，按下文各宫自行参看。') + '</p>';
    h += '<p><b>凶门在哪：</b>' + (bad.length ? bad.join('，') + '。这些宫位办大事要多留神（死门主阻滞、惊门主口舌惊吓、伤门主磕碰损伤），能避开就避开。' : '这一局凶门无明显集中，整体还算平和。') + '</p>';
    h += '<p><b>空亡与驿马：</b>旬空落在' + X.esc(kong) + '，空亡的宫位像“没坐实”，力量要打折扣，求事实处若落空亡，多半是一时难成或说了不算；驿马落在' + P(res.maPalace) + '，主走动、出差、变动，问出行、跳槽、外地发展可以多看这一宫。</p>';
    h += '<p><b>刑与迫：</b>';
    if (xingCells.length || poCells.length) {
      h += (xingCells.length ? '六仪击刑在' + xingCells.join('、') + '，' : '') + (poCells.length ? (xingCells.length ? '；' : '') + '门迫（门克宫）在' + poCells.join('、') + '，' : '') + '这些宫位办事容易别扭、费劲或生波折，能绕则绕。';
    } else {
      h += '这一盘没有明显的六仪击刑和门迫，宫位之间比较舒展，办事阻力相对小。';
    }
    h += '</p>';
    h += '<p><b>怎么用这一盘：</b>奇门读盘讲究“一事一宫”：问事业看开门，问财看生门和戊，问学业考试看景门与天辅星，问感情看六合与乙庚，问出行看驿马和所往方位，问官司防惊门。找准用神落宫，再看那里的宫位生克、有没有空亡刑迫，作个文化层面的参考。<b class="qm-plain-tip">这只是一张盘面的白话文化解读，具体含义还需结合所问之事与传统规则参看，别把一句话当成定论。</b></p>';
    h += '</div>';
    return h;
  }

  function render(res) {
    const gz = res.gz;
    let h = '';
    h += '<div class="card"><div class="card-pad">';
    h += '<div class="result-head"><h2>' + res.juLabel + ' · ' + res.jqName + res.yuan + '</h2><span class="sub">' + X.fmtSolar(gz.solar) + '　' + res.dun + '遁 · 时家转盘 · 拆补定局</span></div>';
    h += '<div class="qm-head">' +
      '<span class="kv"><i>四柱</i><b>' + gz.year + ' ' + gz.month + ' ' + gz.day + ' ' + gz.time + '</b></span>' +
      '<span class="kv"><i>节气</i><b>' + res.jqName + '</b><i>' + res.jqTime.slice(5, 16) + ' 交节</i></span>' +
      '<span class="kv"><i>符头</i><b>' + res.futou + '</b></span>' +
      '<span class="kv"><i>旬首</i><b>' + res.xun.head + res.xun.yi + '</b></span>' +
      '<span class="kv"><i>值符</i><b>' + res.zhifuStar + '</b><i>落' + PALACE[res.zhifuPalace].full + '</i></span>' +
      '<span class="kv"><i>值使</i><b>' + res.zhishiGate + '</b><i>落' + PALACE[res.zhishiPalace].full + '</i></span>' +
      '<span class="kv"><i>旬空</i><b>' + res.kongBranches.join('') + '</b></span>' +
      '<span class="kv"><i>驿马</i><b>' + PALACE[res.maPalace].full + '</b></span>' +
      '</div>';

    const order = [4, 9, 2, 3, 5, 7, 8, 1, 6];
    h += '<div class="qm-board">' + order.map(p => cellHTML(res.cells[p])).join('') + '</div>';
    h += '<div class="qm-legend">' +
      '<span><b>读盘</b>：每宫自上而下为 八神 · 九星（天盘干）· 八门（地盘干）</span>' +
      '<span><b class="wx-木">吉门</b> 开休生　<b class="wx-火">凶门</b> 死惊伤　<b>中平</b> 杜景</span>' +
      '<span><b>空</b> 旬空　<b>马</b> 驿马　<b>刑</b> 六仪击刑　<b>迫</b> 门迫（门克宫）</span>' +
      '</div>';
    h += '<div class="note">口径：时家转盘奇门 · 拆补法定局（交节即换节气，日柱符头甲己分三元）· 中五寄坤二宫 · 天禽随天芮 · 八神依通行序「值符、螣蛇、太阴、六合、白虎、玄武、九地、九天」阳顺阴逆。不同流派定局与寄宫或有差异。</div>';
    h += plainSection(res);
    h += '<div class="method-note"><b>口径说明</b>本页为时家转盘奇门（拆补法），重在节气定局与值符、值使、九星八门八神的宫位生克，与周易、六爻、梅花、八字属不同传统文化体系，口径与参考角度均不可直接对号；本页白话为本站原创文化参考，仅供文化研读与娱乐体验，不构成对未来吉凶的预测。</div>';
    h += X.legalNote();
    h += '</div></div>';
    return h;
  }

  window.XJ.qimen = { compute, render, PALACE, RING };
})();
