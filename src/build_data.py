# -*- coding: utf-8 -*-
"""生成 src/data.js：清洗古籍文本、补用九用六、内嵌为 window.GUA_DATA。"""
import json, os, re

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
raw = json.load(open(os.path.join(BASE, 'data', 'gua_data.json'), encoding='utf-8'))

# 明显讹字校正（保留通行本用字习惯）
FIX = [
    ('见龙再田', '见龙在田'),
    ('战龙於野', '龙战于野'),
    ('初噬告', '初筮告'),
    ('以其夤', '以其汇'),
    ('履校灭趾', '屦校灭趾'),
    ('童豕之牿', '童牛之牿'),
    ('入于坎〔上穴＋下舀〕', '入于坎窞'),
    ('壮于〔九＋页〕', '壮于頄'),
    ('羸豕踟躅', '羸豕孚蹢躅'),
    ('有孚无吉', '有孚元吉'),
    ('干父小有晦，无大咎', '干父之蛊，小有悔，无大咎'),
    ('视矍矍', '视矍矍'),
    ('士刲无血', '士刲羊无血'),
    ('闃其无人，三岁不见', '阒其无人，三岁不觌'),
    ('牀', '床'),
    ('於', '于'),
    ('夬履', '夬履'),
    ('说而应乎乾', '说而应乎乾'),
    ('自天佑之', '自天佑之'),
    ('需于血', '需于血'),
    ('利用亨祀', '利用享祀'),
    ('公用亨于天子', '公用享于天子'),
    ('王用亨于西山', '王用享于西山'),
    ('王用亨于岐山', '王用享于岐山'),
]

def fix(s):
    for a, b in FIX:
        s = s.replace(a, b)
    return s

out = []
for x in raw:
    gid = x['id']
    yao = []
    for y in x['yaoCi']:
        content = fix(y['content'])
        parts = content.split('\n象曰：')
        yao.append({'position': y['position'], 'text': parts[0].strip(),
                    'xiang': (parts[1].strip() if len(parts) > 1 else '')})
    gua_ci = fix(x['guaCi'])
    gua_ci = re.sub(r'^' + re.escape(x['name']) + r'：', '', gua_ci)
    out.append({
        'id': gid, 'name': x['name'], 'fullName': x['fullName'],
        'gong': x['gongName'].replace('宫', ''),
        'bits': x['guaXiang'], 'upper': x['upperGua'], 'lower': x['lowerGua'],
        'guaCi': gua_ci, 'tuan': fix(x['tuanZhuan']), 'xiang': fix(x['xiangZhuan']),
        'yaoCi': yao,
    })

out[0]['extra'] = {'label': '用九', 'text': '见群龙无首，吉。'}
out[1]['extra'] = {'label': '用六', 'text': '利永贞。'}

js = '/* 六十四卦经传数据：底本为通行本《周易》，结构化数据源自 qingshano/yijing-data (MIT)，经讹字校正 */\n'
js += 'window.GUA_DATA = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
dst = os.path.join(BASE, 'src', 'data.js')
open(dst, 'w', encoding='utf-8').write(js)
print('written', dst, len(js), 'chars')
