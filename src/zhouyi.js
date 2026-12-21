/* ============ 周易占筮 · 六十四卦 ============ */
(function () {
  'use strict';
  const X = window.XJ;

  function castCoins() {
    const lines = [];
    for (let i = 0; i < 6; i++) lines.push(X.liuyao.castCoins());
    return lines;
  }

  function castByTime(solar) {
    const r = X.meihua.castByTime(solar);
    const bits = X.TRI_BY_NUM[r.lowerNum].bits + X.TRI_BY_NUM[r.upperNum].bits;
    const lines = bits.split('').map((b, i) => ({ yang: b === '1', moving: i === r.moving - 1, byTime: true }));
    return { lines: lines, r: r };
  }

  function renderResult(lines, meta) {
    const bits = lines.map(l => l.yang ? '1' : '0').join('');
    const moving = lines.map((l, i) => l.moving ? i : -1).filter(i => i >= 0);
    const ben = X.guaFromBits(bits);
    const bian = moving.length ? X.bianGua(bits, moving) : null;
    const hu = X.huGua(bits), cuo = X.cuoGua(bits), zong = X.zongGua(bits);
    let h = '';
    h += '<div class="card"><div class="card-pad">';
    h += '<div class="result-head"><h2>' + ben.fullName + (bian ? ' <span style="font-weight:400;color:var(--ink-3);font-size:15px">之</span> ' + bian.fullName : '') + '</h2>' +
      '<span class="sub">' + (meta.label || '') + ' · ' + X.fmtSolar(meta.solar) + (meta.solar ? ' · ' + meta.solar.getLunar().getYearInGanZhiExact() + '年 ' + meta.solar.getLunar().getMonthInGanZhiExact() + '月 ' + meta.solar.getLunar().getDayInGanZhiExact() + '日 ' + meta.solar.getLunar().getTimeInGanZhi() + '时' : '') + '</span></div>';

    h += '<div class="hex-figure">' +
      '<div class="hex-block"><div class="hb-name">' + ben.name + '</div>' + X.guaHTML(ben.bits, { moving: moving, big: true }) +
      '<div class="hb-sub">第 ' + ben.id + ' 卦 · ' + ben.gong + '宫' + (ben.kind ? ' · ' + ben.kind + '卦' : '') + '<br>' + ben.upper + '上 ' + ben.lower + '下</div></div>' +
      (bian ? '<div class="hex-arrow">→</div><div class="hex-block"><div class="hb-name">' + bian.name + '</div>' + X.guaHTML(bian.bits, { big: true }) +
        '<div class="hb-sub">第 ' + bian.id + ' 卦 · ' + (moving.length === 1 ? X.YAO_POS[moving[0]] + '动' : '动爻 ' + moving.map(i => X.YAO_POS[i]).join('、')) + '</div></div>' : '') +
      '</div>';

    if (meta.coins) {
      h += '<div class="zy-cast-cap">六掷记录 · 自下而上（初爻起）</div><div class="zy-cast-list">';
      for (let i = meta.coins.length - 1; i >= 0; i--) {
        const c = meta.coins[i];
        h += '<div class="zy-line anim-rise d' + (6 - i) + '" data-yao="' + (i + 1) + '"><b>' + X.YAO_POS[i] + '</b><span>' + c.coins.map(x => x ? '正' : '反').join(' ') + '　<span class="lv">' + c.sum + ' · ' + c.label + '（' + c.detail + '）' + (c.moving ? ' · 动爻' : '') + '</span></span>' +
          '<span class="ys-wrap">' + X.yaoBar(c.yang, c.moving) + '</span></div>';
      }
      h += '</div>';
    }
    if (meta.formula) {
      h += '<div class="mh-formula" style="margin-top:12px">' + meta.formula.map(s => '· ' + s).join('<br>') + '</div>';
    }

    h += '<div class="kv-row" style="justify-content:center">' +
      '<span class="hex-tag">互卦 ' + hu.fullName + '</span><span class="hex-tag">错卦 ' + cuo.fullName + '</span><span class="hex-tag">综卦 ' + zong.fullName + '</span>' +
      (moving.length ? '<span class="hex-tag red">动爻 ' + moving.map(i => X.YAO_POS[i]).join('、') + '</span>' : '<span class="hex-tag jade">六爻安静</span>') +
      '</div>';

    h += '<div class="section-gap"></div><div class="text-box"><div class="tb-label">本 卦 卦 辞 · ' + ben.fullName + '</div><p>' + X.esc(ben.guaCi) + '</p>' +
      '<p style="color:var(--ink-2);font-size:13px">象曰：' + X.esc(ben.xiang) + '</p></div>';

    if (ben.extra && moving.length === 6) {
      h += '<div class="text-box section-gap"><div class="tb-label">' + ben.extra.label + ' 辞</div><p>' + X.esc(ben.extra.text) + '</p></div>';
    }
    if (!moving.length) {
      h += '<p class="hint" style="margin-top:10px">六爻皆静，以本卦卦辞为断，参看大象。</p>';
    } else {
      moving.forEach(i => {
        const y = ben.yaoCi[i];
        h += '<div class="text-box section-gap"><div class="tb-label">' + (moving.length === 1 ? '动 爻 爻 辞 · 原 文' : '动 爻 · ' + y.position) + '</div><p>' + X.esc(y.text) + '</p>' +
          (y.xiang ? '<p style="color:var(--ink-2);font-size:13px">象曰：' + X.esc(y.xiang) + '</p>' : '') +
          X.reading.yaoReading(ben, i, { noText: true, noXiang: true }) + '</div>';
      });
    }
    if (bian) {
      h += '<div class="text-box section-gap"><div class="tb-label">变 卦 卦 辞 · ' + bian.fullName + '</div><p>' + X.esc(bian.guaCi) + '</p>' +
        '<p style="color:var(--ink-2);font-size:13px">象曰：' + X.esc(bian.xiang) + '</p></div>';
    }
    if (moving.length > 1) {
      h += '<p class="hint" style="margin-top:10px">多爻发动：传统取用有「二爻动取本卦动爻，三爻以上以本卦、变卦卦辞参看」等说，此处并呈原文，供自行体玩。</p>';
    }

    h += X.reading.fullSection(ben, moving);

    h += '<div class="section-gap"></div><div class="text-box"><div class="tb-label">本 卦 六 爻 爻 辞（公版原文）</div>';
    for (let i = 5; i >= 0; i--) {
      const y = ben.yaoCi[i];
      const mv = moving.indexOf(i) >= 0;
      h += '<div class="md-yao' + (mv ? ' moving' : '') + '" style="border-top:1px dashed var(--line-2);padding:8px 2px"><div class="pos">' + y.position + (mv ? ' ●' : '') + '</div><div class="txt">' + X.esc(y.text) + '<span class="xiang">象曰：' + X.esc(y.xiang) + '</span></div></div>';
    }
    h += '</div>';
    h += '<div class="method-note"><b>口径说明</b>本页以《周易》卦爻辞原文与卦象取象作文化义理解读，白话总评与七类分项为本站原创思维参考，不含现代作者解卦文本，不以纳甲用神论断，与「六爻纳甲」的取用神之法口径不同，同一卦的参考角度可能相左，宜互为参照；结果仅供文化研读与娱乐参考。</div>';
    h += X.legalNote();
    h += '</div></div>';
    return h;
  }

  function renderGuaDetail(g, opt) {
    opt = opt || {};
    let h = '';
    if (!opt.modal) {
      return renderDetailBody(g);
    }
    return renderDetailBody(g);
  }
  function renderDetailBody(g) {
    let h = '<div class="md-head">' +
      X.guaHTML(g.bits, { big: true, cls: '' }) +
      '<div class="md-title"><div class="no">第 ' + g.id + ' 卦 · ' + g.gong + '宫 · ' + (g.kind || '') + '</div><h3>' + g.fullName + '</h3>' +
      '<div class="meta"><span class="hex-tag">上' + g.upper + ' ' + X.TRI_BY_NAME[g.upper].wx + '</span><span class="hex-tag">下' + g.lower + ' ' + X.TRI_BY_NAME[g.lower].wx + '</span><span class="hex-tag gold">' + X.esc(g.guaCi.slice(0, 18)) + (g.guaCi.length > 18 ? '…' : '') + '</span></div></div></div>';
    h += '<div class="md-body">';
    h += '<div class="text-box"><div class="tb-label">卦 辞</div><p>' + X.esc(g.name) + '：' + X.esc(g.guaCi) + '</p></div>';
    if (g.tuan) h += '<div class="text-box"><div class="tb-label">彖 传</div><p style="font-size:13.5px;line-height:1.9">' + X.esc(g.tuan) + '</p></div>';
    if (g.xiang) h += '<div class="text-box"><div class="tb-label">大 象</div><p style="font-size:13.5px;line-height:1.9">' + X.esc(g.xiang) + '</p></div>';
    h += '<div class="text-box"><div class="tb-label">六 爻 爻 辞（公版原文）</div>';
    for (let i = 5; i >= 0; i--) {
      const y = g.yaoCi[i];
      h += '<div class="md-yao"><div class="pos">' + y.position + '</div><div class="txt">' + X.esc(y.text) + '<span class="xiang">象曰：' + X.esc(y.xiang) + '</span></div></div>';
    }
    if (g.extra) {
      h += '<div class="md-yao"><div class="pos">' + g.extra.label + '</div><div class="txt">' + X.esc(g.extra.text) + '</div></div>';
    }
    h += '</div>';
    h += X.reading.detailSection(g);
    h += X.legalNote();
    h += '</div>';
    return h;
  }

  window.XJ.zhouyi = { castCoins, castByTime, renderResult, renderDetailBody };
})();
