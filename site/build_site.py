# -*- coding: utf-8 -*-
"""生成官网：把当前页头徽标 SVG、下载包大小等占位符替换进 site/index.html。"""
import os, re, io, datetime, json, html as htmlmod

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
TPL = os.path.join(HERE, 'template.html')
OUT = os.path.join(HERE, 'index.html')
CL_TPL = os.path.join(HERE, 'changelog_template.html')
CL_JSON = os.path.join(HERE, 'changelog.json')
CL_OUT = os.path.join(HERE, 'changelog.html')
DIS_TPL = os.path.join(HERE, 'disclaimer_template.html')
DIS_OUT = os.path.join(HERE, 'disclaimer.html')
SEAL_SRC = os.path.join(ROOT, 'src', 'index.template.html')
APP_DIR = os.path.join(ROOT, 'desktop', 'out', '夜暄-win32-x64')
ZIP_NAME = 'yexuan-win32-x64.zip'
ZIP_PATH = os.path.join(HERE, 'download', ZIP_NAME)
WEB_URL = os.environ.get('YX_WEB_URL', 'https://yexuan-official.app.workbuddy.host/app/index.html?sharecode=CXJ5XZ5Y3A')


def dir_size(p):
    t = 0
    for r, _, fs in os.walk(p):
        for f in fs:
            t += os.path.getsize(os.path.join(r, f))
    return t


def mb(n):
    return '%.1f MB' % (n / 1048576.0)


def load_daily():
    src = io.open(os.path.join(ROOT, 'src', 'daily.js'), encoding='utf-8').read()
    m = re.search(r'window\.XJ_DAILY\s*=\s*\[(.*?)\]\s*;', src, re.S)
    assert m, 'XJ_DAILY not found'
    items = re.findall(r"^\s*'(.*)',?\s*$", m.group(1), re.M)
    assert items, 'daily items empty'
    return items


def render_changelog(cur_ver, date_str, web_url):
    data = json.load(io.open(CL_JSON, encoding='utf-8'))
    vers = data.get('versions') or []
    assert vers, 'changelog empty'
    assert vers[0]['version'] == cur_ver, 'changelog latest (%s) != version.json (%s)' % (vers[0]['version'], cur_ver)
    seen = set()
    def key(v):
        return tuple(int(x) for x in v.split('.')) if re.match(r'^\d+(\.\d+){1,2}$', v) else None
    keys = []
    for it in vers:
        v = it['version']
        assert v not in seen, 'changelog duplicate version ' + v
        seen.add(v)
        k = key(v)
        assert k is not None, 'bad version ' + v
        keys.append(k)
        assert re.match(r'^\d{4}-\d{2}-\d{2}$', it.get('date', '')), 'bad date in ' + v
        assert it.get('title') and it.get('items'), 'empty changelog entry ' + v
    assert keys == sorted(keys, reverse=True), 'changelog versions not newest-first'
    blocks = []
    for i, it in enumerate(vers):
        tag = '<span class="ver-tag">当前版本</span>' if i == 0 else '<span class="ver-tag old">历史版本</span>'
        lis = '\n'.join('        <li>%s</li>' % htmlmod.escape(x) for x in it['items'])
        blocks.append(
            '    <article class="ver">\n'
            '      <div class="ver-no">\n'
            '        <span class="ver-num">v%s</span>\n'
            '        <span class="ver-date">%s</span>\n'
            '        %s\n'
            '      </div>\n'
            '      <div class="ver-body">\n'
            '        <h2>%s</h2>\n'
            '        <ul>\n%s\n        </ul>\n'
            '      </div>\n'
            '    </article>' % (htmlmod.escape(it['version']), htmlmod.escape(it['date']), tag, htmlmod.escape(it['title']), lis))
    tpl = io.open(CL_TPL, encoding='utf-8').read()
    for k, v in {
        '{{APP_VERSION}}': cur_ver,
        '{{DATE}}': date_str,
        '{{WEB_URL}}': web_url,
        '{{CL_HTML}}': '\n'.join(blocks),
    }.items():
        tpl = tpl.replace(k, v)
    assert '{{' not in tpl, 'unreplaced placeholder in changelog: ' + tpl[tpl.find('{{'):tpl.find('{{') + 40]
    io.open(CL_OUT, 'w', encoding='utf-8', newline='\n').write(tpl)
    return len(tpl.encode('utf-8')), len(vers)


def main():
    os.makedirs(os.path.join(HERE, 'app'), exist_ok=True)
    import shutil
    shutil.copyfile(os.path.join(ROOT, '夜暄.html'), os.path.join(HERE, 'app', 'index.html'))
    src = io.open(SEAL_SRC, encoding='utf-8').read()
    m = re.search(r'<div class="seal">\s*(<svg class="seal-svg".*?</svg>)\s*</div>', src, re.S)
    assert m, 'seal svg not found'
    seal = m.group(1)
    daily = load_daily()
    assert len(daily) == len(set(daily)), 'daily quotes duplicated'
    daily_src = sum(1 for x in daily if '——' in x)
    tpl = io.open(TPL, encoding='utf-8').read()
    ver = json.load(io.open(os.path.join(HERE, 'version.json'), encoding='utf-8'))
    pkg = json.load(io.open(os.path.join(ROOT, 'desktop', 'app-stage', 'package.json'), encoding='utf-8'))
    assert ver.get('version') == pkg.get('version'), 'version.json vs app package.json mismatch: %s vs %s' % (ver.get('version'), pkg.get('version'))
    rep = {
        '{{APP_VERSION}}': ver['version'],
        '{{SEAL_SVG}}': seal,
        '{{ZIP_NAME}}': ZIP_NAME,
        '{{ZIP_SIZE}}': mb(os.path.getsize(ZIP_PATH)),
        '{{APP_SIZE}}': mb(dir_size(APP_DIR)),
        '{{DATE}}': datetime.date.today().strftime('%Y-%m-%d'),
        '{{WEB_URL}}': WEB_URL,
        '{{APK_URL}}': 'https://github.com/Lye789/yexuan/releases/download/android-v%s/yexuan-v%s.apk' % (ver['version'], ver['version']),
        '{{DAILY_COUNT}}': str(len(daily)),
        '{{DAILY_SRC}}': str(daily_src),
        '{{DAILY_ORIG}}': str(len(daily) - daily_src),
        '{{DAILY_JSON}}': json.dumps(daily, ensure_ascii=False).replace('</', '<\\/'),
    }
    for k, v in rep.items():
        tpl = tpl.replace(k, v)
    assert '{{' not in tpl, 'unreplaced placeholder: ' + tpl[tpl.find('{{'):tpl.find('{{') + 40]
    io.open(OUT, 'w', encoding='utf-8', newline='\n').write(tpl)
    print('site built:', OUT, len(tpl.encode('utf-8')), 'bytes; zip', rep['{{ZIP_SIZE}}'], 'app', rep['{{APP_SIZE}}'])
    verjs_out = os.path.join(HERE, 'version.js')
    io.open(verjs_out, 'w', encoding='utf-8', newline='\n').write(
        '/* 夜喧版本信息（供 App 内 <script> 读取，不受 CORS 限制） */\nwindow.__YX_VER__ = ' +
        json.dumps(ver, ensure_ascii=False) + ';\n')
    print('version.js written:', verjs_out)
    cl_n, cl_cnt = render_changelog(ver['version'], rep['{{DATE}}'], WEB_URL)
    print('changelog built:', CL_OUT, cl_n, 'bytes;', cl_cnt, 'versions')
    dis = io.open(DIS_TPL, encoding='utf-8').read()
    for k in ('{{APP_VERSION}}', '{{DATE}}', '{{WEB_URL}}'):
        dis = dis.replace(k, rep[k])
    assert '{{' not in dis, 'unreplaced placeholder in disclaimer'
    io.open(DIS_OUT, 'w', encoding='utf-8', newline='\n').write(dis)
    print('disclaimer built:', DIS_OUT, len(dis.encode('utf-8')), 'bytes')


if __name__ == '__main__':
    main()
