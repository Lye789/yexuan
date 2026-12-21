/* 夜暄 · 桌面版主进程 */
const { app, BrowserWindow, Menu, shell, dialog } = require('electron');
const path = require('path');
// 用 original-fs 绕开 Electron 的 asar 虚拟文件系统：更新时要直接读写 .asar 实体文件
const fs = require('original-fs');
const https = require('https');
const zlib = require('zlib');
const { URL } = require('url');
const { spawn } = require('child_process');

const APP_TITLE = '夜暄 · 传统术数排盘';
const SITE_URL = 'https://yexuan-official.app.workbuddy.host/?sharecode=CXJ5XZ5Y3A';
const UPDATE_URL = 'https://yexuan-official.app.workbuddy.host/version.json?sharecode=CXJ5XZ5Y3A';
const ZIP_URL = 'https://yexuan-official.app.workbuddy.host/download/yexuan-win32-x64.zip?sharecode=CXJ5XZ5Y3A';
let win = null;
let updating = false;

function pagePath() {
  // 打包后页面放在 resources/app/夜暄.html（与 main.js 同目录）
  return path.join(__dirname, '夜暄.html');
}

function statePath() {
  return path.join(app.getPath('userData'), 'window-state.json');
}

function loadState() {
  try {
    const s = JSON.parse(fs.readFileSync(statePath(), 'utf8'));
    if (s && s.width && s.height) return s;
  } catch (e) { /* 首次运行，无状态文件 */ }
  return null;
}

function saveState() {
  if (!win) return;
  try {
    const b = win.getNormalBounds();
    fs.writeFileSync(statePath(), JSON.stringify({
      x: b.x, y: b.y, width: b.width, height: b.height, maximized: win.isMaximized()
    }));
  } catch (e) { /* 忽略写入失败 */ }
}

/* ---------- 更新检查：启动时静默查一次官网版本，连不上不影响使用 ---------- */
function updateStatePath() {
  return path.join(app.getPath('userData'), 'update-state.json');
}
function readUpdateState() {
  try {
    const s = JSON.parse(fs.readFileSync(updateStatePath(), 'utf8'));
    return s && typeof s === 'object' ? s : {};
  } catch (e) { return {}; }
}
function writeUpdateState(s) {
  try { fs.writeFileSync(updateStatePath(), JSON.stringify(s)); } catch (e) { /* 忽略写入失败 */ }
}
function cmpVer(a, b) {
  const pa = String(a || '0').split('.').map(x => parseInt(x, 10) || 0);
  const pb = String(b || '0').split('.').map(x => parseInt(x, 10) || 0);
  for (let i = 0; i < 3; i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d > 0 ? 1 : -1;
  }
  return 0;
}
function fetchUpdateInfo(cb) {
  let done = false;
  const finish = (err, info) => { if (done) return; done = true; cb(err, info); };
  try {
    const req = https.get(UPDATE_URL, {
      timeout: 6000,
      headers: { 'Cache-Control': 'no-cache', 'User-Agent': 'yexuan-desktop/' + app.getVersion() }
    }, res => {
      if (res.statusCode !== 200) { res.resume(); return finish(new Error('HTTP ' + res.statusCode)); }
      let body = '';
      res.setEncoding('utf8');
      res.on('data', c => {
        body += c;
        if (body.length > 65536) req.destroy(new Error('response too large'));
      });
      res.on('end', () => {
        try {
          const j = JSON.parse(body);
          if (!j || typeof j.version !== 'string' || !/^\d+(\.\d+){0,2}$/.test(j.version.trim())) throw new Error('bad manifest');
          finish(null, {
            version: j.version.trim(),
            notes: typeof j.notes === 'string' ? j.notes : '',
            date: typeof j.date === 'string' ? j.date : ''
          });
        } catch (e) { finish(e); }
      });
    });
    req.on('timeout', () => req.destroy(new Error('timeout')));
    req.on('error', e => finish(e));
  } catch (e) { finish(e); }
}
function promptUpdate(info, localVer) {
  const detail = (info.notes ? info.notes + '\n\n' : '') +
    '当前版本 v' + localVer + ' → 最新版本 v' + info.version + '\n' +
    '点「立即更新」直接从官网下载并自动安装，完成后自动重启；本地设置与每日文案状态会保留。点「稍后再说」下次启动再提醒。';
  dialog.showMessageBox(win, {
    type: 'info', title: '发现新版本', message: '夜暄 v' + info.version + ' 已发布',
    detail, buttons: ['立即更新', '稍后再说'], defaultId: 0, cancelId: 1, noLink: true
  }).then(r => { if (r.response === 0) runUpdate(info); });
}

/* ---------- 应用内更新：下载 zip → 解压 → 退出后由系统脚本覆盖并重启 ---------- */
function fetchToFile(url, dest, onProgress) {
  return new Promise((resolve, reject) => {
    const tmp = dest + '.part';
    let redirects = 0;
    const open = (u) => {
      let settled = false, moved = false;
      const fail = (e) => {
        if (settled || moved) return;
        settled = true;
        try { fs.unlinkSync(tmp); } catch (x) { /* 忽略 */ }
        reject(e);
      };
      const req = https.get(u, {
        timeout: 30000,
        headers: { 'Cache-Control': 'no-cache', 'User-Agent': 'yexuan-desktop/' + app.getVersion() }
      }, res => {
        if ([301, 302, 303, 307, 308].indexOf(res.statusCode) >= 0 && res.headers.location && redirects < 5) {
          moved = true; redirects++; res.resume();
          try { open(new URL(res.headers.location, u).toString()); } catch (e) { reject(e); }
          return;
        }
        if (res.statusCode !== 200) { res.resume(); return fail(new Error('HTTP ' + res.statusCode)); }
        const total = parseInt(res.headers['content-length'] || '0', 10) || 0;
        let got = 0, lastTick = 0;
        const out = fs.createWriteStream(tmp);
        res.on('data', chunk => {
          got += chunk.length;
          const now = Date.now();
          if (onProgress && now - lastTick > 160) { lastTick = now; onProgress(got, total); }
        });
        res.on('aborted', () => fail(new Error('下载中断')));
        res.on('error', fail);
        out.on('error', fail);
        res.pipe(out);
        out.on('finish', () => {
          if (settled || moved) return;
          if (total && got !== total) return fail(new Error('下载不完整'));
          try {
            try { fs.unlinkSync(dest); } catch (x) { /* 忽略 */ }
            fs.renameSync(tmp, dest);
            settled = true;
            if (onProgress) onProgress(got, total || got);
            resolve({ size: got });
          } catch (e) { fail(e); }
        });
        if (onProgress) onProgress(0, total);
      });
      req.setTimeout(30000, () => req.destroy(new Error('连接超时')));
      req.on('error', fail);
    };
    try { fs.mkdirSync(path.dirname(dest), { recursive: true }); } catch (e) { /* 忽略 */ }
    open(url);
  });
}

function extractZip(zipPath, destDir) {
  return new Promise((resolve, reject) => {
    let fd = null;
    try {
      fd = fs.openSync(zipPath, 'r');
      const size = fs.fstatSync(fd).size;
      const tailLen = Math.min(size, 65557);
      const tail = Buffer.alloc(tailLen);
      fs.readSync(fd, tail, 0, tailLen, size - tailLen);
      let eocd = -1;
      for (let i = tail.length - 22; i >= 0; i--) {
        if (tail.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
      }
      if (eocd < 0) throw new Error('不是有效的 zip 安装包');
      const count = tail.readUInt16LE(eocd + 10);
      const cdSize = tail.readUInt32LE(eocd + 12);
      const cdOff = tail.readUInt32LE(eocd + 16);
      if (count === 0xffff || cdOff === 0xffffffff || cdSize === 0xffffffff) throw new Error('暂不支持 zip64 安装包');
      const cd = Buffer.alloc(cdSize);
      fs.readSync(fd, cd, 0, cdSize, cdOff);
      const rootName = '夜暄-win32-x64/';
      let p = 0, entries = 0;
      for (let k = 0; k < count; k++) {
        if (p + 46 > cdSize || cd.readUInt32LE(p) !== 0x02014b50) throw new Error('zip 目录损坏');
        const method = cd.readUInt16LE(p + 10);
        const compSize = cd.readUInt32LE(p + 20);
        const nameLen = cd.readUInt16LE(p + 28);
        const extraLen = cd.readUInt16LE(p + 30);
        const cmtLen = cd.readUInt16LE(p + 32);
        const lho = cd.readUInt32LE(p + 42);
        const name = cd.toString('utf8', p + 46, p + 46 + nameLen);
        p += 46 + nameLen + extraLen + cmtLen;
        if (/\/$/.test(name) || name.indexOf(rootName) !== 0) continue;
        const rel = name.slice(rootName.length);
        if (!rel || rel.indexOf('..') >= 0 || /^[\\/]/.test(rel) || /^[a-zA-Z]:/.test(rel)) continue;
        const lh = Buffer.alloc(30);
        fs.readSync(fd, lh, 0, 30, lho);
        if (lh.readUInt32LE(0) !== 0x04034b50) throw new Error('zip 文件头损坏');
        const dataOff = lho + 30 + lh.readUInt16LE(26) + lh.readUInt16LE(28);
        const comp = Buffer.alloc(compSize);
        if (compSize) fs.readSync(fd, comp, 0, compSize, dataOff);
        let data;
        if (method === 0) data = comp;
        else if (method === 8) data = zlib.inflateRawSync(comp);
        else throw new Error('不支持的压缩方式 ' + method);
        const outPath = path.join(destDir, rel.replace(/\//g, path.sep));
        fs.mkdirSync(path.dirname(outPath), { recursive: true });
        fs.writeFileSync(outPath, data);
        entries++;
      }
      try { fs.closeSync(fd); } catch (e) { /* 忽略 */ }
      fd = null;
      if (!entries) throw new Error('安装包内容为空');
      resolve(entries);
    } catch (e) {
      if (fd !== null) { try { fs.closeSync(fd); } catch (x) { /* 忽略 */ } }
      reject(e);
    }
  });
}

function psq(v) { return "'" + String(v).replace(/'/g, "''") + "'"; }

function updLog(updateDir, msg) {
  try {
    fs.mkdirSync(updateDir, { recursive: true });
    fs.appendFileSync(path.join(updateDir, 'update.log'), '[' + new Date().toISOString() + '] ' + msg + '\n');
  } catch (e) { /* 忽略日志失败 */ }
}

function spawnUpdater(pid, target, staging, zipPath, exeName, logPath) {
  return new Promise(resolve => {
    const lg = 'Add-Content -LiteralPath ' + psq(logPath) + ' -Encoding UTF8 -Value ';
    const helper = [
      "$ErrorActionPreference='SilentlyContinue'",
      lg + "'helper start'",
      'for ($i = 0; $i -lt 480; $i++) {',
      '  if (-not (Get-Process -Id ' + pid + ' -ErrorAction SilentlyContinue)) { break }',
      '  Start-Sleep -Milliseconds 500',
      '}',
      lg + "'main exited, waiting file handles'",
      'Start-Sleep -Milliseconds 800',
      '$rc = Join-Path $env:SystemRoot ' + psq('System32\\robocopy.exe') + '',
      '$ok = $false',
      'for ($k = 0; $k -lt 25 -and -not $ok; $k++) {',
      '  & $rc ' + psq(staging) + ' ' + psq(target) + ' /E /IS /R:2 /W:1 /NFL /NDL /NJH /NJS /NP | Out-Null',
      '  if ($LASTEXITCODE -lt 8) { $ok = $true } else { ' + lg + "('robocopy retry exit=' + $LASTEXITCODE); Start-Sleep -Milliseconds 800 }",
      '}',
      lg + "('robocopy done ok=' + $ok + ' exit=' + $LASTEXITCODE)",
      'Start-Sleep -Milliseconds 300',
      'Start-Process -FilePath ' + psq(path.join(target, exeName)),
      lg + "'relaunched'",
      'Start-Sleep -Seconds 3',
      'Remove-Item -LiteralPath ' + psq(staging) + ' -Recurse -Force',
      'Remove-Item -LiteralPath ' + psq(zipPath) + ' -Force',
      lg + "'cleanup done'"
    ].join('\n');
    const enc = Buffer.from(helper, 'utf16le').toString('base64');
    const psExe = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
    // 关键：Electron 主进程退出时，它进程树/Job 里的子进程会被一起收走（实测普通 spawn、detached、Start-Process 都会被带走）。
    // 所以让一个短命 PowerShell 通过 WMI（Win32_Process.Create）把真正干活的隐藏 PowerShell 交给系统服务拉起，
    // 它不在本进程树里，主进程退出后仍会等 PID 消失、覆盖文件、清理并重启新版。
    const helperCmd = '"' + psExe + '" -NoProfile -NonInteractive -WindowStyle Hidden -EncodedCommand ' + enc;
    const launcher = "$ErrorActionPreference='Stop'; $r = Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{ CommandLine = '" +
      helperCmd.replace(/'/g, "''") + "' }; if ($r.ReturnValue -ne 0) { exit 9 }";
    const updDir = path.dirname(logPath);
    let done = false;
    const finish = (ok, detail) => {
      if (done) return;
      done = true;
      updLog(updDir, 'launcher: ' + detail);
      resolve(ok);
    };
    let child;
    let errFd = -1;
    try { errFd = fs.openSync(path.join(updDir, 'helper.err.log'), 'w'); } catch (e) { /* 忽略 */ }
    try {
      child = spawn(psExe, ['-NoProfile', '-NonInteractive', '-WindowStyle', 'Hidden', '-Command', launcher], {
        stdio: errFd >= 0 ? ['ignore', 'ignore', errFd] : 'ignore', windowsHide: true
      });
    } catch (e) {
      if (errFd >= 0) { try { fs.closeSync(errFd); } catch (x) { /* 忽略 */ } }
      return finish(false, 'spawn threw ' + e.message);
    }
    if (errFd >= 0) { try { fs.closeSync(errFd); } catch (x) { /* 忽略 */ } }
    const timer = setTimeout(() => finish(false, 'timeout'), 10000);
    child.on('error', e => { clearTimeout(timer); finish(false, 'error ' + e.message); });
    child.on('exit', code => { clearTimeout(timer); finish(code === 0, 'exit code=' + code); });
    child.unref();
  });
}

function createProgressWin(version) {
  const parentOk = !!(win && !win.isDestroyed());
  const w = new BrowserWindow({
    width: 420, height: 190, resizable: false, minimizable: false, maximizable: false,
    fullscreenable: false, closable: false, frame: true, title: '夜暄 · 更新到 v' + version,
    backgroundColor: '#1c1813', parent: parentOk ? win : undefined, modal: parentOk,
    show: false, webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  w.setMenuBarVisibility(false);
  const html = '<!DOCTYPE html><html><head><meta charset="utf-8"><style>' +
    'html,body{margin:0;height:100%;background:linear-gradient(135deg,#241f19,#1c1813 55%,#26201a);color:#efe5cf;font-family:"Microsoft YaHei","PingFang SC",sans-serif;-webkit-user-select:none;user-select:none}' +
    'body{display:flex;flex-direction:column;justify-content:center;padding:0 26px;box-sizing:border-box}' +
    '.h{font-size:15px;letter-spacing:.1em;color:#f0e2c4;margin-bottom:14px}' +
    '.bar{height:8px;border-radius:99px;background:rgba(201,164,94,.16);overflow:hidden;border:1px solid rgba(201,164,94,.25)}' +
    '.bar i{display:block;height:100%;width:0%;border-radius:99px;background:linear-gradient(90deg,#c9a45e,#e9c986);transition:width .18s}' +
    '.s{margin-top:10px;font-size:12px;color:rgba(232,214,178,.72);letter-spacing:.03em;display:flex;justify-content:space-between;gap:10px}' +
    '.s span:last-child{color:#e9c986;flex:none}' +
    '</style></head><body><div class="h">正在更新夜暄到 v' + version + '…</div><div class="bar"><i id="b"></i></div>' +
    '<div class="s"><span id="t">正在连接官网…</span><span id="p">0%</span></div>' +
    '<script>window.__set=function(p,t){document.getElementById("b").style.width=p+"%";document.getElementById("p").textContent=p+"%";document.getElementById("t").textContent=t;};</script></body></html>';
  w.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
  w.once('ready-to-show', () => { if (!w.isDestroyed()) w.show(); });
  return w;
}

function runUpdate(info) {
  if (updating) return;
  updating = true;
  const updateDir = path.join(app.getPath('userData'), 'update');
  const zipPath = path.join(updateDir, 'yexuan-update.zip');
  const staging = path.join(updateDir, 'next');
  let lastPct = 0, lastTxt = '正在连接官网…';
  let prog = null;
  const setProg = (pct, txt) => {
    lastPct = Math.max(0, Math.min(100, Math.round(pct)));
    if (txt) lastTxt = txt;
    if (prog && !prog.isDestroyed()) {
      prog.webContents.executeJavaScript('window.__set && window.__set(' + lastPct + ',' + JSON.stringify(lastTxt) + ')').catch(() => {});
    }
    if (win && !win.isDestroyed()) {
      try { win.setProgressBar(lastPct >= 100 ? -1 : Math.max(0.01, lastPct / 100)); } catch (e) { /* 忽略 */ }
    }
  };
  prog = createProgressWin(info.version);
  prog.webContents.on('did-finish-load', () => setProg(lastPct, lastTxt));
  const fail = (e) => {
    updating = false;
    updLog(updateDir, 'FAILED: ' + (e && e.message ? e.message : String(e)));
    if (prog && !prog.isDestroyed()) prog.close();
    if (win && !win.isDestroyed()) { try { win.setProgressBar(-1); } catch (x) { /* 忽略 */ } }
    if (!win || win.isDestroyed()) return;
    dialog.showMessageBox(win, {
      type: 'error', title: '更新失败', message: '没能自动完成更新',
      detail: '原因：' + (e && e.message ? e.message : String(e)) + '\n\n可以点「前往官网下载」手动下载安装包（解压覆盖原文件夹即可）。',
      buttons: ['前往官网下载', '关闭'], defaultId: 0, cancelId: 1, noLink: true
    }).then(r => { if (r.response === 0) shell.openExternal(SITE_URL); });
  };
  (async () => {
    try {
      try { fs.rmSync(staging, { recursive: true, force: true }); } catch (e) { /* 忽略 */ }
      try { fs.unlinkSync(path.join(updateDir, 'update.log')); } catch (e) { /* 忽略 */ }
      updLog(updateDir, 'start update to v' + info.version + ' (from v' + app.getVersion() + ')');
      setProg(0, '正在连接官网…');
      await fetchToFile(ZIP_URL, zipPath, (got, total) => {
        const mb = (got / 1048576).toFixed(1);
        if (total) setProg(got / total * 99, '正在下载更新包… ' + mb + ' / ' + (total / 1048576).toFixed(1) + ' MB');
        else setProg(0, '正在下载更新包… ' + mb + ' MB');
      });
      updLog(updateDir, 'download done: ' + (fs.statSync(zipPath).size) + ' bytes');
      setProg(100, '下载完成，正在解压安装包…');
      await new Promise(r => setTimeout(r, 150));
      fs.mkdirSync(staging, { recursive: true });
      const count = await extractZip(zipPath, staging);
      updLog(updateDir, 'extract done: ' + count + ' files');
      const exeName = path.basename(app.getPath('exe'));
      const asarPath = path.join(staging, 'resources', 'app.asar');
      if (!fs.existsSync(path.join(staging, exeName)) || !fs.existsSync(asarPath) || fs.statSync(asarPath).size < 100000) {
        throw new Error('更新包内容不完整');
      }
      updLog(updateDir, 'staging verified: asar ' + fs.statSync(asarPath).size + ' bytes');
      const target = path.dirname(app.getPath('exe'));
      setProg(100, '更新准备就绪，正在重启…');
      await new Promise(r => setTimeout(r, 400));
      updLog(updateDir, 'spawn helper: target=' + target + ' pid=' + process.pid);
      const launched = await spawnUpdater(process.pid, target, staging, zipPath, exeName, path.join(updateDir, 'update.log'));
      if (!launched) throw new Error('无法启动更新程序');
      updLog(updateDir, 'helper spawned, quitting app');
      if (win && !win.isDestroyed()) { try { win.setProgressBar(-1); } catch (e) { /* 忽略 */ } }
      updating = false;
      setTimeout(() => app.quit(), 200);
    } catch (e) { fail(e); }
  })();
}
function checkUpdate(opt) {
  opt = opt || {};
  if (updating) return;
  const local = app.getVersion();
  const probe = !!process.env.YX_UPDATE_PROBE;
  fetchUpdateInfo((err, info) => {
    if (err) {
      if (probe) { console.log('UPDATE-PROBE: error ' + err.message); app.exit(2); return; }
      if (opt.manual && win) {
        dialog.showMessageBox(win, {
          type: 'warning', title: '检查更新', message: '暂时连不上官网',
          detail: '未能获取版本信息（' + err.message + '）。当前版本 v' + local + '，可稍后再试。',
          buttons: ['知道了'], noLink: true
        });
      }
      return;
    }
    const newer = cmpVer(info.version, local) > 0;
    if (probe) {
      console.log('UPDATE-PROBE: local=' + local + ' remote=' + info.version + ' newer=' + newer + ' notes=' + info.notes.slice(0, 24));
      app.exit(0);
      return;
    }
    if (newer) {
      const st = readUpdateState();
      const auto = !!process.env.YX_UPDATE_AUTO;
      if (auto || opt.manual || st.lastNotified !== info.version) {
        st.lastNotified = info.version;
        writeUpdateState(st);
        if (auto) { if (win) runUpdate(info); }
        else if (win) promptUpdate(info, local);
      }
    } else if (opt.manual && win) {
      dialog.showMessageBox(win, {
        type: 'info', title: '检查更新', message: '已是最新版本',
        detail: '当前版本 v' + local + '，已是最新。',
        buttons: ['好'], noLink: true
      });
    }
  });
}
function scheduleUpdateCheck() {
  if (process.env.YX_UPDATE_PROBE) { checkUpdate({ manual: false }); return; }
  setTimeout(() => checkUpdate({ manual: false }), 1800);
}

function buildMenu() {
  const template = [
    {
      label: '文件',
      submenu: [
        { label: '重新载入', accelerator: 'CmdOrCtrl+R', click: () => win && win.reload() },
        { label: '强制刷新', accelerator: 'CmdOrCtrl+Shift+R', click: () => win && win.webContents.reloadIgnoringCache() },
        { type: 'separator' },
        { label: '退出', accelerator: 'CmdOrCtrl+Q', role: 'quit' }
      ]
    },
    {
      label: '编辑',
      submenu: [
        { label: '撤销', role: 'undo' }, { label: '重做', role: 'redo' }, { type: 'separator' },
        { label: '剪切', role: 'cut' }, { label: '复制', role: 'copy' }, { label: '粘贴', role: 'paste' },
        { label: '全选', role: 'selectAll' }
      ]
    },
    {
      label: '视图',
      submenu: [
        { label: '放大', role: 'zoomIn' }, { label: '缩小', role: 'zoomOut' }, { label: '实际大小', role: 'resetZoom' },
        { type: 'separator' },
        { label: '全屏', role: 'togglefullscreen' },
        { label: '开发者工具', accelerator: 'F12', role: 'toggleDevTools' }
      ]
    },
    {
      label: '帮助',
      submenu: [
        { label: '检查更新', click: () => checkUpdate({ manual: true }) },
        { type: 'separator' },
        { label: '关于夜暄', click: () => dialog.showMessageBox(win, {
            type: 'info', title: '关于夜暄', message: '夜暄 · 传统术数排盘',
            detail: '周易占筮 / 六爻纳甲 / 梅花易数 / 奇门遁甲 / 八字命盘 / 六十四卦典\n版本 ' + app.getVersion() + '\n非营利周易卦象文化解读工具：免费使用，无广告、无付费解卦。\n本工具基于《周易》文本作文化与哲学意涵解读，仅供文化参考与娱乐体验，不构成对未来吉凶的预测，不提供改运消灾服务。\n除启动时向官网查询一次版本外，不联网、不上传任何数据。'
          }) }
      ]
    }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function createWindow() {
  const st = loadState();
  win = new BrowserWindow({
    width: st ? st.width : 1360,
    height: st ? st.height : 900,
    x: st ? st.x : undefined,
    y: st ? st.y : undefined,
    minWidth: 380,
    minHeight: 560,
    title: APP_TITLE,
    backgroundColor: '#f2ead9',
    icon: path.join(__dirname, 'icon.ico'),
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      spellcheck: false
    }
  });
  if (st && st.maximized) win.maximize();

  win.once('ready-to-show', () => { win.show(); });
  win.loadFile(pagePath());
  if (process.env.YX_SMOKE) {
    win.webContents.once('did-finish-load', () => {
      win.webContents.executeJavaScript('document.title + " | " + document.querySelectorAll(".tab").length + " tabs | " + (document.querySelector("#zyResult") ? "zy-ok" : "zy-none")')
        .then(r => { console.log('SMOKE:', r); app.quit(); })
        .catch(e => { console.error('SMOKE-FAIL', e); app.exit(1); });
    });
  }
  win.on('resize', saveState);
  win.on('move', saveState);
  win.on('close', saveState);
  win.on('closed', () => { win = null; });

  // 页面里的外链一律用系统浏览器打开
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (/^https?:\/\//i.test(url)) { e.preventDefault(); shell.openExternal(url); }
  });
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
  });
  app.whenReady().then(() => {
    if (process.env.YX_UPDATE_PROBE) { scheduleUpdateCheck(); return; }
    buildMenu();
    createWindow();
    if (!process.env.YX_SMOKE) scheduleUpdateCheck();
    app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
  });
  app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
}
