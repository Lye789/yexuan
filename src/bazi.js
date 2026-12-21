/* ============ 八字命盘（四柱 · 十神 · 五行 · 大运） ============ */
(function () {
  'use strict';
  const X = window.XJ;
  const WX_HEX = { 木: '#3d7a55', 火: '#b03a2e', 土: '#9a6a3c', 金: '#b08a2f', 水: '#2f5d7c' };
  const PILLARS = [
    { key: 'Year', label: '年柱', sub: '祖上 · 少年' },
    { key: 'Month', label: '月柱', sub: '父母 · 青年' },
    { key: 'Day', label: '日柱', sub: '自身 · 配偶' },
    { key: 'Time', label: '时柱', sub: '子女 · 晚年' }
  ];

  function isYang(gan) { return X.GAN.indexOf(gan) % 2 === 0; }
  function shishenOf(dayGan, otherGan) {
    const me = X.GAN_WX[dayGan], ot = X.GAN_WX[otherGan];
    const rel = X.wxRelation(me, ot); // me 为日主
    const same = isYang(dayGan) === isYang(otherGan);
    const map = {
      比和: same ? '比肩' : '劫财',
      我生: same ? '食神' : '伤官',
      我克: same ? '偏财' : '正财',
      克我: same ? '七杀' : '正官',
      生我: same ? '偏印' : '正印'
    };
    return map[rel] || '';
  }

  function getPillar(ec, cap) {
    const gz = ec['get' + cap]();
    const hide = ec['get' + cap + 'HideGan']();
    const shiZhi = ec['get' + cap + 'ShiShenZhi']();
    return {
      gz: gz, gan: gz[0], zhi: gz[1], ganWx: X.GAN_WX[gz[0]], zhiWx: X.ZHI_WX[gz[1]],
      shishenGan: ec['get' + cap + 'ShiShenGan'](),
      hide: hide, shiZhi: shiZhi,
      nayin: ec['get' + cap + 'NaYin'](),
      dishi: ec['get' + cap + 'DiShi'](),
      xunkong: ec['get' + cap + 'XunKong']()
    };
  }

  function shensha(pillars, dayP) {
    const zhis = pillars.map(p => ({ zhi: p.zhi, label: p.label }));
    const dayGan = dayP.gan, dayZhi = dayP.zhi, yearZhi = pillars[0].zhi;
    function hitBranches(targets) {
      const arr = targets.split('');
      const hits = [];
      zhis.forEach(z => { if (arr.indexOf(z.zhi) >= 0) hits.push(z.label + z.zhi); });
      return hits;
    }
    const list = [];
    const tianyi = { 甲: '丑未', 戊: '丑未', 庚: '丑未', 乙: '子申', 己: '子申', 丙: '亥酉', 丁: '亥酉', 壬: '卯巳', 癸: '卯巳', 辛: '寅午' }[dayGan];
    list.push({ name: '天乙贵人', hits: hitBranches(tianyi) });
    const wenchang = { 甲: '巳', 乙: '午', 丙: '申', 戊: '申', 丁: '酉', 己: '酉', 庚: '亥', 辛: '子', 壬: '寅', 癸: '卯' }[dayGan];
    list.push({ name: '文昌贵人', hits: hitBranches(wenchang) });
    const lushen = { 甲: '寅', 乙: '卯', 丙: '巳', 丁: '午', 戊: '巳', 己: '午', 庚: '申', 辛: '酉', 壬: '亥', 癸: '子' }[dayGan];
    list.push({ name: '禄神', hits: hitBranches(lushen) });
    const yangren = { 甲: '卯', 丙: '午', 戊: '午', 庚: '酉', 壬: '子' }[dayGan];
    if (yangren) list.push({ name: '羊刃', hits: hitBranches(yangren) });
    function groupOf(z, table) {
      if ('申子辰'.indexOf(z) >= 0) return table[0];
      if ('寅午戌'.indexOf(z) >= 0) return table[1];
      if ('巳酉丑'.indexOf(z) >= 0) return table[2];
      return table[3];
    }
    const bases = [dayZhi, yearZhi];
    function hitByBase(table) {
      const hits = [];
      bases.forEach((b, bi) => {
        const t = groupOf(b, table);
        zhis.forEach(z => { if (z.zhi === t && hits.indexOf(z.label + z.zhi) < 0) hits.push(z.label + z.zhi); });
      });
      return hits;
    }
    list.push({ name: '桃花', hits: hitByBase(['酉', '卯', '午', '子']) });
    list.push({ name: '驿马', hits: hitByBase(['寅', '申', '亥', '巳']) });
    list.push({ name: '华盖', hits: hitByBase(['辰', '戌', '丑', '未']) });
    return list;
  }

  function compute(solar, gender) {
    const gz = X.gzOf(solar);
    const ec = gz.ec;
    if (ec.setSect) ec.setSect(1);
    const lunar = gz.lunar;
    const pillars = PILLARS.map((p, idx) => {
      const d = getPillar(ec, p.key);
      d.label = p.label; d.sub = p.sub; d.idx = idx;
      if (p.key === 'Day') d.shishenGan = '日主';
      return d;
    });

    /* 五行力量：天干各 10 分；地支藏干按 本气12 / 中气6 / 余气3 加权 */
    const score = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
    pillars.forEach(p => {
      score[p.ganWx] += 10;
      const w = [12, 6, 3];
      p.hide.forEach((h, i) => { score[X.GAN_WX[h]] += (w[i] || 2); });
    });
    const total = Object.keys(score).reduce((a, k) => a + score[k], 0);
    const pct = {};
    X.WX.forEach(k => { pct[k] = Math.round(score[k] / total * 1000) / 10; });
    let maxWx = X.WX[0];
    X.WX.forEach(k => { if (score[k] > score[maxWx]) maxWx = k; });
    let minWx = X.WX[0];
    X.WX.forEach(k => { if (score[k] < score[minWx]) minWx = k; });
    const lacking = X.WX.filter(k => score[k] / total < 0.06);

    const dayGan = pillars[2].gan, dayWx = X.GAN_WX[dayGan];
    const shengMe = Object.keys(X.SHENG).filter(k => X.SHENG[k] === dayWx)[0];
    const selfPct = Math.round((score[dayWx] + score[shengMe]) / total * 1000) / 10;
    /* 月令加权：日主于月令得旺、相则加分，休、囚、死则减分 */
    const monthWx = X.ZHI_WX[pillars[1].zhi];
    const monthState = X.wangState(dayWx, monthWx);
    const monthBonus = { 旺: 6, 相: 3, 休: -1, 囚: -4, 死: -6 }[monthState] || 0;
    const strengthScore = Math.round((selfPct + monthBonus) * 10) / 10;
    let strength, strengthNote;
    if (strengthScore >= 55) { strength = '偏强'; strengthNote = '日主得令得助较多（同我、生我占 ' + selfPct.toFixed(1) + '%，月令为「' + monthState + '」），身强能任财官，喜食伤、财、官杀以泄耗，忌印星、比劫再助。'; }
    else if (strengthScore <= 42) { strength = '偏弱'; strengthNote = '日主气力偏薄（同我、生我占 ' + selfPct.toFixed(1) + '%，月令为「' + monthState + '」），喜印星、比劫生扶，忌食伤、财、官杀过重。'; }
    else { strength = '中和'; strengthNote = '强弱较为均衡（同我、生我占 ' + selfPct.toFixed(1) + '%，月令为「' + monthState + '」），以五行流通、寒暖调候为要，岁运喜补偏救弊。'; }

    /* 大运 */
    const yun = ec.getYun(gender === 'male' ? 1 : 0);
    const forward = yun.isForward();
    const daYunRaw = yun.getDaYun();
    const nowYear = new Date().getFullYear();
    const daYun = [];
    daYunRaw.forEach(d => {
      const gzStr = d.getGanZhi();
      if (!gzStr) return;
      daYun.push({
        gz: gzStr, gan: gzStr[0], zhi: gzStr[1], shishen: shishenOf(dayGan, gzStr[0]),
        startAge: d.getStartAge(), endAge: d.getEndAge(), startYear: d.getStartYear(), endYear: d.getEndYear(),
        current: nowYear >= d.getStartYear() && nowYear <= d.getEndYear()
      });
    });
    const ss = shensha(pillars, pillars[2]);
    const hits = ss.filter(s => s.hits && s.hits.length);

    const result = {
      gz: gz, solar: solar, gender: gender, pillars: pillars, dayGan: dayGan, dayWx: dayWx,
      score: score, pct: pct, total: total, maxWx: maxWx, minWx: minWx, lacking: lacking,
      selfPct: selfPct, strength: strength, strengthNote: strengthNote,
      yearGanZhi: pillars[0].gz,
      monthWx: monthWx, monthState: monthState, strengthScore: strengthScore,
      yun: yun, forward: forward,
      startText: { y: yun.getStartYear(), m: yun.getStartMonth(), d: yun.getStartDay(), solar: yun.getStartSolar().toYmd() },
      daYun: daYun, shensha: ss, hits: hits
    };
    result.analysis = analysisOf(result);
    return result;
  }

  /* ---------- 命盘文化解读：格局、喜用、十神与分项参考 ---------- */
  const ZHI_MAIN = { 子: '癸', 丑: '己', 寅: '甲', 卯: '乙', 辰: '戊', 巳: '丙', 午: '丁', 未: '己', 申: '庚', 酉: '辛', 戌: '戊', 亥: '壬' };
  const GAN_TRAIT = {
    甲: '甲为阳木，如参天大树，性直而仁，重原则、有担当，进取心强，但略显固执。',
    乙: '乙为阴木，如藤萝花草，柔韧灵活，善协调、重感情，适应力强，但有时优柔寡断。',
    丙: '丙为阳火，如太阳当空，热情开朗，慷慨外向，行动积极，但性急易露锋芒。',
    丁: '丁为阴火，如灯烛星辉，细腻敏锐，外柔内热，重视精神与细节，偶有多思多虑。',
    戊: '戊为阳土，如高山厚土，稳重笃实，包容持重，讲信用，但变通略慢、偏于固执。',
    己: '己为阴土，如田园之土，温厚细致，善解人意，务实耐心，但易多虑、心思偏重。',
    庚: '庚为阳金，如斧钺之金，刚毅果决，讲义气，行动力强，但锋芒较露、欠缺回旋。',
    辛: '辛为阴金，如珠玉首饰，精致敏感，重品质与体面，审美出众，但自尊心强、易多愁。',
    壬: '壬为阳水，如江河湖海，聪明豁达，交际广，格局大，喜自由，但易散漫、随波。',
    癸: '癸为阴水，如雨露泉水，心思缜密，直觉敏锐，内敛含蓄，富想象力，但易多愁善感。'
  };
  const GROUP_TRAIT = {
    比劫: '比劫偏旺：自我意识与行动力强，重朋友义气，独立自主；缺点是固执好胜，易与同辈争利，合伙需明算账。',
    食伤: '食伤偏旺：聪明外露，口才与表达力佳，富有创意，喜自由不受拘束；须防恃才傲物、思多行少。',
    财: '财星偏旺：务实敏锐，重视结果与资源，慷慨善交际，具经营头脑；须防为财所累、欲望过多。',
    官杀: '官杀偏旺：责任心强，守规矩，重名誉，能承受压力，自律甚严；须防压力过大、过于紧绷。',
    印: '印星偏旺：好学多思，温和包容，重视精神与安全感，贵人缘佳；须防依赖心重、行动迟缓。'
  };
  const GROUP_LOW = {
    比劫: '比劫偏轻：个性独立，同辈直接助力有限，人脉宜主动经营。',
    食伤: '食伤偏轻：表达与输出偏内敛，想法多藏于心，宜多练习表达与展示。',
    财: '财星偏轻：对钱财敏感度一般，求财宜靠专业与积累，不宜投机。',
    官杀: '官杀偏轻：不喜束缚，自律与抗压需靠后天计划与习惯补足。',
    印: '印星偏轻：较少依赖他人，学习偏重实践与输出，宜补足系统阅读。'
  };
  const ORGAN = { 木: '肝胆、筋络与眼目', 火: '心脏、小肠与血脉神志', 土: '脾胃、肌肉与消化', 金: '肺与大肠、呼吸与皮毛', 水: '肾与膀胱、骨骼与耳' };
  const WX_TIP = {
    木: '木旺易肝郁化火，宜疏解情绪、多舒展筋骨、少熬夜动怒；木弱宜养肝护眼、规律作息。',
    火: '火旺易心火上炎，防失眠、炎症与情绪急躁，宜清心降火；火弱宜温养心阳、适度运动。',
    土: '土旺易湿滞脾胃，饮食宜清淡有节、多走动；土弱宜健脾养胃、忌生冷过度。',
    金: '金旺易燥伤肺，注意呼吸道与皮肤，宜润燥养肺；金弱宜强肺卫、防受寒感冒。',
    水: '水旺易寒湿偏重，宜温阳利水、注意腰肾；水弱宜养肾固本、忌过劳熬夜。'
  };
  const WX_DIR = { 木: '东', 火: '南', 土: '中', 金: '西', 水: '北' };
  const SPOUSE_TXT = {
    比肩: '日支夫妻宫坐比肩：配偶个性独立、主见强，彼此易针锋相对，宜多留空间、少争输赢。',
    劫财: '日支夫妻宫坐劫财：配偶行动力强、有脾气，感情中易有争执或财务分歧，宜坦诚沟通。',
    食神: '日支夫妻宫坐食神：配偶温和有情趣，重生活品质与沟通，婚姻氛围较轻松。',
    伤官: '日支夫妻宫坐伤官：配偶聪慧敏锐、审美高，但也易言语犀利，宜彼此包容。',
    正财: '日支夫妻宫坐正财：配偶务实、善持家（男命得位更佳），婚姻重现实经营与责任。',
    偏财: '日支夫妻宫坐偏财：配偶大方活络、人缘好（男命异性缘更旺），宜守分寸、重承诺。',
    正官: '日支夫妻宫坐正官：配偶有责任感、重规矩（女命得位更佳），婚姻带来稳定与约束。',
    七杀: '日支夫妻宫坐七杀：配偶强势干练、要求高（女命缘分更烈），相处宜刚柔并济。',
    正印: '日支夫妻宫坐正印：配偶包容体贴、心智成熟，或年龄稍长，能给予照顾与支持。',
    偏印: '日支夫妻宫偏印：配偶内敛聪慧、思想独特，但有时疏离，宜多表达关心。'
  };

  function analysisOf(res) {
    const pillars = res.pillars, dayGan = res.dayGan, dayWx = res.dayWx;
    const ss = { 比肩: 0, 劫财: 0, 食神: 0, 伤官: 0, 偏财: 0, 正财: 0, 七杀: 0, 正官: 0, 偏印: 0, 正印: 0 };
    pillars.forEach((p, idx) => {
      if (idx !== 2 && ss[p.shishenGan] != null) ss[p.shishenGan] += 1.2;
      const w = [0.9, 0.45, 0.2];
      p.hide.forEach((h, i) => {
        const n = shishenOf(dayGan, h);
        if (ss[n] != null) ss[n] += (w[i] || 0.15);
      });
    });
    const grp = { 比劫: ss.比肩 + ss.劫财, 食伤: ss.食神 + ss.伤官, 财: ss.正财 + ss.偏财, 官杀: ss.正官 + ss.七杀, 印: ss.正印 + ss.偏印 };
    const order = Object.keys(grp).sort((a, b) => grp[b] - grp[a]);
    const dominant = order[0], second = order[1];
    const weak = order.slice().reverse().filter(k => grp[k] < 0.5);
    const tou = pillars.filter((p, idx) => idx !== 2 && p.shishenGan && p.shishenGan !== '日主').map(p => p.shishenGan);
    const gejuRaw = pillars[1].shiZhi[0] || shishenOf(dayGan, pillars[1].hide[0] || '');
    const geju = gejuRaw === '比肩' ? '建禄格' : gejuRaw === '劫财' ? '月刃格（阳刃）' : gejuRaw + '格';

    /* 喜用神 / 忌神五行 */
    const yinWx = Object.keys(X.SHENG).filter(k => X.SHENG[k] === dayWx)[0]; // 生我
    const shiShangWx = X.SHENG[dayWx]; // 我生
    const caiWx = X.KE[dayWx]; // 我克
    const guanWx = Object.keys(X.KE).filter(k => X.KE[k] === dayWx)[0]; // 克我
    const relName = wx => wx === dayWx ? '比劫' : wx === yinWx ? '印' : wx === shiShangWx ? '食伤' : wx === caiWx ? '财' : '官杀';
    let xi, ji, xiMode;
    if (res.strength === '偏强') {
      xi = [shiShangWx, caiWx, guanWx].map(wx => ({ wx: wx, g: relName(wx) }));
      ji = [yinWx, dayWx].map(wx => ({ wx: wx, g: relName(wx) }));
      xiMode = '身强，喜克泄耗（食伤、财、官杀），忌生扶（印、比劫）';
    } else if (res.strength === '偏弱') {
      xi = [yinWx, dayWx].map(wx => ({ wx: wx, g: relName(wx) }));
      ji = [shiShangWx, caiWx, guanWx].map(wx => ({ wx: wx, g: relName(wx) }));
      xiMode = '身弱，喜生扶（印、比劫），忌克泄耗（食伤、财、官杀）';
    } else {
      const asc = X.WX.slice().sort((a, b) => res.score[a] - res.score[b]);
      xi = asc.slice(0, 2).map(wx => ({ wx: wx, g: relName(wx) }));
      ji = [asc[asc.length - 1]].map(wx => ({ wx: wx, g: relName(wx) }));
      xiMode = '中和，以补偏救弊、五行流通为要，取偏弱五行为喜，最旺五行为忌';
    }
    const xiTxt = xi.map(x => x.wx + '（' + x.g + '）').join('、');
    const jiTxt = ji.map(x => x.wx + '（' + x.g + '）').join('、');
    const inXi = wx => xi.some(x => x.wx === wx);
    const inJi = wx => ji.some(x => x.wx === wx);

    /* 大运喜忌 */
    const rate = (gan, zhi) => {
      let sc = 0;
      [X.GAN_WX[gan], X.ZHI_WX[zhi]].forEach(wx => { if (inXi(wx)) sc += 1; else if (inJi(wx)) sc -= 1; });
      return sc > 0 ? '喜' : sc < 0 ? '忌' : '平';
    };
    (res.daYun || []).forEach(d => {
      d.rating = rate(d.gan, d.zhi);
      d.ganSS = shishenOf(dayGan, d.gan);
      d.zhiSS = shishenOf(dayGan, ZHI_MAIN[d.zhi] || d.zhi);
    });
    const cur = (res.daYun || []).filter(d => d.current)[0] || null;
    const thisYear = new Date().getFullYear();
    let lnGz = '';
    try { lnGz = Solar.fromYmd(thisYear, 6, 1).getLunar().getYearInGanZhiExact(); } catch (e) { lnGz = '甲子'; }
    const ln = { year: thisYear, gz: lnGz, gan: lnGz[0], zhi: lnGz[1], ss: shishenOf(dayGan, lnGz[0]), zhiSS: shishenOf(dayGan, ZHI_MAIN[lnGz[1]] || lnGz[1]) };
    ln.rating = rate(ln.gan, ln.zhi);

    /* 分项解读 */
    const A = {};

    /* 性格 */
    let per = GAN_TRAIT[dayGan] + ' ' + GROUP_TRAIT[dominant];
    if (grp[second] >= grp[dominant] * 0.72) per += ' ' + GROUP_TRAIT[second].split('：')[1];
    if (tou.length) per += ' 天干透出：' + tou.join('、') + '，这些特质在外在表现上更明显。';
    A.person = per;

    /* 事业 */
    let career = [];
    if (grp.官杀 >= 1.0) career.push('官杀有气（' + grp.官杀.toFixed(1) + '）：宜往有制度、层级与规范的平台发展，如公职、管理、行政、法务、金融合规、军警或大型企业体系，晋升多靠资历与责任累积。');
    if (grp.食伤 >= 1.0) career.push('食伤有力（' + grp.食伤.toFixed(1) + '）：适合靠专业才华与输出立身，如技术研发、设计创作、传媒表达、教育培训、咨询策划等。');
    if (grp.财 >= 1.0) career.push('财星显透（' + grp.财.toFixed(1) + '）：对商机与资源敏感，宜经营、销售、市场、投资理财、贸易等与人和钱打交道的领域。');
    if (grp.印 >= 1.0) career.push('印星为重（' + grp.印.toFixed(1) + '）：利学术、研究、文教、医疗、文书与平台型岗位，宜先积累资历再图发展。');
    if (grp.比劫 >= 1.0) career.push('比劫偏旺（' + grp.比劫.toFixed(1) + '）：行动力强，适合团队协作、竞技或需冲劲的岗位，亦可自主创业，但合伙须分清权责。');
    if (!career.length) career.push('十神分布较为均匀，无明显偏党，职业选择面较宽，宜以兴趣与专长结合喜用五行来定方向。');
    career.push('命局为「' + geju + '」，日主' + res.strength + '，' + xiMode + '；行业与城市方位可多取喜用：' + xi.map(x => x.wx + '（' + x.g + '，利' + WX_DIR[x.wx] + '方）').join('、') + '。');
    A.career = career.join(' ');

    /* 财运 */
    let wealth = [];
    if (grp.财 < 0.5) {
      wealth.push('命局财星不显（' + grp.财.toFixed(1) + '），对钱财的观念偏淡，或求财需靠专业与时间慢慢积累，宜以正职收入、长期储蓄与稳健理财为主。');
    } else {
      const detail = '正财 ' + ss.正财.toFixed(1) + '、偏财 ' + ss.偏财.toFixed(1);
      if (res.strength === '偏强') wealth.push('身强而财星有气（' + detail + '），能任财官，求财有底气；宜主动进取，把资源与人脉转化为实际收益。');
      else if (res.strength === '偏弱') wealth.push('财星有气而身偏弱（' + detail + '），属「财多身弱」之象，机会不少但精力与承受力有限；宜量力而行、稳中求进，忌高杠杆与盲目扩张，先固本再求财。');
      else wealth.push('身财较为均衡（' + detail + '），财运平稳，宜按计划经营，量入为出。');
      if (ss.正财 >= ss.偏财 + 0.3) wealth.push('正财为主，财源偏稳定，利薪资、长期合约与踏实经营。');
      else if (ss.偏财 >= ss.正财 + 0.3) wealth.push('偏财为主，财源较活，利副业、项目分成、人脉财与投资，但起伏也大，须设好止损。');
      else wealth.push('正偏财并见，收入可正职与副业并行，注意精力分配。');
    }
    if (grp.食伤 >= 0.9 && grp.财 >= 0.9) wealth.push('食伤生财，才艺与专长能直接变现，靠本事生财的路子最顺。');
    if (inJi(caiWx)) wealth.push('财星五行（' + caiWx + '）为忌神，钱财过多反增压力或耗损，守成与稳健理财优于冒进。');
    else if (inXi(caiWx)) wealth.push('财星五行（' + caiWx + '）为喜用，财为助力，可积极经营。');
    A.wealth = wealth.join(' ');

    /* 情感 */
    const love = [];
    const isMale = res.gender === 'male';
    const spouseSS = pillars[2].shiZhi[0] || shishenOf(dayGan, pillars[2].hide[0] || '');
    const spouseWx = isMale ? caiWx : guanWx;
    const zheng = isMale ? ss.正财 : ss.正官, pian = isMale ? ss.偏财 : ss.七杀;
    const starName = isMale ? '妻星（财星）' : '夫星（官杀）';
    const starScore = zheng + pian;
    if (starScore < 0.5) love.push(starName + '不显（' + starScore.toFixed(1) + '），感情缘分来得偏慢或偏淡，多需主动拓展圈子，不必被动等待，也不必为将就而将就。');
    else love.push(starName + '有气（正 ' + zheng.toFixed(1) + '、偏 ' + pian.toFixed(1) + '），异性缘分不弱，感情是人生重要课题。');
    if (isMale && ss.正财 >= 0.3 && ss.偏财 >= 0.3) love.push('正偏财并见，异性缘较旺，感情选择多，宜专一守诺，避免暧昧不清。');
    if (!isMale && ss.正官 >= 0.3 && ss.七杀 >= 0.3) love.push('官杀混杂，感情选择较多或标准易摇摆，宜理性分辨、慢定终身。');
    love.push(SPOUSE_TXT[spouseSS] || '');
    if (res.hits.some(h => h.name === '桃花')) love.push('命带桃花，人缘与异性缘佳，魅力加分，但感情宜守边界、重承诺。');
    if (res.hits.some(h => h.name === '羊刃')) love.push('命带羊刃，个性刚烈，亲密关系中宜收敛锋芒，少争一时之气。');
    if (inXi(spouseWx)) love.push('配偶星五行为喜用，伴侣多能成为助力，婚姻宜互相成就。');
    else if (inJi(spouseWx)) love.push('配偶星五行为忌神，感情中易有牵绊或付出失衡，宜晚婚、重沟通与边界。');
    A.love = love.filter(Boolean).join(' ');

    /* 学业 */
    const study = [];
    study.push('印星 ' + grp.印.toFixed(1) + ' 主吸收、理解与记忆；食伤 ' + grp.食伤.toFixed(1) + ' 主表达、发挥与临场应变；官杀 ' + grp.官杀.toFixed(1) + ' 主自律与抗压。');
    if (grp.印 >= grp.食伤) study.push('印重于食伤，偏输入型学习者，适合打基础、系统研读、长线备考与学术型路线，宜多动笔输出以免只进不出。');
    else study.push('食伤重于印，悟性与表达突出，上手快、临场发挥好，但基础易留缺口，宜用计划与复盘补足。');
    if (res.hits.some(h => h.name === '文昌贵人')) study.push('命带文昌贵人，利考试、文书与学术，临场易得灵感。');
    if (res.hits.some(h => h.name === '天乙贵人')) study.push('命带天乙贵人，求学路上易得师长提携。');
    study.push(grp.官杀 >= 0.9 ? '官杀有气，自律性较强，能扛应试压力。' : '官杀偏轻，自我约束力一般，宜借外部计划、研伴或制度督促。');
    A.study = study.join(' ');

    /* 健康 */
    const health = [];
    health.push('五行之中' + res.maxWx + '最旺（' + res.pct[res.maxWx].toFixed(1) + '%），对应' + ORGAN[res.maxWx] + '，旺则易亢；' + res.minWx + '最弱（' + res.pct[res.minWx].toFixed(1) + '%），对应' + ORGAN[res.minWx] + '，弱则易虚。');
    if (res.lacking.length) health.push('命局偏缺 ' + res.lacking.join('、') + '，相应脏腑与情志更需留意调养。');
    health.push(WX_TIP[res.maxWx] + (res.minWx !== res.maxWx ? WX_TIP[res.minWx] : ''));
    health.push('调养以作息规律、情志平和为要；以上仅为五行类比，身体不适请及时就医。');
    A.health = health.join(' ');

    /* 人际 */
    const social = [];
    social.push('比劫 ' + grp.比劫.toFixed(1) + '（比肩 ' + ss.比肩.toFixed(1) + '、劫财 ' + ss.劫财.toFixed(1) + '），印星 ' + grp.印.toFixed(1) + '。');
    if (grp.比劫 >= 1.4) social.push('比劫旺：朋友多、行动力强、重义气，但同辈竞争与分利难免，合伙、借贷宜立字据、明权责。');
    else if (grp.比劫 < 0.5) social.push('比劫轻：个性独立，不喜依附，同辈直接助力有限，人脉宜主动经营，关键处多靠长辈或平台（印星）。');
    else social.push('比劫适中：人际进退有度，既有同辈襄助，也不至于因朋友破财。');
    if (grp.印 >= 1.4) social.push('印旺则得长辈、师长、平台照顾较多，但也容易依赖，宜培养独立决断。');
    A.social = social.join(' ');

    /* 大运 / 流年 */
    let dayunText;
    if (cur) {
      dayunText = '当前行「' + cur.gz + '」大运（' + cur.startAge + '–' + cur.endAge + ' 岁，' + cur.startYear + '–' + cur.endYear + ' 年），运干 ' + cur.gan + ' 为' + cur.ganSS + '（' + X.GAN_WX[cur.gan] + '），运支 ' + cur.zhi + ' 为' + cur.zhiSS + '（' + X.ZHI_WX[cur.zhi] + '），综合为「' + cur.rating + '运」：' +
        (cur.rating === '喜' ? '喜用当运，宜主动进取、把握机会，是积累与突破的阶段。' : cur.rating === '忌' ? '忌神当运，宜守成蓄力、控制风险，少作重大扩张，修身待时。' : '喜忌参半，宜稳中求进，遇事多做权衡。');
    } else {
      dayunText = '当前岁数尚未进入大运或已出大运区间，按流年与命局喜忌参看。';
    }
    const lnText = thisYear + ' 年 ' + ln.gz + ' 流年：天干 ' + ln.gan + ' 为' + ln.ss + '（' + X.GAN_WX[ln.gan] + '），地支 ' + ln.zhi + ' 为' + ln.zhiSS + '（' + X.ZHI_WX[ln.zhi] + '），五行属「' + ln.rating + '」——' +
      (ln.rating === '喜' ? '流年助喜用，宜积极进取。' : ln.rating === '忌' ? '流年引忌神，宜稳守、慎决策。' : '流年喜忌相抵，平中求进。');

    /* 白话总评：讲给不懂十神、格局的人听 */
    const grpTxt = { 比劫: '同辈朋友、行动力与自信', 食伤: '才华表达、创意与输出', 财: '钱财资源、经营与感情', 官杀: '事业心、责任压力与规矩', 印: '长辈贵人、学习与庇护' };
    const strongTxt = res.strength === '偏强' ? '底子厚实、能量足，属于“身强”' : res.strength === '偏弱' ? '底子偏薄、能量不够用，属于“身弱”' : '不偏不倚，属于“中和”';
    const plain = '你是「' + res.dayGan + res.dayWx + '」日主，也就是出生那天代表你自己的那个字，五行属' + res.dayWx + '。' +
      '命盘整体看，日主' + res.strength + '，说白了就是' + strongTxt + '；出生月是' + res.pillars[1].gz + '月，月令对你是「' + res.monthState + '」。' +
      '命里最突出的是' + dominant + '这一路（' + grpTxt[dominant] + '），其次是' + second + '（' + grpTxt[second] + '）' + (weak.length ? '，最薄弱的是' + weak.join('、') + '。' : '。') +
      '所以对你有帮助的五行是 ' + xiTxt + '，需要避一避的是 ' + jiTxt + '——' +
      (res.strength === '偏强' ? '身强不怕泄耗，反而该多做事、多把才华和精力花出去，憋着才难受；' : res.strength === '偏弱' ? '身弱经不起消耗，多找人搭把手、多充电多休息，凡事别硬扛，借平台和长辈的力更顺；' : '中和之命贵在平衡，哪样多了就收一收、缺了就补一补。') +
      (cur ? '眼下走的「' + cur.gz + '」大运属' + cur.rating + '运，' + (cur.rating === '喜' ? '是适合往前一步的阶段；' : cur.rating === '忌' ? '宜守成蓄力、少做大的扩张；' : '喜忌参半，稳中求进；') : '') +
      thisYear + ' 年「' + ln.gz + '」流年属' + ln.rating + '，' + (ln.rating === '喜' ? '流年站在你这边，可以主动些；' : ln.rating === '忌' ? '流年不太给力，稳守为上；' : '流年平平，按部就班就好。') +
      '一句话：认清自己是哪块料，顺着喜用去借力、避开忌神去消耗，日子就顺得多。';

    return {
      ss: ss, grp: grp, dominant: dominant, second: second, weak: weak, tou: tou,
      geju: geju, gejuRaw: gejuRaw, xi: xi, ji: ji, xiTxt: xiTxt, jiTxt: jiTxt, xiMode: xiMode,
      inXi: inXi, inJi: inJi, cur: cur, ln: ln, dayunText: dayunText, lnText: lnText, plain: plain,
      aspects: [
        { key: 'career', name: '事业', ico: '官', text: A.career },
        { key: 'wealth', name: '财运', ico: '财', text: A.wealth },
        { key: 'love', name: '情感', ico: '情', text: A.love },
        { key: 'study', name: '学业', ico: '学', text: A.study },
        { key: 'health', name: '健康', ico: '康', text: A.health },
        { key: 'social', name: '人际', ico: '友', text: A.social },
        { key: 'person', name: '性格', ico: '性', text: A.person }
      ]
    };
  }

  function render(res) {
    const gz = res.gz;
    const ec = gz.ec;
    let h = '';
    h += '<div class="card"><div class="card-pad">';
    h += '<div class="result-head"><h2>八字命盘 · ' + res.pillars.map(p => p.gz).join(' ') + '</h2>' +
      '<span class="sub">' + (res.gender === 'male' ? '乾造（男）' : '坤造（女）') + ' · 公历 ' + X.fmtSolar(res.solar) + ' · 农历' + res.gz.lunar.getYearInChinese() + '年' + X.lunarText(res.gz.lunar) + ' · 属' + res.gz.lunar.getYearShengXiaoExact() + '</span></div>';

    /* 四柱 */
    h += '<div class="bz-pillars">';
    res.pillars.forEach(p => {
      const pc = WX_HEX[p.ganWx];
      const hideHTML = p.hide.map((g, i) => '<span class="wx-' + X.GAN_WX[g] + '">' + g + '<i>' + (p.shiZhi[i] || '') + '</i></span>').join('');
      h += '<div class="bz-pillar' + (p.idx === 2 ? ' day' : '') + '" style="--pc:' + pc + '">' +
        '<div class="p-name">' + p.label + '</div>' +
        '<div class="p-ss">' + p.shishenGan + '</div>' +
        '<div class="p-gan wx-' + p.ganWx + '">' + p.gan + '</div>' +
        '<div class="p-zhi wx-' + p.zhiWx + '">' + p.zhi + '</div>' +
        '<div class="p-hide">' + hideHTML + '</div>' +
        '<div class="p-foot"><b>纳音 ' + p.nayin + '</b><b>长生 ' + p.dishi + ' · 空亡 ' + p.xunkong + '</b></div>' +
        '</div>';
    });
    h += '</div>';

    /* 五行 + 神煞 */
    h += '<div class="bz-mid">';
    h += '<div class="sum-card"><div class="sc-title">五 行 力 量（含藏干加权）</div><div class="wx-bars">';
    X.WX.forEach(k => {
      const p = res.pct[k];
      h += '<div class="wx-bar"><span class="wb-name wx-' + k + '">' + k + '</span><div class="wb-track"><div class="wb-fill w-' + k + '" style="width:' + Math.max(2, Math.min(100, p)) + '%"></div></div><span class="wb-val">' + p.toFixed(1) + '%</span></div>';
    });
    h += '</div><div class="chips"><span class="chip">日主 <b>' + res.dayGan + ' ' + res.dayWx + '</b></span><span class="chip">同我 + 生我 <b>' + res.selfPct.toFixed(1) + '%</b></span><span class="chip">日主 <b>' + res.strength + '</b></span>' +
      (res.lacking.length ? '<span class="chip hit">偏缺 <b>' + res.lacking.join('、') + '</b></span>' : '<span class="chip">五行 <b>俱全</b></span>') + '</div>' +
      '<div class="hint" style="margin-top:8px">' + res.strengthNote + '（以五行占比作简化衡量，仅供文化参考。）</div></div>';

    h += '<div class="sum-card"><div class="sc-title">常 见 神 煞</div>';
    if (res.hits.length) {
      h += '<div class="chips">' + res.hits.map(s => '<span class="chip hit">' + s.name + ' <b>' + s.hits.join('、') + '</b></span>').join('') + '</div>';
    } else {
      h += '<div class="hint" style="margin-top:4px">四柱未见天乙、文昌、禄神、羊刃、桃花、驿马、华盖等常见神煞。</div>';
    }
    h += '<div class="hint" style="margin-top:10px">神煞以日干、日支及年支取查：天乙/文昌/禄神/羊刃看日干，桃花/驿马/华盖看日支与年支。神煞仅为辅助，不作主要判断依据。</div></div>';
    h += '</div>';

    /* 命盘文化解读 */
    const an = res.analysis;
    h += '<div class="section-gap"></div><div class="ornament" style="margin-bottom:8px"><i></i><span>命 盘 文 化 解 读</span><i></i></div>';
    if (an.plain) h += '<div class="bz-plain"><div class="rd-plain-head"><span class="rd-plain-tag">白话</span><b>这份命盘说白了</b></div><p>' + X.esc(an.plain) + '</p></div>';
    h += '<div class="bz-summary"><div class="sum-card"><div class="sc-title">格 局 与 喜 忌</div>';
    h += '<div class="chips"><span class="chip">格局 <b>' + an.geju + '</b></span><span class="chip">日主 <b>' + res.dayGan + res.dayWx + ' · ' + res.strength + '</b></span><span class="chip">月令 <b>' + res.monthState + '</b></span></div>';
    h += '<div class="chips" style="margin-top:8px"><span class="chip good">喜用 <b>' + an.xiTxt + '</b></span><span class="chip bad">忌神 <b>' + an.jiTxt + '</b></span></div>';
    h += '<div class="hint" style="margin-top:8px">' + an.xiMode + '。十神力量：' + Object.keys(an.grp).map(k => k + ' ' + an.grp[k].toFixed(1)).join(' · ') + '（天干各计 1.2，藏干按本气 0.9 / 中气 0.45 / 余气 0.2 加权）。</div></div></div>';
    h += '<div class="bz-luck"><div class="sum-card"><div class="sc-title">当 前 大 运</div><div class="bz-luck-text">' + X.esc(an.dayunText) + '</div></div>' +
      '<div class="sum-card"><div class="sc-title">今 年 流 年</div><div class="bz-luck-text">' + X.esc(an.lnText) + '</div></div></div>';
    h += '<div class="bz-aspects">' + an.aspects.map(a =>
      '<div class="bz-asp"><div class="asp-head"><span class="asp-ico">' + a.ico + '</span><span class="asp-name">' + a.name + '</span></div><div class="asp-body"><p>' + X.esc(a.text) + '</p></div></div>').join('') + '</div>';

    /* 大运 */
    h += '<div class="section-gap"></div><div class="ornament" style="margin-bottom:8px"><i></i><span>大 运</span><i></i></div>';
    h += '<div class="hint" style="margin:0 0 8px">' + (res.forward ? '阳男阴女顺排' : '阴男阳女逆排') + '，从月柱 ' + res.pillars[1].gz + ' 起' + (res.forward ? '顺' : '逆') + '行；出生后 ' + res.startText.y + ' 年 ' + res.startText.m + ' 个月 ' + res.startText.d + ' 天起运（' + res.startText.solar + ' 交运），每步十年。</div>';
    h += '<div class="dy-scroll">';
    res.daYun.forEach(d => {
      const rk = d.rating === '喜' ? 'good' : d.rating === '忌' ? 'bad' : 'mid';
      h += '<div class="dy-card rate-' + rk + (d.current ? ' current' : '') + '">' +
        (d.current ? '<span class="dy-cur">当前</span>' : '') +
        '<span class="dy-rate ' + rk + '">' + (d.rating || '平') + '</span>' +
        '<div class="dy-gz"><span class="wx-' + X.GAN_WX[d.gan] + '">' + d.gan + '</span><span class="wx-' + X.ZHI_WX[d.zhi] + '">' + d.zhi + '</span></div>' +
        '<div class="dy-ss">干 ' + (d.ganSS || d.shishen) + ' · 支 ' + (d.zhiSS || '') + '</div>' +
        '<div class="dy-age">' + d.startAge + '–' + d.endAge + ' 岁</div>' +
        '<div class="dy-year">' + d.startYear + '–' + d.endYear + '</div>' +
        '</div>';
    });
    h += '</div>';

    h += '<div class="note">口径：年柱以立春换年，月柱以十二节换月，日柱、时柱依干支历连续推算（23 时后作次日）。五行占比把天干计 10 分、地支藏干按本气 12 / 中气 6 / 余气 3 加权；日主强弱另加月令旺相休囚死修正；喜用神按扶抑法取（身强喜克泄耗，身弱喜生扶，中和取补偏）。命盘文化解读为传统八字文化框架下的规则推演与本站原创白话参考，仅供文化研习、思维参考与娱乐体验，不构成对人生的定论或未来预测。</div>';
    h += '<div class="method-note"><b>口径说明</b>本页以四柱干支、五行生克与十神按扶抑法推演格局喜忌、大运与流年，重先天命局倾向；与周易、六爻、梅花、奇门等「一事一问」的参考体系不同，结论不可互相替代；本页白话为本站原创文化参考，仅供文化研习、思维参考与娱乐体验，不构成对未来吉凶的预测。</div>';
    h += X.legalNote();
    h += '</div></div>';
    return h;
  }

  window.XJ.bazi = { compute, render };
})();
