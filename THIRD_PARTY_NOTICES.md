# 第三方组件与文本来源声明（THIRD_PARTY_NOTICES）

夜暄（下称“本项目”）是按以下原则整理与分发的：

- 本项目为**非营利**传统文化研习与娱乐工具，免费使用、无广告、无付费解卦，不提供改运、消灾等任何收费服务。
- 项目内**不包含**任何未获授权的现代作者解卦文本、现代出版物整理注释与来源不明的整理资料。
- 除下列第三方开源组件外，本项目中的卦爻辞白话总评、七类文化参考文案、界面文案与程序代码均为项目作者原创；《周易》经传原文、古诗文与已过版权期的民国作者短句属公有领域文本。

---

## 1. lunar-javascript（历法计算库）

- 组件名称：lunar-javascript（农历/干支/节气历法库）
- 版本：v1.7.9（`vendor/lunar.min.js`，经 jsDelivr 压缩分发）
- 来源：<https://github.com/6tail/lunar-javascript>（npm：`lunar-javascript`）
- 说明：该库自带的传统黄历/星宿诗句等数据为库内字符串，本项目未调用、未在界面展示。
- 许可：MIT License
- 版权声明：Copyright (c) 2018 6tail

```text
MIT License

Copyright (c) 2018 6tail

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 2. qingshano/yijing-data（《周易》经传结构化底本）

- 组件名称：yijing-data（六十四卦卦辞、爻辞、彖传、象传、卦象等结构化数据）
- 使用位置：`data/gua_data.json` → `src/data.js`（经本项目校对整理后内嵌）
- 来源：<https://github.com/qingshano/yijing-data>
- 许可：MIT License
- 版权声明：Copyright (c) 2026 guan
- 说明：所载《周易》经传原文本身属公有领域古籍；此处为使用其结构化整理成果而保留署名与许可。
- 上游 README：<https://github.com/qingshano/yijing-data>

```text
MIT License

Copyright (c) 2026 guan

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

---

## 3. v1.2.0 新增古籍文本（公有领域）

v1.2.0 起新增「古注选录」「历史筮例」「字词训诂」三类内容，所用古籍文本全部为公有领域（公版）原文，逐字摘录自维基文库（zh.wikisource.org）：

- 《周易正义》（魏·王弼注、唐·孔颖达疏）——「古注选录」64 卦全部注文与疏文，逐字摘录；孔疏节取处以「…」标示。
- 《春秋左氏传》（先秦·左丘明）——「历史筮例」13 则筮例与典故原文，逐字摘录。
- 《说文解字》（汉·许慎）——「字词训诂」79 个字头的原文条目，逐字摘录；白话释义为本站自撰，未采用任何现代辞书条目。

以上三类内容的逐条来源、朝代、URL 与公版依据，详见项目内 `data/classical_sources.md`。古籍原文本身不属于第三方授权组件，此处列出仅为透明披露来源。

v1.2.0 新增的原创内容（古注白话导读、筮例背景与启发、自撰训诂释义、卦象结构解释）均为本项目作者原创。

## 4. 公有领域文本

- **《周易》经传**：卦辞、爻辞、彖传、象传（含小象）原文，作者佚名，属公有领域古籍。
- **古诗文**：`src/daily.js` 中标注出处的古诗文名句，出自《诗经》、汉乐府、《古诗十九首》及唐、宋、元、明、清等已进入公有领域的作品。
- **民国作者短句**：王国维、鲁迅、徐志摩、林徽因、朱生豪等作者逝世已超过中国著作权法规定的保护期（作者终身加死后 50 年），其短句引用亦属公有领域文本。

## 5. 本项目原创内容

- `src/plain.js`：六十四卦白话总评与七类文化参考（事业、财运、情感、学业、健康、出行、心态），均为本站基于公版卦爻辞重新表达的原创文案，不含任何现代译本、现代作者解卦或第三方整理文字。
- `src/daily.js` 中未标注出处的 204 句文案为本站原创。
- 软件界面文案、官网文案、排版样式与程序代码为项目作者原创。

## 6. 已移除内容声明

本项目此前版本（v1.1.0–v1.1.2）曾包含来源不明且未获授权的现代解卦文本（包括现代作者解卦、网络整理白话与托名古人的现代整理文本等）。上述内容已自 v1.1.3 起从源码、发布包、网页版、安装包、官网截图与代码仓库中全部移除，不再分发、不再打包；现行版本不包含任何现代作者解卦文本。

## 7. 联系与异议

如认为本项目任何内容侵犯了你的合法权益，请通过本项目的 GitHub 仓库（<https://github.com/Lye789/yexuan>）联系作者；我们会尽快核实并删除或替换相关内容。
