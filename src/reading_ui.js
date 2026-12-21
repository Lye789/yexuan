/* ============ 夜暄 · 卦爻辞原文与本站原创白话 ============
   经传原文来自 window.GUA_DATA（公版《周易》经传，结构化底本 MIT）；
   白话总评与七类分项来自 window.GUA_PLAIN（本站原创口语性文化解读）。
   本文件不包含任何现代作者解卦文本，也不对卦爻作个人命运判定。 */
(function () {
  'use strict';
  const X = window.XJ;
  const BY_ID = {};
  (window.GUA_DATA || []).forEach(g => { BY_ID[g.id] = g; });
  const PLAIN = window.GUA_PLAIN || {};

  /* 七类参考：全部取自本站原创白话（GUA_PLAIN），不再拼接任何现代解卦文本 */
  const ASPECTS = [
    { key: 'career', name: '事业', sub: '方向 · 推进 · 取舍', ico: '官' },
    { key: 'wealth', name: '财运', sub: '收支 · 取舍 · 节奏', ico: '财' },
    { key: 'love', name: '情感', sub: '相处 · 沟通 · 边界', ico: '情' },
    { key: 'study', name: '学业', sub: '学习 · 考试 · 进修', ico: '学' },
    { key: 'health', name: '健康', sub: '作息 · 情绪 · 调养', ico: '康' },
    { key: 'travel', name: '出行', sub: '行程 · 变动 · 准备', ico: '行' },
    { key: 'mind', name: '心态', sub: '性格 · 心态 · 处世', ico: '心' }
  ];

  function get(id) { return BY_ID[id] || null; }
  function plainOf(id) { return PLAIN[id] || null; }
  function baihuaOf(r) { const pl = r ? PLAIN[r.id] : null; return pl && pl.gist ? String(pl.gist) : ''; }
  function toneOf() { return 'mid'; } /* 兼容旧调用：不再给卦爻贴吉凶标签 */
  function esc(s) { return X.esc(s == null ? '' : String(s)); }
  function foldBlock(title, body, open, cls) {
    if (!body) return '';
    return '<details class="rd-fold' + (cls ? ' ' + cls : '') + '"' + (open ? ' open' : '') + '><summary>' + title + '</summary><div class="rd-fold-body">' + body + '</div></details>';
  }
  function classicBody(r) {
    let b = '';
    b += '<p class="rd-line"><span class="src-tag">卦辞</span>' + esc(r.name) + '：' + esc(r.guaCi || '') + '</p>';
    if (r.tuan) b += '<p class="rd-line"><span class="src-tag">彖传</span>' + esc(r.tuan) + '</p>';
    if (r.xiang) b += '<p class="rd-line"><span class="src-tag">大象</span>' + esc(r.xiang) + '</p>';
    return b;
  }
  function yaoBody(r) {
    let b = '';
    for (let i = 5; i >= 0; i--) {
      const y = r.yaoCi && r.yaoCi[i];
      if (!y) continue;
      b += '<p class="rd-line"><span class="src-tag">' + esc(y.position) + '</span>' + esc(y.text) +
        (y.xiang ? '<br><span style="color:var(--ink-2);font-size:13px">象曰：' + esc(y.xiang) + '</span>' : '') + '</p>';
    }
    if (r.extra && r.extra.text) b += '<p class="rd-line"><span class="src-tag">' + esc(r.extra.label) + '</span>' + esc(r.extra.text) + '</p>';
    return b;
  }

  /* 卦意总览：原创白话总评 + 公版卦辞/彖传/大象 */
  function overview(r, opt) {
    opt = opt || {};
    if (!r) return '';
    let h = '<div class="rd-overview">';
    const pl = plainOf(r.id);
    if (pl && pl.gist && !opt.noPlain) {
      h += '<div class="rd-plain"><div class="rd-plain-head"><span class="rd-plain-tag">白话</span><b>这一卦说白了</b><span class="src-tag">本站原创</span></div><p>' + esc(pl.gist) + '</p></div>';
    }
    if (!opt.noClassics) {
      h += '<div class="rd-sub">卦辞 · 彖传 · 大象 <span class="src-tag">公版原文</span></div><div class="rd-text">' + classicBody(r) + '</div>';
    }
    h += '</div>';
    return h;
  }

  /* 分项参考：周易/六爻等主结果页展开白话盒子；卦典弹窗、梅花等折叠场景用单行完整文本（不再重复白话盒子） */
  function aspects(r, opt) {
    opt = opt || {};
    if (!r) return '';
    const pl = plainOf(r.id) || {};
    let h = '<div class="rd-aspects' + (opt.fold ? ' folded' : '') + '">';
    ASPECTS.forEach((d) => {
      const text = pl[d.key];
      if (!text) return;
      const head = '<span class="asp-ico">' + d.ico + '</span><span class="asp-name">' + d.name + '<small>' + d.sub + '</small></span>';
      if (opt.fold) {
        h += '<div class="asp-card asp-single"><div class="asp-head">' + head + '<span class="asp-txt">' + esc(text) + '</span></div></div>';
      } else {
        const inner = '<p class="asp-plain"><span class="src-tag">白话</span>' + esc(text) + '</p>';
        h += '<div class="asp-card"><div class="asp-head">' + head + '</div><div class="asp-body">' + inner + '</div></div>';
      }
    });
    h += '</div>';
    return h;
  }

  /* 公版经传原文：卦辞·彖传·大象 / 六爻爻辞·小象（折叠展示，可读不可断） */
  function masters(r, opt) {
    opt = opt || {};
    if (!r) return '';
    let h = '<div class="rd-masters">';
    h += foldBlock('<span class="m-name">卦辞 · 彖传 · 大象</span><span class="src-tag">公版原文</span>', classicBody(r), !!opt.openGua);
    h += foldBlock('<span class="m-name">六爻爻辞 · 小象</span><span class="src-tag">公版原文</span>', yaoBody(r), !!opt.openYao);
    h += '</div>';
    return h;
  }

  /* ---- v1.2.0 新增：卦象结构（错综互卦 · 爻位当位中正承乘比应，程序计算 + 本站原创解释） ---- */
  function structureCards(r) {
    const st = window.XJ.classical && window.XJ.classical.structureOf(r.id);
    if (!st) return '';
    let h = '<div class="cl-struct">';
    h += '<div class="cl-gua-cards">';
    const mk = (label, body) => '<div class="cl-gua-card"><span class="cl-gua-label">' + label + '</span><div class="cl-gua-body">' + esc(body) + '</div></div>';
    h += mk('错卦', st.names.cuo);
    h += mk('综卦', st.names.zong);
    h += mk('互卦', st.names.hu);
    h += '</div>';
    h += '<div class="cl-yao-list">';
    st.yaoList.forEach(y => {
      h += '<div class="cl-yao-row"><span class="cl-yao-pos">' + esc(y.pos) + '</span><span class="cl-yao-txt">' + esc(y.text) + '</span></div>';
    });
    h += '</div>';
    h += '<p class="cl-summary"><span class="src-tag">本站原创</span>' + esc(st.summary) + '</p>';
    h += '</div>';
    return h;
  }

  /* ---- v1.2.0 新增：古注选录（王弼注、孔颖达疏，公版原文 + 本站原创白话） ---- */
  function classicsCards(r) {
    const cl = window.XJ.classical && window.XJ.classical.classicsOf(r.id);
    if (!cl || !cl.items || !cl.items.length) return '';
    let h = '<div class="cl-classics">';
    cl.items.forEach(it => {
      h += '<div class="cl-note-card"><div class="cl-note-head"><span class="cl-who">' + esc(it.who) + '</span><span class="cl-role">' + esc(it.role) + '</span><span class="src-tag">公版原文</span></div>';
      h += '<p class="cl-note-text">' + esc(it.text) + '</p>';
      h += '<div class="cl-note-bai"><span class="src-tag">白话</span>' + esc(it.note) + '</div>';
      h += '</div>';
    });
    h += '<p class="cl-src">选录来源：' + esc(cl.src) + '（维基文库公版古籍，逐字摘录）</p>';
    h += '</div>';
    return h;
  }

  /* ---- v1.2.0 新增：历史筮例 / 典故（《左传》公版原文 + 本站原创背景与启发） ---- */
  function casesCards(r) {
    const cases = window.XJ.classical && window.XJ.classical.casesOf(r.id);
    if (!cases || !cases.length) return '';
    let h = '<div class="cl-cases">';
    cases.forEach(c => {
      h += '<div class="cl-case-card"><div class="cl-case-head"><span class="cl-case-title">' + esc(c.title) + '</span><span class="cl-case-year">' + esc(c.year) + '</span></div>';
      h += foldBlock('<span class="m-name">筮例原文</span><span class="src-tag">《左传》公版原文</span>', '<p class="cl-case-text">' + esc(c.text) + '</p><p class="cl-case-src">出处：' + esc(c.src) + '</p>', false);
      h += '<div class="cl-case-bai"><span class="src-tag">背景与启发</span>' + esc(c.note) + '</div>';
      h += '</div>';
    });
    h += '</div>';
    return h;
  }

  /* ---- v1.2.0 新增：字词训诂（据公版《说文解字》自撰） ---- */
  function xunguCards(r) {
    const items = window.XJ.classical && window.XJ.classical.xunguOf(r.id);
    if (!items || !items.length) return '';
    let h = '<div class="cl-xungu">';
    items.forEach(it => {
      h += '<div class="cl-xg-card"><div class="cl-xg-head"><b class="cl-xg-char">' + esc(it.char) + '</b><span class="src-tag">《说文》原文</span></div>';
      h += '<p class="cl-xg-sp">' + esc(it.sp) + '</p>';
      h += '<div class="cl-xg-note"><span class="src-tag">自撰释义</span>' + esc(it.note) + '</div>';
      h += '</div>';
    });
    h += '<p class="cl-src">训诂依据：公版《说文解字》（维基文库，汉许慎撰）原文摘录；释义文字为本站自撰，未采用任何现代辞书条目。</p>';
    h += '</div>';
    return h;
  }

  /* 单爻原文块：只呈公版爻辞、小象与动变指向，不作任何吉凶判定 */
  function yaoReading(r, idx, opt) {
    opt = opt || {};
    const y = r && r.yaoCi && r.yaoCi[idx];
    if (!y) return '';
    let h = '<div class="rd-yao">';
    h += '<div class="rd-yao-head"><span class="rd-yao-name">' + esc(y.position) + '</span><span class="src-tag">公版原文</span></div>';
    if (!opt.noText) h += '<p class="rd-line"><span class="src-tag">爻辞</span>' + esc(y.text) + '</p>';
    if (!opt.noXiang && y.xiang) h += '<p class="rd-line"><span class="src-tag">象曰</span>' + esc(y.xiang) + '</p>';
    if (!opt.noBian) {
      const bg = X.bianGua(r.bits, [idx]);
      if (bg) h += '<div class="rd-bian"><span class="src-tag">动变</span>' + esc(y.position) + ' 动，变为 <b>' + esc(bg.fullName) + '</b>（第 ' + bg.id + ' 卦）</div>';
    }
    h += '</div>';
    return h;
  }

  /* 周易结果页：原创白话 + 卦象结构 + 七类参考 + 古注选录 + 历史筮例 + 字词训诂 + 公版经传原文 */
  function fullSection(ben, moving, opt) {
    opt = opt || {};
    const r = get(ben.id);
    if (!r) return '';
    let h = '<div class="section-gap"></div><div class="rd-wrap">';
    h += '<div class="rd-title"><span class="rd-seal">解</span><h3>白话详解 · ' + esc(ben.fullName) + '</h3><span class="rd-title-sub">本站原创白话 · 附公版经传原文与古注</span></div>';
    h += '<div class="rd-panel">' + overview(r) + '</div>';
    h += '<div class="rd-heading"><span>卦 象 结 构</span><i></i><small>错综互卦 · 爻位当位 · 中正承乘比应（自动计算）</small></div>';
    h += '<div class="rd-panel">' + structureCards(r) + '</div>';
    h += '<div class="rd-heading"><span>分 项 参 考</span><i></i><small>文化解读 · 思维参考：事业 · 财运 · 情感 · 学业 · 健康 · 出行 · 心态</small></div>';
    h += '<div class="rd-panel">' + aspects(r) + '</div>';
    h += '<div class="rd-heading"><span>古 注 选 录</span><i></i><small>魏王弼注 · 唐孔颖达疏（公版古籍）</small></div>';
    h += '<div class="rd-panel">' + classicsCards(r) + '</div>';
    h += '<div class="rd-heading"><span>历 史 筮 例</span><i></i><small>《左传》筮例典故 · 公版原文 + 原创背景</small></div>';
    h += '<div class="rd-panel">' + casesCards(r) + '</div>';
    h += '<div class="rd-heading"><span>字 词 训 诂</span><i></i><small>据公版《说文解字》自撰释义</small></div>';
    h += '<div class="rd-panel">' + xunguCards(r) + '</div>';
    h += '<div class="rd-heading"><span>经 传 原 文</span><i></i><small>《周易》公版古籍 · 点击展开</small></div>';
    h += '<div class="rd-panel">' + masters(r) + '</div>';
    h += '<p class="rd-note">以上「白话」总评与七类分项均为本站原创的文化解读与思维参考，基于公版《周易》卦爻辞原文重新表达，不构成对未来吉凶的预测，也不提供改运消灾服务；古注选录为公版古籍《周易正义》原文逐字摘录；筮例原文出自公版《春秋左氏传》；训诂据公版《说文解字》自撰；卦象结构由程序按卦画自动计算。所有内容仅供文化研读，请勿当作对个人命运的判定。</p>';
    h += '</div>';
    return h;
  }

  /* 梅花等模块用的精简版：原创总评 + 卦象结构 + 七类参考 + 古注选录 */
  function briefSection(ben, opt) {
    opt = opt || {};
    const r = get(ben.id);
    if (!r) return '';
    let h = '<div class="section-gap"></div><div class="rd-wrap">';
    h += '<div class="rd-title"><span class="rd-seal">解</span><h3>' + esc(opt.title || ('本卦白话参考 · ' + ben.fullName)) + '</h3><span class="rd-title-sub">本站原创白话 · 附公版经传原文与古注</span></div>';
    h += '<div class="rd-panel">' + overview(r) + '</div>';
    h += '<div class="rd-heading"><span>卦 象 结 构</span><i></i><small>错综互卦 · 爻位当位（自动计算）</small></div>';
    h += '<div class="rd-panel">' + structureCards(r) + '</div>';
    h += '<div class="rd-heading"><span>分 项 参 考</span><i></i><small>逐项一览</small></div>';
    h += '<div class="rd-panel">' + aspects(r, { fold: true }) + '</div>';
    h += '<div class="rd-heading"><span>古 注 选 录</span><i></i><small>魏王弼注 · 唐孔颖达疏（公版古籍）</small></div>';
    h += '<div class="rd-panel">' + classicsCards(r) + '</div>';
    h += '<div class="rd-heading"><span>字 词 训 诂</span><i></i><small>据公版《说文解字》自撰释义</small></div>';
    h += '<div class="rd-panel">' + xunguCards(r) + '</div>';
    h += '<p class="rd-note">以上白话总评与七类分项为本站原创文化解读与思维参考，不构成对未来吉凶的预测；古注选录与训诂依据为公版古籍原文逐字摘录，仅供文化研读。</p>';
    h += '</div>';
    return h;
  }

  /* 卦典详情：原创白话总览 + 卦象结构 + 七类参考 + 古注选录 + 历史筮例 + 字词训诂 + 公版经传原文 */
  function detailSection(g) {
    const r = get(g.id) || g;
    if (!r) return '';
    let h = '<div class="rd-wrap rd-in-modal">';
    h += '<div class="rd-heading"><span>白 话 总 览</span><i></i><small>本站原创 · 文化参考</small></div><div class="rd-panel">' + overview(r) + '</div>';
    h += '<div class="rd-heading"><span>卦 象 结 构</span><i></i><small>错综互卦 · 爻位当位（自动计算）</small></div><div class="rd-panel">' + structureCards(r) + '</div>';
    h += '<div class="rd-heading"><span>分 项 参 考</span><i></i><small>文化解读 · 思维参考</small></div><div class="rd-panel">' + aspects(r, { fold: true }) + '</div>';
    h += '<div class="rd-heading"><span>古 注 选 录</span><i></i><small>魏王弼注 · 唐孔颖达疏（公版古籍）</small></div><div class="rd-panel">' + classicsCards(r) + '</div>';
    h += '<div class="rd-heading"><span>历 史 筮 例</span><i></i><small>《左传》筮例典故 · 公版原文 + 原创背景</small></div><div class="rd-panel">' + casesCards(r) + '</div>';
    h += '<div class="rd-heading"><span>字 词 训 诂</span><i></i><small>据公版《说文解字》自撰释义</small></div><div class="rd-panel">' + xunguCards(r) + '</div>';
    h += '<div class="rd-heading"><span>经 传 原 文</span><i></i><small>《周易》公版古籍 · 点击展开</small></div><div class="rd-panel">' + masters(r) + '</div>';
    h += '<div class="rd-heading"><span>六 爻 详 解</span><i></i><small>公版爻辞 · 小象 · 动变指向（点击展开）</small></div><div class="rd-yao-list">';
    for (let i = 5; i >= 0; i--) {
      const y = r.yaoCi[i];
      if (!y) continue;
      h += foldBlock('<span class="yao-fold-pos">' + esc(y.position) + '</span><span class="yao-fold-txt">' + esc(y.text) + '</span>', yaoReading(r, i, { noText: true }), false, 'yao-fold');
    }
    if (r.extra && r.extra.text) {
      h += '<div class="md-yao"><div class="pos">' + esc(r.extra.label) + '</div><div class="txt">' + esc(r.extra.text) + '</div></div>';
    }
    h += '</div>';
    h += '<p class="rd-note">以上白话为本站原创文化解读与思维参考；古注、筮例、训诂原文均为公版古籍逐字摘录；卦爻辞、彖象原文为公版《周易》，仅供文化研读，不构成对个人未来吉凶的预测。动变仅标出该爻阴阳变化后所得之卦，不代表吉凶判定。</p>';
    h += '</div>';
    return h;
  }

  window.XJ.reading = { get, plainOf, baihuaOf, overview, aspects, masters, yaoReading, fullSection, briefSection, detailSection, toneOf, structureCards, classicsCards, casesCards, xunguCards };
})();
