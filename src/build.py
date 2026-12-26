# -*- coding: utf-8 -*-
"""把 src/ 下的样式、数据、脚本与 vendor 历法库合并为单文件 HTML。"""
import os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(BASE, 'src')
OUT = os.path.join(BASE, '夜暄.html')

def read(p):
    with open(p, encoding='utf-8') as f:
        return f.read()

html = read(os.path.join(SRC, 'index.template.html'))
css = read(os.path.join(SRC, 'style.css'))

scripts = [
    ('历法库 lunar-javascript v1.7.9 (MIT)', os.path.join(BASE, 'vendor', 'lunar.min.js')),
    ('六十四卦经传数据', os.path.join(SRC, 'data.js')),
    ('核心工具', os.path.join(SRC, 'core.js')),
    ('六十四卦白话总评', os.path.join(SRC, 'plain.js')),
    ('古典内容扩展（古注选录·历史筮例·字词训诂·卦象结构）', os.path.join(SRC, 'classical.js')),
    ('解卦详解渲染', os.path.join(SRC, 'reading_ui.js')),
    ('六爻纳甲', os.path.join(SRC, 'liuyao.js')),
    ('梅花易数', os.path.join(SRC, 'meihua.js')),
    ('奇门遁甲', os.path.join(SRC, 'qimen.js')),
    ('八字命盘', os.path.join(SRC, 'bazi.js')),
    ('周易占筮', os.path.join(SRC, 'zhouyi.js')),
    ('每日文案', os.path.join(SRC, 'daily.js')),
    ('今日运势·百签续（25~100 签）', os.path.join(SRC, 'yunshi_lots.js')),
    ('今日运势（抽签）', os.path.join(SRC, 'yunshi.js')),
    ('黄历', os.path.join(SRC, 'huangli.js')),
    ('界面交互', os.path.join(SRC, 'app.js')),
]
parts = []
for label, path in scripts:
    code = read(path)
    if '</script' in code.lower():
        code = code.replace('</script>', '<\\/script>')
    parts.append('<!-- ' + label + ' -->\n<script>\n' + code + '\n</script>')
scripts_html = '\n'.join(parts)

html = html.replace('/*__STYLE__*/', css).replace('<!--__SCRIPTS__-->', scripts_html)
import json as _json
_pkg = _json.load(open(os.path.join(BASE, 'desktop', 'package.json'), encoding='utf-8'))
html = html.replace('{{APP_VERSION}}', str(_pkg.get('version', '0.0.0')))
with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
    f.write(html)
print('built', OUT, round(len(html.encode('utf-8')) / 1024, 1), 'KB')
