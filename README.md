# 夜暄 · 周易卦象文化解读

离线可用的周易卦象文化解读软件：今日运势抽签、周易占筮、六爻纳甲、梅花易数、奇门遁甲、八字命盘、六十四卦典、黄历，配《周易》经传原文与本站原创白话；页头还有 520 句「每日文案」。

> **本工具基于《周易》文本作文化与哲学意涵解读，仅供文化参考与娱乐体验，不构成对未来吉凶的预测，不提供改运消灾服务。**非营利项目：免费使用、无广告、无付费解卦。

> **官网入口**：<https://yexuan-official.app.workbuddy.host/?sharecode=CXJ5XZ5Y3A>
> 本仓库根目录的 [`index.html`](index.html) 就是**官网跳转入口**：部署到 GitHub Pages 或直接打开，会自动跳转到上面的官网地址（并附网页版、下载、更新日志三个备用按钮）。

当前版本：**v1.3.8**（2026-12-26）

## 官网与下载

| 入口 | 地址 |
|---|---|
| **短链接** | <https://v.gd/yexuan>（指向官网首页，好记好分享） |
| 官网首页 | <https://yexuan-official.app.workbuddy.host/?sharecode=CXJ5XZ5Y3A> |
| 网页版（在线即用） | <https://yexuan-official.app.workbuddy.host/app/index.html?sharecode=CXJ5XZ5Y3A> |
| Windows 安装包（约 105.8 MB，绿色免安装） | <https://yexuan-official.app.workbuddy.host/download/yexuan-win32-x64.zip?sharecode=CXJ5XZ5Y3A> |
| 安卓 APK（约 0.4 MB，手机浏览器下载安装） | <https://github.com/Lye789/yexuan/releases/download/android-v1.3.8/yexuan-v1.3.8.apk> |
| 更新日志 | <https://yexuan-official.app.workbuddy.host/changelog.html?sharecode=CXJ5XZ5Y3A> |
| 免责声明与内容来源 | <https://yexuan-official.app.workbuddy.host/disclaimer.html?sharecode=CXJ5XZ5Y3A> |
| 版本清单（桌面版检查更新用） | <https://yexuan-official.app.workbuddy.host/version.json?sharecode=CXJ5XZ5Y3A> |

> 安装包（105.8 MB）与解压后的桌面版成品（约 259 MB，其中 `夜暄.exe` 约 172 MB）超过 GitHub 单文件 100 MB 限制，**不纳入仓库**，统一从官网下载。

## 功能

- **今日运势（v1.3.6 百签）**：每日一签，摇签筒抽签得今日运势签；传统百签 100 支（上上签 12、上签 28、中签 45、下签 15；上上签固定在不含 4 的幸运号 88/66/68/86/99/1/55/8/77/6/18/98），等概率抽得；全部为本站原创签文（签诗 + 解曰 + 宜忌 + 幸运色/数字/方位），当天结果本机保留，可重抽娱乐。
- **黄历（v1.3.0）**：今日或任选日期，农历干支、建除值日、值神（黄道/黑道）、宜忌词条、冲煞、喜神/财神/福神方位、吉神凶煞与十二时辰吉凶（lunar-javascript 推算）。
- **周易占筮**：逐爻掷铜钱起卦，摇卦槽位与六掷记录自下而上排列（初爻在最下），按时间/铜钱成卦；卦辞、彖传、大象、爻辞、小象均为公版《周易》原文，另配本站原创白话总评与七类文化参考（事业、财运、情感、学业、健康、出行、心态）。
- **六爻纳甲**：装卦、用神分析与白话小结（传统京房纳甲规则推演 + 本站原创文案）。
- **梅花易数**：时间/报数起卦，本卦、互卦、变卦与体用生克。
- **奇门遁甲**：时家转盘拆补九宫盘，附盘面白话文化解读。
- **八字命盘**：四柱排盘、十神、喜用忌神、大运流年与命盘文化解读。
- **六十四卦典**：64 卦全收录，每卦含公版经传原文 + 本站原创白话总览与七类分项参考。
- **古注选录（v1.2.0）**：每卦收录魏王弼注与唐孔颖达疏各一至二条，逐字摘自公版《周易正义》（维基文库），配本站原创白话导读。
- **历史筮例（v1.2.0）**：《左传》筮例与典故十三则（公版原文逐字摘录 + 本站原创背景与启发）。
- **字词训诂（v1.2.0）**：每卦一至二字，据公版《说文解字》原文自撰简短释义。
- **卦象结构（v1.2.0）**：错卦、综卦、互卦与各爻当位、得中、中正、应、比、承、乘由程序按卦画自动计算，解释为本站原创。
- **每日文案**：520 句（公版古诗文与已过版权期的民国作者短句 316 句 + 本站原创 204 句），单击复制、双击换一句，按日洗牌随机不重复、跨天自动换新。
- **桌面版 v1.3.0**：离线可用；启动时静默查询一次官网版本，发现新版本可选择「立即更新」，在应用内自动下载、解压、替换并重启，失败会说明原因并给出官网下载退路。
- 每个结果页与卦典弹窗均附统一免责声明；首页页头与页脚也有固定提示。

## 内容与版权

- 卦爻辞、彖传、象传原文：公版《周易》古籍；结构化底本取自 [qingshano/yijing-data](https://github.com/qingshano/yijing-data)（MIT）。
- 白话总评与七类分项：**本站原创**（基于公版经传义理重新表达，不含现代译本、现代作者解卦或第三方整理文本）。
- 历法计算：[lunar-javascript](https://github.com/6tail/lunar-javascript) v1.7.9（MIT）。
- 古注选录（《周易正义》）、历史筮例（《春秋左氏传》）、字词训诂（《说文解字》）原文均为公有领域古籍，逐字摘录自维基文库，逐条来源见 [`data/classical_sources.md`](data/classical_sources.md)。
- 第三方组件署名与许可全文见 [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md)。
- v1.1.0–v1.1.2 曾包含的未授权现代解卦文本已自 v1.1.3 起全部移除，不再分发。

## 目录结构

```text
.
├── index.html              # 官网自动跳转入口（GitHub Pages 入口页）
├── 夜暄.html               # 单文件网页版成品（全部 CSS/JS/数据内联）
├── THIRD_PARTY_NOTICES.md  # 第三方组件署名与 MIT 许可全文
├── src/                    # 单文件网页版源码
│   ├── index.template.html # 页面骨架
│   ├── style.css           # 样式
│   ├── build.py            # 合并生成根目录 夜暄.html
│   ├── build_data.py       # 从 data/ 生成 src/data.js
│   ├── data.js / plain.js / reading_ui.js / core.js / classical.js
│   └── app.js / zhouyi.js / liuyao.js / meihua.js / qimen.js / bazi.js / daily.js
├── data/                   # 经传结构化数据（MIT 底本）与 v1.2.0 古籍来源记录 classical_sources.md
├── vendor/                 # lunar-javascript（历法库，MIT）
├── site/                   # 官方网站（静态站点：首页、更新日志、免责声明、网页版）
├── desktop/                # Windows 桌面版（Electron 31）：主进程、图标、打包暂存
└── test/                   # Playwright + Edge 无头自动化测试脚本
```

## 本地构建

需要 Python 3（构建脚本只用标准库）与 Node.js。

**1. 生成单文件网页版**

```bash
python src/build.py
# → 生成根目录 夜暄.html
```

**2. 重新生成经传数据（可选）**

```bash
python src/build_data.py    # 读取 data/gua_data.json，生成 src/data.js
```

**3. 重建官网（含更新日志与免责声明）**

```bash
python site/build_site.py
```

**4. 打包桌面版（Windows）**

在 `desktop/` 下准备 Electron 运行时目录后：

```bash
./node_modules/.bin/asar pack app-stage "out/夜暄-win32-x64/resources/app.asar"
```

## 运行测试

```bash
cd test
npm i playwright-core
node run.js           # 全模块交互回归（需本机 Edge）
node shot_site.js     # 生成官网界面截图 site/assets/s1..s7
node shot_official.js # 校验官网首页/更新日志渲染
```

## 许可

- 本项目原创代码与文案以 [MIT License](LICENSE) **开源**：可自由使用、修改、分发（含商用），惟须在副本中保留版权声明与许可全文。
- 所载古籍原文（《周易》经传、《周易正义》《春秋左氏传》《说文解字》等）均为公有领域文本，任何人可自由使用。
- 第三方组件遵循其原许可（均为 MIT），详见 [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md)。
- 本项目内容仅供文化参考与娱乐体验，不构成医疗、法律、投资或任何现实决策建议。
