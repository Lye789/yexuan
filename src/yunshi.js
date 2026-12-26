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
  var LOTS = [
    { n: 1, g: 3, t: '云开见月', p: ['浮云散尽月当空', '万里清辉一镜同', '旧事已随流水去', '新程正起好风中'], j: '阴霾将散，时机转明。此前搁置之事可重新提起，顺着眼下势头去做，多半顺遂。', yi: ['出门走动', '表明心意', '推进旧约'], ji: ['犹疑反复', '旧事重提'], c: '月白', num: '8', d: '东南' },
    { n: 2, g: 3, t: '春木逢雨', p: ['好雨知时润物新', '枯枝也得再生春', '一朝根暖芽齐发', '满目青葱喜趁人'], j: '如春雨润木，困顿中见转机。学习、进修、调养身心皆宜，所盼之事渐有起色。', yi: ['读书进修', '求助长辈', '静养调身'], ji: ['急躁冒进', '轻视小事'], c: '松绿', num: '3', d: '东' },
    { n: 3, g: 3, t: '金鳞化龙', p: ['深潭久卧不闻声', '养得鳞甲自分明', '一朝雷动风云起', '直上青云万里程'], j: '积蓄已久，厚积薄发。眼下正宜一展所长，面试、亮相、争取机会皆吉。', yi: ['主动争取', '大胆展示', '面谈签约'], ji: ['畏缩不前', '藏着不说'], c: '赤金', num: '6', d: '南' },
    { n: 4, g: 3, t: '旭日东升', p: ['金乌跃海破苍茫', '万里山河换彩光', '百事从今皆顺遂', '扬帆正好趁潮长'], j: '运势方升，诸事顺遂。与人合作、开启新局皆宜；唯记顺境更须稳重。', yi: ['开张新事', '结伴同行', '多说好话'], ji: ['得意轻率', '熬夜耗神'], c: '朱红', num: '1', d: '东' },

    { n: 5, g: 2, t: '顺风行船', p: ['风送轻帆过碧川', '前程一路少横滩', '但须稳舵看流向', '自有平波到岸宽'], j: '事少阻滞，顺势而行即顺。稳住方向、不图快，途中小波折不影响大局。', yi: ['按计划推进', '出行办事', '沟通洽谈'], ji: ['临时改主意', '求快贪多'], c: '碧蓝', num: '4', d: '东南' },
    { n: 6, g: 2, t: '玉出昆冈', p: ['石中藏玉未生光', '细琢精磨自有章', '莫嫌今日无人识', '他年价重满城香'], j: '才具未显，贵在打磨。沉下心把手上功夫做精，时间会替你说话。', yi: ['打磨作品', '专心学习', '请教行家'], ji: ['急于表现', '妄自菲薄'], c: '青白', num: '5', d: '西北' },
    { n: 7, g: 2, t: '近水楼台', p: ['楼台近水先得月', '花木向阳早逢春', '近便之处可先发', '何必远求费精神'], j: '机会就在身边。熟人、现成资源、熟悉的路子优先考虑，远求反而不如近取。', yi: ['求助熟人', '用现成资源', '就近办事'], ji: ['舍近求远', '贪新好奇'], c: '鹅黄', num: '2', d: '东' },
    { n: 8, g: 2, t: '柳暗花明', p: ['行到山重水复处', '忽看柳暗又花明', '转身换个思量法', '别有一条路可行'], j: '看似卡住，其实转个弯就通。换个做法、换个人商量，往往柳暗花明。', yi: ['换个思路', '请教他人', '整理复盘'], ji: ['钻牛角尖', '硬碰硬'], c: '新绿', num: '7', d: '东北' },
    { n: 9, g: 2, t: '双鲤传书', p: ['锦鲤衔书到水滨', '远人消息近当闻', '所求多半如心愿', '只待东风送一程'], j: '好消息在路上。等待中的回复、盼望中的人事有望传来佳音，耐心收尾即可。', yi: ['联络旧友', '寄出信件', '耐心等答复'], ji: ['催逼追问', '过早定论'], c: '朱砂', num: '9', d: '南' },
    { n: 10, g: 2, t: '好风相送', p: ['好风借力上青天', '一日行程抵半年', '顺势而为无阻滞', '心中有路自安然'], j: '借势而为事半功倍。找准风口与人脉助力，比独自硬撑更快见到成果。', yi: ['借力合作', '结识贵人', '把握时机'], ji: ['单打独斗', '错过窗口'], c: '天青', num: '6', d: '东南' },
    { n: 11, g: 2, t: '灯下拾金', p: ['灯前细看旧尘中', '拾得明珠在掌中', '是宝何须远寻觅', '日常勤处见丰功'], j: '好处藏在你看惯的地方。翻翻旧物、旧账、旧本领，认真经营当下就能得利。', yi: ['整理旧物', '盘点账目', '温习旧学'], ji: ['眼高手低', '嫌弃平常'], c: '棕金', num: '3', d: '西南' },
    { n: 12, g: 2, t: '雁归有信', p: ['秋天雁字一行来', '带去相思带去才', '所盼之人将有望', '事在人为莫徘徊'], j: '所盼之人或有所消息，感情与合作皆可主动。别只等，迈半步缘分就成。', yi: ['主动问候', '约人见面', '表达心意'], ji: ['冷战置气', '猜来猜去'], c: '霜白', num: '8', d: '西' },

    { n: 13, g: 1, t: '静水深流', p: ['水静流深不显波', '功夫多在暗处磨', '眼前未必见分晓', '守得云开自有歌'], j: '眼下不见起色，不等于没有进展。沉住气把基础打牢，时候到了自然见分晓。', yi: ['埋头积累', '早睡早起', '稳步推进'], ji: ['患得患失', '急于求成'], c: '墨蓝', num: '1', d: '北' },
    { n: 14, g: 1, t: '半亩方塘', p: ['方塘半亩鉴天光', '云影悠悠自短长', '事有起伏寻常看', '闲来不若理荒塘'], j: '起伏平常，不必计较一时得失。与其空想，不如把手边该做的事理顺。', yi: ['收拾整理', '做好本分', '散步散心'], ji: ['空想多虑', '与人攀比'], c: '浅青', num: '4', d: '东北' },
    { n: 15, g: 1, t: '云遮晓月', p: ['云遮明月未全亏', '只欠清风吹一吹', '且莫心焦催不得', '稍待时日自无遮'], j: '事有小阻，未至大碍。急不得也催不得，把该准备的备齐，风来云自散。', yi: ['耐心准备', '检查细节', '少说多做'], ji: ['催促争执', '半途而废'], c: '银灰', num: '5', d: '西' },
    { n: 16, g: 1, t: '石上种松', p: ['石上栽松长自慢', '风霜历尽乃成梁', '莫嫌此刻青阴小', '他日遮天荫一方'], j: '成器需要时间。选择难而正确的路，慢一点没关系，坚持者终有大用。', yi: ['定下长计', '锻炼身体', '磨练耐心'], ji: ['三天打鱼', '怨天尤人'], c: '苍青', num: '7', d: '西南' },
    { n: 17, g: 1, t: '渡口候舟', p: ['渡头风静水平平', '舟尚未到且候晴', '心急不催潮水涨', '时机一到自能行'], j: '时机未到，静候为上。别因等不及就改道换船，条件齐了自然顺。', yi: ['安静等待', '打听消息', '养精蓄锐'], ji: ['仓促决定', '迁移变动'], c: '水蓝', num: '2', d: '北' },
    { n: 18, g: 1, t: '照镜观心', p: ['菱花镜里仔细看', '问事先须问己安', '外物纷纷难可恃', '自知明处路自宽'], j: '先安顿好自己，再看外事。把情绪理清、把自己看清，答案多半在你自己心里。', yi: ['独处静思', '写下想法', '早睡安神'], ji: ['听风是雨', '冲动表态'], c: '素白', num: '9', d: '西北' },
    { n: 19, g: 1, t: '雁过留声', p: ['长空雁过有余声', '人事经过亦有情', '得失回头看时见', '且行且记不须惊'], j: '经历皆为养分。别急着给眼下的事下“好”或“坏”的结论，过些日子回头看才知分量。', yi: ['记录日常', '复盘得失', '珍惜眼前'], ji: ['妄下论断', '轻言放弃'], c: '晚霞红', num: '3', d: '南' },
    { n: 20, g: 1, t: '细雨润田', p: ['细雨无声润浅田', '一时不见苗芽鲜', '缓中有进非无益', '来日田头自满肩'], j: '进步细微不可见，但方向没错。小而持续地做，积累会给你回报。', yi: ['每日坚持', '少量多次', '好好吃饭'], ji: ['贪多求快', '自我怀疑'], c: '稻黄', num: '8', d: '东南' },

    { n: 21, g: 0, t: '雾里看花', p: ['雾里看花终隔层', '水中望月是虚情', '凡事宜缓三思定', '莫把浮光作宝珍'], j: '眼前信息不明，容易看错人、看错事。今日尤宜多问一句、多等一日，重大决定缓办。', yi: ['多问多想', '暂缓决定', '查证核实'], ji: ['轻信许诺', '冲动花钱'], c: '灰蓝', num: '5', d: '西' },
    { n: 22, g: 0, t: '逆风撑船', p: ['逆风难使顺心帆', '且向湾头舣小舟', '退步从来非怯懦', '蓄力明朝再出头'], j: '时机不宜，硬进易损。退一步不丢人，暂避锋芒、蓄力待时是上策。', yi: ['暂缓推进', '退让一步', '低调行事'], ji: ['硬碰硬', '强求结果'], c: '铁青', num: '6', d: '北' },
    { n: 23, g: 0, t: '枯木待春', p: ['枯枝今日未生芽', '不是无根力不嘉', '寒尽春来君且待', '一朝自会发新花'], j: '时运偏滞，不必灰心，这只是休整之时。养好身体、稳住情绪，等自己的春天。', yi: ['休息调养', '收拾旧事', '少管闲事'], ji: ['熬夜劳累', '赌气行事'], c: '暖褐', num: '4', d: '东北' },
    { n: 24, g: 0, t: '收网补舟', p: ['网有漏洞舟有痕', '先修百备后出门', '轻举妄动易失利', '稳字当头保平安'], j: '准备不足，先修补再出发。检查疏漏、留好后手，稳健比速度重要。', yi: ['检查备份', '补齐短板', '守成为上'], ji: ['冒险试探', '借钱周转'], c: '土黄', num: '2', d: '西南' }
  ];

  /* 合并 25~100 续签（yunshi_lots.js），共 100 支：上上6 / 上24 / 中55 / 下15 */
  if (window.YUNSHI_EXTRA && window.YUNSHI_EXTRA.length) {
    LOTS = LOTS.concat(window.YUNSHI_EXTRA);
    LOTS.sort(function (a, b) { return a.n - b.n; });
  }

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
