/* ============ 六爻纳甲 ============ */
(function () {
  'use strict';
  const X = window.XJ;
  const SIX_GOD = ['青龙', '朱雀', '勾陈', '螣蛇', '白虎', '玄武'];
  const GOD_START = { 甲: 0, 乙: 0, 丙: 1, 丁: 1, 戊: 2, 己: 3, 庚: 4, 辛: 4, 壬: 5, 癸: 5 };
  const LIUCHONG = ['乾为天', '兑为泽', '离为火', '震为雷', '巽为风', '坎为水', '艮为山', '坤为地', '天雷无妄', '雷天大壮'];
  const LIUHE = ['天地否', '地天泰', '泽水困', '水泽节', '山火贲', '火山旅', '雷地豫', '地雷复'];
  const YONGSHEN_TYPES = [
    { key: 'wealth', label: '财运 / 生意', lq: '妻财' },
    { key: 'career', label: '事业 / 功名', lq: '官鬼' },
    { key: 'study', label: '学业 / 考试 / 文书', lq: '父母' },
    { key: 'health', label: '健康 / 平安 / 子女', lq: '子孙' },
    { key: 'love_m', label: '感情 / 婚姻（男看妻财）', lq: '妻财' },
    { key: 'love_f', label: '感情 / 婚姻（女看官鬼）', lq: '官鬼' },
    { key: 'friend', label: '兄弟 / 朋友 / 合伙', lq: '兄弟' },
    { key: 'self', label: '自身 / 出行 / 综合', lq: null }
  ];

  /* 掷三枚铜钱：正面为阳计 3，反面计 2 */
  function castCoins() {
    const coins = [0, 1, 2].map(() => Math.random() < 0.5); // true = 正面
    const sum = coins.reduce((a, c) => a + (c ? 3 : 2), 0);
    let label, detail;
    if (sum === 6) { label = '老阴'; detail = '交'; }
    else if (sum === 7) { label = '少阳'; detail = '单'; }
    else if (sum === 8) { label = '少阴'; detail = '拆'; }
    else { label = '老阳'; detail = '重'; }
    return { coins: coins, sum: sum, yang: sum === 7 || sum === 9, moving: sum === 6 || sum === 9, label: label, detail: detail };
  }

  function pureBitsOf(gong) {
    const b = X.TRI_BY_NAME[gong].bits;
    return b + b;
  }

  function paipan(lines, solar) {
    const gz = X.gzOf(solar);
    const l = gz.lunar;
    const monthZhi = gz.month[1], dayZhi = gz.day[1], dayGan = gz.day[0];
    const monthWx = X.ZHI_WX[monthZhi], dayWx = X.ZHI_WX[dayZhi];
    const bits = lines.map(x => x.yang ? '1' : '0').join('');
    const moving = lines.map((x, i) => x.moving ? i : -1).filter(i => i >= 0);
    const g = X.guaFromBits(bits);
    const gongWx = g.wx;
    const xun = X.xunOf(gz.day);
    const bian = moving.length ? X.bianGua(bits, moving) : null;

    /* 本卦纳甲 */
    const na = X.najiaFor(g);
    const rows = na.map((n, i) => {
      const lq = X.liuqin(gongWx, n.wx);
      const rel = X.wxRelation(monthWx, n.wx);
      const state = X.wangState(n.wx, monthWx);
      return {
        i: i, yang: lines[i].yang, moving: lines[i].moving,
        gan: n.gan, zhi: n.zhi, wx: n.wx, lq: lq,
        god: SIX_GOD[(GOD_START[dayGan] + i) % 6],
        state: state,
        monthRel: rel,
        yuepo: X.branchChong(n.zhi, monthZhi),
        ripo: X.branchChong(n.zhi, dayZhi),
        kong: xun.kong.indexOf(n.zhi) >= 0,
        dayRel: X.wxRelation(dayWx, n.wx),
        isShi: g.shi === i + 1,
        isYing: g.ying === i + 1
      };
    });

    /* 变爻（以本宫五行为“我”） */
    if (bian) {
      const bna = X.najiaFor(bian);
      rows.forEach((r, i) => {
        if (!r.moving) return;
        const bn = bna[i];
        r.bian = { gan: bn.gan, zhi: bn.zhi, wx: bn.wx, lq: X.liuqin(gongWx, bn.wx) };
        r.bianRel = X.wxRelation(r.wx, bn.wx); // 本爻五行 -> 变爻五行
      });
    }

    /* 伏神：本宫首卦六亲，本卦所无者伏于对应爻下 */
    const pureBits = pureBitsOf(g.gong);
    const pureG = X.guaFromBits(pureBits);
    const pureNa = X.najiaFor(pureG);
    const present = {};
    rows.forEach(r => { present[r.lq] = true; });
    const fuRows = [];
    pureNa.forEach((n, i) => {
      const lq = X.liuqin(gongWx, n.wx);
      if (!present[lq]) {
        rows[i].fu = { lq: lq, gan: n.gan, zhi: n.zhi, wx: n.wx };
        fuRows.push({ i: i, lq: lq, zhi: n.zhi, wx: n.wx });
      }
    });

    return {
      gz: gz, lines: lines, rows: rows, gua: g, bian: bian, moving: moving,
      gong: g.gong, gongWx: gongWx, shi: g.shi, ying: g.ying, kind: g.kind,
      monthZhi: monthZhi, dayZhi: dayZhi, monthWx: monthWx, dayWx: dayWx,
      xun: xun, fuRows: fuRows,
      isChong: LIUCHONG.indexOf(g.fullName) >= 0,
      isHe: LIUHE.indexOf(g.fullName) >= 0
    };
  }

  /* 简要旺衰评分（仅作参考） */
  function analyze(bench, typeKey) {
    const type = YONGSHEN_TYPES.filter(t => t.key === typeKey)[0] || YONGSHEN_TYPES[6];
    const targetLq = type.lq;
    if (!targetLq) {
      /* 综合占：以世爻为自身、应爻为所问之事 */
      const shi = bench.rows[bench.shi - 1], ying = bench.rows[bench.ying - 1];
      const ssMap = { 旺: 2.2, 相: 1.4, 休: 0, 囚: -1.2, 死: -2.2 };
      let sc = ssMap[shi.state] || 0;
      const dr = X.wxRelation(shi.wx, bench.dayWx);
      const dTxt = { 比和: '日辰扶助', 生我: '日辰生之', 我生: '爻生日辰，泄气', 克我: '日辰克之', 我克: '爻克日辰，耗力' }[dr];
      if (dr === '比和') sc += 1.2; else if (dr === '生我') sc += 1.6; else if (dr === '克我') sc -= 1.6; else if (dr === '我生') sc -= 0.5;
      if (shi.moving) sc += 1.0;
      if (shi.kong) sc -= 1.0;
      if (shi.yuepo) sc -= 2.0;
      const syRel = X.wxRelation(shi.wx, ying.wx);
      const syTxt = { 生我: '应生世，对方相就，事多顺遂', 我生: '世生应，我求于彼，付出较多', 克我: '应克世，对方施压，阻力偏大', 我克: '世克应，我能制事，可掌控局面', 比和: '世应比和，彼此相得，谋事易成' }[syRel];
      let verdict, tone;
      if (sc >= 2) { verdict = '世爻旺相得助，自身气足，可主动进取'; tone = 'good'; }
      else if (sc >= 0.5) { verdict = '世爻有气，稳中求进为宜'; tone = 'mid'; }
      else if (sc >= -1.1) { verdict = '世爻平平，宜守待时'; tone = 'mid'; }
      else { verdict = '世爻休囚受制，宜静不宜动'; tone = 'bad'; }
      return {
        type: type, self: true, verdict: verdict, tone: tone,
        summary: [
          '世爻（自身）：' + shi.lq + ' ' + shi.zhi + shi.wx + '，居' + X.YAO_POS[shi.i] + '。月建' + bench.monthZhi + '（' + bench.monthWx + '）下为「' + shi.state + '」' + (shi.yuepo ? '，逢月破' : '') + '；' + dTxt + '（日辰' + bench.dayZhi + '）' + (shi.moving ? '；发动' : '；静而不动') + (shi.kong ? '；旬空' : '') + '。',
          '应爻（所问之事）：' + ying.lq + ' ' + ying.zhi + ying.wx + '，居' + X.YAO_POS[ying.i] + '。月建下为「' + ying.state + '」' + (ying.yuepo ? '，逢月破' : '') + (ying.moving ? '；发动' : '') + (ying.kong ? '；旬空' : '') + '。',
          '世应关系：' + syTxt + '。占自身、出行或未定类别时，以世爻为体、应爻为境，参看旺衰与动变。'
        ]
      };
    }

    const cands = bench.rows.filter(r => r.lq === targetLq);
    const fus = bench.fuRows.filter(r => r.lq === targetLq);
    const notes = [];
    if (!cands.length && !fus.length) {
      return { type: type, lq: targetLq, missing: true, notes: ['卦中不见' + targetLq + '，亦无伏神可寻，用神不现，事体不明，宜另择时日再占或细审所问。'], score: 0 };
    }
    const stateScore = { 旺: 2.2, 相: 1.4, 休: 0, 囚: -1.2, 死: -2.2 };
    let best = null;
    function evalRow(r, isFu) {
      let score = stateScore[r.state] || 0;
      const parts = [];
      parts.push('月建' + bench.monthZhi + '（' + bench.monthWx + '）：' + r.state + (r.yuepo ? '，逢月破' : ''));
      if (r.yuepo) score -= 2;
      const dr = X.wxRelation(r.wx, bench.dayWx); // 以爻为我：生我=日生爻
      const dTxt = { 比和: '日辰扶助', 生我: '日辰生之', 我生: '爻生日辰，泄气', 克我: '日辰克之', 我克: '爻克日辰，耗力' }[dr];
      parts.push('日辰' + bench.dayZhi + '（' + bench.dayWx + '）：' + dTxt + (r.ripo ? '，日冲' : ''));
      if (dr === '比和') score += 1.2; else if (dr === '生我') score += 1.6; else if (dr === '克我') score -= 1.6; else if (dr === '我生') score -= 0.6; else if (dr === '我克') score -= 0.4;
      if (r.kong) { score -= 1.1; parts.push('旬空（' + bench.xun.kong.join('') + '）'); }
      if (r.ripo) { score -= 1.0; parts.push(r.yang && r.state !== '死' && r.state !== '囚' ? '日冲为暗动' : '日破'); }
      if (r.moving) {
        score += 1.2;
        parts.push('发动');
        if (r.bian) {
          const bw = r.bian.wx, yn = r.wx;
          if (X.SHENG[bw] === yn) { score += 1.2; parts.push('化' + r.bian.zhi + '回头生'); }
          else if (X.KE[bw] === yn) { score -= 1.6; parts.push('化' + r.bian.zhi + '回头克'); }
          else if (bw === yn) { score += 0.4; parts.push('化' + r.bian.zhi + '比和'); }
          else if (X.SHENG[yn] === bw) { score -= 0.5; parts.push('化' + r.bian.zhi + '泄气'); }
          else if (X.KE[yn] === bw) { parts.push('化' + r.bian.zhi + '耗气'); }
        }
      } else parts.push('静而不动');
      return { row: r, isFu: !!isFu, score: score, parts: parts };
    }
    let evals = cands.map(r => evalRow(r, false));
    if (!evals.length) {
      evals = fus.map(f => {
        const pr = Object.assign({}, bench.rows[f.i], { lq: f.lq, zhi: f.zhi, wx: f.wx, moving: false, state: X.wangState(f.wx, bench.monthWx), yuepo: X.branchChong(f.zhi, bench.monthZhi), ripo: X.branchChong(f.zhi, bench.dayZhi), kong: bench.xun.kong.indexOf(f.zhi) >= 0, yang: false });
        const e = evalRow(pr, true); e.parts.unshift('用神不现，伏于' + X.YAO_POS[f.i] + '下'); return e;
      });
    }
    evals.sort((a, b) => b.score - a.score);
    best = evals[0];
    const yongWx = best.row.wx;

    /* 原神 / 忌神 / 仇神 是否现卦 */
    const yuanWx = Object.keys(X.SHENG).filter(k => X.SHENG[k] === yongWx)[0]; // 生用神者
    const jiWx = Object.keys(X.KE).filter(k => X.KE[k] === yongWx)[0]; // 克用神者
    const yuanRows = bench.rows.filter(r => r.wx === yuanWx);
    const jiRows = bench.rows.filter(r => r.wx === jiWx);

    /* 世爻与用神 */
    const shi = bench.rows[bench.shi - 1];
    const relSY = X.SHENG[best.row.wx] === shi.wx ? '用神生世' : X.SHENG[shi.wx] === best.row.wx ? '世生用神' : X.KE[best.row.wx] === shi.wx ? '用神克世' : X.KE[shi.wx] === best.row.wx ? '世克用神' : '世用比和';
    const relTexts = {
      '用神生世': '用神生世，事来就我，较为顺遂',
      '世生用神': '世生用神，我求于事，须主动付出',
      '用神克世': '用神克世，事来压我，压力较大',
      '世克用神': '世克用神，我制于事，可掌控但费力',
      '世用比和': '世用比和，彼此相得，谋事易成'
    };

    let verdict, tone;
    if (best.score >= 2.6) { verdict = '用神旺相得助，事有可为'; tone = 'good'; }
    else if (best.score >= 0.8) { verdict = '用神有气，尚须待时'; tone = 'mid'; }
    else if (best.score >= -1.2) { verdict = '用神平平，宜守不宜急'; tone = 'mid'; }
    else { verdict = '用神休囚受制，宜缓图'; tone = 'bad'; }
    if (best.row.kong && !best.row.moving) verdict += '（用神旬空，待出空冲实）';

    const summary = [
      '用神：' + targetLq + ' ' + best.row.zhi + best.row.wx + '，居' + X.YAO_POS[best.row.i] + (best.row.isShi ? '（世爻）' : best.row.isYing ? '（应爻）' : '') + (best.isFu ? '（伏神）' : ''),
      '旺衰：' + best.parts.join('；') + '。',
      '原神（' + yuanWx + '）' + (yuanRows.length ? '现于卦中，可生用神' : '不入卦') + '；忌神（' + jiWx + '）' + (jiRows.length ? '亦现于卦中，需防其克' : '不入卦。'),
      relTexts[relSY] + '。'
    ];
    return {
      type: type, lq: targetLq, best: best, evals: evals, verdict: verdict, tone: tone,
      summary: summary, shi: shi, relSY: relSY, gz: bench.gz
    };
  }

  /* 逐项参断：同一卦按事业、财运、情感、学业、健康、人际分别取用神 */
  function analyzeAll(bench) {
    return YONGSHEN_TYPES.filter(t => t.key !== 'self').map(t => analyze(bench, t.key));
  }

  /* 每个分项的白话小结：把用神、旺衰、生克、世应翻译成人话 */
  function plainFor(a) {
    if (!a) return '';
    if (a.missing) {
      return '这一卦里找不着代表这件事的「' + X.esc(a.lq || '用神') + '」，连藏着的也没有，古法叫“用神不现”。说白了就是一时看不清、使不上劲，不妨换个日子再占，或者把问题问得更具体些。';
    }
    if (a.self) {
      const end = a.tone === 'good' ? '这一项看的是“世爻”，也就是你自己在卦里的位置：眼下自身有气有力，做什么都顺手，放心去做。'
        : a.tone === 'bad' ? '这一项看的是“世爻”，也就是你自己在卦里的位置：眼下自身被压着，气力不足，宜静不宜动，先养一养。'
          : '这一项看的是“世爻”，也就是你自己在卦里的位置：不旺也不弱，平平当当，稳着来就好。';
      return end;
    }
    const r = a.best.row, pos = X.YAO_POS[r.i];
    const parts = a.best.parts.join('；');
    const sum = (a.summary || []).join('');
    let s = '问' + a.type.label.split(' / ')[0] + '这件事，主要看「' + a.lq + '」这颗星，它落在' + pos + (a.best.isFu ? '（没直接露面，藏在那一爻底下）' : '') + '，五行属' + r.wx + '。';
    let pw;
    if (a.best.score >= 2.6) pw = '正得时得势，底气足';
    else if (a.best.score >= 0.8) pw = '有点气力，但还得等条件凑齐';
    else if (a.best.score >= -1.2) pw = '不旺也不弱，平平';
    else pw = '正被压着，使不上劲';
    s += '从节气和日子来看，它' + pw + '。';
    if (/回头生/.test(parts)) s += '而且它动起来之后，有力量回头帮它，是加分项。';
    else if (/回头克/.test(parts)) s += '只是它一动就容易反受牵制，得留个心。';
    else if (/发动/.test(parts)) s += '它还在发动，说明事情在动、来得快。';
    if (r.kong) s += '只是它碰上“空亡”，眼下容易悬着、说了不算，得等这阵过了才落实。';
    if (r.yuepo) s += '又遇“月破”，根基受了损，办起来更费劲。';
    if (/日冲/.test(parts)) s += '还被日辰冲动，容易反复。';
    if (/原神（[^）]+）现于卦中/.test(sum)) s += '好在卦里有能生助它的力量，等于有人搭手。';
    if (/忌神（[^）]+）亦现于卦中/.test(sum)) s += '不过卦里也有克它的力量，等于有人拖后腿，别大意。';
    const rel = { '用神生世': '事情主动来找你，对你有好处', '世生用神': '要你主动去追、去付出，费神但有希望', '用神克世': '事情反过来压你，压力偏大，别硬扛', '世克用神': '你压得住它，但得花力气，能办成可也累', '世用比和': '你和这件事挺合拍，办起来顺当' }[a.relSY];
    if (rel) s += '再看你和它的关系：' + rel + '。';
    s += a.tone === 'good' ? '一句话：这阵子时机站在这边，可以结合实际情况考虑行动。' : a.tone === 'bad' ? '一句话：眼下吃力，先守一守、别硬碰，等时机转好再动。' : '一句话：不算坏，但也急不来，稳住、边等边做。';
    return s;
  }

  function aspectCard(a) {
    const tone = a.tone || 'mid';
    const badge = a.missing ? '缺' : tone === 'bad' ? '慎' : tone === 'mid' ? '平' : '顺';
    let body = '';
    if (a.missing) {
      body = '<p class="ly-plain"><span class="src-tag">白话</span>' + X.esc(plainFor(a)) + '</p>';
      body += '<p>' + X.esc(a.notes.join(' ')) + '</p>';
    } else {
      body = '<p class="ly-plain"><span class="src-tag">白话</span>' + X.esc(plainFor(a)) + '</p>';
      body += '<p class="ly-asp-verdict">' + X.esc(a.verdict || '') + '</p>';
      (a.summary || []).forEach((line, i) => {
        body += '<p class="ly-asp-line"><span class="src-tag">' + ['用神', '旺衰', '原神 · 忌神', '世用关系'][i] + '</span>' + X.esc(line) + '</p>';
      });
    }
    return '<div class="ly-asp ' + tone + '">' +
      '<div class="ly-asp-head"><span class="ly-asp-badge">' + badge + '</span><b>' + X.esc(a.type.label) + '</b>' + (a.lq ? '<i>取 ' + X.esc(a.lq) + ' 为用神</i>' : '') + '</div>' +
      '<div class="ly-asp-body">' + body + '</div></div>';
  }

  function renderAspectAll(list) {
    if (!list || !list.length) return '';
    let h = '<div class="rd-heading"><span>分 项 参 考</span><i></i><small>同一卦象，按所问类别分别取用神参看</small></div>';
    h += '<div class="ly-aspects">' + list.map(aspectCard).join('') + '</div>';
    h += '<p class="rd-note">以上各栏依六爻纳甲法分别取用神（事业取官鬼、财运与男命感情取妻财、女命感情取官鬼、学业取父母、健康取子孙、人际取兄弟），月建日辰与动变同一，用神不同则参考角度各异；仅供文化研习参考。</p>';
    return h;
  }

  /* 渲染六爻表格 */
  function renderTable(bench) {
    let h = '<div class="scroll-hint">← 左右滑动查看完整六爻表 →</div><div class="ly-table-wrap"><div class="ly-table">';
    h += '<div class="ly-row head"><div>六神</div><div>伏神</div><div>六亲</div><div>纳甲</div><div>爻象</div><div>世应</div><div>变爻 / 标记</div></div>';
    for (let i = 5; i >= 0; i--) {
      const r = bench.rows[i];
      let marks = [];
      let last = '';
      if (r.moving) {
        last = '化 ' + r.bian.lq + ' ' + X.wxSpan(r.bian.zhi) + '<small>' + r.bian.gan + r.bian.zhi + ' · ' + r.bian.wx + '</small>';
      } else {
        if (r.kong) marks.push('<span class="badge grey">空</span>');
        if (r.yuepo) marks.push('<span class="badge red">月破</span>');
        if (r.ripo) marks.push('<span class="badge red">日破</span>');
      }
      if (r.moving && r.kong) marks.push('<span class="badge grey">空</span>');
      if (r.moving && r.yuepo) marks.push('<span class="badge red">月破</span>');
      if (marks.length) last += '<div style="margin-top:3px;display:flex;gap:3px;flex-wrap:wrap">' + marks.join('') + '</div>';
      const fu = r.fu ? '<div class="ly-fu"><b>' + r.fu.lq + '</b> ' + X.wxSpan(r.fu.zhi) + ' ' + r.fu.wx + '</div>' : '';
      const shi = (r.isShi ? '<span class="badge shi">世</span>' : '') + (r.isYing ? '<span class="badge ying">应</span>' : '');
      const sym = r.yang ? '▬▬▬▬' : '▬ ▬ ▬';
      h += '<div class="ly-row' + (r.moving ? ' moving' : '') + '">' +
        '<div class="ly-ls">' + r.god + '</div>' +
        '<div class="ly-fu">' + fu + '</div>' +
        '<div class="ly-lq">' + r.lq + '<small>' + X.wxSpan(r.zhi) + ' ' + r.wx + ' · ' + r.state + '</small></div>' +
        '<div class="ly-gz">' + r.gan + X.wxSpan(r.zhi) + '</div>' +
        '<div class="ly-yao"><span class="mark">' + (r.moving ? (r.yang ? '○' : '×') : '') + '</span>' + X.yaoBar(r.yang, r.moving) + '</div>' +
        '<div class="ly-shi">' + shi + '</div>' +
        '<div class="ly-bian">' + last + '</div>' +
        '</div>';
    }
    h += '</div></div>';
    return h;
  }

  /* 渲染完整结果 */
  function render(bench, analysis, titleText, extras) {
    const g = bench.gua, b = bench.bian;
    const movingIdxs = bench.moving;
    let h = '';
    h += '<div class="card"><div class="card-pad">';
    h += '<div class="result-head"><h2>' + (movingIdxs.length ? g.fullName + ' 之 ' + b.fullName : g.fullName + '（六爻安静）') + '</h2>' +
      '<span class="sub">' + (titleText ? X.esc(titleText) + ' · ' : '') + X.fmtSolar(bench.gz.solar) + '</span></div>';
    h += '<div class="kv-row">' +
      '<span class="kv"><i>四柱</i><b>' + bench.gz.year + ' ' + bench.gz.month + ' ' + bench.gz.day + ' ' + bench.gz.time + '</b></span>' +
      '<span class="kv"><i>月建</i><b>' + bench.monthZhi + '月（' + bench.monthWx + '）</b></span>' +
      '<span class="kv"><i>日辰</i><b>' + bench.gz.day + '</b></span>' +
      '<span class="kv"><i>旬空</i><b>' + bench.xun.kong.join('') + '</b></span>' +
      '</div>';
    h += '<div class="kv-row">' +
      '<span class="kv"><i>卦宫</i><b>' + bench.gong + '宫 · ' + bench.kind + '</b></span>' +
      '<span class="kv"><i>宫五行</i><b>' + bench.gongWx + '</b></span>' +
      (bench.isChong ? '<span class="hex-tag red">六冲卦</span>' : '') +
      (bench.isHe ? '<span class="hex-tag jade">六合卦</span>' : '') +
      '</div>';

    h += '<div class="hex-figure">' +
      '<div class="hex-block">' + '<div class="hb-name" style="font-size:16px">本卦 · ' + g.fullName + '</div>' + X.guaHTML(g.bits, { moving: movingIdxs, big: true }) +
      '<div class="hb-sub">上' + g.upper + '（' + X.TRI_BY_NAME[g.upper].wx + '） 下' + g.lower + '（' + X.TRI_BY_NAME[g.lower].wx + '）</div></div>' +
      (b ? '<div class="hex-arrow">→</div><div class="hex-block"><div class="hb-name" style="font-size:16px">变卦 · ' + b.fullName + '</div>' + X.guaHTML(b.bits, { big: true }) +
        '<div class="hb-sub">动爻 ' + movingIdxs.map(i => X.YAO_POS[i]).join('、') + '</div></div>' : '') +
      '</div>';

    h += '<div class="section-gap"></div>' + renderTable(bench);

    h += '<div class="section-gap"></div>';
    if (analysis) {
      const a = analysis;
      h += '<div class="judgement ' + (a.tone === 'bad' ? 'bad' : a.tone === 'mid' ? 'mid' : '') + '">' +
        '<div class="jd-badge">' + (a.tone === 'bad' ? '慎' : a.tone === 'mid' ? '平' : '吉') + '</div>' +
        '<div><div class="jd-title">' + X.esc(a.type.label) + (a.lq ? ' · 取' + a.lq + '为用神' : '') + (a.verdict ? '：' + a.verdict : '') + '</div>' +
        '<div class="jd-desc">' + (a.missing ? '用神不现，卦意不明。' : '以下依月建、日辰、动变与世应逐项推演，供文化研习参考。') + '</div>' +
        '<div class="jd-plain"><span class="src-tag">白话</span>' + X.esc(plainFor(a)) + '</div></div></div>';
      if (a.summary) {
        h += '<div class="ly-summary">' +
          '<div class="sum-card"><div class="sc-title">用 神 旺 衰</div><div class="sc-body">' + a.summary.slice(0, 2).join('<br>') + '</div></div>' +
          '<div class="sum-card"><div class="sc-title">原 神 · 忌 神 · 世 应</div><div class="sc-body">' + a.summary.slice(2).join('<br>') + '</div></div>' +
          '</div>';
      } else if (a.notes) {
        h += '<div class="text-box"><p>' + a.notes.join('<br>') + '</p></div>';
      }
    }
    if (extras && extras.length) h += renderAspectAll(extras);
    h += '<div class="method-note"><b>口径说明</b>本页以京房纳甲装卦，按所问类别取用神，依起卦时刻的月建、日辰与动变生克作传统规则推演，与「周易占筮」的卦爻辞读法口径不同，同一卦的参考角度可能相左，宜互为参照；白话为本站原创文化参考，仅供文化研读与娱乐体验，不构成对未来吉凶的预测。</div>';
    h += X.legalNote();
    h += '</div></div>';
    return h;
  }

  window.XJ.liuyao = { castCoins, paipan, analyze, analyzeAll, plainFor, render, renderTable, YONGSHEN_TYPES };
})();
