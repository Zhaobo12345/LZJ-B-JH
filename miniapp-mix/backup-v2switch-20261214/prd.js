/* ==========================================================================
   miniapp-mix/js/prd.js — 页面左下角「需求描述」抽屉（原型演示辅助，非小程序功能）
   与右上角「原型导航」位置对称：按钮 fixed 左下角，面板从左侧展示。
   内容按页面注册于 PRD 中（本文件底部 DOCS），支持：
   文字描述 / 表格 / 流程图（flow）/ 状态路径图（states）/ 字段规格与校验规则 /
   交互逻辑 / 权限与视角矩阵 / 边界与异常 / 演示说明。
   ========================================================================== */
(function () {
  'use strict';

  var CSS =
    '.prd-bar { position: fixed; left: 20px; bottom: 20px; z-index: 1200; display: flex; gap: 10px; }' +
    '.prd-fab { position: static; height: 40px; padding: 0 16px 0 12px;' +
    '  border-radius: var(--r-pill); background: var(--grad-brand); color: #fff; border: none; cursor: pointer;' +
    '  display: flex; align-items: center; gap: 7px; font-size: var(--fs-13); font-weight: 600;' +
    '  box-shadow: 0 6px 18px rgba(11, 87, 208, .35); font-family: inherit; }' +
    '.prd-fab:hover { filter: brightness(1.06); }' +
    '.prd-fab.rules { background: linear-gradient(135deg, #2f9e2f 0%, #1d7a1d 100%); box-shadow: 0 6px 18px rgba(47, 158, 47, .35); }' +
    '.prd-fab .ico { font-size: 14px; }' +
    '.prd-fab .cnt { background: rgba(255,255,255,.25); border-radius: var(--r-pill); min-width: 20px; height: 20px;' +
    '  display: inline-flex; align-items: center; justify-content: center; font-size: var(--fs-11); font-weight: 600; padding: 0 6px; }' +
    '.prd-mask { position: fixed; inset: 0; z-index: 1190; background: rgba(15, 30, 60, .35); display: none; }' +
    '.prd-mask.show { display: block; }' +
    '.prd-panel { position: fixed; left: 20px; top: 20px; z-index: 1201; width: 460px; max-width: calc(100vw - 40px);' +
    '  max-height: calc(100vh - 40px); background: #fff; border-radius: 12px; box-shadow: 0 12px 40px rgba(0,0,0,.22);' +
    '  display: none; flex-direction: column; overflow: hidden; }' +
    '.prd-panel.show { display: flex; }' +
    /* 工序详情浮窗打开时抽屉固定满高，避免精简视角文档过短导致浮窗只显示一半 */
    '.prd-panel.sub-open { height: calc(100vh - 40px); }' +
    '.prd-panel.sub-open .prd-body { flex: 1; min-height: 0; }' +
    '.prd-head { padding: 12px 16px 10px; border-bottom: 1px solid var(--line-light); flex-shrink: 0; position: relative; z-index: 2; }' +
    '.prd-head .src { font-size: var(--fs-11); color: var(--text-3); margin-bottom: 5px; }' +
    '.prd-head .row { display: flex; align-items: center; justify-content: space-between; gap: 10px; }' +
    '.prd-head .ttl { font-size: 15px; font-weight: 700; color: var(--text); }' +
    '.prd-head .acts { display: flex; align-items: center; gap: 6px; }' +
    '.prd-toc-btn { border: 1px solid var(--border); background: var(--primary-bg); color: var(--primary); border-radius: var(--r-block);' +
    '  font-size: var(--fs-11); font-weight: 600; padding: 4px 8px; cursor: pointer; font-family: inherit; display: inline-flex;' +
    '  align-items: center; gap: 4px; white-space: nowrap; }' +
    '.prd-toc-btn:hover { border-color: var(--primary-light); }' +
    '.prd-toc-btn .ar { font-size: 10px; transition: transform .15s; }' +
    '.prd-toc-btn.open .ar { transform: rotate(180deg); }' +
    '.prd-toc-btn .cnt { background: var(--primary); color: #fff; border-radius: var(--r-pill); min-width: 16px; height: 16px;' +
    '  display: inline-flex; align-items: center; justify-content: center; padding: 0 4px; font-size: 10px; }' +
    '.prd-toc-pop { display: none; position: absolute; left: 16px; right: 16px; top: calc(100% + 4px); z-index: 9;' +
    '  background: #fff; border: 1px solid var(--border); border-radius: var(--r-block); box-shadow: 0 8px 24px rgba(0,0,0,.16);' +
    '  padding: 9px; max-height: min(300px, 46vh); overflow-y: auto; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 5px;' +
    '  align-content: start; }' +
    '.prd-toc-pop.show { display: grid; }' +
    '.prd-toc-pop a { font-size: var(--fs-11); color: var(--text-2); background: #f7f9fd; border: 1px solid transparent;' +
    '  border-radius: var(--r-block); padding: 7px 8px; text-decoration: none; cursor: pointer; line-height: 1.45;' +
    '  overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }' +
    '.prd-toc-pop a:hover { background: var(--primary-bg); color: var(--primary); }' +
    '.prd-toc-pop a.active { background: var(--primary-bg); color: var(--primary); border-color: var(--primary-light); font-weight: 600; }' +
    '.prd-toc-pop a .no { font-weight: 700; color: var(--primary); margin-right: 4px; }' +
    '.prd-x { width: 26px; height: 26px; border-radius: 50%; border: none; background: var(--line-light); color: var(--text-2);' +
    '  cursor: pointer; font-size: 13px; line-height: 1; font-family: inherit; }' +
    '.prd-x:hover { background: var(--border); }' +
    '.prd-body { overflow-y: auto; padding: 12px 16px 20px; font-size: var(--fs-12); color: var(--text-2); line-height: 1.7; }' +
    '.prd-sec { margin-top: 18px; }' +
    '.prd-sec:first-child { margin-top: 4px; }' +
    '.prd-sec > h4 { font-size: var(--fs-13); font-weight: 700; color: var(--text); margin-bottom: 8px;' +
    '  padding-left: 8px; border-left: 3px solid var(--primary); line-height: 1.3; }' +
    '.prd-sec > h4 .no { color: var(--primary); margin-right: 6px; font-size: var(--fs-11); }' +
    '.prd-p { margin: 6px 0; }' +
    '.prd-p b { color: var(--text); }' +
    '.prd-note { background: var(--primary-bg); border-radius: var(--r-block); padding: 10px 12px; margin: 8px 0;' +
    '  color: var(--primary-deep); font-size: var(--fs-11); line-height: 1.7; }' +
    '.prd-note.warn { background: var(--warning-bg); color: #b26205; }' +
    '.prd-note.danger { background: var(--danger-bg); color: var(--danger); }' +
    '.prd-link { display: inline-block; margin: 8px 0; padding: 7px 14px; border: 1px solid var(--primary);' +
    '  background: #fff; color: var(--primary); border-radius: var(--r-block); font-size: var(--fs-12);' +
    '  font-family: inherit; cursor: pointer; }' +
    '.prd-link:hover { background: var(--primary-bg); }' +
    '.prd-table { width: 100%; border-collapse: collapse; margin: 8px 0; font-size: var(--fs-11); }' +
    '.prd-table th { background: #f4f8ff; color: var(--text); font-weight: 600; text-align: left; }' +
    '.prd-table th, .prd-table td { border: 1px solid var(--line-light); padding: 6px 8px; vertical-align: top; line-height: 1.6; }' +
    '.prd-table td { color: var(--text-2); }' +
    '.prd-table td.c { text-align: center; white-space: nowrap; }' +
    '.prd-flow { display: flex; flex-wrap: wrap; align-items: stretch; gap: 4px; margin: 10px 0; }' +
    '.prd-flow .fs { background: #f4f8ff; border: 1px solid var(--border); border-radius: var(--r-block);' +
    '  padding: 6px 10px; min-width: 74px; text-align: center; }' +
    '.prd-flow .fs .k { font-size: var(--fs-11); font-weight: 700; color: var(--text); white-space: nowrap; }' +
    '.prd-flow .fs .d { font-size: 10px; color: var(--text-3); margin-top: 2px; line-height: 1.5; }' +
    '.prd-flow .ar { align-self: center; color: var(--primary-light); font-weight: 700; font-size: var(--fs-12); padding: 0 2px; }' +
    '.prd-states { margin: 10px 0; padding-left: 4px; }' +
    '.prd-states .st { display: flex; align-items: flex-start; gap: 10px; }' +
    '.prd-states .chip { flex-shrink: 0; border-radius: var(--r-pill); padding: 3px 12px; font-size: var(--fs-11);' +
    '  font-weight: 700; color: #fff; background: var(--primary); }' +
    '.prd-states .chip.gray { background: var(--text-3); }' +
    '.prd-states .chip.green { background: var(--success); }' +
    '.prd-states .chip.orange { background: var(--warning); }' +
    '.prd-states .chip.red { background: var(--danger); }' +
    '.prd-states .desc { font-size: var(--fs-11); color: var(--text-2); padding-top: 3px; }' +
    '.prd-states .down { color: var(--text-3); padding: 2px 0 2px 20px; font-size: var(--fs-11); line-height: 1.4; }' +
    '.prd-states .down b { color: var(--primary); }' +
    '.prd-states .down.dashed { border-left: 1px dashed var(--border); margin-left: 30px; padding-left: 12px; color: var(--text-3); }' +
    '.prd-states .down.dashed b { color: var(--warning); }' +
    '.prd-list { margin: 6px 0 6px 18px; }' +
    '.prd-list li { margin: 4px 0; }' +
    '.prd-list li b { color: var(--text); }' +
    '.prd-ol { margin: 6px 0 6px 18px; }' +
    '.prd-ol li { margin: 5px 0; }' +
    '.prd-ol li b { color: var(--text); }' +
    /* 工序详情：抽屉内浮窗（查看公共需求描述，不离开当前视角） */
    '.prd-submask { position: absolute; inset: 0; z-index: 5; background: rgba(15,30,60,.32); display: none; }' +
    '.prd-submask.show { display: block; }' +
    '.prd-sub { position: absolute; left: 16px; right: 16px; top: 62px; bottom: 16px; z-index: 6;' +
    '  background: #fff; border: 1px solid var(--border); border-radius: var(--r-block);' +
    '  box-shadow: 0 8px 30px rgba(0,0,0,.24); display: none; flex-direction: column; overflow: hidden; }' +
    '.prd-sub.show { display: flex; }' +
    '.prd-sub-h { padding: 10px 12px; border-bottom: 1px solid var(--line-light); display: flex;' +
    '  align-items: center; justify-content: space-between; gap: 8px; flex-shrink: 0; }' +
    '.prd-sub-h .t { font-size: var(--fs-13); font-weight: 700; color: var(--text); }' +
    '.prd-sub-b { overflow-y: auto; padding: 10px 12px 18px; font-size: var(--fs-12); color: var(--text-2); line-height: 1.7; }' +
    /* 视角缩略文档顶部提示条 */
    '.prd-viewtip { background: var(--primary-bg); border-left: 3px solid var(--primary); border-radius: var(--r-block);' +
    '  padding: 9px 12px; margin-bottom: 12px; color: var(--primary-deep); font-size: var(--fs-11); line-height: 1.6; }' +
    '@media (max-width: 900px) { .prd-panel { left: 12px; right: 12px; width: auto; max-width: none; } }';

  /* ---------- 渲染 ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function blockHtml(b) {
    if (b.t === 'p') return '<p class="prd-p">' + b.x + '</p>';
    if (b.t === 'note') return '<div class="prd-note' + (b.cls ? ' ' + b.cls : '') + '">' + b.x + '</div>';
    if (b.t === 'viewtip') return '<div class="prd-viewtip">' + b.x + '</div>';
    if (b.t === 'list') return '<ul class="prd-list">' + b.items.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul>';
    if (b.t === 'ol') return '<ol class="prd-ol">' + b.items.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ol>';
    if (b.t === 'table') {
      var h = '<table class="prd-table"><thead><tr>' +
        b.head.map(function (c) { return '<th' + (c.w ? ' style="width:' + c.w + '"' : '') + '>' + c.x + '</th>'; }).join('') +
        '</tr></thead><tbody>' +
        b.rows.map(function (r) {
          return '<tr>' + r.map(function (c, i) {
            var center = (b.head[i] || {}).center;
            return '<td' + (center ? ' class="c"' : '') + '>' + c + '</td>';
          }).join('') + '</tr>';
        }).join('') + '</tbody></table>';
      return h;
    }
    if (b.t === 'flow') {
      return '<div class="prd-flow">' + b.steps.map(function (s, i) {
        var ar = i < b.steps.length - 1 ? '<span class="ar">→</span>' : '';
        return '<div class="fs"><div class="k">' + s.k + '</div>' + (s.d ? '<div class="d">' + s.d + '</div>' : '') + '</div>' + ar;
      }).join('') + '</div>';
    }
    if (b.t === 'states') {
      return '<div class="prd-states">' + b.steps.map(function (s) {
        var h = '<div class="st"><span class="chip ' + (s.cls || '') + '">' + s.k + '</span><span class="desc">' + (s.d || '') + '</span></div>';
        if (s.arrow) h += '<div class="down">' + s.arrow + '</div>';
        if (s.br) h += '<div class="down dashed">' + s.br + '</div>';
        return h;
      }).join('') + '</div>';
    }
    // 跨文档跳转：sub=true → 抽屉内浮窗（不离开当前视角）；否则切换整份文档
    if (b.t === 'link') {
      if (b.sub) return '<button class="prd-link" onclick="window.__prd.openSub(\'' + b.doc + '\')">' + (b.x || '查看') + '</button>';
      return '<button class="prd-link" onclick="window.__prd.open(\'' + b.doc + '\')">' + (b.x || '查看') + '</button>';
    }
    return '';
  }

  function docHtml(doc) {
    var h = '';
    doc.sections.forEach(function (sec, i) {
      h += '<div class="prd-sec" id="prdSec' + i + '"><h4><span class="no">' + (i + 1) + '</span>' + sec.h + '</h4>';
      sec.b.forEach(function (b) { h += blockHtml(b); });
      h += '</div>';
    });
    return h;
  }

  /* ---------- 抽屉 UI ---------- */

  function build() {
    var style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    // 底部按钮组：公共规则（左）+ 需求描述（右）
    var bar = document.createElement('div');
    bar.className = 'prd-bar';

    var fabRules = document.createElement('button');
    fabRules.className = 'prd-fab rules';
    fabRules.id = 'prdRulesFab';
    fabRules.innerHTML = '<span class="ico">📖</span>公共规则';
    fabRules.title = '查看小程序公共规则（全局口径，所有页面一致）';
    fabRules.onclick = function () { open('__rules__'); };
    bar.appendChild(fabRules);

    var fab = document.createElement('button');
    fab.className = 'prd-fab';
    fab.id = 'prdFab';
    fab.innerHTML = '<span class="ico">📄</span>需求描述';
    fab.title = '查看本页需求描述';
    fab.onclick = function () { open(); };
    bar.appendChild(fab);
    document.body.appendChild(bar);

    var mask = document.createElement('div');
    mask.className = 'prd-mask';
    mask.id = 'prdMask';
    mask.onclick = close;
    document.body.appendChild(mask);

    var panel = document.createElement('div');
    panel.className = 'prd-panel';
    panel.id = 'prdPanel';
    panel.innerHTML =
      '<div class="prd-head">' +
      '  <div class="src" id="prdSrc"></div>' +
      '  <div class="row"><div class="ttl" id="prdTtl"></div>' +
      '  <div class="acts"><button class="prd-toc-btn" id="prdTocBtn" title="展开 / 收起章节目录">☰ 目录 <span class="cnt" id="prdCnt"></span> <span class="ar">▾</span></button>' +
      '  <button class="prd-x" id="prdClose" title="关闭">✕</button></div></div>' +
      '  <div class="prd-toc-pop" id="prdToc"></div>' +
      '</div>' +
      '<div class="prd-body" id="prdBody"></div>' +
      '<div class="prd-submask" id="prdSubMask"></div>' +
      '<div class="prd-sub" id="prdSub">' +
      '  <div class="prd-sub-h"><span class="t" id="prdSubTtl"></span>' +
      '  <button class="prd-x" id="prdSubClose" title="关闭">✕</button></div>' +
      '  <div class="prd-sub-b" id="prdSubBody"></div>' +
      '</div>';
    document.body.appendChild(panel);

    document.getElementById('prdClose').onclick = close;
    document.getElementById('prdSubClose').onclick = closeSub;
    document.getElementById('prdSubMask').onclick = closeSub;
    var tocBtn = document.getElementById('prdTocBtn');
    var tocPop = document.getElementById('prdToc');
    tocBtn.onclick = function (e) {
      e.stopPropagation();
      var opening = !tocPop.classList.contains('show');
      tocPop.classList.toggle('show', opening);
      tocBtn.classList.toggle('open', opening);
      if (opening) syncTocActive();
    };
    tocPop.addEventListener('click', function (e) {
      var a = e.target.tagName === 'A' ? e.target : null;
      if (!a) return;
      var el = document.getElementById(a.getAttribute('data-t'));
      if (el) el.scrollIntoView({ block: 'start' });
      tocPop.classList.remove('show');
      tocBtn.classList.remove('open');
    });
    document.addEventListener('click', function (e) {
      if (!tocPop.contains(e.target) && e.target !== tocBtn) {
        tocPop.classList.remove('show');
        tocBtn.classList.remove('open');
      }
    });
    document.getElementById('prdBody').addEventListener('scroll', function () { syncTocActive(); }, { passive: true });
  }

  /* 正文滚动时高亮当前所处章节目录项 */
  function syncTocActive() {
    var body = document.getElementById('prdBody');
    var toc = document.getElementById('prdToc');
    if (!body || !toc) return;
    var secs = body.querySelectorAll('.prd-sec');
    var links = toc.querySelectorAll('a');
    if (!secs.length || !links.length) return;
    var top = body.getBoundingClientRect().top;
    var cur = 0;
    for (var i = 0; i < secs.length; i++) {
      if (secs[i].getBoundingClientRect().top <= top + 14) cur = i;
    }
    for (var j = 0; j < links.length; j++) {
      links[j].classList.toggle('active', j === cur);
    }
  }

  /* 工序详情：按当前工序的真实状态 × 有无确认人，分流到精简视角文档。
     7 个演示视角中，第一个（待开始·有确认人）落到完整公共文档；其余 6 个只展示各自特殊规则。
     仅影响「需求描述」抽屉展示，不参与 process-detail.html 任何业务逻辑。 */
  function processViewKey() {
    try {
      var q = new URLSearchParams(window.location.search);
      var pid = q.get('pid'), tid = q.get('tid'), iid = q.get('iid');
      if (!pid || !tid || !iid || !window.Store) return '';
      var task = Store.find('tasks', tid);
      var item = task ? Store.findItem(task, iid) : null;
      var pr = item ? Store.findProcess(task, pid) : null;
      if (!pr) return '';
      var needConfirm = !!Store.procConfirmers(pr).length;
      var st = pr.status;
      if (st === 'todo') return needConfirm ? '' : 'pv-todo-noconfirm';
      if (st === 'doing') return needConfirm ? 'pv-doing-confirm' : 'pv-doing-noconfirm';
      if (st === 'confirming') return 'pv-confirming';
      if (st === 'done') return needConfirm ? 'pv-done-confirm' : 'pv-done-noconfirm';
    } catch (e) {}
    return '';
  }

  function open(docKey) {
    var here = (window.location.pathname || '').split('/').pop();
    closeSub();
    // 工序详情页无显式 docKey 时，按当前工序状态视角分流
    if (!docKey && here === 'process-detail.html') docKey = processViewKey();
    var doc = DOCS[docKey] || DOCS[here] || DOCS.__default__;
    document.getElementById('prdTtl').textContent = doc.title;
    document.getElementById('prdSrc').textContent = '来源：' + (doc.src || 'miniapp-mix 需求描述库') + ' · 本地文件可访问 · 原型演示内容，非小程序功能';
    document.getElementById('prdCnt').textContent = doc.sections.length;
    document.getElementById('prdBody').innerHTML = docHtml(doc);
    document.getElementById('prdToc').innerHTML = doc.sections.map(function (s, i) {
      return '<a data-t="prdSec' + i + '" title="' + esc(s.h) + '"><span class="no">' + (i + 1) + '</span>' + esc(s.h) + '</a>';
    }).join('');
    document.getElementById('prdToc').classList.remove('show');
    document.getElementById('prdTocBtn').classList.remove('open');
    document.getElementById('prdMask').classList.add('show');
    document.getElementById('prdPanel').classList.add('show');
    document.getElementById('prdBody').scrollTop = 0; /* 面板显示后再重置，避免 display:none 时设置被忽略 */
    syncTocActive();
  }

  function close() {
    closeSub();
    document.getElementById('prdMask').classList.remove('show');
    document.getElementById('prdPanel').classList.remove('show');
    document.getElementById('prdToc').classList.remove('show');
    document.getElementById('prdTocBtn').classList.remove('open');
  }

  /* 抽屉内浮窗：查看公共需求描述，不离开当前视角 */
  function openSub(docKey) {
    var doc = DOCS[docKey] || DOCS.__default__;
    document.getElementById('prdSubTtl').textContent = doc.title;
    document.getElementById('prdSubBody').innerHTML = docHtml(doc);
    document.getElementById('prdSub').classList.add('show');
    document.getElementById('prdSubMask').classList.add('show');
    /* 抽屉在浮窗期间固定满高，浮窗 bottom 定位才能撑满可视区 */
    document.getElementById('prdPanel').classList.add('sub-open');
  }
  function closeSub() {
    var sub = document.getElementById('prdSub');
    if (!sub) return;
    sub.classList.remove('show');
    document.getElementById('prdSubMask').classList.remove('show');
    document.getElementById('prdPanel').classList.remove('sub-open');
  }

  /* ==========================================================================
     PRD 内容注册（按文件名）
     ========================================================================== */
  var DOCS = {

    'login.html': {
      title: '登录 / 注册（启动页）需求描述',
      sections: [
        { h: '功能定位', b: [
          { t: 'p', x: '小程序<b>启动页与统一登录入口</b>。未登录用户打开小程序首先进入本页；登录成功后写入演示登录标记并跳转「项目主页」。登录主链路为<b>微信授权登录</b>；<b>手机号一键登录</b>因企业主体尚未完成微信认证，入口保留但标注「待认证后启用」，点击只提示、不发起授权。' },
          { t: 'list', items: [
            '<b>入口</b>：小程序冷启动；退出登录后再次进入任意受守卫页面被重定向至此。',
            '<b>出口</b>：登录成功 → 进入项目主页；取消授权 → 停留本页。',
            '<b>合规前置</b>：登录（含手机号授权、微信授权）前必须由用户<b>主动勾选同意《用户协议》与《隐私政策》</b>，两份协议均可点击查看全文。'
          ] }
        ] },
        { h: '页面结构', b: [
          { t: 'list', items: [
            '<b>品牌区</b>：平台 Logo / 名称 / 一句话价值主张。',
            '<b>登录操作区</b>：「微信一键登录」<b>主按钮（当前唯一可用，静默获取 openid 即注册，不索取头像昵称）</b>、「手机号一键登录」次按钮（<b>置灰降级、标注「待认证后启用」</b>）。',
            '<b>协议勾选区</b>：方形勾选框 + 「我已阅读并同意《用户协议》与《隐私政策》，并同意平台按该政策收集与使用我的个人信息」；两份协议名称均为可点击链接，进入协议全文页（<code>agreement.html</code>）。<b>默认不勾选、不记忆上次同意</b>，每次进入本页都需用户主动勾选；点击勾选框或文案区均可切换。',
            '<b>引导区（guideBox）</b>：操作反馈提示文案（如未勾选协议、拒绝授权后的引导），<b>不承载原型演示说明</b>——演示差异点统一由手机框外「演示注记」条说明。',
            '<b>授权弹层（authMask / privacyMask / bindMask）</b>：手机号授权、隐私保护指引与多微信号冲突为模拟弹窗；微信登录不再有昵称头像授权弹层。'
          ] }
        ] },
        { h: '交互逻辑', b: [
          { t: 'ol', items: [
            '首次进入本页勾选框为<b>未勾选</b>；未勾选时点击任一登录按钮 → 勾选框标红 + 整行抖动 + 提示「请先阅读并勾选《用户协议》与《隐私政策》后再登录」，<b>不发起登录流程</b>。',
            '点击《用户协议》/《隐私政策》→ 跳转协议全文页（<code>agreement.html?type=user|privacy</code>），<b>登录前即可查看、不需要授权</b>；协议页内两Tab可相互切换。返回登录页后勾选状态复位为未勾选（需重新主动勾选，不记忆上次同意）。',
            '勾选后点击登录按钮 → 引导条隐藏，进入对应授权链路。',
            '<b>微信静默登录（主链路）</b>：点击 → 协议与隐私指引确认 → loading → 以 openid 写入演示登录标记（默认身份：陈庄）→ 跳转项目主页；不弹昵称头像授权。',
            '<b>手机号一键登录（待认证后启用）</b>：点击 → 仅提示「企业主体尚未完成微信认证，手机号一键登录暂不可用；请使用「微信一键登录」。认证通过后将恢复。」→ <b>不弹授权层、不写登录态、不影响微信登录</b>。',
            '原型口径：<b>不做真实短信验证码、不做 openid / unionid</b>，身份由演示种子数据提供；不同视角可通过<b>手机框外的「演示工具」控件</b>切换身份查看。'
          ] },
          { t: 'flow', steps: [
            { k: '打开小程序', d: '守卫检测未登录' },
            { k: '可查看协议全文', d: '点击协议名' },
            { k: '主动勾选协议', d: '默认未勾选' },
            { k: '选择登录方式', d: '微信（当前唯一可用）' },
            { k: '模拟授权', d: '确认弹层' },
            { k: '写入登录态', d: '演示标记' },
            { k: '项目主页', d: '登录成功' }
          ] }
        ] },
        { h: '字段规格与校验规则', b: [
          { t: 'table', head: [{ x: '字段 / 控件' }, { x: '类型' }, { x: '校验规则' }, { x: '失败提示' }], rows: [
            ['协议勾选框', '复选框（默认未勾选）', '必须<b>用户主动勾选</b>后才允许进入登录流程；<b>不得默认勾选、不记忆上次同意</b>；点击勾选框或文案区均可切换', '勾选框标红 + 整行抖动 + 提示「请先阅读并勾选《用户协议》与《隐私政策》后再登录」'],
            ['协议链接《用户协议》', '文字链接', '跳转 <code>agreement.html?type=user</code>，登录前可查看；点击不改变勾选状态', '—'],
            ['协议链接《隐私政策》', '文字链接', '跳转 <code>agreement.html?type=privacy</code>，登录前可查看；点击不改变勾选状态', '—'],
            ['手机号一键登录', '按钮（次，置灰）', '依赖协议勾选；当前 <b>仅提示「待认证后启用」</b>，不发起授权；<code>phoneVerifyEnabled()</code> 为 false 时拦截', '提示「企业主体尚未完成微信认证，手机号一键登录暂不可用；请使用「微信一键登录」」'],
            ['微信一键登录', '按钮（主）', '依赖协议勾选与隐私保护指引；静默获取 openid 即注册，<b>不弹头像昵称授权</b>', '—']
          ] }
        ] },
        { h: '协议与隐私合规口径（微信审核）', b: [
          { t: 'p', x: '协议区需同时满足微信小程序审核对「用户协议 / 隐私政策」的要求，原型按以下口径实现，上线时仅需替换运营主体与联系方式。' },
          { t: 'table', head: [{ x: '合规要求' }, { x: '本页实现' }], rows: [
            ['不得默认勾选', '勾选框初始为未勾选；每次进入页面均复位，不读取历史同意状态'],
            ['用户主动同意后使用', '未勾选点击任一登录按钮被拦截（标红 + 抖动 + 文案提示），不发登录与授权请求'],
            ['协议可点击查看全文', '两份协议名称均为链接，进入协议全文页；协议页不要求登录、不拦截'],
            ['协议名称明确、无替代表述', '文案为「我已阅读并同意《用户协议》与《隐私政策》」，<b>不使用「登录即代表同意」</b>等以登录替代勾选的表述'],
            ['隐私政策内容完整', '包含收集的个人信息清单（场景 / 必填 / 用途）、使用目的、共享与转让、存储地点与期限、权限调用、用户权利、未成年人保护、联系方式'],
            ['拒绝授权不阻断其他方式', '拒绝任一授权均停留本页并给出说明，<b>不强制退出、不提供绕过路径</b>；手机号一键登录启用前，微信授权为唯一可用方式'],
          ] },
          { t: 'note', x: '协议文本为原型示例（运营主体、客服邮箱与电话<b>待补：尚未提供，不编造</b>），由手机框外「演示注记」条说明；真实上线需按备案主体、实际收集范围与《小程序隐私保护指引》填报内容替换。' }
        ] },
        { h: '微信隐私保护指引授权（C03）', b: [
          { t: 'p', x: '除登录页《用户协议 / 隐私政策》勾选外，真实端还必须接入微信《小程序用户隐私保护指引》授权。原型在登录页提供<b>自定义隐私弹窗</b>：用途说明 + 查看《隐私政策》全文 + 同意并继续 / 暂不同意。<b>进入页不打断新用户</b>：首次进入不自动弹窗、不显示提示条；仅在用户点击登录按钮且尚未同意时才弹出确认。' },
          { t: 'table', head: [{ x: '时序' }, { x: '原型交互' }, { x: '与真实端对应' }], rows: [
            ['① 进入登录页', '<b>不弹窗、不显示提示条</b>，页面正常呈现（新用户与已同意用户表现一致）', '<code>wx.getPrivacySetting</code> 只读取 <code>needAuthorization</code> 记录状态，不主动打断'],
            ['② 点击登录按钮', '先校验协议勾选；若隐私指引未同意 → 弹出隐私确认（用途说明 + 查看全文 + 同意并继续 / 暂不同意）', '调用隐私接口时微信触发 <code>wx.onNeedPrivacyAuthorization</code>，或按 <code>needAuthorization</code> 主动拉起'],
            ['③ 同意并继续', '写入本地同意状态，<b>自动续接原登录流程</b>（弹微信授权层 → 登录成功），无需再点一次', '同意按钮用 <code>&lt;button open-type="agreePrivacyAuthorization"&gt;</code>，随后 <code>resolve({ event: "agree" })</code>'],
            ['④ 暂不同意', '停留在登录页并给一句说明；<b>不自动重复弹窗</b>，只显示「重新授权」提示条作为手动入口', '<code>resolve({ event: "disagree" })</code>；不重复调用隐私接口'],
            ['⑤ 重新触发', '再次点击登录按钮或提示条「重新授权」→ 重新弹出确认（每次均由用户主动触发）', '再次调用隐私接口或 <code>wx.openPrivacyContract</code> 时由微信重新拉起']
          ] },
          { t: 'table', head: [{ x: '后台配置项' }, { x: '填写口径' }], rows: [
            ['入口', '小程序管理后台「账号设置 → 服务内容声明 → 用户隐私保护指引 → 去完善」；提审版本走「管理 → 版本管理 → 提交代码审核 → 信息填写页面」'],
            ['处理的信息', '按实际接口勾选并在指引中声明：微信 openid（wx.login 静默）、头像（chooseAvatar，选填）、手机号（getPhoneNumber）、相册 / 视频（chooseMedia）、摄像头、相册写入（saveImageToPhotosAlbum）、剪切板（setClipboardData / getClipboardData）；未声明对应接口会被禁用'],
            ['用途与场景', '逐项写清收集目的、使用场景、是否必要；身份证号不是微信隐私接口，仍需在自有《隐私政策》与填写页单独同意中披露'],
            ['存储与联系方式', '存储期限按「不设固定年限、最短必要期限，注销 / 项目结束删除或匿名化」；填写有效邮箱 / 电话；可选补充文档（txt ≤100KB）'],
            ['提审检查', '指引审核通过；接口清单与指引一致；新用户清缓存测试 needAuthorization；同意 / 拒绝两条路径都不卡死；无同意前调用隐私接口；提审被拦截时在提审入口补']
          ] },
          { t: 'ol', items: [
            '小程序启动或进入可能调用隐私接口的页面前，调用 <code>wx.getPrivacySetting</code>，读取 <code>needAuthorization</code> 与 <code>privacyContractName</code>。',
            '需要授权时展示自定义弹窗；「查看隐私政策」调用 <code>wx.openPrivacyContract</code>；同意按钮使用 <code>&lt;button open-type="agreePrivacyAuthorization" bindagreeprivacyauthorization="..."&gt;</code>。',
            '被动兜底：<code>wx.onNeedPrivacyAuthorization((resolve, eventInfo) =&gt; ...)</code>；用户同意后 <code>resolve({ buttonId, event: "agree" })</code>，拒绝 <code>resolve({ event: "disagree" })</code>。',
            '标准小程序没有 <code>wx.agreePrivacyAuthorization</code> 这个 API；不要按这个名字实现。<code>wx.miniapp.agreePrivacyAuthorization</code> 仅属多端框架。',
            '基础库 2.32.3 起支持；2023-10-17 后隐私功能默认启用。未声明接口报 <code>errno 112</code>，被回收权限报 <code>appid privacy api banned</code>。'
          ] },
          { t: 'note', x: '原型弹窗仅演示交互，不调用真实微信 API；真实端以微信后台指引配置 + 上述 API 顺序为准。进入页只读取状态、不做任何打断；「进入不打断、登录时确认、同意后自动续接、拒绝不重复弹」的顺序不得颠倒。' }
        ] },
        { h: '登录方式与主体认证状态（C09）', b: [
          { t: 'p', x: '当前企业主体<b>尚未完成微信认证</b>。<b>手机号快速验证组件（getPhoneNumber）仅对已认证的非个人主体开放</b>，未认证期间调用会直接失败，属提审高风险点。因此本版登录主链路改为<b>微信授权登录</b>；手机号一键登录<b>入口保留但降级标注「待认证后启用」</b>，点击只提示、不发起授权、不阻断微信登录。' },
          { t: 'table', head: [{ x: '登录方式' }, { x: '当前状态' }, { x: '按钮与副文案' }, { x: '点击行为' }], rows: [
            ['微信一键登录', '<b>主链路 · 可用</b>', '「微信一键登录」+「静默获取 openid 即注册 · 不索取昵称头像」', '校验协议勾选 → 未同意隐私指引时先弹隐私确认（同意后自动续接）→ 静默 openid 登录成功，不弹头像昵称授权'],
            ['手机号一键登录', '<b>待认证后启用</b>', '「手机号一键登录」+「待认证后启用 · 手机号快速验证组件仅对已认证非个人主体开放」，按钮降透明度', '校验协议勾选 → 提示原因并引导用微信登录，<b>不弹授权层、不写登录态</b>（启用后：隐私确认 → 手机号授权层）']
          ] },
          { t: 'note', x: '代码开关：<code>login.html</code> 的 <code>phoneVerifyEnabled()</code> 读取本地演示开关 <code>mix_demo_phone_verify</code>（默认 <code>false</code>，即未认证）。生产包删除该演示开关，改为认证通过后固定可用或由服务端下发认证状态。' },
          { t: 'p', x: '<b>已认证演示场景（可切换，默认仍是未认证）</b>：框外演示注记面板「手机号快速验证组件」选「已认证」→ 页面重载，<b>手机号一键登录按钮排到微信登录之前</b>、副文案改为「首选 · 已认证可手机号一键登录」，微信副文案退为「备用 · 也可使用微信授权登录」→ 勾选协议 → 点手机号一键登录 → 隐私确认（未同意时）→ 模拟微信原生授权手机号弹层（允许 / 拒绝）→ 允许后 loading → <b>登录成功并落到项目主页</b>；拒绝则停留本页并提示可改用微信登录。切回「未认证」自动恢复微信在前、手机号降透明度的原顺序。' },
          { t: 'p', x: '<b>认证通过后如何切回（上线操作顺序）</b>：' },
          { t: 'ol', items: [
            '完成企业主体微信认证（小程序后台「设置 → 基本设置 → 主体信息 → 微信认证」），认证主体需与 ICP 备案、隐私政策中的运营主体一致。',
            '认证通过后确认「手机号快速验证组件」已开通（该组件按次计费，需先开通 / 充值）。',
            '将 <code>phoneVerifyEnabled()</code> 固定为 <code>true</code>（或改为读取服务端认证状态），恢复「手机号一键登录」为第一按钮、「微信一键登录」为第二按钮，并删除「待认证后启用」副文案与降透明度样式。',
            '确认小程序后台《用户隐私保护指引》已声明手机号（getPhoneNumber）的收集目的与场景，避免接口被禁用（errno 112）。',
            '真机回归：同意隐私指引 → 勾选协议 → 手机号一键登录成功进入项目主页；拒绝授权后仍可改用微信登录。',
            '回归退出登录、清除缓存后首次进入、举报提交三条路径，确认开关切换未造成空白页或卡死。'
          ] },
          { t: 'note', x: '认证未完成期间<b>不要</b>把手机号按钮做成隐藏或点击无反应：入口隐藏会让评审无法判断产品完整性，点击无反应会被判为功能不可用；统一按「可点击 + 明确说明原因 + 给出替代方式」处理。', cls: 'warn' }
        ] },
        { h: '多微信号与账号唯一标识（补充）', b: [
          { t: 'p', x: '<b>判断：是真缺口。</b>账号不能以手机号作为唯一标识——同一人可能有多个微信号，不同微信也可能先后绑定同一手机号。若以手机号为账号主键，会出现「同号不同人共用一个账号」与「换微信后项目身份丢失」两类问题，直接影响账号识别、项目成员身份、注销与移交。' },
          { t: 'table', head: [{ x: '项' }, { x: '口径' }], rows: [
            ['账号唯一标识', '<b>微信 openid（同主体多端用 unionid）</b>；一个微信号在同一小程序内恒定对应一个账号'],
            ['手机号定位', '<b>绑定与联系信息</b>，不是账号主键；一个手机号同时只能绑定一个账号，可解绑 / 转移'],
            ['实名资料', '姓名、身份证号属于账号（人）维度，随账号走，不随手机号转移'],
            ['项目成员身份', '绑定在<b>账号</b>上（memberIds 记 userId）；换绑手机号或换微信登录都不会自动继承原账号的项目身份'],
            ['注销', '按账号注销，仅注销当前微信账号；同一自然人的其他微信账号不受影响，其项目数据按项目归属处理'],
            ['项目移交', '沿用项目内「移交 / 权限调整」，与手机号无关；换微信后需由原账号移交或重新受邀加入']
          ] },
          { t: 'p', x: '<b>冲突处理（同一手机号再次用另一个微信登录）</b>：' },
          { t: 'ol', items: [
            '登录成功后若手机号已绑定其他账号，<b>不直接合并、不覆盖</b>，先弹出「该手机号已绑定其他微信账号」说明。',
            '选项①「继续登录（不绑定手机号）」：当前微信作为独立账号使用，手机号仍归原账号，后续可在个人信息页再绑定其他手机号。',
            '选项②「验证手机号并转移到当前微信」：验证通过后手机号绑定到当前微信，原账号自动解绑；<b>原账号的项目成员身份与实名资料仍留在原账号</b>，不随手机号转移。',
            '选项③「取消」：停留登录页，不做任何绑定变更。',
            '所有绑定 / 解绑 / 转移都写操作日志（账号、手机号后四位、时间、方式），并在「我的 · 个人信息」可查看当前绑定状态。'
          ] },
          { t: 'note', x: '原型演示：框外演示注记面板「手机号已绑定其他微信」切到「命中冲突」后，完成微信授权即弹出冲突弹层，三个选项均可走通；默认「常规」不弹。<b>生产包删除该演示开关</b>，冲突判定由服务端按 openid + 手机号绑定表返回。' },
          { t: 'note', x: '真实端要求：<code>openid</code> / <code>unionid</code> 落库为账号主键；手机号绑定表建唯一索引（手机号唯一、openid 唯一）；换绑需短信或手机号快速验证二次校验；解绑后原账号不得再以该手机号作为登录 / 联系依据。', cls: 'warn' }
        ] },
        { h: '提审前待补清单（C08）', b: [
          { t: 'p', x: '以下信息与演示设施<b>目前尚未提供或尚未清理</b>，统一标注「待补」，<b>本原型不编造</b>主体名称、邮箱、电话。提审前须逐项补齐并回归。' },
          { t: 'table', head: [{ x: '类别' }, { x: '待补项' }, { x: '位置 / 处理方式' }, { x: '状态' }], rows: [
            ['主体信息', '真实运营主体全称（与小程序认证主体、ICP 备案一致）', '<code>agreement.html</code> 协议抬头与「联系我们」、隐私政策运营方条款', '待补'],
            ['联系方式', '客服邮箱（建议企业域名邮箱）', '<code>agreement.html</code>「联系我们」、「我的 → 帮助与反馈」', '待补'],
            ['联系方式', '客服电话与服务时间（与客服实际排班一致）', '<code>agreement.html</code>「联系我们」、我的页客服说明', '待补'],
            ['生产包清理', '移除 <code>?logged=1</code> 等演示登录参数、身份切换 / 重置数据等演示工具', '全部页面 + 手机框外演示控件', '待办'],
            ['生产包清理', '移除 <code>wx-invite-chat.html</code>、<code>wx-invite-poster.html</code>、模拟微信页等演示入口与页面', '原型导航 / 手机框外控件', '待办'],
            ['生产包清理', '移除手机框外「演示注记」条及界面内所有演示性注记', '全部页面', '待办'],
            ['全局检索', '全文搜索「演示 / 原型 / 模拟 / 示例 / 占位」并逐条确认为真实端文案', '整包源码', '待办'],
            ['全局检索', '全文搜索 <code>example.com</code>、<code>400-800-0000</code>、<code>待补</code>，确认已替换为真实值', '整包源码', '待办'],
            ['合规配置', '《用户隐私保护指引》已配置并通过审核，接口清单与实际调用一致', '小程序管理后台', '待办'],
            ['合规配置', '服务类目、ICP 备案、认证主体三者一致，类目与实际功能匹配', '小程序管理后台', '待办'],
            ['提审材料', '测试账号与测试路径说明（登录方式、项目进入路径、举报入口）', '提审备注', '待办']
          ] },
          { t: 'note', x: '清单中的「待补」项由业务方提供真实值后统一替换；拿到真实值前<b>保持「待补」字样可见</b>，不得用示例主体、示例邮箱、示例电话顶替，避免评审误判为虚假信息。', cls: 'danger' }
        ] },
        { h: '状态定义与路径', b: [
          { t: 'states', steps: [
            { k: '未登录', d: '默认态；守卫页面访问被重定向至本页', cls: 'gray', arrow: '勾选协议并完成任一模拟授权 ↓' },
            { k: '已登录', d: '演示标记写入浏览器本地存储；此后受守卫页面直通', cls: 'green' }
          ] },
          { t: 'note', x: '退出登录：「我的」页退出后写入显式退出标记，不再自动兜底演示登录；清除标记后访问守卫页会自动演示登录（默认陈庄）。' }
        ] },
        { h: '边界与异常', b: [
          { t: 'list', items: [
            '授权弹层中取消 → 关闭弹层停留本页，无副作用。',
            '已登录状态直接访问本页 → 页面加载时检测登录态，自动跳转项目主页，避免重复登录。',
            'loading 期间重复点击 → 弹层遮挡拦截，不可重复触发。',
            '协议链接在未登录状态可直接查看（协议页不参与登录守卫）；从协议页返回后勾选状态复位，需重新勾选。'
          ] }
        ] },
        { h: '验收标准（原型口径）', b: [
          { t: 'list', items: [
            '未勾选协议点击登录必须被拦截（勾选框标红 + 整行抖动 + 提示文案），且不发起授权链路。',
            '首次进入本页勾选框为未勾选（不得默认勾选），刷新或从协议页返回后仍为未勾选。',
            '《用户协议》《隐私政策》均可点击进入全文页，未登录可查看，协议页内两Tab可切换。',
            '两条登录链路均可到达项目主页，登录态可被后续页面识别。',
            '协议勾选框状态在页面内即时切换（✓ / 空）；点击文案区同样可切换，点击协议链接不改变勾选状态。'
          ] }
        ] }
      ]
    },

    'agreement.html': {
      title: '用户协议 / 隐私政策（协议全文页）需求描述',
      sections: [
        { h: '功能定位', b: [
          { t: 'p', x: '登录页协议名称对应的<b>协议全文页</b>，承载《用户协议》与《隐私政策》两份文本，供用户在勾选同意前完整阅读。' },
          { t: 'list', items: [
            '<b>入口</b>：登录页「我已阅读并同意《用户协议》/《隐私政策》」中的两处链接；右侧原型导航「协议与隐私」两条演示入口。',
            '<b>出口</b>：导航栏返回（‹）与页底「我已阅读，返回登录」→ 回到登录页（勾选状态不保留，需用户重新主动勾选）。',
            '<b>与登录的关系</b>：<b>不参与登录守卫</b>——未登录用户可直接查看全文，符合「同意前先可阅读」的审核要求。'
          ] }
        ] },
        { h: '页面结构', b: [
          { t: 'list', items: [
            '<b>文档切换Tab</b>：顶部《用户协议》/《隐私政策》两个Tab，点击切换文本，当前项高亮；页内切换不新增浏览器历史记录。',
            '<b>文档抬头</b>：文档全名（家装服务平台用户协议 / 家装服务平台隐私政策）+ 版本号 + 生效日期。',
            '<b>正文区</b>：引导段（首屏提示：请主动勾选同意后使用 / 依据的法律法规）+ 分章条款（章节标题带左侧色条）+ 条目列表 / 个人信息收集清单条目卡 / 提示条。',
            '<b>联系我们</b>：运营主体、客服邮箱、客服电话与工作时间、答复时限；底部按钮随来源变化（登录前进入为「我已阅读，返回登录」，登录后进入为「返回」）。',
            '<b>正文写法（简短说明型）</b>：每份协议<b>6 章</b>，每章 2–4 条短句，单屏至一屏半可读完；参考竞品「住得顺」的简短写法，但平台自身的<b>业务范围、实际收集的信息与用途、共享范围、用户权利、联系方式</b>逐项保留，不做降低信息量的删减，也不做发挥性描述。'
          ] }
        ] },
        { h: '交互逻辑', b: [
          { t: 'ol', items: [
            '从登录页点击协议名进入 → 按 <code>?type=user|privacy</code> 直接定位对应文档，Tab 高亮同步；登录页进入时带 <code>from=login.html</code>。',
            '切换 Tab → 重渲染正文并回到顶部；标题（含微信导航栏标题）同步改为「用户协议 / 隐私政策」。',
            '<b>返回来源可辨</b>：顶部返回箭头与页底按钮共用同一来源页（<code>from</code> 参数，缺省回登录页），登录后从「我的 → 帮助与反馈」进入时回「我的」，不再写死回登录页。',
            '阅读完毕 → 点击返回（导航栏 ‹ 或页底按钮）回到来源页；回登录页时勾选框仍为未勾选，需用户主动勾选后才可登录。',
            '协议页不做「同意」按钮：同意的唯一入口在登录页勾选框，避免出现与勾选重复的同意路径。'
          ] },
          { t: 'flow', steps: [
            { k: '登录页', d: '点击协议名' },
            { k: '协议全文页', d: '默认对应文档' },
            { k: '可切换另一份', d: '顶部分段Tab' },
            { k: '返回登录', d: '勾选状态复位' },
            { k: '主动勾选', d: '同意唯一入口' }
          ] }
        ] },
        { h: '文档结构（《用户协议》）', b: [
          { t: 'table', head: [{ x: '章节' }, { x: '要点' }], rows: [
            ['一、平台提供的服务', '家装施工协作工具：项目 / 阶段 → 施工项 → 工序协作、成员邀请、工序通知、施工留痕与评价；平台不参与线下交易、承揽与结算，不对质量工期价款作保证；模板为参考流程'],
            ['二、账号与实名资料', '微信一键登录静默获取 openid 即注册（不索取头像昵称）/ 手机号一键登录（企业主体认证后启用）；账号以微信身份（openid / unionid）区分，手机号仅作绑定与联系信息，一号一绑、可解绑或验证后转移，换绑不继承原账号的项目成员身份；头像选填可后续完善；创建项目、提交记录、确认、评价前需完成实名资料登记（姓名、手机号必填；头像与身份证号选填，完整号需单独同意）；身份证号查看他人默认脱敏，完整号仅本人与平台管理员（争议处理）可点开查看并记日志'],
            ['三、使用规范', '禁止伪造施工记录与验收结论、冒用身份、发布违法违规与骚扰信息、非法收集传播他人信息、技术干扰'],
            ['四、内容与知识产权', '用户内容的合法性与授权展示范围；平台界面 / 标识 / 模板 / 代码权属；项目数据归属创建人与参与成员'],
            ['五、服务变更与责任', '维护升级、不可抗力、第三方服务异常可暂停并尽量提前告知；严重违规可警示 / 限制功能 / 终止；自身操作、设备网络、第三方原因免责（法定情形除外）'],
            ['六、协议更新、法律适用与联系', '更新公示，重大变更需重新勾选同意；适用中华人民共和国法律，争议由运营方所在地法院管辖；客服邮箱 / 电话，3 个工作日内答复']
          ] }
        ] },
        { h: '文档结构（《隐私政策》）', b: [
          { t: 'table', head: [{ x: '章节' }, { x: '要点' }], rows: [
            ['一、收集的信息与用途', '收集清单逐项列明（微信 openid、头像（选填）、手机号（选填绑定）、姓名、身份证号（选填）、项目信息、施工记录与评价、设备与日志），每项标注<b>收集场景 / 是否必填 / 使用目的</b>；声明不收集通讯录、短信、通话记录、位置轨迹，相册相机仅上传时按次调用'],
            ['二、我们如何使用这些信息', '注册登录与账号识别、项目协作与通知（指派 / 确认 / 邀请审批）、实名资料登记与安全风控、争议核实、去标识化统计；超范围使用另行单独同意；手机号 / 相册相机 / 订阅消息仅对应功能调用，可在微信授权管理关闭'],
            ['三、信息的共享范围', '同项目成员可见用户自填的姓名与项目内记录；<b>平台不在成员列表与人员信息卡展示手机号（含脱敏号）</b>，完整手机号仅本人可见，如需联系由平台消息或客服中转；身份证号完整号仅本人可查看、平台管理员争议处理时可核验，其他角色仅见脱敏号；微信（腾讯）为登录与手机号校验的第三方；不出售、不公开披露；转让要求承接方继续履行'],
            ['四、身份证号（敏感个人信息）', '用于平台持有方身份核对与争议处理，不用于项目日常审批；填写/保存完整号前单独同意，默认不勾选、不与登录协议捆绑；完整号仅本人与平台管理员（争议处理）可见，默认脱敏、点开查看并记日志；可暂不提供，由管理员线下核验；不设固定年限，按处理目的最短期限保存，账号注销或项目结束后删除/匿名化'],
            ['五、信息的存储与安全', '境内存储不跨境；不设固定年限，按处理目的最短期限保存，账号注销或项目结束后删除或匿名化；传输加密、权限最小化、操作留痕与安全事件告知'],
            ['六、你的权利', '查阅更正（个人信息页）、撤回同意（微信授权管理 / 解绑，需保留至少一个渠道；身份证号单独同意可客服撤回）、删除、注销账号、投诉；3 个工作日内答复'],
            ['七、未成年人、政策更新与联系', '面向家装从业者与业主，未满 14 周岁需监护人同意；更新公示并标注生效日期，重大变更重新征得同意；客服邮箱与客服电话']
          ] }
        ] },
        { h: '合规要点（微信小程序审核）', b: [
          { t: 'list', items: [
            '<b>主动同意</b>：协议页只提供阅读，不提供「同意」按钮；同意统一在登录页由用户主动勾选，<b>不默认勾选、不记忆上次同意</b>。',
            '<b>可点击查看全文</b>：两份协议名称在登录页均为链接，登录前即可进入本页阅读完整文本。',
            '<b>内容完整</b>：隐私政策逐项说明<b>收集的信息类型、收集场景、是否必填、使用目的</b>，并覆盖共享与转让、存储地点与期限、权限调用、用户权利（含撤回同意与注销）、未成年人保护与<b>联系方式</b>。',
            '<b>与实际业务一致</b>：收集范围与平台实际功能对应（微信 openid 静默登录、头像、手机号、实名资料登记（姓名、手机号；头像与身份证号选填）、项目与施工留痕、评价备注、消息通知），不写入未实现的信息类型；登录不索取头像昵称；资料登记不收集昵称，资料字段与人员字段统一。',
            '<b>敏感信息单独同意</b>：身份证号填写/保存前单独同意，默认不勾选、不与登录协议捆绑；可暂不提供，由管理员线下核验；未同意不得保存完整号。',
            '<b>展示与日志</b>：完整身份证号仅本人可查看、平台管理员争议处理时可核验，项目创建人/审批人/其余角色均无入口；成员列表、人员信息卡、动态、评价、消息不展示手机号（含脱敏）与完整身份证号；<b>接口对无权限者只返回脱敏号</b>，不能只靠前端隐藏。',
            '<b>无替代表述</b>：不使用「登录即代表同意」等以登录行为替代勾选同意的措辞。',
            '<b>版本与时效</b>：每份文档标注版本号与生效日期，更新后在页面内公示。'
          ] },
          { t: 'note', x: '运营主体名称、客服邮箱、客服电话<b>待补（尚未提供，不编造）</b>，由手机框外「演示注记」条说明；正式上线需按实际备案主体、实际收集清单与微信《小程序隐私保护指引》填报内容替换。', cls: 'warn' }
        ] },
        { h: '边界与异常', b: [
          { t: 'list', items: [
            '直接访问 <code>agreement.html</code>（不带 type）→ 默认展示《用户协议》。',
            '<b>?type</b> 传非法值 → 回退为《用户协议》，不出现空白页。',
            '正文较长 → 页内滚动，Tab 吸顶保持可切换；切换文档后滚动位置回到顶部。',
            '未登录可访问：协议页不写登录标记、不触发守卫重定向。',
            '从协议页返回登录页 → 勾选状态不保留（避免以「已看过协议」代替主动同意）。',
            '<b>来源缺省与非法值</b>：<code>from</code> 缺省或非法 → 回登录页（与历史行为一致），不会跳到未知页面。',
          ] }
        ] },
        { h: '验收标准（原型口径）', b: [
          { t: 'list', items: [
            '登录页两处协议链接均可进入本页并定位到对应文档；两Tab可相互切换，标题与地址栏 type 同步。',
            '协议页在不登录状态下可直接打开与正常滚动阅读。',
            '《用户协议》与《隐私政策》正文完整（各 6 章，简短说明型），隐私政策含个人信息收集清单（场景 / 是否必填 / 用途）与联系方式。',
            '返回登录页后勾选框为未勾选，未勾选点击登录仍被拦截。',
            '登录态下从「我的 → 帮助与反馈」可再次查阅两份协议，返回箭头与页底按钮均回「我的」。',
            '页面无「同意」按钮，同意入口唯一。'
          ] }
        ] }
      ]
    },

    'my.html': {
      title: '「我的」页需求描述',
      sections: [
        { h: '功能定位', b: [
          { t: 'p', x: '底部 Tab「我的」对应的<b>个人中心聚合页</b>：展示当前登录用户信息摘要，提供个人资料、消息、邀请、评价、退出登录等入口。' },
          { t: 'list', items: [
            '<b>入口</b>：底部 Tab「我的」。',
            '<b>出口</b>：个人信息（profile）、消息（message-list）、评价（evaluation）、退出登录（回 login）；<b>「邀请」为就地弹层</b>，不再跳转独立邀请页（详见「邀请方式弹层」章节）。'
          ] }
        ] },
        { h: '页面结构', b: [
          { t: 'list', items: [
            '<b>用户卡</b>：头像（姓名首字）、姓名、资料登记状态标识（资料待登记 / 资料已登记）；<b>整卡可点击跳转个人信息页</b>——资料待登记时的统一登记入口。',
            '<b>功能列表</b>：消息中心（含未读数角标）、<b>邀请</b>（点击直接弹出邀请方式弹层）；<b>帮助与反馈</b>分组为<b>在线客服</b>（页面内一级入口，点击直达客服会话）、<b>投诉举报</b>（跳转 report.html）、<b>《用户协议》《隐私政策》</b>两项协议入口。',
            '<b>演示工具</b>：<b>手机框外</b>独立控件（原「切换演示身份」「重置演示数据」两个菜单项已移出手机界面），含种子身份切换（陈庄 / 李四 / 王强 / 赵六）与演示数据重置。',
            '<b>退出登录</b>：底部危险操作项。'
          ] }
        ] },
        { h: '交互逻辑', b: [
          { t: 'ol', items: [
            '页面加载读取当前登录用户，渲染用户卡与未读消息角标。',
            '点击各列表项跳转对应页面（统一走 Mix.go 保留登录态）；<b>点击「邀请」→ 直接弹出邀请方式弹层</b>（二维码邀请 / 微信好友邀请），邀请动作就地完成。',
            '<b>点击「在线客服」→ 直接打开客服会话</b>（不经弹层中转）：真实端为微信原生客服会话（<code>button open-type="contact"</code>），原型以会话界面模拟（欢迎语 + 输入 + 发送）；<b>点击「投诉举报」→ 跳转 report.html</b>（提交工单 / 查看我的举报）；<b>《用户协议》《隐私政策》</b>为同级页面入口，跳 agreement.html 并带 <code>from=my.html</code> 以便返回本页。原「服务与支持」二级弹层与客服电话均已下线，不再提供客服邮箱。',
            '<b>退出登录</b>：写入显式退出标记（区别于未登录），跳转 login.html；此后访问守卫页不自动兜底登录。',
            '身份切换后页面数据（消息角标、评价入口可见性等）随当前身份变化。'
          ] }
        ] },
        { h: '字段规格与校验规则', b: [
          { t: 'table', head: [{ x: '展示字段' }, { x: '来源' }, { x: '空值兜底' }], rows: [
            ['姓名 / 头像字', '当前用户资料', '未登录时由守卫兜底演示登录，不出现空态'],
            ['资料登记状态', '姓名 + 手机号是否齐全（身份证号选填）', '缺姓名或手机号显示「资料待登记」；身份证号未填不影响'],
            ['消息未读数', '当前用户相关未读消息条数', '0 条不显示角标']
          ] }
        ] },
        { h: '权限与视角', b: [
          { t: 'table', head: [{ x: '身份' }, { x: '差异' }], rows: [
            ['任意登录用户', '均可访问；消息、评价等入口按当前用户数据渲染'],
            ['演示工具（框外）', '切换种子身份后重进本页生效，用于核对不同用户视角；重置演示数据恢复初始任务、成员与邀请数据']
          ] }
        ] },
        { h: '邀请方式弹层（小程序层级）', b: [
          { t: 'p', x: '<b>「我的 → 邀请」点击后直接弹层，邀请动作就地完成</b>，不再跳转独立邀请页（原有 invite.html 已下线）。弹层由 <code>js/invite-way.js</code> 统一承载，与项目层级共用同一套实现。' },
          { t: 'list', items: [
            '<b>弹层结构</b>：标题「邀请方式」+ 层级说明 + 方式列表 + 取消。',
            '<b>方式列表</b>：微信好友邀请 / 二维码邀请；<b>项目层级另有「小程序内人员邀请」</b>。',
            '<b>微信好友邀请</b>→ 打开分享卡片预览弹层（卡片预览 + 主要目的 + 分享链路）；<b>二维码邀请</b>→ 生成小程序码实例并展示<b>海报预览</b>，可保存海报 / 转发海报，扫码后走邀请落地页。',
            '<b>层级说明</b>：小程序层级为「对方登录即完成注册并加入，无需任何人审批；若要把对方加入具体项目，请到项目详情 → 邀请成员加入」。'
          ] },
          { t: 'link', doc: 'invite-accept.html', x: '查看「邀请落地页与邀请渠道规则」完整描述（分享 / 扫码链路 · 数据形态 · 边界异常）' }
        ] },
        { h: '帮助与反馈（含投诉举报 / 在线客服开通前提）', b: [
          { t: 'p', x: '「我的」页<b>帮助与反馈</b>分组内为<b>在线客服</b>（一级入口）、<b>投诉举报</b>（一级入口，跳转 report.html）与<b>《用户协议》《隐私政策》</b>；在线客服采用微信<b>小程序客服消息</b>的原生入口，不新建 IM 会话体系。已有在线客服后客服电话下线（协议页「联系我们」仍保留电话作为合规联系方式）。' },
          { t: 'table', head: [{ x: '方案' }, { x: '开通前提（官方口径）' }, { x: '费用' }, { x: '适用结论' }], rows: [
            ['<b>小程序客服</b><br><code>button open-type="contact"</code>', '仅需小程序管理员在小程序后台绑定「客服人员」（最多 100 个微信号）；官方文档未要求企业微信、未要求主体认证', '无单独费用', '<b>本项目采用</b>：门槛最低，个人 / 企业主体均可用'],
            ['<b>微信客服</b><br><code>wx.openCustomerServiceChat</code>', '功能向<b>非个人</b>主体小程序开放；需企业微信启用微信客服并<b>完成企业微信认证</b>，再在小程序后台「功能-客服-微信客服」绑定<b>同主体</b>企业 ID', '功能不单独收费，但企业微信认证需审核服务费 300 元/次（另按成员规模收费）；未认证不可接待', '需要多坐席 / 企业微信统一工作台时再升级']
          ] },
          { t: 'list', items: [
            '<b>回复方式</b>：网页端小程序客服（mpkf.weixin.qq.com）或移动端「客服小助手」小程序；若在「设置-开发设置-消息推送」配置了服务器地址，用户消息会转发至开发者服务器，需自行实现回复接口。',
            '<b>下发限制</b>：用户发消息后 48 小时内可下发 5 条、用户进入会话后 1 分钟内可下发 2 条（不累加）。',
            '<b>原型口径</b>：在线客服会话为<b>会话界面模拟</b>（欢迎语 + 输入 + 发送），<b>该自建聊天界面仅演示、不上线</b>；真实端只使用微信原生客服会话（<code>button open-type="contact"</code>），由微信客户端打开会话、客服在后台客服工具中回复；模拟差异由手机框外注记条说明。'
          ] }
        ] },
        { h: '边界与异常', b: [
          { t: 'list', items: [
            '未登录直接访问 → 登录守卫重定向至 login.html。',
            '消息角标点击直达消息页并定位未读上下文。',
            '退出登录后回退键不应再进入本页（历史栈由守卫兜底）。',
            '邀请方式弹层可随时取消，无副作用；二维码海报弹层打开即生成二维码实例，关闭不撤销已生成的码。',
            '在线客服：依赖小程序后台「客服」中已绑定的客服人员，未绑定时用户仍可进入会话但无人接待（消息堆在客服工具「待接入」）；客服会话关闭后消息留存在微信「小程序客服消息」盒子；界面内不出现「演示」字样，模拟点由手机框外注记条说明。'
          ] }
        ] }
      ]
    },

    'report.html': {
      title: '投诉举报页需求描述（C06 P0）',
      sections: [
        { h: '功能定位', b: [
          { t: 'p', x: '承载<b>投诉举报机制</b>与<b>我的举报</b>状态查询，是《运营规范》2.3.10「侵权投诉机制」与 2.3.12「咨询投诉渠道」在小程序内的落地入口。P0 只做全局入口与结构化工单，不做项目动态 / 评价等分散 UGC 举报按钮（P1 后置）。' },
          { t: 'list', items: [
            '<b>入口</b>：「我的 → 帮助与反馈 → 投诉举报」；<b>出口</b>：内容规范 / 社区公约、返回我的。',
            '<b>不在本期范围</b>：项目动态、评价、成员资料、施工图片的分散举报按钮；这些场景先走本页统一入口，P1 再补。'
          ] }
        ] },
        { h: '页面结构', b: [
          { t: 'list', items: [
            '<b>头部</b>：标题、用途说明、「查看内容规范 / 社区公约」链接。',
            '<b>举报表单</b>：举报类型（色情低俗 / 辱骂攻击 / 侵权 / 虚假信息 / 广告骚扰 / 其他）、举报对象、问题描述（500 字）三项必填，可选截图（最多 3 张，原型只记录文件名）；真实性声明改为按钮下方静态提示，不再作为独立勾选项。',
            '<b>对象口径</b>：对象为文本框，占位提示要求写清「哪个项目 + 什么内容 + 涉及哪位成员」（示例：阳光花园项目 · 张三的施工记录图片），保证运营可唯一定位；不新增下拉或新页面。',
            '<b>侵权取证提示</b>：选择「侵权」类型时，描述上方展示提示「请说明侵权内容与权属情况（原创 / 授权情况），可上传截图作为证据」；切换其他类型自动隐藏。',
            '<b>我的举报</b>：按当前用户过滤，倒序展示工单号、类型、时间、对象、描述、状态、处理时限；<b>已处理</b>展示「处理结果」，并在底部提供「对结果有异议，可联系在线客服」；<b>未处理</b>展示一句「处理中：平台管理员正在核实，请留意状态更新（暂定 3 个工作日内，具体以工单回复为准）」。',
            '<b>状态</b>：待处理 / 处理中 / 已处理；新提交默认待处理。'
          ] },
          { t: 'note', x: '<b>能否只留一个描述框？不能。</b>只填描述时运营无法稳定定位被举报内容（哪个项目 / 哪个成员 / 哪条内容），也无法按类型分流与匹配处理路径，回复时缺少可核对的锚点，2.3.10 要求的「可定位侵权内容 + 反馈处理结果」不成立。<b>最小必填 = 类型 + 对象 + 描述</b>：类型用于分流与时限匹配；对象用于定位被举报内容或账号；描述用于事实与诉求，是处理与回复依据。截图选填作为证据，不强制。' }
        ] },
        { h: '交互与校验', b: [
          { t: 'ol', items: [
            '类型、对象、描述任一缺失 → 页面内错误提示，不提交（真实性要求以按钮下方静态提示告知，不设勾选项）。',
            '描述或对象命中演示占位词（违禁词示例 / 辱骂示例 / 诈骗示例）→ 拦截并提示修改；真实端由后端接 <code>security.msgSecCheck</code>、图片接 <code>security.mediaCheckAsync</code> 做敏感词过滤，命中违规即拦截、不生成工单；原型不演示该交互。',
            '提交成功 → 生成 <code>JB + YYYYMMDD + 3 位序号</code> 工单号，写入本地 reports，重置表单并刷新我的举报。',
            '处理时限文案为「<b>暂定 3 个工作日</b>」；该时限为<b>暂定值</b>，运营确认后可调整，调整后需同步到本页提示、内容规范与后台工单规则；内容规范与工单均注明「具体以工单回复为准」。',
            '选择「侵权」→ 显示取证提示；切换其他类型 → 隐藏。已处理工单展示处理结果与异议入口（跳「我的」在线客服）；未处理 / 处理中展示处理中说明，不重复提示。',
            '截图仅记录文件名用于原型演示；真实端上传对象存储后保存 URL，并纳入隐私政策「投诉举报证据」说明。'
          ] },
          { t: 'table', head: [{ x: '字段 / 控件' }, { x: '规则' }, { x: '失败提示' }], rows: [
            ['举报类型', '单选，必填', '请选择举报类型'],
            ['举报对象', '必填，≤60 字；需写清项目 + 内容 + 成员', '请填写举报对象'],
            ['问题描述', '必填，≤500 字，实时字数', '请填写问题描述'],
            ['截图', '选填，最多 3 张', '最多 3 张']
          ] }
        ] },
        { h: '真实端实现要求（P0）', b: [
          { t: 'list', items: [
            '<b>服务端</b>：新增举报工单表与接口（提交、我的举报、详情、后台处理）；工单号服务端生成，禁止只在前端拼号。',
            '<b>后台</b>：<b>处理人为平台管理员</b>；运营管理端提供列表、筛选、指派、状态流转、处理结果与操作日志；处理动作可联动隐藏 / 删除内容、警告、移出项目、限制或封禁账号。',
            '<b>内容安全</b>：文本 <code>security.msgSecCheck</code>；图片 <code>security.mediaCheckAsync</code>；后端敏感词过滤，命中违规直接拦截提交，不生成工单；保留 trace_id；管理员定期巡查自查自清。',
            '<b>合规</b>：保留投诉记录与处理证据；公示内容规范与处理时限；微信「右上角 ··· → 反馈与投诉」只能作为补充渠道，不能替代 2.3.10 的自建机制。',
            '<b>隐私</b>：举报截图可能含个人信息，隐私政策需补收集目的、范围、保存期限与查阅/删除路径。'
          ] },
          { t: 'note', x: '原型不接真实内容安全接口，关键词仅为占位演示；内容安全过滤由后端敏感词接口实现、命中即拦截，原型不演示该交互；真实端以服务端鉴权 + 工单表 + 内容安全接口为准。' }
        ] },
        { h: '边界与异常', b: [
          { t: 'list', items: [
            '无举报记录 → 空态「暂无举报记录」。',
            '重复点击提交 → 按钮置灰或服务端幂等，避免重复工单。',
            '恶意举报 → 静态真实性提示 + 后台标记；情节严重的限制举报或账号能力。',
            '关键词误判 → 真实端提供申诉入口，不直接永久封禁。'
          ] }
        ] }
      ]
    },

    'content-rules.html': {
      title: '内容规范 / 社区公约需求描述（C06 P0）',
      sections: [
        { h: '功能定位', b: [
          { t: 'p', x: '投诉举报配套的<b>内容规范 / 社区公约</b>，用于公示禁止内容、处理方式、举报时限与责任提醒，满足 2.3.12「咨询投诉渠道」与 3.2.11「过滤不当内容」的公示与规则要求。' }
        ] },
        { h: '页面结构', b: [
          { t: 'list', items: [
            '<b>适用范围</b>：项目名称、地址、成员资料、项目动态、施工记录、评价、图片与视频。',
            '<b>禁止内容</b>：违法违规、色情低俗、暴力血腥、辱骂歧视、侵权、虚假诈骗、广告骚扰、泄露个人信息、危害未成年人。',
            '<b>处理方式</b>：发布前由后端做文本 / 图片视频敏感词过滤（命中即拦截、不发布）；隐藏 / 删除 / 下架；提醒 / 警告 / 限制发布 / 移出项目 / 暂停或封禁账号；管理员定期巡查自查自清；涉嫌违法保留证据并报告。',
            '<b>举报与时限</b>：从「我的 → 帮助与反馈 → 投诉举报」提交，<b>由平台管理员处理，暂定 3 个工作日</b>内完成（时限为暂定、可调整）；复杂案件在工单说明。',
            '<b>责任提醒</b>：如实举报，恶意举报承担责任；本规范不替代法律法规。'
          ] }
        ] },
        { h: '边界与维护', b: [
          { t: 'list', items: [
            '规则更新 → 同步举报页与隐私政策，保留版本号 / 生效日期。',
            '与法律法规冲突 → 以法律法规为准。',
            'P1 增加分散举报入口时，本页作为各入口的统一规则链接。'
          ] }
        ] }
      ]
    },

    'profile.html': {
      title: '个人信息页需求描述',
      sections: [
        { h: '功能定位', b: [
          { t: 'p', x: '查看与编辑<b>当前用户的实名资料</b>。姓名、手机号为实名资料登记必填字段，两项齐全即「资料已登记」，可正常通过资料补全门；身份证号为<b>选填</b>，完整号不作为加入项目或执行工序的硬门槛。完整号需单独同意后才保存，未同意可暂不提供，由管理员线下核验。' }
        ] },
        { h: '页面结构', b: [
          { t: 'list', items: [
            '<b>资料卡</b>：头像、姓名（居中展示，不放平台角色与资料登记状态行——平台角色由「角色与账号」卡片表达）。',
            '<b>信息行</b>：姓名*、头像（选填）、手机号*、身份证号（选填，可点击编辑）、<b>个人介绍</b>（选填）、平台角色（只读）、账号绑定（点击打开绑定弹层，行内实时显示绑定摘要「微信已绑定/未绑定 · 手机号已绑定/未绑定」）、<b>注销账号</b>（红字危险项，打开注销弹层）。页面无底部「完成」按钮——返回由导航栏返回键承担，按钮无独立操作价值。',
            '<b>编辑弹层</b>：单字段输入 + 提示行 + 确认按钮。'
          ] }
        ] },
        { h: '字段规格与校验规则', b: [
          { t: 'table', head: [{ x: '字段' }, { x: '必填' }, { x: '类型 / 格式' }, { x: '校验规则' }], rows: [
            ['姓名', '<b style="color:var(--danger)">是</b>', '文本 <b>2–20 字</b>；中文 / 英文 / 空格 / 间隔号', '实时显示已输入字数 / 20；空或格式不符 → 弹层内红字提示并聚焦'],
            ['手机号', '<b style="color:var(--danger)">是</b>', '<b>11 位</b>数字，以 1 开头', '实时显示已输入字数 / 11；不符提示「请输入 11 位手机号（以 1 开头）」'],
            ['身份证号', '否', '<b>18 位</b>，前 17 位数字 + 校验位', '选填；填写时实时显示已输入字数 / 18；不符提示 18 位身份证号；未填写不阻断保存/入项/执行'],
            ['个人介绍', '否', '文本 <b>0–100 字</b>', '实时显示已输入字数 / 100；超出上限截断；可为空；用户本人自填，同项目成员可见']
          ] },
          { t: 'note', x: '五个字段共用同一编辑弹层，打开时按字段切换规则（字数上限 / 格式校验 / 提示文案同步切换）；键盘收起即校验，保存前统一校验。姓名、手机号必填；头像、身份证号选填，完整号需<b>单独同意</b>（弹层内独立勾选框，默认不勾选、不与登录协议捆绑）；未勾选保存时弹出「同意并保存 / 暂不保存」。本页为本人资料，<b>本人可见完整手机号与身份证号</b>；项目内成员列表与人员信息卡<b>不展示手机号（含脱敏）</b>；他人身份证号默认脱敏，仅平台管理员在争议处理时可点「查看完整身份证号」展开，且目标用户已单独同意，展开记查看日志。身份证号填写后不支持在产品内删除（如需撤回同意可联系客服，撤回后完整号不再向管理员展示）；无历史用户补同意流程——身份证号仅在填写时单独同意。' }
        ] },
        { h: '交互逻辑', b: [
          { t: 'ol', items: [
            '点击可编辑信息行 → 打开编辑弹层，预填当前值，展示该字段校验提示。',
            '确认保存 → 前端校验通过后保存用户资料并刷新页面；校验失败 → 弹层内红字提示，不关闭弹层。',
            '只读行（平台角色）无点击态；登录方式不单独展示（登录渠道单一且无操作价值，登录渠道状态由「账号绑定」表达）。'
          ] },
          { t: 'flow', steps: [
            { k: '点击信息行', d: '打开编辑弹层' },
            { k: '输入并确认', d: '前端格式校验' },
            { k: '校验通过', d: '保存并刷新' },
            { k: '校验失败', d: '弹层内提示不关闭' }
          ] }
        ] },
        { h: '账号绑定', b: [
          { t: 'p', x: '绑定关系决定<b>可用登录渠道</b>：微信是免密登录入口（绑定后下次打开免验证码一键登录），手机号是联系与邀请入口（账号联系、他人通过手机号邀请进项目、短信通知）。两种渠道相互独立，<b>双未绑定状态不可达</b>——微信与手机号均未绑定的账号无法登录，也就无法到达本页；系统在所有解绑入口强制保证至少绑定一个渠道。' },
          { t: 'table', head: [{ x: '渠道' }, { x: '绑定价值' }, { x: '交互' }], rows: [
            ['微信', '免验证码一键登录', '未绑定 → 点「绑定」弹出<b>模拟微信授权弹层</b>，内含<b>可选微信账号列表</b>（头像 + 账号名，点选高亮，默认预选当前用户；演示多账号可选效果，真实端一个微信客户端仅一个微信号，授权确认即绑定）；点「允许」以所选账号完成绑定，点「拒绝」取消不绑定。已绑定 → 点「解绑」弹出<b>二次确认弹层</b>（后果说明 +「仍要解绑 / 取消」），确认后校验手机号已绑定，否则拦截并提示「请先绑定手机号，以保证账号可登录」'],
            ['手机号', '账号联系 / 项目邀请 / 短信通知', '注册即绑定（展示完整号码）；点「更换」→ 打开<b>更换手机号弹层</b>，三步校验流程：① 输入新手机号（11 位以 1 开头、不能与当前相同）→「获取验证码」；② 发送后进入验证码输入步（<b>60 秒倒计时防重发</b>，原型生成的演示验证码由<b>手机框外「演示注记」条</b>告知，界面内不出现验证码与演示字样，真实端以短信下发）；③ 输入验证码 →「确认更换」，错误拦截并提示重新输入，通过即换绑成功，信息行 / 绑定弹层 / 实名资料同步刷新。解绑（演示用）→ 点「解绑」弹出<b>二次确认弹层</b>（后果说明 +「仍要解绑 / 取消」），确认后校验<b>微信已绑定</b>，否则拦截并提示「微信与手机号至少绑定一个，请先绑定微信」；解绑前号码备份（phoneBak），再绑定时优先恢复']
          ] },
          { t: 'list', items: [
            '信息行实时摘要：「微信已绑定 / 未绑定 · 手机号已绑定 / 未绑定」，绑定 / 解绑 / 换绑后即时刷新。',
            '<b>双未绑定不可达（渠道约束）</b>：解绑微信需手机号已绑定，解绑手机号需微信已绑定——微信与手机号<b>不可能同时未绑定</b>（都未绑定无法登录进入本页）。该约束在<b>所有入口强制生效</b>：绑定弹层解绑按钮、框外演示开关、?wx 演示参数三层一致；弹层 / 演示开关的拦截提示「微信与手机号至少绑定一个，请先绑定微信」仅为异常数据兜底，从合法状态出发永不触发。页面加载时对历史残留的双未绑定数据自动归一修复（优先恢复解绑前手机号 phoneBak，否则恢复微信绑定）。',
            '<b>演示开关</b>：位于<b>手机框外</b>（贴手机框右侧，与身份切换控件同款）的绑定演示控件，分「微信绑定演示」与「手机号绑定演示」两组、各含已绑定 / 未绑定两项，点击直接切换并持久化（不走授权 / 确认弹层，便于纯状态演示），<b>同样受渠道保护约束</b>（双未绑定组合会被拦截回退）；不占用手机框内空间，不影响页面演示效果与研发人员参照布局。',
            '<b>弹层遮罩</b>：所有浮窗（编辑 / 账号绑定 / 微信授权 / 更换手机号 / 解绑确认）点击遮罩空白区等同取消，直接关闭当前浮窗；多弹层叠放时仅命中最上层。',
            'URL 参数 ?wx=1 / ?wx=0 可强制设定微信绑定初始状态并持久化，便于演示直达；<b>?wx=0 在手机号未绑定时自动忽略</b>（不制造双未绑定的不可达状态）。'
          ] },
          { t: 'note', x: '绑定状态保存于用户资料（wxBound / wxNick / phoneBak 字段），刷新与跨页保持；初始状态未显式设置时按登录方式推导（微信登录默认已绑定微信，手机号登录默认未绑定）。真实端微信授权对应 wx.login 静默换取 openid + 资料授权，原型以「多账号可选 + 授权确认」弹层模拟；更换手机号真实端为短信验证码校验，原型以演示验证码还原完整流程（验证码值与说明均在手机框外注记条，界面内不出现）；手机号解绑为演示能力（真实端注册即绑定，仅支持换绑）。实名资料内的手机号行与账号绑定共用同一字段，真实端更换手机号统一走验证码校验（原型在绑定入口演示该流程）。' }
        ] },
        { h: '注销账号（合规必需）', b: [
          { t: 'p', x: '<b>必要性</b>：本平台有完整账号体系（手机号 / 微信登录 + 实名资料登记（姓名、手机号；身份证号选填）+ 项目成员身份 + 施工记录），属「有账号」类应用。依据《个人信息保护法》第 47 条<b>删除权</b>，以及四部委《App 违法违规收集使用个人信息行为认定方法》将「<b>未提供删除个人信息功能 / 未提供注销渠道</b>」列为违规认定情形，小程序内必须提供<b>自助注销入口</b>，不能只留一条「发邮件申请」的外部路径。' },
          { t: 'table', head: [{ x: '要素' }, { x: '规则' }], rows: [
            ['<b>管理员限制</b>', '<b>平台上仅剩一个管理员时不可注销</b>（不做管理员自动顺位）：打开弹层即显示「暂不支持注销」提示（说明先由技术人员授予其他成员管理员身份），且隐藏后果清单、勾选与「确认注销」按钮；数据层 <code>closeAccount</code> 同步返回 <code>reason=last-admin</code> 兜底'],
            ['<b>人工注销通道（C13）</b>', '唯一管理员等无法自助注销的场景，弹层内提供「<b>联系在线客服协助注销</b>」按钮 → 跳「我的」并自动打开在线客服会话（<code>my.html?cs=1</code>）。<b>客服 SOP</b>：① 核对身份（姓名 + 手机号后四位 + 可核对的项目 / 设备信息）；② 记录工单并在后台办理注销与数据处置；③ <b>3 个工作日内</b>告知处理结果并留操作记录。开发不得实现为“硬阻断且无任何出口”。'],
            ['入口位置', '「我的 → 个人信息 → 角色与账号 → 注销账号」（红字危险项，与账号绑定同组），不放在「在线客服」弹层内'],
            ['交互路径', '① 点击 → 打开注销弹层，顶部显示当前账号与「发起 X 个项目 / 参与 Y 个项目」；② 列明五条后果（资料删除、创建人项目自动移交、其他项目退出、姓名快照脱敏、不可恢复）；③ 必须勾选「我已知晓上述后果」，「确认注销」按钮才解禁（未勾选点击给 toast 拦截）；④ 提交后执行数据处置、清登录态、回登录页；⑤ <b>不设冷静期</b>，确认即生效'],
            ['数据处置', '<b>① 项目</b>：非创建人 → 未完成工序与待评价事项先改派创建人，再退出项目（审批 / 流程权限回收、待处理邀请作废）；数据层对仍有待办的直接移除请求一律拒绝。<b>创建人 → 先确定继任者，再将原创建人待办改派新主并移交创建人权限</b>（继任优先级：perm=all → 审批权 / 流程维护权 → 成员顺序），新创建人补授 perm=all；项目无其他成员时记录 closedOwnerId、清空创建人并冻结（ownerClosed），历史分工保留，冻结期间禁止业务维护。<b>② 姓名快照</b>：消息（标题 / 正文 / 收件人）、项目动态、评价、邀请人与被邀请人、工序执行人 / 确认人 / 确认记录中的本人姓名统一替换为「已注销用户」。<b>③ 用户资料</b>：删除实名资料并匿名化（保留用户 id，历史引用不失效）'],
            ['留存口径', '已发生的施工记录、确认与评价按法定义务留存；仅姓名快照脱敏，时间线与操作结果不变'],
            ['弹层遮罩', '与页内其他浮窗一致，点击遮罩空白区等同取消']
          ] },
          { t: 'note', x: '按产品决策<b>不设冷静期</b>：确认后立即注销，不提供撤销窗口。<b>管理员不自动顺位</b>：唯一管理员不可注销，管理员身份始终由技术人员在数据库中授予（与平台角色体系口径一致）。<b>冻结项目接管</b>：两版项目成员页均提供「管理员接管项目」入口；管理员必须填写原因，可将自己或项目内其他有效成员设为新创建人，无现有成员时管理员可加入并自任。接管后解除冻结、重算权限、改派原创建人待办并通知全员、保留审计原因。真实端需在注销 / 接管前对「创建人移交、待办改派与成员移除」做服务端事务处理，并对消息 / 动态正文做全文脱敏（原型按姓名串替换实现）。' }
        ] },
        { h: '与其他模块的关系', b: [
          { t: 'note', x: '<b>实名资料登记门</b>：创建项目、提交执行记录、确认工序、提交评价等关键动作前统一校验姓名、手机号；缺项时弹出补全弹层，保存后继续原操作。身份证号选填，<b>完整号不作为加入项目或执行工序的硬门槛</b>；未提供时可由管理员线下核验。本页是实名资料的查看与维护入口，两处校验口径完全一致。' }
        ] },
        { h: '边界与异常', b: [
          { t: 'list', items: [
            '手机号 / 身份证号输入过程中仅允许数字（原型从简，靠提交校验兜底）。',
            '编辑弹层取消 → 不落任何变更。',
            '资料未完善（姓名/手机号缺失）不影响浏览类页面，仅拦截提交类动作；身份证号未填不拦截。'
          ] }
        ] }
      ]
    },

    'project-detail.html': {
      title: '项目主页 / 详情需求描述',
      sections: [
        { h: '功能定位', b: [
          { t: 'p', x: '<b>项目的核心聚合页</b>：按 Tab 组织「施工流程 / 动态 / 项目成员」三个板块（<b>无独立审批 Tab</b>，加入审批收在项目成员 Tab 内），是阶段执行、成员管理、加入审批、引用模板等一切项目内操作的枢纽。支持 ?demo=empty 强制空态演示（无项目）。' }
        ] },
        { h: '页面结构', b: [
          { t: 'list', items: [
            '<b>顶部切换条</b>：当前项目名 + 项目状态徽章（进行中 / 已完工）+「切换」入口（展开项目面板）。',
            '<b>Tab：施工流程</b>——阶段卡片列表（阶段 → 施工项 → 工序三层结构，含进度与状态标识）；Tab 行下方为「搜索框 + 筛选」聚合搜索区；阶段卡上含「维护 / 收起」操作与工序行入口；底部操作：增加阶段（有「维护施工流程」权限者）、引用模板 / 引用模板创建；空态时展示「＋增加阶段 / 引用模板创建」双按钮。',
            '<b>Tab：动态</b>——项目动态列表（时间线 + 动态内容），Tab 头显示动态条数（展示规则、生成规则与边界详见下方「项目动态展示规则 / 项目动态生成规则 / 项目动态边界与异常」章节）。',
            '<b>Tab：项目成员</b>——成员行（头像 + 姓名 + 角色 + 管理入口）；Tab 头显示成员总数，有审批权且存在待审批申请（accepted）时叠加红色数字角标，点击角标直接弹出成员管理面板（<b>邀请成员加入 / 审批加入申请 / 邀请记录与审批</b>）；审批申请卡与已处理留痕记录均在本 Tab 内（无独立审批 Tab）。',
            '<b>查看信息弹层</b>：姓名、备注（<b>平台管理员与项目内拥有「用户加入项目审批」权限的成员可见并可编辑</b>）、个人介绍（用户本人自填，管理员只读）、手机号（本人完整展示，他人脱敏）、身份证号（他人默认脱敏）、权限摘要。身份证号完整号码在<b>查看本人</b>、<b>平台管理员</b>、<b>项目内拥有「用户加入项目审批」权限的成员</b>三种情形下展示（不脱敏），打开即完整展示、可「收起」回脱敏态；其余角色查看他人只看到脱敏号码。',
            '<b>无项目空态</b>：?demo=empty 或无项目时展示引导创建页。'
          ] }
        ] },
        { h: '施工流程层级结构与展示字段', b: [
          { t: 'p', x: '施工流程按<b>阶段 → 施工项 → 工序</b>三层结构组织：V1 为逐层嵌套卡片（阶段卡内为施工项，施工项内为工序）；V2 为单层扁平工序清单，每行以面包屑标注「阶段 › 施工项 › 工序」隶属关系。各层字段均由系统自动生成 / 派生，无需手工填写。' },
          { t: 'table', head: [{ x: '层级' }, { x: '展示字段' }, { x: '字段说明' }], rows: [
            ['阶段（第一层）', '阶段名 + 状态点', '阶段名点击进入阶段详情；状态点反映该阶段工序完成度：全部完成为「已完成」，部分完成为「进行中」，其余为默认态'],
            ['', '维护 / 收起 ▾', '有「维护施工流程」权限者显示「维护」进入阶段维护页；「收起 / 展开」仅影响本页渲染、不保存'],
            ['施工项（第二层）', '施工项名 + 状态点', '点击展开 / 收起其下工序行；状态点反映施工项完成状态'],
            ['', '工序进度 n/m', '该施工项下已完成工序数 / 工序总数'],
            ['工序（第三层）', '展示序号', '系统自动生成的展示序号，标识该工序在施工项内的排列位置（从 1 开始），不随搜索 / 筛选结果重编'],
            ['', '工序名称', '点击进入工序详情；搜索命中时关键词高亮；「整体验收」标签标识末道验收工序'],
            ['', '状态点 + 状态文字', '展示工序当前状态：待开始 / 执行中 / 确认中 / 已完成（与工序详情状态名称一致）；已完成工序的状态点显示 ✓']
          ] },
          { t: 'note', x: 'V2 扁平清单在每行额外展示面包屑（阶段 › 施工项）以还原层级归属；已完成工序统一排在末尾，但展示序号仍沿用工序在施工项内的原始序号。' }
        ] },
        { h: '统计数字口径', b: [
          { t: 'p', x: '页面内所有数字角标均<b>实时派生</b>，随工序状态 / 成员 / 动态变化即时更新，口径如下：' },
          { t: 'table', head: [{ x: '位置' }, { x: '数字' }, { x: '统计口径' }], rows: [
            ['施工流程 Tab 标签', '已完成 / 工序总数', '当前项目全部工序中状态为「已完成」的数量 / 工序总数（V2「仅参与施工流程工序项」视角下按可见工序统计）'],
            ['阶段卡第二行', '已完成 / 总数 工序', '该阶段下已完成工序数 / 该阶段工序总数'],
            ['阶段卡第二行', 'N 个施工项', '该阶段下施工项数量'],
            ['施工项头行', '已完成 / 总数 工序', '该施工项下已完成工序数 / 工序总数'],
            ['动态 Tab 标签', '动态条数', '当前项目动态记录条数'],
            ['项目成员 Tab 标签', '成员数', '当前项目成员数量（memberIds）'],
            ['项目成员 Tab 红色角标', '待审批数', '状态为 accepted（对方已同意、待审批）的加入申请数；仅对有审批权的用户（创建人 / 被授予「用户加入项目审批」权限的成员）显示'],
            ['项目切换面板 meta', 'N 人 · 项目状态', '该项目成员数与项目状态（进行中 / 已完工）'],
            ['搜索 / 筛选结果头', '共 N 个工序 / 道工序', '命中当前关键词与状态筛选条件的工序数量；V2 另显示已完成占比百分比进度条']
          ] },
          { t: 'note', x: '折叠 / 收起、搜索 / 筛选均为本页临时渲染状态，不改变上述统计口径；统计数字随本地存储数据实时重算，刷新后保持。' }
        ] },
        { h: '邀请方式弹层（项目层级）', b: [
          { t: 'p', x: '<b>「项目成员 → 邀请成员加入」点击后直接弹层，邀请动作就地完成</b>，不再跳转独立邀请页。弹层由 <code>js/invite-way.js</code> 统一承载（与「我的 → 邀请」共用同一套实现）。' },
          { t: 'list', items: [
            '<b>成员管理面板</b>：三项——邀请成员加入 / 审批加入申请（带待审批角标）/ 邀请记录与审批（跳 project-invite.html）。',
            '<b>弹层结构</b>：标题「邀请方式」+ 层级说明（你发出邀请 → 对方同意 → 项目审批人审批通过才正式加入）+ 方式列表 + 「查看本项目邀请记录与审批」+ 取消。',
            '<b>方式列表</b>：<b>微信好友邀请</b>（打开分享卡片预览弹层 → 转发给好友）、<b>二维码邀请</b>（生成项目专属小程序码实例并展示海报预览，可保存 / 转发海报）、<b>小程序内人员邀请</b>（从平台已有人中选择，去重排除自己 / 已是成员 / 已有待处理邀请的人）。',
            '<b>发起记录</b>：三种方式产生的邀请都写入同一条记录链路；二维码采用「一码多扫、一人一邀请」，可在「邀请记录与审批」页查看各扫码人的进度并审批。'
          ] },
          { t: 'link', doc: 'invite-accept.html', x: '查看「邀请落地页与邀请渠道规则」完整描述（分享 / 扫码链路 · 数据形态 · 边界异常）' }
        ] },
        { h: '项目动态展示规则', b: [
          { t: 'p', x: '项目动态 Tab 是项目内<b>只读的项目级事件流</b>，回答「这个项目最近发生了什么」；数据按时间倒序展示，条数实时派生，<b>不设条数上限、无清理入口</b>，按屏分页上划加载。' },
          { t: 'table', head: [{ x: '来源' }, { x: '构成' }, { x: '是否实时生成' }], rows: [
            ['运行时动态', '工序类操作写入的动态（工序提交确认 / 单条确认通过 / 工序完成），随操作实时增长', '是'],
            ['运行时结构化动态（历史留痕）', '带工序三级定位与执行 / 确认记录快照的动态消息（如种子中的 m-7 提交动态、m-6 驳回动态，携施工项工序清单快照）', '否，历史留痕'],
            ['演示动态', '5 条固定演示条目（工序提交 1 条 / 单条确认 2 条 / 工序完成 2 条），<b>文案与运行时动态同构</b>，<b>仅演示环境存在，生产环境置空</b>', '否，原型内置演示数据']
          ] },
          { t: 'note', x: '<b>取数口径</b>：仅取「属于当前项目」且属于工序类（动态标记 / 工序完成载荷）的记录；<b>无项目归属的平台级消息、审批与权限类消息、阶段新增、模板引用、邀请与加入审批结果一律不进入动态流</b>（新口径下阶段新增 / 模板引用 / 加入审批结果亦不再生成消息）。' },
          { t: 'table', head: [{ x: '展示元素' }, { x: '规则' }], rows: [
            ['头像', '彩色渐变底 + 姓名首字，取操作人信息渲染'],
            ['姓名', '操作人姓名；<b>姓名后不展示任何角色标签</b>（系统无「工种」字段，标签无可靠来源）'],
            ['时间', 'MM-DD HH:mm + 相对日期标签（今天 / 昨天 / MM-DD），相对标签按展示时刻实时推导'],
            ['正文', '动态文本；含关键词时按关键词高亮'],
            ['来源', '有来源字段时追加「来源：xxx」行；无来源则整行不出现（仅演示动态有来源）'],
            ['影像', '有媒体时以九宫格展示缩略图（视频带播放三角标识）；<b>图片点击唤起全屏大图预览、视频点击直接播放</b>'],
            ['施工项区块', '工序类动态追加：浅灰卡片，头部「施工项」徽章 + 施工项名 + 所属阶段名；下方列出该施工项全部工序（名称 + 状态），本工序高亮；本工序下方展示触发该动态的<b>最后一次操作</b>的影像与描述（有确认记录取最后一条确认记录，否则取最后一条执行记录），不展示动作过程']
          ] },
          { t: 'list', items: [
            '<b>排序</b>：按时间倒序，最新在前；演示动态（YYYY-MM-DD HH:mm）与运行时动态（YYYY/M/D HH:mm）<b>统一解析为时间戳比较</b>（不直接比字符串，避免跨格式与「日」未补零导致错序）；<b>同一时间戳并列时运行时动态排在演示动态之前</b>，再按记录 id 稳定排序，保证上划加载分页不重复、不遗漏；角标条数 = 全部动态条数（不随分页变化），实时派生。',
            '<b>分页</b>：首屏渲染 20 条，<b>上划加载更多</b>（触底自动追加，底部同时提供「上划加载更多（剩余 N 条）」按钮兜底）；<b>无条数上限、无清理入口、无按类型筛选</b>。',
            '<b>空态</b>：无任何动态时展示「暂无动态，项目开工后将展示进展」。',
            '<b>交互</b>：动态条目本身不可点击跳转；<b>影像缩略图可点击</b>——图片唤起全屏大图预览、视频直接播放。',
            '<b>可见范围</b>：<b>项目内全员可见全部动态</b>（含他人工序执行 / 确认记录），不按「仅参与施工流程工序项」收敛（V1 / V2 一致）。',
            '<b>与消息中心的关系</b>：工序提交与工序完成类消息同时出现在两处——消息中心按收件人可见性过滤、可跳转、带已读态与批量已读 / 清空；项目动态按项目维度全员可见、不可跳转、无已读态。<b>单条确认通过类动态只进动态流、不进消息中心</b>（避免消息中心刷屏）。'
          ] },
          { t: 'note', x: '验收要点：① 角标数字与动态总条数一致；② 审批与权限类、阶段新增、模板引用、邀请与加入审批结果、无项目归属的平台级消息在动态流中均<b>不出现</b>；③ 首屏 20 条、上划追加后条目数正确且滚动位置不跳动；④ 仅工序类动态出现施工项区块，高亮工序与触发该动态的工序一致。' }
        ] },
        { h: '项目动态生成规则', b: [
          { t: 'p', x: '动态采用<b>白名单</b>口径：仅以下四类工序操作生成动态，其余动作一律不生成（仍进消息中心）。' },
          { t: 'table', head: [{ x: '编号' }, { x: '触发操作' }, { x: '动态文案模板' }, { x: '规则' }], rows: [
            ['D1', '工序提交：执行人点击「提交确认」（工序有确认人）', '「执行人名」提交了工序「X」执行记录，请 A、B 确认', '文案<b>自带操作人姓名与动作</b>（谁做了什么一目了然）；工序进入「确认中」；同时给确认人发送消息提醒；携带工序结构化载荷'],
            ['D2', '工序确认：单条确认人点击「确认通过」', '某某 确认了工序「X」（第 N/M 位确认人）', '每位确认人每次确认各生成 1 条；<b>括号内明确「第 N 位 / 共 M 位确认人」</b>；<b>只进动态流，不进消息中心</b>'],
            ['D2b', '工序驳回：确认人点击「驳回」（原因必填）', '「确认人名」驳回了工序「X」：{驳回原因}，请整改后再次确认', '每次驳回各生成 1 条；<b>携带驳回原因</b>；工序状态<b>保持确认中</b>；<b>进动态流 + 消息中心</b>（携带三级定位，执行人可点入查看）'],
            ['D3', '工序完成：① 无确认人执行完成；② 多人确认场景下最后一位确认人当前结论为 pass（任务闭环）', '「执行人名」已完成工序「X」 / 「末位确认人名」确认了工序「X」（第 M/M 位确认人），全部确认完成，工序已完成', '文案<b>自带操作人姓名与动作</b>；工序进入「已完成」；携带工序完成结构化载荷（含施工项工序清单快照与末次操作影像 / 描述）']
          ] },
          { t: 'list', items: [
            '<b>不生成动态</b>：审批与权限类配置（如撤销「用户加入项目审批」权限提醒）、新增阶段、创建项目 / 详情页引用模板、邀请成员、加入审批结果、无项目归属的平台级消息（如加入提醒，定向平台管理员）、执行记录上传（仅上传未提交确认）、已完工项目上的变更（仅 toast「项目已完工，本次变更已保存（不生成额外留痕消息）」）、浏览 / 搜索 / 筛选 / Tab 切换等查看动作。',
            '<b>写入入口</b>：四类动态统一由数据层写入（写入时打上动态标记），页面层不直接拼装动态数据。',
            '<b>确认环节</b>：确认通过（D2）、驳回（D2b）、完成（D3）均可产生动态；<b>驳回动态带原因且工序状态不变</b>。',
            '<b>演示动态文案</b>：内置的 5 条演示动态<b>与运行时动态同构</b>，句式遵循上述三类模板（工序提交 1 条、单条确认 2 条、工序完成 2 条）；其中 <b>D3 类演示动态（无确认人完成 / 末位确认人确认完成）同样携带工序线路载荷</b>，动态下方渲染所属施工项的工序清单。',
            '<b>数据自愈</b>：演示动态与种子消息按 id 自动对齐最新文案与载荷，无需重置演示数据。',
            '<b>无系统名义动态</b>：动态流内<b>每一条动态均对应具体人员的操作</b>，头像与姓名取操作人（userId），不存在「系统」名义条目。'
          ] },
          { t: 'note', x: '验收要点：① D1 / D2 / D2b / D3 四类操作的文案与触发条件逐条比对；② D2 每确认一次生成 1 条且「第 N/M 位确认人」标注正确（N 为本次确认后 pass 人数、M 为确认人总数）；③ D2b 每次驳回生成 1 条且带原因、工序仍为确认中；④ D3 在「无确认人」与「最后一位确认人当前 pass」两种路径下均只生成 1 条；⑤ 不生成动态清单中的动作执行后动态条数不变；⑥ 演示动态文案逐条比对三类模板。' }
        ] },
        { h: '项目动态边界与异常', b: [
          { t: 'p', x: '以下为按现行口径（2026-12-10 产品确认）保留的边界情形，验收时须逐条判定，不做静默处理。' },
          { t: 'ol', items: [
            '<b>演示数据混排</b>：演示动态仅演示环境存在（生产置空），与运行时动态同池倒序排列，出现「演示内容夹在真实业务之间」的观感。',
            '<b>双入口可见口径不同</b>：同一条工序类消息在消息中心按收件人可见性过滤展示，在项目动态则项目内全员可见。',
            '<b>单条确认只进动态</b>：D2 单条确认动态不进入消息中心，用户在消息中心看不到确认轨迹，需回项目动态查看。',
            '<b>末态取确认而非执行</b>：施工项区块的「最后一次操作」在存在确认记录时取最后一条确认记录，展示的是确认态影像与描述。',
            '<b>载荷快照不随结构更新</b>：动态载荷记录的是写入时的施工项与阶段信息；后续若覆盖替换阶段，已生成动态中的施工项区块仍按旧结构展示。',
            '<b>已完工变更不留痕</b>：已完工项目上的变更只提示不落动态，事后无法在项目动态中回溯该次变更。'
          ] },
          { t: 'note', x: '<b>已确认口径</b>：① 动态可见范围 = 项目内全员可见全部动态，审批与权限类配置不生成动态；② 无项目归属的平台级消息不进入项目动态；③ 不设条数上限、无清理入口，支持上划加载分页；④ 演示动态仅演示环境存在、随操作增长，生产环境置空；⑤ 动态生成白名单 = 工序提交 / 单条确认通过 / 工序完成三类操作；⑥ 动态文案与演示动态均遵循上述三类模板并自带操作人信息。' }
        ] },
        { h: '顶部切换条与项目切换', b: [
          { t: 'ol', items: [
            '点击「切换」→ 向下展开<b>项目面板</b>：全部可见项目列表 + 顶部筛选（<b>全部 / 我发起的 / 我加入的</b>）+ 底部「＋ 创建项目」入口。',
            '项目选项卡展示：项目名（当前项目带「当前」标签）、<b>完整项目地址（明文展示、不做脱敏）</b>、meta 行（我发起 / 我加入 · 成员数 · 项目状态）；点击即切换当前项目并收起面板。',
            '<b>项目列表排序</b>：<b>当前项目置顶</b>；其余按<b>我发起 → 我加入 → 管理员兜底可见</b>分组，组内按<b>项目创建时间倒序</b>（新建项目在前）；筛选（全部 / 我发起的 / 我加入的）生效后仍按同一规则排序。',
            '面板筛选即时生效；无符合条件项目展示空态引导（与主区域空态口径一致，?demo=empty 下面板同步呈现「暂无项目」）。',
            '可见范围按项目权限模型收敛（我发起 + 我加入；平台管理员可查看全部项目）；面板内项目均为当前用户可见项目，地址展示完整明文、不加密脱敏（手机号与他人身份证号等实名信息按展示规则脱敏：手机号完整号码仅本人可见；身份证号<b>一律默认脱敏</b>，仅本人、平台管理员、项目创建人/拥有「用户加入项目审批」权限的成员可<b>点开查看</b>完整号，且目标用户已单独同意，查看行为写日志）。'
          ] },
          { t: 'note', x: '面板底部「＋ 创建项目」的完整创建流程（基本信息填写与校验、模板单选与预览、实名资料登记门、创建成功页）详见<b>「创建项目需求描述」（project-create.html）</b>：在右侧原型导航点击「创建项目」后打开需求描述抽屉即可查看；V2 页功能口径与本节一致。' }
        ] },
        { h: '项目状态展示与自动更新', b: [
          { t: 'p', x: '项目状态为<b>只读展示项</b>，不提供手动切换入口与二次确认；状态由项目内工序完成度自动派生，顶部徽章、项目切换面板与详情口径一致。' },
          { t: 'states', steps: [
            { k: '进行中', d: '默认态；项目内尚无工序，或存在任一未完成工序', cls: '' },
            { k: '已完工', d: '项目内已存在工序且全部工序为「已完成」，自动更新', cls: 'green' }
          ] },
          { t: 'table', head: [{ x: '规则' }, { x: '说明' }], rows: [
            ['自动完工', '项目内<b>存在工序</b>且<b>全部工序状态为「已完成」</b>时，项目状态自动更新为「已完工」；无工序的空项目不计入完工'],
            ['新增工序回退', '已完工项目后续新增工序（含新增阶段 / 施工项 / 引用模板带入工序）时，项目状态自动更新为「进行中」；删除工序或工序状态回退同样按当前完成度实时重算'],
            ['只读展示', '不提供点击切换、二次确认与「可完工」提示；任何角色均不可手动修改项目状态'],
            ['持久化与同步', '状态写入本地存储，读取时按工序完成度归一；顶部徽章、项目切换面板与详情即时同步，刷新后保持']
          ] }
        ] },
        { h: '施工流程搜索与筛选', b: [
          { t: 'p', x: '施工流程 Tab 内为<b>聚合搜索</b>：搜索框与筛选按钮同行（搜索框弹性占满、聚焦主色描边），命中关键词或启用状态筛选时，阶段卡片列表切换为<b>扁平结果列表</b>。' },
          { t: 'table', head: [{ x: '控件' }, { x: '规则与交互效果' }], rows: [
            ['搜索框', '按<b>阶段 / 施工项 / 工序名称</b>关键字匹配；输入即时过滤；有值时展示 ✕ 清除按钮；处理中文输入法 composition（组词中不误触发过滤）'],
            ['筛选按钮', '漏斗图标 + 文字；启用状态筛选后按钮高亮并显示<b>已选数量角标</b>'],
            ['筛选浮层', '点击向下展开<b>绝对定位浮层</b>（覆盖内容、不推挤布局、不占纵向空间）；「按状态筛选（可多选）」选项组 + 清除 + 完成'],
            ['状态枚举', '全部 / 待开始 / 执行中 / 确认中 / 已完成（与工序详情状态名称一致，各带状态色点）；多选即时生效，面板保持展开便于连续勾选；「全部」即清除所有状态筛选'],
            ['结果列表', '扁平行列表：面包屑（阶段 › 施工项 › 工序）+ 状态徽章；点击行进入对应<b>阶段详情</b>'],
            ['无结果', '展示「无匹配工序，换个关键词或筛选条件试试」空态']
          ] },
          { t: 'note', x: '搜索 / 筛选状态仅为本页临时状态（搜索关键词与筛选条件），不保存；切 Tab 或刷新后重置。' }
        ] },
        { h: '字段规格与校验规则', b: [
          { t: 'table', head: [{ x: '字段' }, { x: '必填' }, { x: '规则 / 字数' }, { x: '校验反馈' }], rows: [
            ['流程搜索', '否', '<b>0–30 字</b>，实时显示已输入字数 / 30，超出截断', '仅临时过滤，不阻塞操作'],
            ['成员搜索', '否', '<b>0–30 字</b>，实时显示已输入字数 / 30，超出截断', '仅临时过滤，不阻塞操作'],
            ['阶段名称', '<b style="color:var(--danger)">是</b>', '<b>2–30 字</b>，输入上限 30 字', '空或过短 → 弹层内红字提示并聚焦'],
            ['成员备注', '否', '<b>0–20 字</b>，实时显示已输入字数 / 20，超出截断', '保存前校验，失败不保存']
          ] },
          { t: 'note', x: '搜索框字数显示在输入框内右侧（不撑高 36px 搜索条）；弹层字段字数显示在标签右侧、错误显示在字段下方。保存类字段校验失败时不关闭弹层。' }
        ] },
        { h: '操作入口交互明细（施工流程 Tab）', b: [
          { t: 'table', head: [{ x: '入口' }, { x: '位置' }, { x: '权限' }, { x: '行为' }], rows: [
            ['阶段卡头部', '阶段名行', '成员可点', '进入阶段详情页'],
            ['维护', '阶段卡第二行右侧', '创建人 / 被授权成员', '进入阶段维护页，完成后返回项目详情'],
            ['收起 / 展开 ▾', '阶段卡第二行右侧', '所有人', '折叠 / 展开该阶段施工项区；<b>仅影响本页渲染，不保存</b>；折叠态不展示「已收起」标识'],
            ['施工项行', '施工项头行', '所有人', '展开 / 收起该施工项的工序行（含 n/m 工序进度）'],
            ['工序行', '工序名行', '所有人', '进入工序详情页（记录所处阶段 / 施工项 / 工序位置，便于返回定位）'],
            ['＋ 增加阶段', 'Tab 底部', '创建人 / 被授权成员', '底部弹层输入阶段名（非空校验）→ 创建（排在已有阶段之后）+ 留痕消息 + 自动滚动定位到新阶段卡'],
            ['引用模板 / 引用模板创建', 'Tab 底部', '仅真实项目创建人', '进入统一引用模板页；空态文案「引用模板创建」，已有流程文案「引用模板」；已执行项目禁止替换，未开工替换无需项目名确认（物理删除原流程，不可恢复）']
          ] }
        ] },
        { h: '交互逻辑（施工流程 Tab）', b: [
          { t: 'ol', items: [
            '阶段卡片点击进入阶段详情页。',
            '<b>增加阶段</b>：仅拥有「维护施工流程」功能权限的人可见（项目创建人默认拥有该权限，其他成员可由创建人在「成员权限设置」中单独授予），点击后进入阶段维护页。',
            '<b>引用模板</b>：进入统一引用模板页；空态时按钮文案为「引用模板创建」，已有施工流程时为「引用模板」。',
            '工序状态色标与进度条实时反映执行 / 确认进度。'
          ] }
        ] },
        { h: '交互逻辑（成员与审批）', b: [
          { t: 'ol', items: [
            '<b>待审批角标</b>：统计当前项目 accepted（对方已同意、等待审批）的申请数；仅对有审批权用户（项目创建人 / 被授权成员，含演示创建人视角）显示；点击直接弹出成员管理面板（邀请成员加入 / 审批加入申请 / 邀请记录与审批）（无待办或无审批权时直接打开邀请方式弹层）。',
            '<b>成员行</b>：创建人标识「创建人」；非创建人可被移除（创建人操作）。',
            '<b>项目成员 Tab 内审批</b>：从 Tab 红色角标或成员区「+」入口进入；一张申请卡只保留「需同意 / 驳回」的操作卡；同意 / 驳回后原卡转为留痕记录（标识结果、置灰），不再产生额外提醒消息。',
            '备注查看 / 编辑收敛在「查看信息」弹层内，按权限展示（无编辑权仅只读）。'
          ] }
        ] },
        { h: '项目成员展示字段与展示范围', b: [
          { t: 'p', x: '项目成员 Tab 展示的是<b>已成功加入项目的正式成员</b>，数据源为项目实体的成员名单（memberIds）；成员行由头像、姓名与身份标识、权限入口、查看信息入口四块组成，<b>不展示手机号（含脱敏）</b>；列表顶部提示姓名由用户自填、仅项目内共享。全部按当前用户视角实时渲染。' },
          { t: 'table', head: [{ x: '对象' }, { x: '是否在成员列表' }, { x: '说明' }], rows: [
            ['已加入项目的成员（含审批通过）', '<b>在</b>', '写入成员名单，出现在列表中'],
            ['待对方同意 / 待审批的加入申请', '不在', '仅存在于邀请与审批流程中，审批通过后才进入名单并即时出现在列表'],
            ['已被拒绝的邀请', '不在', '不进入成员名单，在成员 Tab 无痕迹'],
            ['已被移出项目的成员', '不在', '移出后从名单移除，列表即时消失']
          ] },
          { t: 'list', items: [
            '<b>范围实时变化</b>：审批通过、邀请被接受、成员被移出后，列表在下一次渲染即按最新名单重算，无需手动刷新。',
            '<b>历史留痕</b>：成员被移出后从列表消失，但其此前产生的工序执行记录、确认记录与项目动态保留（动态与成员名册解耦，移出只影响名册可见性，不回溯删除历史）。'
          ] },
          { t: 'table', head: [{ x: '成员行字段' }, { x: '取值规则' }, { x: '备注' }], rows: [
            ['头像', '优先取用户头像字段，缺省时取姓名首字（中文取姓氏首字，如「王强」取「王」）', '彩色底 + 文字'],
            ['姓名与身份标识', '<b>用户自行填写的姓名字段</b>，仅在项目内共享；其后按条件追加「（我）」（当前登录用户本人）与「项目创建人」（项目 ownerId）', '两个标识可同时出现（创建人查看自己）'],
            ['权限入口', '「权限」按钮，仅创建人视角且非本人时显示，title 提示该成员的权限摘要', '普通成员视角不渲染'],
            ['查看信息入口', '「查看信息 ›」；<b>头像 / 姓名 / 查看信息三处均可打开同一弹层</b>', '三个入口等价']
          ] },
          { t: 'note', x: '<b>成员行不展示备注标注</b>：备注是写给成员的内部标注（平台管理员或项目内拥有「用户加入项目审批」权限的成员维护），属管理侧信息，<b>不在成员列表行展示</b>，仅在「查看信息」弹层内由具备备注维护能力者查看与编辑。' },
          { t: 'p', x: '<b>头像展示规则</b>' },
          { t: 'list', items: [
            '取值优先级：用户自定义头像 > 姓名首字；头像为空时回落首字，不出现空白或占位图。',
            '首字取值：中文取姓氏首字（王强 → 王），非中文取首个字符。',
            '底色：按用户 id 稳定取色，同一用户在成员列表、查看信息弹层及其他成员相关位置颜色一致，刷新或换设备不跳色。'
          ] },
          { t: 'table', head: [{ x: '「查看信息」弹层字段' }, { x: '展示规则' }, { x: '备注' }], rows: [
            ['姓名', '成员姓名', '与列表展示一致'],
            ['备注', '平台管理员与项目内拥有「用户加入项目审批」权限的成员可见；均可就地编辑并保存（0–20 字）', '其余角色该行<b>整行不出现</b>，非隐藏为空白'],
            ['个人介绍', '用户本人在「我的 · 个人信息」自填（0–100 字，非必填）；所有人可见，管理员只读', '展示给同项目成员；空则显示「未填写」'],
            ['权限摘要', '按权限摘要口径展示该成员在本项目内的权限', '与成员行「权限」按钮 title 同源'],
            ['身份证号', '<b>一律默认脱敏</b>；仅本人可查看完整号，平台管理员在争议处理时可点开核验并写查看日志（目标需已单独同意）', '项目创建人/审批人/其余角色均无完整号入口；接口对无权限者只返回脱敏号'],
            ['移出项目', '拥有「用户加入项目审批」权限者视角（创建人天然拥有）、目标非本人时可操作', '其余视角不渲染该操作']
          ] },
          { t: 'list', items: [
            '<b>权限摘要口径</b>：项目创建人 = 施工流程查看范围 + 「创建人」；普通成员 = 「全部施工流程」或「仅参与施工流程工序项」；被授权时追加「· 可审批加入」「· 可维护流程」。',
            '<b>成员搜索</b>：按「姓名 + 备注 + 个人介绍」关键字实时过滤（0–30 字，仅临时筛选不保存）；无匹配结果时展示「无匹配成员」。'
          ] },
          { t: 'note', x: '成员列表 = 已加入项目的正式成员。待对方同意 / 待审批的申请、已被拒绝的邀请、已被移出项目的成员都不在列表内：前两者尚未取得成员身份，后者已失去成员身份，三者统一由邀请与审批流程承载，不在成员 Tab 呈现。' },
          { t: 'note', x: '验收要点：① 审批通过 / 邀请接受后成员即时出现在列表，移出后即时消失；② 头像、姓名、查看信息三处均能打开同一弹层；③ 无「用户加入项目审批」权限的成员视角不显示「权限」按钮与「移出项目」；④ 身份证号<b>一律默认脱敏</b>，仅本人或平台管理员（争议处理）且目标已单独同意时，<b>点开查看</b>才显示完整号并写日志；⑤ 搜索无结果显示「无匹配成员」；⑥ <b>无备注维护能力者（非平台管理员且无「用户加入项目审批」权限）打开弹层时「备注」行不出现</b>；⑦ <b>成员行与人员信息卡均不展示手机号（含脱敏）</b>，列表提示姓名由用户自填、仅项目内共享。' }
        ] },
        { h: '权限与用户视角', b: [
          { t: 'table', head: [{ x: '能力' }, { x: '项目创建人' }, { x: '普通成员' }, { x: '非成员' }], rows: [
            ['查看项目 / 流程 / 成员', '✓', '✓', '✗（提示「无访问权限」，见全局「项目内部页面访问守卫」）'],
            ['增加阶段 / 阶段维护', '✓', '✗（被授予「维护施工流程」权限后 ✓）', '✗'],
            ['引用模板', '✓（仅真实创建人）', '✗（流程维护授权不包含模板引用）', '✗'],
            ['移除成员 / 审批加入', '✓', '✗（被授予「用户加入项目审批」权限后 ✓）', '✗'],
            ['查看成员完整身份证号', '✗（仅本人或平台管理员争议处理可查看）', '✗', '✗'],
            ['查看 / 编辑成员备注', '✓（天然拥有「用户加入项目审批」权限）', '✗（被授予「用户加入项目审批」权限后 ✓）', '✗（平台管理员除外）'],
            ['编辑个人介绍', '✗（本人自填）', '✗（本人自填）', '✗'],
            ['指定 / 改派施工项评价人（阶段详情）', '✓', '✗（被授予「维护施工流程」权限后 ✓）', '✗'],
            ['执行 / 确认工序', '按工序指派', '按工序指派', '✗']
          ] },
          { t: 'note', x: '身份证号展示口径：查看<b>他人</b>时默认脱敏；<b>平台管理员</b>与<b>项目内有「用户加入项目审批」权限的成员</b>（项目创建人天然拥有该权限，含被创建人单独授权的成员）查看成员信息时展示完整号码、不脱敏，其余角色查看他人仅见脱敏号码；<b>任何角色查看本人信息均完整展示（不脱敏）</b>。平台管理员为小程序层级角色，不受项目内授权限制。' },
          { t: 'note', x: '<b>备注维护能力</b>：备注（craft）的查看与编辑能力由「用户加入项目审批」权限承载——项目内<b>拥有该权限的成员</b>（项目创建人天然拥有，含被创建人单独授权的成员）均可在「查看信息」弹层内查看与编辑他人备注；<b>平台管理员</b>作为小程序层级角色不受项目内授权限制，始终可查看与编辑。个人介绍（desc）由用户本人在「我的 · 个人信息」自填，任何其他人都不可代改。' }
        ] },
        { h: '状态定义与路径（成员加入）', b: [
          { t: 'states', steps: [
            { k: 'invited 待加入', d: '已发起邀请，等待被邀请人接受或审批', cls: 'orange', arrow: '被邀请人接受 → 待审批 ↓' },
            { k: 'accepted 待审批', d: '被邀请人已接受，等待项目审批人（创建人或被授予「用户加入项目审批」权限的成员）审批（角标数来源）', cls: '', arrow: '审批人同意 ↓', br: '审批人驳回 → rejected（记录留痕，可重新邀请）' },
            { k: 'approved 已加入', d: '审批通过，成为项目正式成员', cls: 'green' }
          ] }
        ] },
        { h: '边界与异常', b: [
          { t: 'list', items: [
            '无项目访问（或 ?demo=empty）→ 空态引导页，首屏展示全部引导模块。',
            '折叠态不展示「已收起」标识；备注入口收敛进查看信息弹层。',
            '项目成员 Tab 的审批面板不重复展示同一条申请（去重口径：只保留审批卡 + 结果留痕）。'
          ] }
        ] }
      ]
    },

    'project-detail-v2.html': {
      title: '项目主页 / 详情 V2 需求描述',
      sections: [
        { h: '功能定位', b: [
          { t: 'p', x: '项目详情 V1 的 <b>「仅参与施工流程工序项」权限视角演示版</b>：演示项目内施工流程查看范围权限为「仅参与施工流程工序项」的成员查看项目详情的效果——施工流程只展示该成员被指派为施工 / 确认 / 验收的工序；其余口径（施工流程 / 动态 / 项目成员三 Tab、审批收在项目成员 Tab 内、引用模板、待审批角标、空态演示）与 V1 一致，同时页面布局与视觉风格升级（卡片化更强、信息密度与层级重排）。' }
        ] },
        { h: '与 V1 的差异', b: [
          { t: 'table', head: [{ x: '维度' }, { x: 'V1' }, { x: 'V2' }], rows: [
            ['功能口径', '基准', '除施工流程查看范围外与 V1 保持一致（同一套数据与规则）'],
            ['施工流程查看范围', '展示项目全部阶段 / 工序', '<b>仅参与施工流程工序项</b>：只展示视角成员被指派为施工 / 确认 / 验收的工序，空施工项与空阶段一并隐藏'],
            ['布局风格', '经典卡片列表', '强化卡片层级 / 分组视觉'],
            ['工序展示顺序', '按「阶段 › 施工项 › 工序」原顺序平铺', '<b>已完成工序统一排在末尾</b>，未完成工序保持原相对顺序；搜索 / 筛选后在同一结果内继续生效'],
            ['空态演示', '?demo=empty', '同 V1 支持一致'],
            ['底栏引用模板按钮', '空态「引用模板创建」/ 已有流程「引用模板」', '同 V1 条件文案']
          ] },
          { t: 'note', x: '两版页面共用数据源与规则口径；除「施工流程查看范围」演示差异与工序排序差异外，任何规则变更必须两版同步，两版分别回归覆盖。右侧原型导航提供「项目详情 V2（仅参与施工流程工序项视角）」入口（?demo=part），取项目内首个 perm=part 成员计算可见工序范围，切换项目后保持该视角；项目创建人视角仍展示全量工序。<b>框外「角色切换（演示）」联动</b>：「项目主页 / 详情」页点「普通成员」即前往本页（?demo=part）查看受限效果，点「项目创建人」在本页预览全量；真实流程不受演示开关影响。' },
          { t: 'note', x: '<b>动态 Tab</b>：展示规则、生成规则、边界与待确认口径与 V1 完全一致（同一套 dynamicList / renderDynTab 实现），仅施工流程可见范围随视角收敛，动态流<b>不随视角过滤</b>。' }
        ] },
        { h: '字段规格与校验规则', b: [
          { t: 'table', head: [{ x: '字段' }, { x: '必填' }, { x: '规则 / 字数' }], rows: [
            ['流程搜索', '否', '0–30 字，实时显示已输入字数 / 30，超出截断'],
            ['成员搜索', '否', '0–30 字，实时显示已输入字数 / 30，超出截断'],
            ['阶段名称', '<b style="color:var(--danger)">是</b>', '2–30 字，实时显示已输入字数 / 30，空或过短拦截'],
            ['成员备注', '否', '0–20 字，实时显示已输入字数 / 20，超出截断']
          ] },
          { t: 'note', x: '与 V1 使用同一套全局字段规则库，字数显示位置与校验时机完全一致；视觉升级不改变规则口径。' }
        ] },
        { h: '层级结构与统计数字口径（与 V1 的差异）', b: [
          { t: 'list', items: [
            '<b>层级关系</b>：施工流程数据同为「阶段 → 施工项 → 工序」三层，但 V2 以单层扁平工序清单呈现，每行用面包屑标注阶段 › 施工项隶属；各层展示字段含义与 V1「施工流程层级结构与展示字段」章节一致。',
            '<b>工序行字段</b>：展示序号（沿用工序在施工项内原始序号）+ 工序名称 + 当前状态点 / 状态文字；已完成工序统一排在末尾，序号不重编。',
            '<b>统计数字</b>：Tab 角标、阶段 / 施工项进度、成员 / 动态 / 待审批等数字口径与 V1「统计数字口径」章节一致；结果头额外显示命中工序数与已完成占比百分比进度条；「仅参与施工流程工序项」视角下所有工序相关统计按可见工序计算。'
          ] }
        ] },
        { h: '验收标准（原型口径）', b: [
          { t: 'list', items: [
            '所有交互行为与 V1 断言一致（回归 p0v2 8 项全过）；「仅参与施工流程工序项」视角下只展示被指派工序，创建人视角展示全量。',
            '工序清单中已完成状态工序全部排在末尾，未完成工序维持原相对顺序；搜索 / 筛选不改变该排序。',
            '视觉升级不得改变数据与权限逻辑。',
            '首屏展示全部模块，无横向溢出。'
          ] }
        ] }
      ]
    },

    'project-create.html': {
      title: '创建项目需求描述',
      sections: [
        { h: '功能定位', b: [
          { t: 'p', x: '创建新项目：<b>填写基本信息 → （可选）单选引用一套施工流程模板（选中即页内完整预览，预览即确认）→ 实名资料登记门校验 → 创建成功效果页</b>。引用模板后自动按模板内的阶段结构批量生成施工流程。' }
        ] },
        { h: '页面结构', b: [
          { t: 'list', items: [
            '<b>基本信息表单</b>：项目名称*、项目地址*。',
            '<b>引用模板区</b>：模板卡列表（单选一套；卡片含模板名、说明与阶段 / 施工项 / 工序规模），选中即高亮；完整预览<b>内联渲染在被选中模板卡片正下方</b>，切换选择时预览随之移动。',
            '<b>已选模板页内完整预览</b>：紧贴选中卡片下方展示统计摘要 + 阶段 → 施工项 → 工序（含整体验收标识）；与卡片同组视觉（浅色展开区 + 主色描边），点击预览内容不会取消选择；预览即确认依据，创建时无二次确认弹层。',
            '<b>底部操作栏</b>：「创建项目」按钮常驻<b>页面底部吸底栏</b>（sticky 吸底、白底分隔线与微阴影、按钮高度 ≥44px），内容较长（预览展开）时仍始终可见，明确下一步入口；创建成功后弹出效果页。',
            '<b>创建成功效果页</b>：项目名 + 已生成阶段摘要 + 「进入项目 / 再创建一个」。'
          ] }
        ] },
        { h: '字段规格与校验规则', b: [
          { t: 'table', head: [{ x: '字段' }, { x: '必填' }, { x: '校验规则' }, { x: '失败提示' }], rows: [
            ['项目名称', '<b style="color:var(--danger)">是</b>', '<b>2–30 字</b>，去除首尾空格；输入上限 30 字', '实时显示已输入字数 / 30；不足 / 为空 → 字段下方红字提示并聚焦'],
            ['项目地址', '<b style="color:var(--danger)">是</b>', '<b>4–60 字</b>，去除首尾空格；输入上限 60 字', '实时显示已输入字数 / 60；不足 / 为空 → 字段下方红字提示并聚焦'],
            ['模板选择', '否', '单选一套；未选则创建无施工流程的项目', '—']
          ] },
          { t: 'note', x: '字数按字符计数（中文 1 字 = 1），达到 80% 转提示色、达上限转红；提交前统一校验，首个错误项自动聚焦并弹出具体原因提示。' }
        ] },
        { h: '交互逻辑', b: [
          { t: 'ol', items: [
            '点击模板卡片 → 单选切换（重复点击取消选择），被选中卡片正下方同步展开完整流程预览；点击预览内容不触发取消选择。',
            '点击「创建」：<b>已选模板</b> → 直接实名资料登记门 → 创建（页内完整预览已作为确认依据，不再二次弹层确认）；<b>未选模板</b> → 直接实名资料登记门 → 创建。',
            '实名资料登记门：姓名 / 手机号不齐时弹出补全弹层，补全后继续创建；身份证号选填，不阻断创建。',
            '创建成功：生成项目（当前用户为项目创建人，项目对全部成员可见可操作）、按所选模板顺序批量生成阶段（依次排在项目首位、执行人默认「未指派」、确认人默认未指派），不生成留痕消息（新口径：创建项目 / 模板生成阶段不产生消息，结果以创建成功页与项目详情为准）。',
            '成功页「进入项目」→ 跳转项目详情页；「再创建一个」→ 清空表单与模板选择可继续创建。'
          ] },
          { t: 'flow', steps: [
            { k: '填基本信息', d: '名称 / 地址必填' },
            { k: '单选模板', d: '可选，预览即时联动' },
            { k: '页内完整预览', d: '选中即展示，预览即确认' },
            { k: '实名资料登记门', d: '资料不齐补全' },
            { k: '创建成功页', d: '阶段生成摘要' }
          ] }
        ] },
        { h: '模板引用口径（与详情页统一）', b: [
          { t: 'note', x: '创建项目引用模板与项目详情引用模板<b>共用同一套生成口径与同一份模板数据</b>：一套模板 = 多个阶段（阶段 → 施工项 → 工序）；区别仅在创建项目为「从零生成」，详情页在已有流程时为覆盖替换。' }
        ] },
        { h: '边界与异常', b: [
          { t: 'list', items: [
            '确认弹层可取消 → 返回表单，已选模板保留。',
            '创建阶段全部「未指派」，提示语引导到「阶段维护」指派。',
            '重复提交由弹层遮挡天然拦截。'
          ] }
        ] }
      ]
    },

    'template-list.html': {
      title: '引用模板页需求描述',
      sections: [
        { h: '功能定位', b: [
          { t: 'p', x: '<b>统一的模板引用入口</b>：展示模板库（一套模板 = 多个阶段），<b>预览即确认</b>——预览弹层即唯一确认层，一次点击直接生成 / 覆盖替换。带项目 id 进入时可引用生成 / 覆盖替换阶段；无 id 时为只读浏览模式（仅预览）。' }
        ] },
        { h: '页面结构', b: [
          { t: 'list', items: [
            '<b>顶部提示条（tip）</b>：按场景说明引用行为（浏览模式 / 空态生成 / 已有流程覆盖替换）。',
            '<b>模板卡列表</b>：模板名 + 说明 + 阶段规模；操作：预览 / 引用，两者打开<b>同一弹层</b>（有项目 id 且可引用时显示确认按钮）。',
            '<b>预览即确认弹层（唯一弹层）</b>：完整结构（阶段 → 施工项 → 工序，整体验收标识）+ 统计摘要 + 引用行为说明 + 单一确认按钮；覆盖替换模式下并入红色警示条，无需输入项目名，不再出现第二层确认。'
          ] }
        ] },
        { h: '交互逻辑（按项目状态双模式）', b: [
          { t: 'table', head: [{ x: '项目状态' }, { x: '入口按钮文案' }, { x: '引用行为' }], rows: [
            ['无施工流程（空态）', '引用模板创建', '按模板阶段顺序依次生成全部阶段'],
            ['已有施工流程', '引用模板', '<b style="color:var(--danger)">覆盖替换</b>：清空现有全部阶段（含执行与确认记录）后按模板重建']
          ] },
          { t: 'ol', items: [
            '预览即确认：任意模式可预览；有项目 id 且可引用时，弹层底部按钮按「生成 / 覆盖替换」切换文案，点击一次直接执行。',
            '覆盖替换（同一弹层内完成）：场景 / 替换对象 / 不可恢复警示合并为<b>唯一一条红字警示</b>——「当前项目尚未开工，项目「X」现有 N 个阶段将被替换；替换后原施工流程将被物理删除且不可恢复，请确认后再操作。」；副标题在本模式隐藏（页面顶部 tip 也仅说场景，不重复说明）；无需输入项目名，确认按钮文案为「确认覆盖替换」。若项目已有工序状态推进或执行 / 确认留痕，则引用入口不展示，不提供覆盖替换。',
            '引用成功：与创建项目共用同一套生成口径批量生成阶段（依次排后、执行人默认「未指派」、确认人默认未指派），产生留痕消息（生成 / 覆盖替换文案区分），跳回项目详情。'
          ] }
        ] },
        { h: '状态路径（引用行为）', b: [
          { t: 'states', steps: [
            { k: '浏览模板', d: '列表 / 预览，无副作用', cls: 'gray', arrow: '带项目 id 时出现引用入口 ↓' },
            { k: '预览即确认弹层', d: '空态：一次生成；已有流程：物理删除不可恢复的红色覆盖警示（无需项目名）', cls: 'orange', arrow: '确认 ↓', br: '取消 → 回列表，无变更' },
            { k: '生成 / 覆盖替换', d: '按模板批量重建阶段 + 留痕消息', cls: 'green' }
          ] }
        ] },
        { h: '权限与视角', b: [
          { t: 'table', head: [{ x: '身份' }, { x: '能力' }], rows: [
            ['项目创建人', '预览 + 引用（生成 / 覆盖替换）'],
            ['其他登录用户', '仅预览；引用入口不展示'],
            ['浏览模式（无 id）', '仅预览，无任何引用入口']
          ] }
        ] },
        { h: '边界与异常', b: [
          { t: 'list', items: [
            '项目 id 无效 → 按浏览模式处理。',
            '覆盖替换为物理删除原施工流程，不可恢复（原型含强警示）。',
            '引用后生成的阶段执行人「未指派」，需在阶段维护中指派。'
          ] }
        ] }
      ]
    },

    'task-detail.html': {
      title: '阶段详情 / 执行确认需求描述',
      sections: [
        { h: '功能定位', b: [
          { t: 'p', x: '<b>单个施工阶段的详情页</b>：展示阶段内施工项 → 工序两层结构的执行与确认进度，是工序执行的列表入口（点击工序行进入工序详情页逐工序操作）；<b>同时承载施工项评价人的指定 / 改派，以及被指定评价人的「去评价 / 查看评价」入口</b>。' }
        ] },
        { h: '页面结构', b: [
          { t: 'list', items: [
            '<b>阶段信息头</b>：阶段名、进度概览（完成工序数 / 总数）。',
            '<b>施工项分组</b>：按施工项折叠分组（可展开 / 收起），每组头部显示施工项名与完成度。',
            '<b>评价人栏（每个施工项卡头固定展示）</b>：头像圈（姓名首字 / 未指定显示 ?）、「评价人」标签、姓名（或「未指定」）；有权限者可见「指定评价人 / 改派」按钮，已评价则显示「已评价 · 不可改派」锁定标签。<b>该栏不依赖工序完成状态，施工项一创建即存在</b>。',
            '<b>工序行</b>：工序名、状态标签（待开始 / 执行中 / 确认中 / 已完成）、执行人与确认人摘要；点击进入工序详情。',
            '<b>去评价 CTA 行</b>：施工项已完成（全部工序含整体验收均完成）<b>且当前用户为被指定评价人本人</b>时出现——左侧「✓ 验收通过 · 可评价 / 已评价」，右侧「去评价 / 查看评价」按钮。'
          ] }
        ] },
        { h: '交互逻辑', b: [
          { t: 'ol', items: [
            '点击施工项分组头 → 折叠 / 展开该组（折叠态不显示「已收起」标识）。',
            '点击工序行 → 跳转工序详情页（记录所处阶段 / 施工项 / 工序位置，用于返回定位）。',
            '工序状态实时读取最新数据；进入页面即刷新（无缓存）。',
            '<b>工序操作严格按指派、不可代操作</b>：工序行按钮仅对<b>被指派的执行人（执行 / 提交）与被指派的确认人（确认）</b>出现；<b>任何身份（含项目创建人、平台管理员、被授予权限的成员）都不可代他人执行或确认工序</b>，非本人指派显示「非我负责」且工序详情页同步拦截。',
            '整体验收工序在该施工项其余工序全部完成后方可开始。',
            '<b>指定 / 改派评价人</b>：项目创建人 或 被授予「维护施工流程」权限的成员点击施工项卡头「指定评价人 / 改派」→ 弹出<b>项目内全部成员的单选弹层</b>（头像 + 姓名 + 个人介绍，改派时默认选中当前评价人）→ 选中后确认 → 写入该施工项评价人，关闭弹层并即时刷新卡头显示；未选人拦截并提示「请从项目成员中选择评价人」。',
            '<b>评价人搜索</b>：弹层顶部为「搜索姓名 / 个人介绍」输入框，按姓名或个人介绍<b>模糊匹配项目内全部成员</b>（与阶段维护的执行人 / 确认人选择器同口径）；关键词为空显示全部，无匹配显示「未找到匹配的成员，可换个关键词试试」；列表限高可滚动，便于人员较多时快速定位；每次打开重置关键词，保留改派的默认选中态。',
            '<b>去评价跳转</b>：施工项已完成且当前用户为被指定评价人本人 → 卡底出现「去评价」CTA；点击跳转评价页，携带 <code>tid</code>（阶段 id）、<code>iid</code>（施工项 id）、<code>from</code>（返回本页地址，经安全地址校验）三个参数；评价页据此<b>只展示本阶段本施工项</b>，提交后按 <code>from</code> 返回本页。',
            '<b>查看评价</b>：已提交评价的施工项，CTA 文案由「去评价」变为「查看评价」，跳转同一评价页但仅展示评价结果摘要（星级 / 标签 / 评语 / 时间），不可重复提交。',
            '<b>评价人锁定</b>：施工项一旦有评价记录，评价人即锁定——卡头「指定 / 改派」入口隐藏并改为「已评价 · 不可改派」标签，直接调用保存亦被二次拦截（含项目创建人本人）。'
          ] }
        ] },
        { h: '状态定义与路径（工序，本页为聚合展示）', b: [
          { t: 'states', steps: [
            { k: '待开始', d: '前置工序未完成或未开始', cls: 'gray', arrow: '执行人点击「开始执行」 ↓' },
            { k: '执行中', d: '执行人作业中', cls: 'orange', arrow: '有确认人：提交确认 ↓；无确认人：完成即已完成 ↓' },
            { k: '确认中', d: '确认人可确认通过 / 驳回；驳回不改变状态，可再次确认', cls: '', arrow: '全员当前结论均 pass ↓' },
            { k: '已完成', d: '工序闭环', cls: 'green' }
          ] },
          { t: 'note', x: '本页确认按钮为快捷入口，点击后进入工序详情页完成「确认通过 / 驳回」；<b>驳回不改变工序状态（仍为确认中）、可再次确认</b>，全员当前结论均 pass 才完成。' }
        ] },
        { h: '权限与用户视角', b: [
          { t: 'table', head: [{ x: '身份' }, { x: '本页能力' }], rows: [
            ['项目成员', '查看阶段全部结构与进度'],
            ['工序执行人 / 确认人', '仅被指派者本人可进入对应工序详情执行 / 确认操作；<b>任何身份均不可代操作</b>（含创建人 / 管理员 / 被授权成员，非指派人显示「非我负责」）'],
            ['项目创建人', '可指定 / 改派评价人（含演示创建人视角）；天然拥有维护施工流程权限。<b>工序执行 / 确认不可代成员操作</b>，创建人本人也仅能操作指派给自己的工序'],
            ['被授予「维护施工流程」权限的成员', '额外可见阶段维护入口（结构性增删改），<b>同样可指定 / 改派评价人</b>'],
            ['被指定的评价人（含创建人本人）', '施工项完成后可见「去评价 / 查看评价」入口并进入评价页']
          ] },
          { t: 'note', x: '<b>评价人指定权限归口</b>：指定 / 改派评价人由<b>「维护施工流程」权限</b>承载——项目创建人天然拥有，被授权成员同样可指定 / 改派；<b>不随「用户加入项目审批」授权下放</b>；评价人从本项目成员中单选，未指定则无人可评价。' }
        ] },
        { h: '边界与异常', b: [
          { t: 'list', items: [
            '阶段不存在或参数缺失 → 提示并返回项目详情。',
            '全部工序完成时产生「施工项完成」消息（每施工项仅 1 条，不重复）。',
            '<b>未指定评价人的施工项</b>：即使工序全部完成，任何人均不出现「去评价」入口（无人可评价）。',
            '<b>已评价施工项</b>：评价人锁定，指定 / 改派入口隐藏且操作层二次拦截；已评价者进入评价页只可查看结果。',
            '<b>评价资格只看施工项级评价人</b>：工序确认人身份不赋予评价权（评价人 ≠ 工序确认人）。'
          ] }
        ] },
        { h: '验收要点', b: [
          { t: 'note', x: '① 项目创建人、被授予「维护施工流程」权限的成员均可见每个施工项「指定评价人 / 改派」入口，普通成员不可见；② 已评价施工项显示「已评价 · 不可改派」且直接调用保存被拦截；③ 指定后卡头即时刷新姓名，未选人保存被拦截；④ 施工项完成 + 当前用户为被指定评价人 → 出现「去评价」，跳转携带 tid / iid / from 且评价页只显示本施工项；⑤ 已评价者入口为「查看评价」，评价页只可读不可提交。' }
        ] }
      ]
    },

    'task-maintain.html': {
      title: '阶段维护需求描述',
      sections: [
        { h: '功能定位', b: [
          { t: 'p', x: '<b>项目创建人对施工流程结构的维护页</b>：增加、调整阶段（引用模板 / 手工），并支持<b>角色视角切换演示</b>，直观展示不同角色看到的维护能力差异。' }
        ] },
        { h: '页面结构', b: [
          { t: 'list', items: [
            '<b>阶段结构树</b>：当前项目全部阶段（阶段 → 施工项 → 工序），<b>工序行展示当前状态徽章</b>（待开始 / 执行中 / 确认中 / 已完成）。',
            '<b>维护操作</b>：增加阶段（引用模板 / 自建）、编辑（名称与排序）、删除（带执行状态保护，物理删除且不可恢复，无回收站 / 恢复功能）等结构性操作。',
            '<b>角色切换控件（演示）</b>：切换创建人 / 普通成员视角，页面即时反馈判定结果提示行；锁定态下切换被禁用。'
          ] }
        ] },
        { h: '字段规格与校验规则', b: [
          { t: 'table', head: [{ x: '字段' }, { x: '必填' }, { x: '规则 / 字数' }, { x: '校验反馈' }], rows: [
            ['阶段 / 施工项 / 工序名称', '<b style="color:var(--danger)">是</b>', '<b>2–30 字</b>，输入上限 30 字', '实时显示已输入字数 / 30；空或过短 → 弹层内红字提示并聚焦'],
            ['执行标准', '<b style="color:var(--danger)">是</b>', '<b>10–500 字</b>', '实时显示已输入字数 / 500；空或少于 10 字拦截'],
            ['确认标准', '<b style="color:var(--danger)">是</b>', '<b>10–500 字</b>', '同上'],
            ['担责标准', '<b style="color:var(--danger)">是</b>', '<b>10–500 字</b>', '同上'],
            ['工艺参考图注（可点击编辑）', '是', '<b>1–20 字</b>，超出自动截断', '图卡左上角浮标实时显示字数，键盘收起即提示校验'],
            ['工艺参考示例（执行 / 确认标准各一组）', '否', '<b>图片与视频混合，各 ≤9 项、单文件 ≤20MB</b>，一排三张；<b>混合时单元格内总数 ≤9 格（九宫格）：图片 ≤9 张、视频 ≤2 个</b>；图片支持 JPG / PNG / GIF / WebP / HEIC，视频支持 MP4 / MOV（≤60s）；自动压缩、加平台水印（A3 不去位置信息）', '<b>实际开发：视频缩略图带播放角标与视频名，点击唤起全屏播放器真正播放（&lt;video&gt; 加载服务端视频 URL）</b>；原型仅作演示展示（封面图 + 视频名 + ▶ 角标，不做上传与播放交互）。上传失败项显示「重试 / 删除」，提交前拦截失败/处理中项；未上传时保留纯色占位作为图示回落（详见「七、全局规则 · 附件规格」）'],
            ['执行人 / 确认人 / 执行方式', '—', '执行人——<b>搜索 + 列表单选</b>（支持按姓名 / 个人介绍模糊搜索）；确认人——<b>搜索 + 列表多选</b>（最多 5 人）；执行方式——分段选择器二选一', '非文本字段，不受字数规则约束。<b>锁定规则（与工序详情页一致）</b>：执行人——工序已开始执行（执行中 / 确认中 / 已完成）后不可修改（列表转只读并显示锁定提示）；确认人——确认中 / 已完成后不可修改；<b>未选择确认人 = 该工序无需确认</b>（执行完成即完成）']
          ] },
          { t: 'note', x: '新增工序时三类标准按施工项预置默认文案（均满足 10 字下限）；校验失败不关闭编辑弹层，首个错误字段聚焦。' }
        ] },
        { h: '交互逻辑', b: [
          { t: 'ol', items: [
            '页面校验当前用户是否项目创建人：是 → 维护操作可用；否 → 操作禁用并展示「仅项目创建人可维护」提示。',
            '角色切换演示：切换后判定结果提示行即时刷新（模拟非创建人视角的禁用效果）。',
            '增加阶段（引用模板）→ 进入统一引用模板页完成引用（与本页生成口径一致）。',
            '阶段「编辑」弹层：仅包含名称修改与排序（位置提示 + 上移 / 下移）；删除不放在编辑弹层内，统一走列表行外侧「删除」入口。',
            '弹层出现后点击遮罩空白区等同取消，直接关闭弹层；弹层底部「确定 / 取消」一行左右排布（取消在左、确定在右），减小纵向占用。<b>按钮层级区分</b>：上移 / 下移为紧凑白底描边辅助按钮（带 ↑↓ 箭头），执行方式为分段选择器，均与底部主操作（确定 = 蓝色主按钮）在形态与色调上明确区分。',
            '字段说明类长文案收纳到标题旁 ❓ 图标：点击弹出气泡说明，点击其他位置收起，释放表单纵向空间；气泡<b>始终完整显示在手机框内</b>（横向钳制、纵向空间不足时自动翻转到图标上方）。',
            '执行人 / 确认人选择为「搜索框 + 成员列表」选择器：支持按姓名 / 个人介绍模糊搜索（后续成员较多时可快速定位），无匹配显示空态提示；执行人单选、确认人多选（最多 5 人），锁定态下列表转只读。',
            '编辑工序弹层不再提供「无需确认」开关：确认方式由是否选择确认人直接决定，未选择确认人即无需确认（执行完成即工序完成），选择确认人后需全部确认。'
          ] }
        ] },
        { h: '权限与用户视角', b: [
          { t: 'table', head: [{ x: '身份' }, { x: '维护能力' }, { x: '视角演示' }], rows: [
            ['项目创建人', '全部维护操作', '默认视角'],
            ['被授予「维护施工流程」权限的成员', '全部维护操作', '与创建人一致'],
            ['未被授权的普通成员', '只读（操作禁用）', '切换后模拟禁用效果']
          ] }
        ] },
        { h: '边界与异常', b: [
          { t: 'list', items: [
            '<b>删除保护（执行校验）</b>：删除阶段 / 施工项时向下检查其全部子级工序——任一工序已开始执行（执行中 / 确认中）或已完成 → 不支持删除，提示首个命中工序（如「该阶段下存在执行中或已完成的工序（xx · xx），不支持删除」）；删除工序时检查自身状态——已开始执行或已完成 → 不支持删除并提示。',
            '仅含待开始工序的阶段 / 施工项，以及待开始的工序可正常删除（删除前二次确认，确认后物理删除且不可恢复，不进入回收站、无恢复入口）。删除阶段 / 施工项时，其下全部施工项 / 工序一并物理删除。',
            '删除二次确认弹层明示「物理删除且不可恢复」；对有执行 / 确认记录或被历史消息引用的工序，追加提示「相关记录一并物理删除、不可恢复，点击消息将不再跳转」。',
            '维护动作统一留痕到项目消息。'
          ] }
        ] }
      ]
    },

    'process-detail.html': {
      title: '工序详情 · 公共需求描述（全状态通用）',
      sections: [
        { h: '本视角特殊规则（待开始 · 有确认人）', b: [
          { t: 'viewtip', x: '当前视角 = <b>待开始</b> + <b>已配置确认人</b>，是 7 个演示视角中唯一<b>直接承载公共需求完整文档</b>的视角。以下仅列该视角在公共规则之外需重点关注的特殊点。' },
          { t: 'list', items: [
            '<b>流程条为 4 步</b>：待开始 → 执行中 → 确认中 → 已完成（含确认环节，与无确认人视角的 3 步不同）。',
            '<b>创建人</b>：可在责任人员卡后方选择 / 修改执行人与确认人（<b>执行人上传过记录后锁定不可改；确认人在执行人提交确认前仍可修改</b>）；底部不重复展示「选择执行人」。',
            '<b>执行人</b>：可上传首条记录（即「开始执行」；前置工序未完成则禁用并提示）；上传后状态进入执行中，可继续追加记录并提交确认。',
            '<b>确认人 / 仅查看</b>：待开始阶段无等待确认动作（禁用）；仅查看视角禁用全部操作。',
            '<b>记录区</b>：待开始状态<b>执行记录与确认记录均不展示（整卡隐藏）</b>——尚无记录可展示，也不出现空态占位。'
          ] }
        ] },
        { h: '阅读说明', b: [
          { t: 'note', x: '本文档是<b>工序详情的公共需求</b>——适用于全部 4 状态 × 4 视角。原型导航「工序详情（状态 × 视角演示）」下，<b>第一个视角（待开始 · 有确认人）</b>展示本完整文档；其余 6 个状态视角的需求描述抽屉<b>仅展示该视角的特殊规则</b>，并在顶部提供「查看公共需求描述」入口（抽屉内浮窗，不离开当前视角）。' }
        ] },
        { h: '功能定位', b: [
          { t: 'p', x: '<b>单个工序的执行与确认闭环页</b>：按工序状态（待开始 / 执行中 / 确认中 / 已完成）× 用户视角（执行人 / 确认人 / 工序创建人 / 仅查看）呈现不同页面效果，是施工执行的最小操作单元。' }
        ] },
        { h: '页面结构', b: [
          { t: 'list', items: [
            '<b>头部状态区</b>：工序名 + 状态标签 + 流程条（有确认人 4 步：待开始 → 执行中 → 确认中 → 已完成；无确认人 3 步）+ 进度提示。',
            '<b>视角提示条</b>：当前视角（执行人 / 确认人 / 工序创建人 / 仅查看，多角色合并展示）+ 该状态下此角色可做什么的提示，可操作时高亮。',
            '<b>责任人员卡</b>：执行人 / 确认人（多确认人以状态胶囊展示）；<b>确认环节由确认人名单动态决定</b>——配置了确认人即需确认，未配置则执行完成即工序完成（流程条为 3 步版本）。创建人视角在允许阶段显示「选择 / 修改执行人」「选择 / 修改确认人」入口，未设置确认人时显示「未设置确认人」提示与「选择确认人」入口（可随时添加），锁定后显示不可修改提示；无确认人时不展示「无需确认 · 流程说明」静态占位行。',
            '<b>标准卡</b>：执行标准 / 确认标准 / 担责标准，展示工序实际配置的内容；<b>确认标准仅在工序配置了确认标准时展示</b>（未配置即不存在，与有无确认人无直接关联）。<b>执行标准 / 确认标准收起时，该标准卡内的「工艺参考示例」同步收起</b>，展开后同时恢复显示。',
            '<b>工艺参考示例展示与播放</b>：图片显示缩略图、视频显示封面图 + ▶ 角标 + 视频名。<b>真实端</b>点击图片唤起全屏大图预览、点击视频加载服务端 URL 并真正播放；<b>原型</b>仅作静态演示展示（不做上传与播放交互）。示例来源可将线下 Excel 模板中嵌入的图片与「封面图 + 视频名」媒体项导入生成。',
            '<b>执行记录区</b>：仅执行中 / 确认中 / 已完成展示，含图片 / 视频 / 描述与时间、提交人；<b>多次上传按次追加展示</b>，不替换历史记录。',
            '<b>确认记录区</b>：展示完整确认轨迹（<b>驳回与再次确认均留痕，按产生顺序</b>），每条标注「已确认 / 已驳回」+ 原因 + 影像 + 时间，非末条标注「历史」；无记录则整卡隐藏，待确认状态由上方确认人卡标识表达。',
            '<b>底部操作区</b>：按状态 × 角色渲染主按钮 / 禁用按钮；创建人配置人员的入口只在「责任人员」卡后方，底部不重复展示「选择执行人」。'
          ] }
        ] },
        { h: '状态定义与路径（执行人流程）', b: [
          { t: 'states', steps: [
            { k: '待开始', d: '执行人上传记录（前置未完成则禁用并提示）；创建人在「责任人员」卡后方选择 / 修改执行人与确认人，底部不重复展示「选择执行人」', cls: 'gray', arrow: '执行人上传记录 → 自动进入执行中 ↓' },
            { k: '执行中', d: '执行人可继续补传记录（<b>追加保留历史，不替换上一次</b>）；上传过记录后提交确认按钮解锁；创建人执行人已锁定、未提交前确认人仍可改', cls: 'orange', arrow: '有确认人：提交确认 → 确认中 ↓；无确认人：提交即完成 ↓' },
            { k: '确认中', d: '确认人可「确认通过 / 驳回」；<b>某人当前结论为 pass 且无驳回历史时</b>按钮为「已确认 · 等待其他确认人」，<b>已驳回者为「再次确认」</b>；执行人与确认人均已锁定', cls: '', arrow: '全部确认人当前结论均为 pass ↓' },
            { k: '已完成', d: '工序闭环；执行 / 确认记录只读', cls: 'green' }
          ] },
          { t: 'note', x: '已取消独立「开始执行」动作：<b>上传记录是执行起点</b>。<b>驳回不改变工序状态（仍为确认中）</b>，驳回后该确认人可再次确认（结论以追加方式留痕，不覆盖历史）；仅当全部确认人当前结论均为 pass 时工序才完成。整体验收工序在该施工项其余工序全部完成后才允许上传记录。' }
        ] },
        { h: '状态 × 视角操作矩阵', b: [
          { t: 'table', head: [{ x: '状态' }, { x: '执行人' }, { x: '确认人' }, { x: '工序创建人' }, { x: '仅查看' }], rows: [
            ['待开始', '<b>上传记录</b>（上传后进入执行中）', '等待执行（禁用）', '责任人员卡后方<b>选择 / 修改执行人 + 确认人</b>；底部为等待态，不单独展示「选择执行人」', '禁用'],
            ['执行中', '<b>上传记录（追加）+ 提交确认</b>（提交前二次确认，确认后直接流转、<b>不再弹出记录填写层</b>；未上传记录前提交禁用）', '等待提交（禁用）', '执行人已锁定；未提交前确认人可改', '禁用'],
            ['确认中', '已提交 · 等待确认（禁用）', '<b>确认通过 / 驳回</b>（驳回原因必填、图视选填）；已通过者为「已确认 · 等待其他确认人」，已驳回者为「再次确认」；再次确认为<b>追加轨迹</b>', '人员均已锁定', '禁用'],
            ['已完成', '只读', '只读', '只读', '只读']
          ] },
          { t: 'note', x: '操作函数内部做角色与状态双重校验（防 URL 绕过直接调用）；确认环节由确认人名单动态决定：有确认人走确认流程（流程条 4 步），无确认人执行完成即完成（流程条 3 步），创建人添加 / 清空确认人即实时切换，无需预先固定。' }
        ] },
        { h: '记录展示规则（按状态）', b: [
          { t: 'table', head: [{ x: '状态' }, { x: '执行记录卡' }, { x: '确认记录卡' }], rows: [
            ['待开始', '不展示', '<b>不展示（整卡隐藏）</b>'],
            ['执行中', '展示（未上传时显示空态提示；多次上传按次追加，标注第 N 次）', '<b>不展示（整卡隐藏）</b>'],
            ['确认中', '<b>展示</b>（影像 / 描述 / 提交人 / 时间；多次追加）', '<b>有实际记录才展示</b>（逐条标注已确认 / 已驳回 + 原因 + 时间，含驳回与再次确认轨迹；非末条标「历史」；无记录整卡隐藏）'],
            ['已完成 · 有确认人', '<b>展示</b>', '<b>有实际确认记录才展示</b>'],
            ['已完成 · 无确认人', '<b>展示</b>', '<b>不展示（整卡隐藏）</b>']
          ] }
        ] },
        { h: '创建人配置人员与锁定规则', b: [
          { t: 'table', head: [{ x: '人员' }, { x: '可配置阶段' }, { x: '锁定条件' }], rows: [
            ['执行人（单选）', '待开始；执行中且尚未上传记录', '<b>执行人上传过一次记录后</b>创建人不可再修改（保存时二次校验拦截 + 按钮隐藏）'],
            ['确认人（多选）', '待开始；执行中（尚未提交确认）', '<b>执行人提交确认后</b>（状态为确认中 / 已完成）创建人不可再修改']
          ] },
          { t: 'ol', items: [
            '创建人点击责任人员卡后方的「选择 / 修改执行人」→ 弹层从项目成员中单选，保存后工序即绑定该执行人（记录所选成员及其姓名，页面后续展示以此为准）；底部不单独展示「选择执行人」。',
            '创建人点击「选择 / 修改确认人」→ 弹层多选，保存后工序即绑定所选确认人名单（记录所选成员及其姓名）；<b>清空保存即转为无需确认</b>（执行完成即工序完成），未提交确认前可随时重新添加。',
            '改执行人 / 确认人均有二次拦截（保存函数校验状态 + 是否有执行记录），防止绕过 UI 直接调用。'
          ] }
        ] },
        { h: '字段规格与校验规则（执行 / 确认提交）', b: [
          { t: 'table', head: [{ x: '字段' }, { x: '必填' }, { x: '校验规则' }], rows: [
            ['执行媒体（图片 / 视频）', '<b style="color:var(--danger)">是</b>', '媒体或文字描述至少一项（最低数量口径）：不足不可提交，弹层内提示；<b>JPG / PNG / GIF / WebP / HEIC 图片、MP4 / MOV 视频，照片 ≤9 / 视频 ≤2、单文件 ≤20MB、视频 ≤60s</b>，自动压缩加水印（A3 不去位置信息），失败可重试（详见「七、全局规则 · 附件规格」）'],
            ['记录说明', '否', '文本 <b>0–200 字</b>，实时显示已输入字数 / 200，超出截断；展示于执行 / 确认记录'],
            ['实名资料登记', '<b style="color:var(--danger)">是</b>（姓名、手机号）', '上传执行 / 确认记录时触发实名资料登记门（字段规则见个人信息页）；身份证号选填，不阻断；提交确认沿用已上传记录，不重复校验']
          ] },
          { t: 'note', x: '记录说明在弹层内输入时实时计数，键盘收起即校验；提交前统一校验，超长时拦截并提示「记录说明最多 200 字」。' },
          { t: 'note', x: '<b>上传内容提示（C24）</b>：影像上传区下方固定提示「请勿上传含广告、二维码、网址或与施工无关的图片 / 视频，违规内容将被下架」，并提供就近「举报」入口跳本页投诉举报；对应《常见拒绝情形》3.2.9。同步展示规格「JPG / PNG / GIF / WebP / HEIC 图片、MP4 / MOV 视频，照片 ≤9 / 视频 ≤2、单文件 ≤20MB、视频 ≤60s，自动压缩加水印」。真机由后端接 <code>msgSecCheck</code> / <code>mediaCheckAsync</code> 做敏感词过滤，命中即拦截、不写入记录，不涉及人工审核；原型不演示该交互。规格与失败重试见「七、全局规则 · 附件规格」。' }
        ] },
        { h: '交互逻辑', b: [
          { t: 'flow', steps: [
            { k: '待开始', d: '执行人上传 / 创建人配置' },
            { k: '上传记录', d: '自动进入执行中' },
            { k: '提交确认', d: '二次确认后直接流转' },
            { k: '确认人确认 / 驳回', d: '驳回停留确认中，可再次确认' },
            { k: '已完成', d: '全员当前结论均 pass 才完成' }
          ] },
          { t: 'ol', items: [
            '上传记录：执行人点击「上传记录」→ 媒体 + 描述 → <b>追加</b>一条执行记录（保留此前每一次上传，页面按次展示）→ 状态待开始自动进入执行中（前置工序校验不通过则提示「前置工序未完成」）；创建人可在上传前于责任人员卡后方配置执行人 / 确认人。',
            '提交确认：执行人在执行中点击「提交确认」→ <b>弹窗提示「是否确认提交？提交后不可修改」</b>→ 点「确认提交」<b>直接流转，不再展示「提交执行记录」填写弹层、不追加记录</b>（沿用已上传的执行记录）；有确认人 → 状态确认中并给确认人生成「施工验证提醒」消息；无确认人「完成工序」同口径 → 直接已完成。',
            '确认：确认人在确认中点击「确认通过」→ <b>追加</b>一条 pass 结论；全部确认人当前结论均为 pass → 工序已完成。',
            '驳回：确认人在确认中点击「驳回」→ <b>驳回原因必填</b>（图片视频选填）→ <b>追加</b>一条 reject 结论并生成整改提醒；<b>工序状态保持「确认中」不变</b>，该确认人可点击「再次确认」提交 pass 结论（仍为追加，历史保留）。',
            '当前结论口径：某确认人当前结论 = 其<b>最后一条</b>确认记录的 result；无记录 = 待确认；全员当前均 pass 才完成，任一 reject 或待确认均停留确认中。',
            '施工项内全部工序完成 → 产生一条「施工项完成」消息（去重：每施工项仅 1 条）；施工项完成且配置了评价人 → 产生评价提醒。',
            '记录展示：执行记录仅执行中 / 确认中 / 已完成展示；确认记录展示完整轨迹（含驳回与再次确认，逐条标注结论 / 原因 / 时间，非末条标「历史」），无记录整卡隐藏。',
            '视角条与按钮随当前登录身份与工序状态实时重算。'
          ] }
        ] },
        { h: '权限与用户视角', b: [
          { t: 'table', head: [{ x: '视角' }, { x: '判定规则' }, { x: '页面差异' }], rows: [
            ['执行人', '当前用户为该工序执行人', '待开始可上传记录；执行中可上传 + 提交'],
            ['确认人', '当前用户在工序确认人名单内', '确认中可确认通过 / 驳回；已驳回可再次确认'],
            ['工序创建人', '当前用户为项目创建人（即工序创建人）', '待开始 / 执行中（未锁定前）可配置执行人与确认人；其余状态只读'],
            ['仅查看', '以上皆非的项目成员', '全禁用提示']
          ] }
        ] },
        { h: '边界与异常', b: [
          { t: 'list', items: [
            '前置工序未完成时「上传记录」不可用（前置工序校验 + 提示）。',
            '执行人上传过一次记录后创建人修改执行人被拦截（提示 + 按钮隐藏）；执行人提交确认后创建人修改确认人被拦截。',
            '执行中未上传记录时「提交确认 / 完成工序」按钮置灰，需先上传记录。',
            '提交确认 / 完成工序先弹二次确认：点「取消」不提交，状态、人员配置与执行记录均不变；点「确认提交」直接流转到确认中 / 已完成，不再展示记录填写弹层。',
            '驳回原因为空时拦截（必填），图片视频选填；驳回不改变工序状态（仍为确认中），且可再次确认。',
            '确认 / 驳回均以「追加」方式留痕，不覆盖历史；同一确认人多次结论按末条判定当前结论。',
            '全员当前结论并非均 pass 时工序绝不进入已完成；任一驳回或待确认均停留确认中。',
            '非确认人调用确认 / 驳回被拦截（角色校验，防 URL 绕过）。',
            '参数缺失 / 工序不存在 → 提示并返回进入前的页面。'
          ] }
        ] }
      ]
    },

    /* ---------- 工序详情：其余 6 个状态视角的精简需求描述 ----------
       只展示该视角相对公共规则的特殊点；完整公共内容由顶部 link 以抽屉内浮窗呈现。
       分流见 open() → processViewKey()。 */
    'pv-todo-noconfirm': {
      title: '工序详情 · 待开始 · 无确认人（本视角特殊规则）',
      sections: [
        { h: '本视角特殊规则', b: [
          { t: 'viewtip', x: '本视角 = <b>待开始</b> + <b>未配置确认人</b>。仅列公共需求之外的特殊点，通用规则见下方「查看公共需求描述」。' },
          { t: 'list', items: [
            '<b>流程条为 3 步</b>：待开始 → 执行中 → 已完成，<b>跳过「确认中」</b>；该工序<b>执行完成即工序完成</b>，无需确认环节。',
            '<b>责任人员卡</b>：无确认人时不展示「无需确认 · 流程说明」静态占位行；显示「未设置确认人」提示与「选择确认人」入口，创建人<b>可随时添加确认人</b>（添加后即切换为 4 步需确认流程）。',
            '<b>状态 × 视角</b>：执行人可上传记录（前置未完成则禁用并提示）；创建人在责任人员卡后方选择 / 修改执行人与确认人，底部不重复展示「选择执行人」；确认人 / 仅查看视角禁用。',
            '<b>记录区</b>：待开始状态执行记录与确认记录均不展示（整卡隐藏）。'
          ] },
          { t: 'link', doc: 'process-detail.html', sub: true, x: '查看工序详情公共需求描述' }
        ] }
      ]
    },
    'pv-doing-confirm': {
      title: '工序详情 · 执行中 · 有确认人（本视角特殊规则）',
      sections: [
        { h: '本视角特殊规则', b: [
          { t: 'viewtip', x: '本视角 = <b>执行中</b> + <b>已配置确认人</b>。仅列公共需求之外的特殊点，通用规则见下方「查看公共需求描述」。' },
          { t: 'list', items: [
            '<b>执行人</b>：可继续补传记录（<b>追加保留历史，不替换上一次</b>）；上传过记录后「提交确认」按钮解锁；提交前二次确认，确认后<b>直接流转、不再弹出记录填写层</b>。',
            '<b>创建人</b>：执行人已锁定（上传过一次记录后不可改）；<b>未提交前确认人仍可修改</b>。',
            '<b>确认人</b>：等待执行人提交（禁用）。',
            '<b>记录区</b>：执行记录展示（多次上传按次追加，标注第 N 次）；确认记录整卡隐藏（尚未产生）。',
            '<b>流转</b>：提交确认 → 状态进入「确认中」，给确认人生成「施工验证提醒」消息。'
          ] },
          { t: 'link', doc: 'process-detail.html', sub: true, x: '查看工序详情公共需求描述' }
        ] }
      ]
    },
    'pv-doing-noconfirm': {
      title: '工序详情 · 执行中 · 无确认人（本视角特殊规则）',
      sections: [
        { h: '本视角特殊规则', b: [
          { t: 'viewtip', x: '本视角 = <b>执行中</b> + <b>未配置确认人</b>。仅列公共需求之外的特殊点，通用规则见下方「查看公共需求描述」。' },
          { t: 'list', items: [
            '<b>流程条为 3 步</b>（无「确认中」）；执行人补传记录后按钮文案为<b>「完成工序」</b>（非「提交确认」）。',
            '<b>执行人</b>：可继续追加记录；上传过记录后「完成工序」解锁，点击 → 二次确认 → <b>直接完成工序</b>（不经确认环节、不弹记录填写层）。',
            '<b>创建人</b>：执行人已锁定；无确认人可配置，显示「未设置确认人」提示与「选择确认人」入口，可随时添加（添加后转为 4 步需确认流程）。',
            '<b>记录区</b>：执行记录展示（多次追加）；确认记录整卡隐藏。'
          ] },
          { t: 'link', doc: 'process-detail.html', sub: true, x: '查看工序详情公共需求描述' }
        ] }
      ]
    },
    'pv-confirming': {
      title: '工序详情 · 确认中 · 待确认（本视角特殊规则）',
      sections: [
        { h: '本视角特殊规则', b: [
          { t: 'viewtip', x: '本视角 = <b>确认中</b>（必然有确认人）。仅列公共需求之外的特殊点，通用规则见下方「查看公共需求描述」。' },
          { t: 'list', items: [
            '<b>确认人</b>：可「确认通过 / 驳回」两个操作——<b>驳回原因必填</b>、图片视频选填；<b>驳回不改变工序状态（仍为确认中）</b>，驳回后该确认人可「再次确认」，再次通过时以<b>追加</b>方式留痕（不覆盖历史）。',
            '<b>按钮态</b>：未表态 → 「确认通过 / 驳回」；已通过且无驳回历史 → 「已确认 · 等待其他确认人」+「驳回」；已驳回 → 「再次确认」+「驳回」。',
            '<b>执行人</b>：已提交 · 等待确认（禁用）；收到驳回提醒后可整改，但工序状态不变。',
            '<b>创建人</b>：执行人与确认人均已锁定，只读。',
            '<b>记录区</b>：执行记录展示；确认记录展示<b>完整轨迹</b>（含驳回、再次确认，逐条标注已确认 / 已驳回 + 原因 + 时间，非末条标「历史」），无记录整卡隐藏。',
            '<b>流转</b>：<b>仅当全部确认人当前结论均为 pass 时</b> → 工序完成；任一人为 reject 或待确认 → 停留确认中。'
          ] },
          { t: 'link', doc: 'process-detail.html', sub: true, x: '查看工序详情公共需求描述' }
        ] }
      ]
    },
    'pv-done-confirm': {
      title: '工序详情 · 已完成 · 有确认人（本视角特殊规则）',
      sections: [
        { h: '本视角特殊规则', b: [
          { t: 'viewtip', x: '本视角 = <b>已完成</b> + <b>有确认人</b>。仅列公共需求之外的特殊点，通用规则见下方「查看公共需求描述」。' },
          { t: 'list', items: [
            '<b>全视角只读</b>：执行人 / 确认人 / 创建人 / 仅查看均无操作按钮，执行与确认记录只读。',
            '<b>流程条为 4 步</b>且全部 past；执行人与确认人均已锁定。',
            '<b>记录区</b>：执行记录展示；确认记录<b>有实际确认记录才展示</b>（已完成且有确认人）。',
            '<b>流转终点</b>：施工项内全部工序完成 → 产生一条「施工项完成」消息（每施工项仅 1 条，去重）；配置评价人则产生评价提醒。'
          ] },
          { t: 'link', doc: 'process-detail.html', sub: true, x: '查看工序详情公共需求描述' }
        ] }
      ]
    },
    'pv-done-noconfirm': {
      title: '工序详情 · 已完成 · 无确认人（本视角特殊规则）',
      sections: [
        { h: '本视角特殊规则', b: [
          { t: 'viewtip', x: '本视角 = <b>已完成</b> + <b>无确认人</b>。仅列公共需求之外的特殊点，通用规则见下方「查看公共需求描述」。' },
          { t: 'list', items: [
            '<b>全视角只读</b>：执行人 / 创建人 / 仅查看均无操作按钮，执行记录只读。',
            '<b>流程条为 3 步</b>（待开始 → 执行中 → 已完成，无确认中）且全部 past。',
            '<b>记录区</b>：执行记录展示；<b>确认记录整卡隐藏</b>（无确认人、无确认记录）。',
            '<b>流转终点</b>：执行人「完成工序」后直接完成；施工项内全部工序完成 → 产生一条「施工项完成」消息（每施工项仅 1 条，去重）。'
          ] },
          { t: 'link', doc: 'process-detail.html', sub: true, x: '查看工序详情公共需求描述' }
        ] }
      ]
    },

    'message-list.html': {
      title: '消息页需求描述',
      sections: [
        { h: '功能定位', b: [
          { t: 'p', x: '<b>站内消息中心</b>：按类型分区展示施工验证提醒、验收驳回、加入审批、评价提醒等。审批类消息执行<b>去重口径</b>：同一申请只保留一张「需同意 / 驳回」审批卡，处理后原位留痕。' }
        ] },
        { h: '消息触发总览（统一口径）', b: [
          { t: 'p', x: '全部站内消息仅由以下操作触发，一表收口、与原型示例数据一一对应（与代码 <code>addMessage / addDyn / notifyItemEval</code> 产物一致）；各消息的详细交互规则见下方「交互逻辑」及对应页面章节。其余操作（工序完成、施工项全部工序完成、创建项目 / 模板引用、新建施工阶段、加入项目审批出结果）均<b>不生成消息</b>。' },
          { t: 'table', head: [{ x: '触发操作' }, { x: '消息（分组 Tab）' }, { x: '接收人' }, { x: '去重与备注' }], rows: [
            ['执行人提交执行记录（需确认工序）', '施工验证提醒（施工确认）', '该工序确认人（targetConfirmers，文案点名「请 X 确认」）', '每次提交 1 条，携工序三级定位可点击直达确认。示例：m-7（闭水试验·王强提交→陈庄）'],
            ['确认人驳回', '施工验收驳回（施工确认）', '该工序<b>执行人</b>（定向 toUser）', '工序停留确认中；驳回原因随消息携带，提示整改后再次确认。示例：m-6（闭水试验·陈庄驳回→王强）'],
            ['施工项完成且已指定评价人', '评价提醒（施工确认）', '仅该施工项指定评价人（toUser 定向）', '每施工项仅 1 条；已评价不再发；未指定评价人不发。示例：m-3（给水·定向陈庄）'],
            ['小程序内人员邀请发出', '项目邀请决策卡（邀请 Tab）', '<b>被邀请人</b>', '直读邀请数据渲染（「X 邀请你加入项目…」），不另产生提醒消息，避免双卡。示例：iv-2 / iv-3'],
            ['被邀请人同意加入小程序', '加入提醒（审批 Tab）', '<b>平台管理员</b>（toUser 定向）', '登记完成留痕提示。示例：m-5（赵六加入→管理员陈庄）'],
            ['被邀请人同意加入项目', '加入审批待办卡（审批 Tab）', '<b>项目具有审批权限的人员</b>（创建人 / 被授予「用户加入项目审批」权限的成员）', '直读邀请数据渲染待审批卡（同意 / 驳回按钮），不产生独立提醒消息。示例：iv-1'],
          ] },
          { t: 'note', x: '<b>示例数据与表一一对应</b>：消息种子 m-7 / m-6 / m-3 / m-5 覆盖四类提醒消息，邀请决策卡与审批待办卡由邀请记录直读渲染（iv-1 为 accepted 待审批卡示例、iv-2 / iv-3 为 invited 决策卡示例）；除此之外不再有其他消息示例。' }
        ] },
        { h: '页面结构', b: [
          { t: 'list', items: [
            '<b>独立页面</b>：不展示底部主导航；顶部状态栏 + 导航栏含返回箭头（默认返回「我的」，支持 from 参数指定入口页）+ 微信原生胶囊占位。',
            '<b>批量操作条</b>：分组 Tab 下方常驻，左侧显示当前用户可见消息的未读条数，右侧「全部已读」按钮；无未读消息时置灰为「已全读」。',
            '<b>消息分组</b>：三个 Tab —— 施工确认（验证提醒 / 验收驳回 / 评价提醒）/ 项目邀请（邀请决策卡）/ 加入审批（待审批卡与留痕卡）。',
            '<b>审批卡（待处理）</b>：申请人 + 项目 + 操作按钮（同意 / 驳回），警示色样式。',
            '<b>留痕卡（已处理）</b>：同一条申请原位转换为结果标识（已同意为绿色标识 / 已驳回为红色标识）+ 置灰 + 说明文字「审批已完成，记录留痕」。',
            '<b>身份切换（演示）</b>：手机框外控件，切换后消息列表按当前身份重渲染。'
          ] }
        ] },
        { h: '交互逻辑', b: [
          { t: 'ol', items: [
            '消息生成口径：统一以「消息触发总览（统一口径）」表为准；施工项完成 / 评价提醒的完整交互规则见下条与对应页面章节。',
            '<b>评价提醒（S6）</b>：施工项全部工序完成时，系统给该施工项<b>指定评价人</b>发送 1 条「评价提醒」（展示在「施工确认」Tab，⭐ 图标，未读提示「· 去评价」）；文案「您是施工项「X」的评价人，该施工项全部工序已完成，点击前往评价」；<b>仅评价人本人可见</b>（定向 toUser）；点击跳转该施工项评价页（<code>evaluation.html?tid&iid&from=message-list.html</code>），评价页按参数只看本阶段本施工项；去重口径：同一施工项仅提醒一次，评价人已提交评价后不再提醒，未指定评价人不发。<b>种子示例</b>：消息 m-3 — 西安全屋整装 · 水电施工阶段 · 施工项「给水」（全部工序已完成、已指定陈庄为评价人、尚未评价），默认登录（陈庄）打开即可在「施工确认」Tab 看到该提醒并点击进入其评价页（示例 m-3）。',
            '审批 Tab 渲染：遍历邀请记录，accepted 渲染待审批卡（有审批权者可见操作按钮），approved / rejected 渲染留痕卡。',
            '同意 / 驳回 → 更新邀请状态 → 原卡转留痕 → 角标数减少；被邀请人成为正式成员（同意）。',
            '<b>「已读」操作逻辑</b>：① <b>未读标识</b>——卡片标题右侧蓝点、分组 Tab 角标、批量条未读统计、我的页消息角标四处联动，均按当前用户可见的未读消息计算；② <b>单条已读</b>——点击消息卡即标为已读：可跳转消息（验证提醒 / 驳回 / 评价提醒 / 施工完成类）在<b>跳转同时</b>标已读，跳转目标失效时（施工项 / 工序已被删除）原地标已读并 toast 提示；不可跳转消息点击仅标已读并 toast「已标记为已读」；③ <b>批量已读</b>——「全部已读」将当前用户可见的<b>全部未读消息</b>一次性标为已读，toast 显示处理条数；邀请决策卡与加入审批卡来自邀请记录状态机（待处理 / 留痕），<b>不参与已读</b>，不受批量已读影响；④ <b>已读效果</b>——仅清除蓝点与未读计数，消息内容、点击跳转能力、待审批卡与留痕卡均不受影响；⑤ 已读状态随当前身份（演示切换）各自独立。',
            '点击顶部返回箭头回到入口页（无 from 参数时回「我的」）；从业务详情跳回消息页时保留原分组与已读状态。',
            '消息角标（我的页）按当前用户未读数统计。'
          ] }
        ] },
        { h: '状态定义与路径（审批消息）', b: [
          { t: 'states', steps: [
            { k: '审批卡', d: '申请待处理，展示同意 / 驳回操作', cls: 'orange', arrow: '同意 / 驳回 ↓' },
            { k: '留痕卡', d: '原位标识结果（已同意 / 已驳回）并置灰，不再产生新消息', cls: 'gray' }
          ] },
          { t: 'note', x: '去重规则：同一条申请全程只有一张卡，状态变化在原卡上留痕；「提醒类」与「审批卡」不再同时出现两条。' }
        ] },
        { h: '权限与用户视角', b: [
          { t: 'table', head: [{ x: '身份' }, { x: '审批 Tab 能力' }], rows: [
            ['项目创建人 / 被授予「用户加入项目审批」权限的成员', '对待审批卡可见同意 / 驳回按钮'],
            ['未被授权的其他成员', '只读查看申请与留痕'],
            ['申请人本人', '查看自己的申请进度（留痕）']
          ] }
        ] },
        { h: '边界与异常', b: [
          { t: 'list', items: [
            '同一申请重复同意 / 驳回被状态机拦截。',
            '无未读消息时「全部已读」置灰并提示「暂无未读消息」。',
            '消息空态居中展示引导。',
            '演示身份切换后角标、未读统计与列表即时联动。'
          ] }
        ] }
      ]
    },

    'project-invite.html': {
      title: '项目邀请记录与审批需求描述',
      sections: [
        { h: '功能定位', b: [
          { t: 'p', x: '<b>项目层级的<b>邀请记录</b>与<b>加入审批</b>页</b>：展示本项目已发出的邀请（发起方反馈：等待对方打开 / 对方已打开 / 已扫码 / 已同意 / 已放弃）→ 对方接受 → 项目审批人（创建人或被授予「用户加入项目审批」权限的成员）审批（同意 / 驳回）→ 结果留痕。<b>发起邀请的动作已前移到项目详情内的「邀请成员加入」弹层</b>，本页保留「发起邀请」快捷入口 + 记录 + 审批。与消息页审批 Tab 共用同一数据与去重口径。' },
          { t: 'note', x: '<b>访问门槛</b>：本页展示的是<b>项目内部数据</b>（邀请记录 + 加入申请）。按需求口径，<b>未加入项目的人无法查看本页</b>——包括待审核申请者、被邀请人、扫码访客。此类身份打开本页时展示<b>「无访问权限」状态</b>（隐藏 Tab 与全部项目内部数据，仅保留返回出口），并按其申请状态提示「已提交加入申请，等待审批」或「尚未加入该项目」。判定口径统一由 <code>Store.canViewProject</code> 收口（详见全局规则「项目内部页面访问守卫」）。' }
        ] },
        { h: '页面结构', b: [
          { t: 'list', items: [
            '<b>发起邀请</b>：一行入口，点击打开<b>邀请方式弹层</b>（与项目详情内的邀请入口同一套实现：微信好友邀请 / 二维码邀请 / 小程序内人员邀请）。',
            '<b>审批 Tab</b>：待审批卡（同意 / 驳回）+ 已处理留痕卡（结果色标识 + 置灰 + 说明文字）。',
            '<b>成员列表联动</b>：审批通过后成员列表即时新增该成员。',
            '<b>本项目已发出的邀请</b>：按来源渠道分展示——小程序内邀请显示接收人姓名；<b>微信分享邀请在好友点开前显示「等待对方打开」</b>（单聊分享无 shareTicket，平台此时不知接收人是谁）；<b>二维码邀请按扫码人逐条展示，并显示该码累计扫码人数</b>。'
          ] }
        ] },
        { h: '交互逻辑', b: [
          { t: 'ol', items: [
            '小程序内人员邀请 / 微信好友邀请发出 → 邀请记录状态 invited（被邀请人视角可见待接受邀请）。',
            '<b>二维码邀请发出 → 仅生成二维码实例（scene 短 token），不预建邀请；扫码落地后按当前登录用户幂等建一条 via=qr 的邀请</b>。',
            '被邀请人接受 → accepted，进入审批队列；项目创建人 Tab 头出现待审批角标。',
            '审批人（创建人或被授予「用户加入项目审批」权限的成员）同意 → approved：被邀请人加入 memberIds，产生留痕；驳回 → rejected：仅留痕记录，可重新邀请。',
            '审批操作不额外生成「提醒」消息（与消息页去重口径一致），结果在原卡留痕。',
            '微信好友邀请 → 打开分享卡片预览弹层 → 转发给好友（微信原生面板，<b>一次仅可选 1 个会话</b>）→ 好友点开落地链接 → 同意后进入本项目审批队列；<b>二维码邀请 → 保存 / 转发小程序码海报 → 多人扫码 → 各自进入落地页同意后进入本项目审批队列</b>。'
          ] },
          { t: 'flow', steps: [
            { k: '发起邀请', d: 'invited' },
            { k: '被邀请人接受', d: 'accepted' },
            { k: '审批人审批', d: '同意 / 驳回' },
            { k: '结果留痕', d: 'approved / rejected' }
          ] },
          { t: 'link', doc: 'invite-accept.html', x: '查看「邀请落地页与邀请渠道规则」完整描述（分享 / 扫码链路 · 数据形态 · 边界异常）' }
        ] },
        { h: '状态定义与路径', b: [
          { t: 'states', steps: [
            { k: 'invited', d: '已邀请待接受', cls: 'orange', arrow: '被邀请人接受 ↓', br: '超时 / 撤回：原型内不做撤回（口径已定：撤回永久不做）' },
            { k: 'accepted', d: '已接受待审批', cls: '', arrow: '审批人审批 ↓' },
            { k: 'approved', d: '已加入项目', cls: 'green', br: 'rejected：驳回留痕（记录保留，可重新发起）' }
          ] }
        ] },
        { h: '权限与用户视角', b: [
          { t: 'table', head: [{ x: '身份' }, { x: '能力' }], rows: [
            ['项目创建人 / 被授予「用户加入项目审批」权限的成员', '审批（同意 / 驳回）、查看全部申请与留痕'],
            ['项目成员（无审批权）', '只读：查看本项目邀请记录与申请进度'],
            ['<b>未加入项目的用户</b>（待审核申请者 / 被邀请人 / 扫码访客）', '<b>无访问权限</b>：本页整体不可见，仅展示「无访问权限」状态与返回出口']
          ] },
          { t: 'note', x: '<b>「被邀请人查看自己申请进度」的口径已调整</b>：被邀请人在<b>审批通过前尚未加入项目</b>，因此<b>看不到本页</b>——其申请进度通过<b>落地页结果页</b>（「等待审核」）与<b>消息中心</b>（审批结果通知）获知；审批通过、正式加入成员后方可打开本页。' }
        ] },
        { h: '边界与异常', b: [
          { t: 'list', items: [
            '重复邀请同一在册成员被拦截。',
            '驳回后邀请记录保留（留痕），可重新发起新邀请。',
            '审批按钮仅创建人可见；非创建人只读。',
            '<b>未加入项目的用户访问本页</b> → 展示「无访问权限」状态，<b>不泄露任何邀请记录与申请明细</b>；待审核申请者额外提示「已提交加入申请，等待项目审批人审核」。',
            '<b>审批通过即写入成员名单</b> → 审批人点「同意加入」后被邀请人立即成为成员，落地页结果页由「等待审核」转为「已加入」并给出「查看项目」入口。'
          ] }
        ] },
        { h: '原型演示设施（非产品功能）', b: [
          { t: 'p', x: '本页在<b>手机框外</b>提供「身份切换（演示）」面板，界面内不出现任何演示字样。' },
          { t: 'list', items: [
            '<b>按准入分组</b>：面板条目按「<b>本项目成员</b>（已加入 · 可查看本页）」与「<b>非本项目成员 / 访客</b>（未加入项目 · 无权查看）」两组呈现，组标题直接说明各自的准入结果。',
            '<b>访客身份在本页的唯一意义</b>：<b>验证访问拦截</b>——切到访客后本页落到「无访问权限」状态，用于确认「未加入项目无法查看项目内部页面」这一需求口径落地；<b>不提供</b>可操作的项目内部数据视角。',
            '<b>扫码访客（扫码进入落地页后产生）</b>同属「非本项目成员」组：其邀请记录需本人在落地页同意后才变为「已同意待审批」，本人尚未加入，同样只能看到「无访问权限」。'
          ] }
        ] }
      ]
    },


    'invite-accept.html': {
      title: '接受邀请（落地页）与邀请渠道规则需求描述',
      sections: [
        { h: '页面定位', b: [
          { t: 'p', x: '<b>微信分享与二维码邀请共用的落地页</b>：好友从微信会话点击小程序卡片（<code>iv</code> 邀请ID + <code>t</code> token），或扫码小程序码（<code>scene</code> 短 token）后进入本页。页面完成登录判断、凭据校验、身份回填，最终呈现「同意加入 / 拒绝」决策或处理结果。<b>本页同时支持两类被邀请人</b>——<b>未加入小程序</b>（未注册：同意后先填写个人资料完成注册）与<b>已加入小程序</b>（已登记：同意后直接进入审批 / 加入流程）；两类身份在决策区以身份状态条区分，已是项目成员的接收人改为「查看项目」引导。' },
          { t: 'note', x: '本页无导航栏返回箭头（好友从微信直接进入，无上一级页面语义）；无效链接统一落到「返回首页」出口。' }
        ] },
        { h: '页面结构', b: [
          { t: 'list', items: [
            '<b>品牌区</b>：品牌标识（「家」字 logo）+ 邀请标题 + 一句话说明（项目层级显示项目名与「一起盯紧装修每一步」，小程序层级显示「登录即完成注册，共享装修进展」）。',
            '<b>邀请详情卡</b>：顶部邀请人卡片（头像首字 + 姓名 + 来源提示：微信分享为「邀请你加入」，扫码为「通过二维码邀请你」）+ 明细行——项目名、项目地址、加入方式、<b>邀请方式</b>、邀请人身份。<b>明细行不重复邀请人姓名</b>，<b>不含当前施工阶段与链接有效期</b>。',
            '<b>操作区</b>：「拒绝」「同意加入」双按钮；点击「同意加入」进入<b>「完善个人资料」填写步骤</b>（姓名、手机号必填，身份证号选填，可暂不提供），保存后写入邀请状态；<b>拒绝无需填写资料</b>。',
            '<b>被邀请人身份状态条（项目层级邀请）</b>：决策区邀请详情卡下方按被邀请人身份展示状态提示——<b>未加入小程序</b>（未注册用户）：橙色条「你尚未加入小程序 · 同意后先完成注册（登录即注册），再等待项目审批人审核」，「加入方式」明细行同步显示「同意后先完成注册（登录即注册），再由项目审批人审批」；<b>已加入小程序 · 未加入该项目</b>（非该项目成员的注册用户）：蓝色条「你已加入小程序 · 尚未加入该项目 · 同意后需项目审批人审核，审核通过才可查看项目」。小程序层级邀请不展示状态条（登录即注册，无状态差异）。',
            '<b>已是项目成员</b>：主操作替换为「查看项目」，并说明无需重复加入。',
            '<b>结果页</b>：<b>等待审核</b>（项目层级已同意待审批）/ 已加入 / 已拒绝邀请 / 申请未通过 / 该邀请已处理，配对应图标与后续说明；<b>主出口仅「审核通过、已加入」时为「查看项目」，其余（等待审核 / 已拒绝 / 已驳回）一律「返回首页」</b>。',
            '<b>失效页</b>：邀请链接无效 / 你已在项目中（改为查看项目引导）。'
          ] }
        ] },
        { h: '功能定位', b: [
          { t: 'p', x: '<b>微信分享</b>是「一人一链接」邀请：发起方把带 <code>iv</code> / <code>t</code> 的落地链接分享到微信会话，好友点开进入本页决策；<b>二维码邀请</b>是「一码多人」入口：发起方生成小程序码海报（<code>scene</code> 短 token），可被保存或转发，每个扫码人进入本页后各自建一条邀请。两条链路共用本页的决策与结果页，项目层级与小程序层级仅终态不同。' },
          { t: 'note', x: '<b>本章为两条链路的共用规则</b>，约束「我的 → 邀请」与「项目详情 → 邀请成员加入」中的微信好友邀请 / 二维码邀请入口。' }
        ] },
        { h: '微信平台能力硬约束（决定全部设计形态）', b: [
          { t: 'p', x: '本功能的所有交互均在微信小程序平台能力范围内实现，<b>不设计微信无法提供的交互</b>。以下四条为硬约束，不可突破：' },
          { t: 'table', head: [{ x: '约束' }, { x: '说明' }, { x: '对本功能的影响' }], rows: [
            ['<b>转发面板单选</b>', '微信转发面板一次只能选中 <b>1 个会话</b>（一个好友或一个群），<b>无法多选好友</b>；开启 withShareTicket 时官方明确「选择联系人的时候只能选择一个目标」', '产品上<b>不提供「选择 1-多个好友」的交互</b>；需要一次触达多人时，引导转发到<b>群聊</b>'],
            ['<b>拿不到好友列表</b>', '小程序<b>无法读取用户的微信好友列表</b>（无 getFriendList 类接口）', '平台内<b>不做「好友选择器」</b>；已在册的平台用户走「小程序内人员邀请」通道，与微信分享并列而非合并'],
            ['<b>卡片字段有限</b>', '分享卡片仅 <code>title</code> / <code>imageUrl</code> / <code>path</code> 三个开发者可控字段，<b>没有「描述」字段</b>', '好友看到的"内容"= 标题 + 封面 + 微信强制的「小程序」标识；更多上下文（如项目地址、阶段）由落地页渲染，不塞进卡片'],
            ['<b>单聊无 shareTicket</b>', '官方明确：转发非私密消息时，<b>只有转发到群聊中打开才可以获取到 shareTicket，单聊没有</b>', '<b>单聊场景下，好友点开卡片之前平台无法得知接收人是谁</b>→ 分享记录必须支持「接收人未绑定」态']
          ] },
          { t: 'note', x: '补充：微信强制在卡片上显示「小程序」标识与小程序名称，<b>开发者不可去除</b>；分享者昵称由微信自行渲染，<b>不可控</b>。' }
        ] },
        { h: '分享卡片规格', b: [
          { t: 'table', head: [{ x: '字段' }, { x: '项目层级' }, { x: '小程序层级' }, { x: '约束' }], rows: [
            ['<code>title</code> 标题', '邀请你加入「{项目名}」', '邀请你加入家装服务平台', '<b>建议 ≤14 字</b>，超出被微信截断'],
            ['<code>imageUrl</code> 封面', '<b>品牌标识（「家」字 logo）</b>', '<b>品牌标识（「家」字 logo）</b>', '比例 <b>5:4</b>（建议 500×400）；PNG / JPG；≤128KB；网络图须 HTTPS 且域名在合法域名列表'],
            ['<code>path</code> 落地路径', '/pages/invite-accept?iv={邀请ID}&amp;t={token}', '/pages/invite-accept?iv={邀请ID}&amp;t={token}', '必须以 <code>/</code> 开头的绝对路径；参数值须 <code>encodeURIComponent</code> 转义'],
            ['（微信渲染，不可控）', '小程序名称 + 分享者昵称 + 「小程序」标识', '同左', '开发者无法设置或移除']
          ] },
          { t: 'p', x: '<b>标题为何不带邀请人姓名</b>：项目层级标题「邀请你加入「{项目名}」」约 13 字，已接近微信 14 字上限；再前置邀请人姓名将溢出截断。邀请人身份由<b>微信强制渲染的分享者昵称</b>承担（卡片下方「{小程序名} · {转发者} 转发」），信息不丢失。' },
          { t: 'p', x: '<b>品牌标识</b>：主页面左上角展示的「家」字 logo（品牌渐变圆角底 + 上方屋顶装饰线 + 放大的「家」字主体，字为主、屋顶为辅），作为主页面品牌锚点，同时作为分享卡片封面图源，主页面与分享卡片视觉一致。' },
          { t: 'note', x: '原型的分享弹层（shareMask）<b>只做精简预览</b>：卡片预览 + 主要目的 + 分享链路，<b>不展示字段规格、封面尺寸与落地链接明细</b>（这些属于规则说明，留在本文档与框外注记条）；真实端由微信原生面板渲染。' },
          { t: 'p', x: '<b>弹层自建容器</b>：<code>js/share.js</code> 与 <code>js/invite-way.js</code> 在打开时自行创建弹层容器并挂到手机框内，任意页面引入脚本即可调用，无需各页手写弹层容器。' }
        ] },
        { h: '分享侧交互流程', b: [
          { t: 'ol', items: [
            '发起方点击「微信好友邀请」→ 打开<b>分享卡片预览弹层</b>：只展示<b>卡片预览、主要目的、分享链路</b>三项，不展开字段规格与链接明细（规格见本页「分享卡片规格」章节）。',
            '点击「转发给好友」→ 真实端唤起<b>微信原生转发面板</b>（原型以提示模拟，面板由微信渲染，界面内不出现演示字样）。',
            '<b>微信面板内一次只能选 1 个会话</b>：选一个好友，或选一个群聊（多人触达走群）。',
            '好友在<b>微信会话窗</b>收到小程序卡片（<b>不在平台消息中心</b>）。',
            '<b>不提供「复制邀请链接」入口</b>：可复制拉起小程序的 URL Link 最长 30 天且单人可访问，与「长期有效」承诺冲突；跨端分发统一走小程序码 / 海报（见「二维码邀请链路」）。'
          ] },
          { t: 'flow', steps: [
            { k: '发起分享', d: '生成邀请记录' },
            { k: '微信转发', d: '单选 1 个会话' },
            { k: '好友收到', d: '会话窗卡片' },
            { k: '点击打开', d: '进入落地页' },
            { k: '同意 / 拒绝', d: '按层级分流' }
          ] }
        ] },
        { h: '二维码邀请链路（一码多扫）', b: [
          { t: 'ol', items: [
            '发起方打开「二维码邀请」→ <b>生成二维码实例</b>（含短 token / 发起人 / 项目归属 / 扫码人数），不预建邀请记录；关闭海报不撤销该码。',
            '真实端用 <code>wxacode.getUnlimited</code> 生成小程序码，<code>page</code> 固定为落地页，<code>scene</code> 仅放短 token（微信限制最多 32 个可见字符，不能携带中文或 <code>%</code>）；原型为占位图并保留同一 token 链路。',
            '发起方可<b>保存海报 / 转发海报</b>到好友或群聊；同一码可被多人扫码。',
            '<b>海报形态</b>：竖版合成图，自上而下为——品牌头（平台标识 + 平台名）→ 邀请标题（含项目名 / 平台通用）→ 小程序码（<code>scene</code> 短 token）→ 扫码说明（项目层级「同意后由项目审批人确认」，小程序层级「登录即完成注册」）→ 发起人 / 项目信息 → 底部「二维码永久有效 · 多人扫码各自加入」。',
            '<b>被转发人看到的形态</b>：转发海报后，被转发人在微信会话收到的是<b>图片消息</b>（与小程序卡片不同，无「小程序」角标，不在平台消息中心）；点开图片查看大图，长按 / 扫码识别图中二维码 → 按 <code>scene</code> 进入邀请落地页；也可把图片保存到相册后再扫码。',
            '扫码进入落地页 → 未登录先登录后回跳 → 按 <code>scene</code> 找到二维码实例 → <b>按当前登录用户幂等建一条 <code>via=qr</code> 的邀请</b>（同一人重复扫同一码返回原记录）。',
            '后续同意 / 拒绝、实名资料登记门、审批与结果页<b>完全复用分享链路</b>：项目层级 accepted → 等待审核，审批通过才加入；小程序层级 joined。'
          ] },
          { t: 'table', head: [{ x: '层级' }, { x: '扫码后邀请状态' }, { x: '发起方可见' }], rows: [
            ['项目层级', '<code>invited → accepted → approved / rejected</code>', '该扫码人姓名 + 累计扫码人数 + 审批进度'],
            ['小程序层级', '<code>invited → joined</code>', '该扫码人姓名 + 累计扫码人数 + 已加入']
          ] },
          { t: 'note', x: '<b>与分享的关键差异</b>：分享链接在首个接收人打开后即绑定该人，重复打开不会生成第二条邀请；二维码海报面向多人转发，因此以「二维码实例 + 一人一邀请」建模，避免第二人扫码被误判为「该邀请已处理」。' }
        ] },
        { h: '接收侧落地流程（invite-accept 落地页）', b: [
          { t: 'ol', items: [
            '<b>入口</b>：微信卡片打开带 <code>iv</code> / <code>t</code> 的链接，或扫码小程序码打开带 <code>scene</code> 的链接。',
            '<b>登录判断</b>：未登录 → 跳登录页，登录成功后<b>回跳原落地页</b>（带 return 参数，分享 / 扫码上下文不丢失）。',
            '<b>凭据校验</b>：分享按 token 匹配邀请记录、扫码按 scene 匹配二维码实例；匹配不到 → 展示「邀请链接无效 / 二维码无效」+「返回首页」。',
            '<b>状态校验</b>：邀请已被处理（已同意 / 已拒绝 / 已加入 / 已驳回）→ 直接展示<b>处理结果页</b>，<b>不再出现「同意加入 / 拒绝」等可操作入口</b>；<b>已同意待审批（accepted）→ 标题「等待审核」，说明「审核结果会通过消息通知你」，主出口「返回首页」——此时尚未加入成员，按需求<b>不可查看项目</b></b>；已加入（approved / joined）→ 标题「已加入」，主出口「查看项目」；已拒绝 / 已驳回 → 主出口「返回首页」（未成为成员，不引导进项目）。',
            '<b>身份回填</b>：分享由首个打开者回填接收人（userId / targetName）并记录打开时间 → 发起方侧可见「对方已打开」；<b>扫码按当前登录用户幂等建邀请</b>，同一人重复扫同一码返回原记录，不同扫码人各自一条。',
            '<b>已是项目成员</b>：不再提供「同意加入」入口，主操作改为「查看项目」并说明无需重复加入。',
            '<b>身份状态呈现（决策区）</b>：按被邀请人与项目的关系分流——<b>未加入小程序</b>（未注册用户）：决策区顶部橙色身份状态条「尚未加入小程序 · 同意后先完成注册（登录即注册），再等待项目审批人审核」，加入方式行同步说明先注册再审批；<b>已加入小程序 · 未加入该项目</b>：蓝色身份状态条「同意后需项目审批人审核，审核通过才可查看项目」；<b>已是项目成员</b>：见上条（无决策区）；小程序层级邀请不展示状态条。原型用框外「身份切换」演示两种效果（访客周师傅 = 未加入小程序）。',
            '展示<b>邀请详情</b>：顶部邀请人卡片（头像 + 姓名 + 来源提示）+ 明细行——项目名、项目地址、加入方式、<b>邀请方式</b>、邀请人身份。<b>邀请人姓名不在明细行重复</b>；<b>不展示当前施工阶段与链接有效期</b>（阶段属项目信息、有效期属规则说明，均不进入邀请决策信息）。',
            '点击「同意加入」→ 进入<b>「完善个人资料」填写步骤</b>：<b>未加入小程序</b>（未注册）的被邀请人无论记录中是否已有资料，一律弹出资料填写表单并按<b>首次登记</b>处理（表单不回填）——姓名、手机号必填，头像、身份证号选填（填写身份证号需单独同意），个人介绍选填，点击「保存并继续」完成登记后再写入邀请状态；<b>已注册用户</b>按资料校验分流：资料已齐直接写入状态、不重复弹出，缺姓名 / 手机号则弹出补全（回填已有值）。点击「拒绝」→ 邀请作废（<b>拒绝无需填写资料</b>）。'
          ] },
          { t: 'table', head: [{ x: '层级' }, { x: '同意后的状态' }, { x: '终态' }, { x: '后续' }], rows: [
            ['项目层级', '<code>accepted</code>', '<b>等待审核</b>（尚未加入成员，<b>不可查看项目</b>）', '审批人审批通过（approved）→ 正式加入成员名单、<b>方可查看项目</b>；驳回（rejected）→ 仅留痕'],
            ['小程序层级', '<code>joined</code>', '直接加入', '登录即完成注册，无审批环节；保留一条「加入提醒」留痕']
          ] },
          { t: 'p', x: '<b>被邀请人身份分流（本页同时支持「已加入 / 未加入小程序」两类被邀请人）</b>：' },
          { t: 'table', head: [{ x: '被邀请人身份' }, { x: '项目层级邀请 · 同意后' }, { x: '小程序层级邀请 · 同意后' }], rows: [
            ['<b>未加入小程序</b>（未注册）', '橙色身份状态条 → 填写个人资料（首次登记，表单不回填，姓名 / 手机号必填）→ <code>accepted</code> 等待项目审批', '填写个人资料（首次登记）→ <code>joined</code> 直接加入'],
            ['<b>已加入小程序</b>（已注册，未加入该项目）', '蓝色身份状态条 → 资料已齐直接 <code>accepted</code> 等待项目审批（缺姓名 / 手机号先弹出补全，回填已有值）', '资料已齐直接 <code>joined</code>（缺项先补全），不重复弹表单']
          ] },
          { t: 'note', x: '两类身份共用同一落地页与决策区，差异仅在身份状态条、加入方式行与「同意加入」后的资料填写步骤；<b>拒绝</b>时两类身份均无需填写资料。已是项目成员的接收人无决策区（改「查看项目」引导）。' }
        ] },
        { h: '数据形态（分享 / 扫码渠道引入的新记录形态）', b: [
          { t: 'p', x: '既有邀请记录默认<b>接收人已知</b>；微信分享在好友点开前<b>接收人未知</b>，二维码海报则面向<b>多人扫码</b>。因此新增两层数据：<b>分享邀请记录</b>（接收人可后绑定）与<b>二维码实例</b>（承载短 token 与累计扫码人数，扫码后按人建邀请）。' },
          { t: 'table', head: [{ x: '字段' }, { x: '含义' }, { x: '取值' }], rows: [
            ['<code>via</code>', '邀请来源渠道', '<code>share</code> 微信分享 / <code>inapp</code> 小程序内人员邀请 / <code>qr</code> 扫码'],
            ['<code>shareToken</code>', '分享落地凭据', '分享时生成的随机串；落地页凭此匹配邀请记录'],
            ['<code>qrCodes.qrToken</code>', '二维码 scene 短 token', '生成二维码实例时创建，≤32 个可见字符；落地页凭此匹配二维码实例'],
            ['<code>qrCodeId</code> / <code>scanCount</code>', '二维码归属与扫码人数', '扫码产生的邀请回指二维码实例；scanCount 累计不同扫码人数'],
            ['<code>fromUserId</code>', '邀请人ID', '用于正确判定「项目创建人」身份，避免与接收人 openedBy 混淆'],
            ['<code>targetName</code> / <code>userId</code>', '接收人', '分享态可为空、打开后回填；扫码态在建邀请时即按当前登录用户写入'],
            ['<code>openedBy</code> / <code>openedAt</code>', '打开人与打开时间', '接收人进入落地页时回填，供发起方看到反馈'],
            ['<code>expiresAt</code>', '有效期', '<b>邀请卡片 / 小程序码长期有效</b>，不设过期时间；仅以「邀请是否已被处理」判定失效']
          ] },
          { t: 'note', x: '<b>不新增邀请状态</b>：复用既有 <code>invited / accepted / approved / rejected / declined / joined</code>。分享的「等待对方打开」与二维码的「已扫码」都是渠道附加说明，不是新状态；二维码实例本身也不作为邀请审批对象。' }
        ] },
        { h: '发起方侧反馈（已发出的邀请列表）', b: [
          { t: 'table', head: [{ x: '阶段' }, { x: '列表展示' }, { x: '说明' }], rows: [
            ['刚分享，接收人未知', '{邀请人} → 等待对方打开', '单聊分享无 shareTicket，平台此时<b>不知道对方是谁</b>'],
            ['对方已打开', '{邀请人} → {接收人} · 对方已打开', '打开落地页即回填身份'],
            ['对方已同意', '{邀请人} → {接收人} · 已同意 · 待审批', '项目层级转 accepted，进入审批人审批队列'],
            ['对方已拒绝', '{邀请人} → {接收人} · 对方已放弃', '状态 declined，邀请作废'],
            ['扫码用户进入 / 决策', '{邀请人} → {扫码人} · 二维码邀请 · N 人扫码', '按扫码人逐条展示，状态仍按既有邀请状态机流转']
          ] },
          { t: 'note', x: '邀请记录本身按 <code>invited / accepted / approved / rejected / declined / joined</code> 既有状态机流转；<b>「等待对方打开」与「N 人扫码」只是渠道附加说明文案，不是新状态</b>。' }
        ] },
        { h: '边界与异常', b: [
          { t: 'list', items: [
            '<b>邀请卡片 / 小程序码长期有效</b>：不设过期时间；邀请被处理后再次打开展示处理结果，不会重复触发同意。',
            '<b>token / scene 不匹配、记录或二维码实例已清理</b> → 落地页展示「邀请链接无效 / 二维码无效」+「返回首页」。',
            '<b>已是项目成员</b> → 主操作改为「查看项目」，不重复邀请、也不自动拒绝。',
            '<b>已同意待审批（等待审核）期间不可查看项目</b>：此时尚未写入成员名单，项目详情 / 动态 / 成员 / 邀请记录与审批等<b>项目内部页面一律不可见</b>（见全局「项目内部页面访问守卫」）；落地页因此不提供「查看项目」出口，只提供「返回首页」，并提示「审核结果会通过消息通知你」。',
            '<b>姓名/手机号未登记</b> → 同意前过实名资料登记门；身份证号选填，可暂不提供；<b>拒绝不需要实名</b>。',
            '<b>好友打开后未登录即退出</b> → 邀请保持「未打开」态，下次打开可继续（邀请卡片长期有效的意义所在）。',
            '<b>重复打开同一链接</b> → 首次打开已完成身份回填，后续打开识别为同一人，不产生第二条邀请记录；<b>同一人重复扫同一码</b>同样幂等返回原邀请，<b>不同人扫同一码各自建邀请</b>。',
            '<b>决策幂等</b>：同意 / 拒绝以<b>页面已定位的邀请记录</b>为准（不依赖 URL 参数反查），重复点击不会产生第二次状态变更，也不会误报「该邀请已处理」；发现记录已被处理时直接跳转到<b>处理结果页</b>。',
            '<b>群转发</b> → 微信卡片：群内成员各自点开落地，同一条分享记录只被打开一次并绑定到最先完成打开的人（真实端可用 shareTicket 进一步识别群来源，原型不实现）；<b>二维码海报：群内多人各自扫码建各自邀请，互不占用</b>。',
            '<b>邀请撤回</b>：沿用既有口径，<b>永久不做撤回功能</b>；已发出的分享链接与二维码海报均不提供关闭入口。'
          ] }
        ] },
        { h: '原型演示设施（非产品功能）', b: [
          { t: 'p', x: '落地页在<b>手机框外</b>提供两个仅供评审使用的原型设施，界面内不出现任何演示字样：' },
          { t: 'list', items: [
            '<b>演示态入口</b>：<code>invite-accept.html?demo=1</code> 在未携带真实 token 时自动生成一条演示邀请，用于直接查看落地页形态；<b>扫码演示控件</b>在手机框右侧外侧（与二维码弹层中「模拟扫码打开」原位置同行），点击后跳转 <code>?scene=短token&demoScan=1</code>，自动进入访客视角并打开真实落地链路。',
            '<b>演示身份开关</b>：可在「当前身份」与「访客（周师傅，不在项目内）」之间手动切换，用于演示扫码 / 卡片打开后的加入决策区；<b>扫码演示自动进入访客一次</b>，之后可手动切回，不反复自动切换。该访客身份<b>不参与种子指纹</b>，写入用户表不会触发数据重建。'
          ] }
        ] },
        { h: '验收要点', b: [
          { t: 'note', x: '① 分享弹层只呈现<b>卡片预览、主要目的、分享链路</b>三项，与规格表逐项一致；② 微信面板单选约束在界面与文档中均已声明，无「多选好友」入口；分享弹层<b>无「复制邀请链接」入口</b>（长期有效承诺仅由卡片 / 小程序码承载）；③ 落地链接在未登录 → 登录 → 回跳后上下文不丢失；④ token 无效、邀请已处理、已是成员三种情形各自展示正确状态；⑤ 项目层级同意后<b>进入「等待审核」</b>（此时不可查看项目、无「查看项目」出口），进入审批人审批队列（角标 +1，审批人 = 创建人或被授予「用户加入项目审批」权限的成员），<b>审批通过后方可查看项目</b>；小程序层级同意后直接加入；⑥ 发起方侧「已发出的邀请」按「等待对方打开 → 对方已打开 → 已同意」逐阶段更新；⑦ 分享不生成项目动态（沿用动态生成白名单口径）；⑧ 落地页<b>邀请人不重复</b>，且<b>不展示当前阶段与链接有效期</b>；⑨ 演示身份开关可手动切换访客且<b>不自动切换</b>，切换后不触发数据重建；⑩ <b>待审核申请者打开项目内部页面被拦截</b>（项目详情 / 邀请记录与审批），展示「无访问权限」状态；⑪ 二维码弹层打开即生成二维码实例，关闭不撤销；⑫ <b>同一二维码可被不同扫码人各自建邀请</b>，同一人重复扫码幂等，扫码后同意 / 拒绝、实名资料登记门与项目审批链路与分享一致；⑬ 邀请记录页按渠道显示二维码邀请与累计扫码人数。' }
        ] }
      ]
    },

    'wx-invite-chat.html': {
      title: '微信会话 · 邀请消息（被邀请人视角）需求描述',
      sections: [
        { h: '功能定位', b: [
          { t: 'p', x: '补齐<b>被邀请人在微信会话里看到的邀请消息效果</b>这条此前缺失的演示链路：发起方在小程序内点「微信好友邀请 → 转发给好友」后，好友<b>在微信会话窗收到一张小程序卡片</b>（不在平台消息中心）。本页即模拟该会话窗，展示卡片的真实可见字段与点击后的跳转目标，与「接受邀请落地页」「项目邀请记录与审批」构成完整闭环。' }
        ] },
        { h: '页面结构', b: [
          { t: 'list', items: [
            '<b>会话窗</b>：微信风格聊天背景、对方头像 / 昵称「陈庄」、一条文本消息与一张小程序卡片；框内只出现真实用户会看到的内容。',
            '<b>小程序卡片</b>：复用分享模块 <code>Mix.share.cardHtml</code>，仅呈现<b>标题 + 封面图（品牌「家」字标识）+ 小程序标识</b>；无描述字段。',
            '<b>框外演示开关</b>：切换「小程序层级邀请 / 项目层级邀请」两张卡片，不出现在手机界面内。'
          ] }
        ] },
        { h: '卡片字段与层级差异', b: [
          { t: 'table', head: [{ x: '字段' }, { x: '小程序层级' }, { x: '项目层级' }], rows: [
            ['<b>title</b>', '邀请你加入家装服务平台', '邀请你加入「西安全屋整装」（≤14 字建议）'],
            ['<b>imageUrl</b>', '品牌「家」字标识', '品牌「家」字标识'],
            ['<b>path</b>', 'invite-accept.html?iv=…&t=…', '同上（带项目层级邀请 ID 与 token）'],
            ['<b>描述</b>', '无此字段', '无此字段'],
            ['<b>落地终态</b>', '登录即完成注册加入', '等待审核 → 审批通过方可查看项目']
          ] },
          { t: 'note', x: '卡片字段严格受微信开放能力约束：开发者只能设置 <code>title</code> / <code>imageUrl</code> / <code>path</code>，卡片下方的小程序标识由微信强制附加，<b>不能自定义描述文案</b>。' }
        ] },
        { h: '交互逻辑', b: [
          { t: 'ol', items: [
            '页面按 <code>level</code> 参数（默认 <code>project</code>）复用最近一条未处理、同层级的分享邀请；无则新建，避免刷新堆积记录。',
            '点击卡片 → 走 <code>Mix.share.sharePath</code> 打开<b>接受邀请落地页</b>（携带 <code>iv</code> / <code>t</code>）。',
            '未登录 → 落地页引导登录并回跳；已登录 → 身份回填 → 同意 / 拒绝决策或结果页。',
            '框外切换层级 → 卡片标题、会话文案与落地页终态同步切换。'
          ] }
        ] },
        { h: '边界与异常', b: [
          { t: 'list', items: [
            '消息出现在<b>微信会话窗</b>，不在平台消息中心；平台消息中心只保留项目通知与审批提醒。',
            '<b>单聊转发不返回 shareTicket</b>：好友点开前平台不知接收人是谁，发起方侧显示「等待对方打开」。',
            '<b>邀请卡片 / 小程序码长期有效</b>：仅以「邀请是否已被处理」作为失效判定；处理后再次打开展示结果页。',
            '真实端由微信客户端渲染会话窗与卡片，原型用同构 HTML 模拟；差异说明置于框外注记条。'
          ] }
        ] },
        { h: '验收要点', b: [
          { t: 'note', x: '① 会话窗内卡片仅标题 / 封面 / 小程序标识，无描述字段；② 点击卡片跳转到带 <code>iv</code> / <code>t</code> 的落地页且邀请记录一致；③ 两种层级卡片标题与落地终态不同；④ 顶部保留状态栏 + 导航栏 + 微信胶囊占位；⑤ 演示开关位于手机框外，界面内不出现演示字样。' }
        ] }
      ]
    },


    'evaluation.html': {
      title: '施工项评价需求描述',
      sections: [
        { h: '功能定位', b: [
          { t: 'p', x: '<b>对已完成的施工项进行星级 + 标签评价</b>。评价资格收口为<b>仅被指定为该施工项评价人的用户本人可评价</b>（评价人 ≠ 工序确认人；未指定则无人可评价），评价前过实名资料登记门。支持从阶段详情「去评价 / 查看评价」入口与<b>消息中心「评价提醒」卡片</b>带 <code>tid / iid / from</code> 进入，按参数限定到本阶段本施工项并按 <code>from</code> 返回；直接打开则展示当前用户全部被指定评价的施工项。' }
        ] },
        { h: '页面结构', b: [
          { t: 'list', items: [
            '<b>可评价列表</b>：按阶段 → 施工项展示已完成（全部工序完成）的施工项卡片。',
            '<b>评价卡</b>：星级（1–5 星）、评价标签（多选）、提交按钮；已评价的施工项展示结果摘要且不可重复评价。'
          ] }
        ] },
        { h: '字段规格与校验规则', b: [
          { t: 'table', head: [{ x: '字段' }, { x: '必填' }, { x: '校验规则' }], rows: [
            ['星级', '<b style="color:var(--danger)">是</b>', '1–5；未选提交被拦截提示'],
            ['标签', '否', '多选；来自预置标签集'],
            ['评语', '否', '文本 <b>0–200 字</b>，实时显示已输入字数 / 200，超出截断；每条评价卡各自独立计数'],
            ['评价配图', '否', '每卡 <b>≤9 张图片、单文件 ≤20MB</b>，支持 JPG / PNG / GIF / WebP / HEIC，自动压缩、加平台水印（A3 不去位置信息）；失败项「重试 / 删除」，提交前拦截失败/处理中项；已评价卡展示缩略（详见「七、全局规则 · 附件规格」）'],
            ['实名资料登记', '<b style="color:var(--danger)">是</b>（姓名、手机号）', '提交触发实名资料登记门（字段规则见个人信息页）；身份证号选填，不阻断']
          ] },
          { t: 'note', x: '评语键盘收起即校验，提交时按当前施工项对应的评语框校验（避免多卡片串值）；未通过时聚焦该输入框并提示原因。' }
        ] },
        { h: '交互逻辑', b: [
          { t: 'ol', items: [
            '列表仅展示 itemStatus = done 且当前用户为被指定评价人本人的施工项（工序全部完成）；带 tid / iid 参数时只看入口指定的阶段 / 施工项。',
            '待评价在上、已评价在下；已评价卡只展示结果摘要（星级 / 标签 / 评语 / 时间），不再提供提交入口。',
            '点星选中评级；点标签切换选中态（可多选）。',
            '提交 → 实名资料登记门 + 评价权二次校验（仅被指定评价人本人）→ 写入评价记录（含施工项、评价人、星级、标签、时间）→ 卡片转为已评价态。',
            '重复提交被拦截：同一施工项同一评价人仅一条有效评价。',
            '从阶段详情入口进入时，评价完成 / 查看后按 <code>from</code> 参数返回阶段详情页（安全地址校验，防止外链跳转）。'
          ] }
        ] },
        { h: '权限与用户视角', b: [
          { t: 'table', head: [{ x: '身份' }, { x: '能力' }], rows: [
            ['被指定的施工项评价人本人', '可评价已完成的对应施工项（评价人由项目创建人在阶段详情指定 / 改派）'],
            ['工序确认人（非施工项评价人）', '<b>不因确认人身份获得评价权</b>；未被指定为评价人时无提交入口'],
            ['未指定评价人的施工项', '无人可评价（不出现在任何人的列表）'],
            ['所有人', '查看阶段详情「查看评价」入口时可读评价结果摘要（由阶段详情跳转带入）']
          ] }
        ] },
        { h: '边界与异常', b: [
          { t: 'list', items: [
            '施工项未全部完成 → 不出现在可评价列表。',
            '未选星级提交 → 拦截提示。',
            '无任何可评价项 → 空态引导。',
            '评价人已锁定（施工项已有评价）→ 阶段详情不再提供指定 / 改派入口；评价页只可查看结果。'
          ] }
        ] }
      ]
    },

    __rules__: {
      title: '小程序公共规则（全局口径）',
      src: 'miniapp-mix 公共规则库 · 全页面一致',
      sections: [
        { h: '全局登录守卫', b: [
          { t: 'p', x: '<b>所有页面</b>加载时统一校验登录态，未登录不可进入任何业务页，重定向至登录页。' },
          { t: 'list', items: [
            '守卫兜底：登录标记缺失时自动演示登录（默认身份：陈庄），避免演示链路被登录页打断。',
            '<b>显式退出</b>：退出登录写入独立标记（\'0\'），此后不再自动兜底登录。',
            '<b>?logged=1</b>：URL 直通参数，跳过守卫（演示与自动化验证用）。',
            '守卫重定向保留目标页地址，登录成功后回跳原页。'
          ] }
        ] },
        { h: '平台角色体系（管理员 / 普通成员）', b: [
          { t: 'table', head: [{ x: '平台角色', w: '18%' }, { x: '授权方式' }, { x: '能力' }], rows: [
            ['管理员', '<b style="color:var(--warning)">技术人员通过数据库修改标识</b>授予，<b>支持多个</b>（非线上自助开通）', '可编辑人员的备注；可查看<b>全部项目</b>内容（不受项目权限配置限制）'],
            ['普通成员', '注册登录即成为普通成员', '按所在项目的权限配置查看范围与可操作功能']
          ] },
          { t: 'note', x: '<b>平台角色 ≠ 项目内角色</b>：创建人 / 普通成员 / 工序执行人 / 确认人是项目层维度，与平台角色两层独立；判定优先级为「项目权限 → 平台管理员兜底放开查看」。' },
          { t: 'list', items: [
            '管理员编辑备注：仅限人员备注字段，不改他人实名资料（姓名 / 手机号 / 身份证号）与他人个人介绍（个人介绍仅本人可改）。',
            '<b>两类人员信息字段的边界</b>：<b>备注</b>由具备备注维护能力者（平台管理员 / 项目内拥有「用户加入项目审批」权限的成员）写给成员，0–20 字，<b>仅具备该能力者可见可编辑</b>；<b>个人介绍</b>由用户本人在「我的 · 个人信息」自填，0–100 字，<b>同项目成员可见</b>，管理员只读。系统中<b>不存在「工种」字段</b>，因此不提供任何工种标签类展示。',
            '<b>实名信息展示</b>：<b>手机号完整号码仅本人可见</b>；同项目成员、平台管理员、项目审批人查看他人时一律脱敏（如 138****8000），不因角色权限放开完整号码。身份证号<b>一律默认脱敏</b>：仅<b>本人</b>、<b>平台管理员</b>与<b>项目内拥有「用户加入项目审批」权限的成员</b>在目标已单独同意时可<b>点开查看</b>完整号，查看行为写日志；其余角色仅见脱敏号码。',
            '角色标识变更属线下数据操作，小程序内不提供角色管理界面。'
          ] }
        ] },
        { h: '施工流程模板（数据来源）', b: [
          { t: 'p', x: '施工流程模板由<b>数据库预置</b>，通过<b>线下文件导入</b>方式维护（非线上化操作）；小程序内模板为<b>只读引用</b>，不提供线上新增 / 编辑模板入口。' },
          { t: 'list', items: [
            '<b>模板结构</b>：一套模板 = 多个阶段（阶段 → 施工项 → 工序），整体验收工序随模板预置。',
            '<b>引用生成规则</b>：阶段在项目内依次排后，工序执行人默认「未指派」、确认人默认未指派；与创建项目 / 详情引用生成口径完全一致。',
            '<b>覆盖替换口径</b>：仅真实项目创建人可引用模板。项目已有施工流程但完全未开工时，直接点击「确认覆盖替换」即可替换，无需输入项目名；原施工流程由数据层<b>物理删除且不可恢复</b>，不生成任何快照、不进入回收站。空态时为从零生成。',
            '<b>覆盖前状态校验</b>：入口打开与最终提交均重新校验；若任意现有工序为执行中 / 确认中 / 已完成，或存在执行记录 / 确认记录（即使状态仍为待开始），一律禁止模板替换。',
            '模板更新不影响已引用生成过阶段的项目（引用即快照）。'
          ] }
        ] },
        { h: '项目权限模型', b: [
          { t: 'p', x: '项目内由<b>创建人及其配置的权限</b>控制成员的查看范围与可操作功能；<b>平台管理员可查看全部内容</b>（含非本人项目，成员敏感信息脱敏）。<b>除项目创建人外，新加入的成员默认获得「仅参与施工流程工序项」权限</b>，即只能查看被指派为施工 / 确认 / 验收的工序，权限由创建人按需调整。项目详情 V1 / V2 仅排版不同，统一由 <code>Store.visibleProjectTasks</code> 按同一账号、同一项目过滤工序，进度总数与空态也使用过滤后的结果。' },
          { t: 'table', head: [{ x: '身份' }, { x: '查看范围' }, { x: '可操作功能' }], rows: [
            ['项目创建人', '本项目全部', '流程维护 / 引用模板 / 成员与审批 / 备注 / 状态切换 / 全部业务操作'],
            ['新加入成员（默认）', '仅参与施工流程工序项：被指派为施工 / 确认 / 验收的工序', '按被指派工序执行 / 确认 / 验收；权限可由创建人调整'],
            ['被授权成员', '按项目创建人授予的权限；「维护施工流程」仅可授予全部流程范围成员', '按授权项执行；授予维护权限时查看范围自动切为全部，切回仅参与时同步收回维护权限'],
            ['普通成员', '所在项目内容', '只读 + 被指派的工序操作'],
            ['平台管理员', '<b>全部项目</b>（含非本人项目）', '可查看全部项目；<b>非本人项目只读，身份证默认脱敏</b>并记项目访问审计；争议处理时可核验完整身份证号；手机号不在项目内展示'],
            ['非成员', '不可见（提示暂无权限）', '—']
          ] },
          { t: 'note', x: '个人信息展示口径：<b>平台不在成员列表、人员信息卡展示手机号（含脱敏）</b>，姓名由用户自填、仅项目内共享。身份证号查看他人<b>一律默认脱敏</b>；仅<b>本人</b>可查看完整号，<b>平台管理员在争议处理中</b>可核验展开（目标须已单独同意，展开记查看日志）。<b>项目创建人、审批权限成员一律不可展开他人完整号</b>。成员列表、审批列表、动态、评价、消息一律不展示完整号；真实端接口对无权限者只返回脱敏号，不能只靠前端隐藏。' }
        ] },
        { h: '项目内部页面访问守卫', b: [
          { t: 'p', x: '<b>项目内部页面</b>（项目详情 / 项目动态 / 项目成员 / <b>项目邀请记录与审批</b>）的可见性统一按<b>「与该项目有关系」</b>判定：<b>未加入项目的人一律不可见</b>。判定由 <code>Store.canViewProject(project, user)</code> 单一函数收口，全站一致（纯函数，不写入存储、不影响种子指纹）。' },
          { t: 'table', head: [{ x: '身份' }, { x: '是否可查看' }, { x: '判定依据' }], rows: [
            ['项目成员', '<b>可查看</b>', '在 <code>memberIds</code> 内'],
            ['项目创建人', '<b>可查看</b>', '<code>ownerId</code> 命中'],
            ['被授予「用户加入项目审批」权限的成员', '<b>可查看</b>', '<code>approvePerm[uid]</code> 命中'],
            ['<b>待审核申请者</b>（已同意、审批未通过）', '<b>不可查看</b>', '同意仅代表「已提交申请」，<b>尚未写入 memberIds</b>'],
            ['被邀请人（未决策）', '<b>不可查看</b>', '尚未加入'],
            ['扫码访客', '<b>不可查看</b>', '未加入']
          ] },
          { t: 'note', x: '<b>与邀请状态机的衔接</b>：同意加入 → <code>accepted</code>（<b>等待审核，不可查看项目</b>）→ 审批通过 <code>approved</code>（写入 memberIds，<b>方可查看项目</b>）。落地页在「等待审核」阶段<b>不提供「查看项目」出口</b>，只提供「返回首页」并提示「审核结果会通过消息通知你」；项目详情与项目邀请记录页则统一展示「无访问权限」状态。' },
          { t: 'note', x: '<b>平台管理员兜底可见与脱敏边界</b>：平台管理员可查看全部项目（含非本人项目，由 <code>canViewProject</code> 的 <code>isAdmin</code> 兜底）；但查看<b>非本人参与</b>的项目时，成员<b>手机号 / 身份证号一律脱敏、不可展开全号</b>，并<b>记查看审计日志</b>；在<b>本人参与</b>的项目内按原实名展示规则。管理员在非本人项目内<b>只读</b>，业务操作仍按其在项目内的角色判定。真实端该受控访问须由服务端鉴权，接口对无授权者只返回脱敏号。' },
          { t: 'note', x: '<b>「无访问权限」页的展示场景（唯一）</b>：<b>已登录</b>、但<b>不属于该项目</b>的用户（待审核申请者 / 被邀请人 / 扫码申请人 / 已登录的非成员）<b>持该项目的具体链接</b>打开<b>项目详情 / 邀请记录与审批</b>等内部页时展示。此时项目 Tab、施工流程、动态、成员、邀请记录全部隐藏，仅保留「无访问权限」说明与返回出口；待审核者额外提示「正在等待项目审批人审核」。<b>该状态只针对具体项目，不是全局身份</b>——同一用户点「项目」主导航（无具体项目）时走正常「暂无项目 / 我的项目」空态。<b>未登录访客永远不会看到这一页</b>——小程序必须登录才能访问，未登录直接被 <code>Mix.requireLogin</code> 重定向到登录页，登录页也<b>不提供游客浏览入口</b>。' },
          { t: 'note', x: '<b>「访客」的唯一定义 = 未登录</b>：<b>凡注册进入小程序的人员都是正式用户，一律支持创建项目</b>，包括接受邀请落地页的「周师傅」与「扫码访客 / 扫码申请人」——它们只是<b>演示好友视角</b>的切换身份，在小程序内与其他成员享有同等能力（创建项目、使用项目主界面）。能否查看某个项目内容<b>只看项目成员关系</b>（<code>canViewProject</code>），与身份来源无关：周师傅点「项目」主导航看到「暂无项目 + 创建入口」（资料已登记、可直接创建），只有持具体项目链接且非该项目成员时才提示「无访问权限」。' }
        ] },
        { h: '两个空态的区别', b: [
          { t: 'table', head: [{ x: '空态' }, { x: '触发条件' }, { x: '界面与出口' }], rows: [
            ['暂无项目', '点项目主导航（无具体项目 id）、当前用户不在任何项目内', '显示「暂无项目 / ＋ 创建第一个项目」，注册用户资料完善即可创建'],
            ['无访问权限', '持具体项目链接打开、当前用户非该项目成员', '隐藏全部项目内容，显示「无访问权限 + 返回首页」；待审核者说明等待审批']
          ] }
        ] },
        { h: '实名资料登记门（创建项目前置）', b: [
          { t: 'p', x: '个人信息<b>姓名 + 手机号</b>已登记的用户方可<b>创建项目</b>；未登记时提示<b>「请完善实名资料」</b>并弹出补全弹层，补全保存后原操作继续。身份证号选填，<b>完整号不作为创建项目、加入项目或执行工序的硬门槛</b>；未提供时可由管理员线下核验。' },
          { t: 'list', items: [
            '实名资料登记门统一覆盖全部提交类动作：创建项目、提交执行记录、工序确认、提交评价等，口径完全一致（只校验姓名、手机号）。',
            '资料查看与维护入口在「个人信息」页；姓名、手机号齐全即「资料已登记」。',
            '资料未完善（姓名/手机号缺失）不影响浏览类页面，仅拦截提交类动作；身份证号未填不拦截。',
            '身份证号填写/保存前单独同意，默认不勾选、不与登录协议捆绑；未勾选可「暂不保存」，由管理员线下核验。'
          ] },
          { t: 'flow', steps: [
            { k: '提交类动作', d: '创建 / 执行 / 确认 / 评价' },
            { k: '实名资料登记', d: '姓名/手机号' },
            { k: '已完善', d: '继续原操作' },
            { k: '未完善', d: '提示并补全' }
          ] }
        ] },
        { h: '附件规格（执行媒体 / 工艺图 / 评价配图）', b: [
          { t: 'p', x: '三类用户上传附件共用一套规格（原型由 <code>js/media-spec.js</code> 统一定义），避免各场景规则漂移：<b>执行媒体</b>（工序现场影像，图 + 视频）、<b>工艺图</b>（阶段维护中的工艺参考示例，<b>图片 + 视频</b>）、<b>评价配图</b>（完工评价，仅图片）。工艺参考示例线下模板（Excel）中，图片直接嵌入单元格、视频以「封面图 + 标准视频名」标注，导入系统后按媒体项落到对应工序；<b>真实端须支持 MP4 / MOV 视频上传与点击真正可播放</b>。' },
          { t: 'table', head: [{ x: '项' }, { x: '规格' }, { x: '原型实现 / 真实端' }], rows: [
            ['支持的附件类型', '<b>图片</b>：JPG / JPEG / PNG / GIF / WebP / HEIC；<b>视频</b>：MP4 / MOV（常用格式）', '原型 file input accept 限定 + JS 扩展名 / MIME 双重校验，不在白名单明确提示并拦截；<b>工艺图支持图片 + 视频</b>（真实端），评价配图仅图片'],
            ['数量上限', '<b>照片 ≤9 张 / 视频 ≤2 个</b>，分开计数', '原型按类计数、超限不入库；<b>工艺图图片 ≤9 / 视频 ≤2，混合时同一组内总数 ≤9 格（九宫格）</b>，评价配图仅图片（≤9）'],
            ['单文件大小', '<b>≤20MB</b>', '选中即校验，超限 toast 明确原因，不进入待上传列表'],
            ['视频时长', '<b>≤60s</b>', '读取元数据校验，超时标记失败并提示，可删除重选'],
            ['压缩', '图片长边 ≤200px 缩略（JPEG 0.7）', '原型压缩为缩略以控 localStorage 体积；真实端原图存对象存储、缩略仅用于列表'],
            ['去 EXIF / 位置信息', '<b>不做处理（方案 A3 已确认）</b>', '原图元数据保留；页面与协议不再宣称自动去除位置信息，由上传者自行检查。详见「方案建议 A」'],
            ['水印', '缩略图右下角平台文字水印', '原型演示水印位置；真实端由服务端合成原图水印，防截图盗用'],
            ['失败提示 / 重试', '失败项保留「重试 / 删除」', '真实端网络失败自动重试 3 次（指数退避），仍失败转手动；提交前拦截失败/处理中项']
          ] },
          { t: 'note', x: '<b>内容安全过滤</b>：由后端做敏感词过滤，文本 <code>msgSecCheck</code>、图片 / 视频 <code>mediaCheckAsync</code>；命中违规即拦截、不写入记录；不涉及人工审核，原型不演示该交互。落地方式见下方「方案建议 B」。' }
        ] },
        { h: '方案建议 A：去 EXIF / 位置信息处理（已确认 A3：不做处理）', b: [
          { t: 'p', x: '照片 EXIF 常含 GPS 定位、设备型号、拍摄时间。施工影像由业主与工人互相可见，位置信息可能暴露家庭住址。综合处理链路与操作成本评估，<b>已确认采用 A3：不做去 EXIF / 位置信息处理，保留原图元数据</b>。' },
          { t: 'table', head: [{ x: '方案' }, { x: '做法' }, { x: '结论' }], rows: [
            ['A1 前端 canvas 重绘', '上传前 canvas 重绘并导出 JPEG，剔除 EXIF/GPS', '未采用：需额外处理链路与操作成本'],
            ['A2 服务端二次清洗', '原图入库前服务端剥离全部元数据', '未采用：需服务端配合，操作成本高'],
            ['A3 不做处理（已选）', '保留原图元数据，不做去 EXIF 处理', '已确认：简化处理链路；页面与协议不再宣称自动去除位置信息，由上传者自行检查']
          ] },
          { t: 'note', x: '<b>口径影响</b>：① 上传提示、协议、内容规范均不再宣称「自动去除位置信息」，改为提示上传者自行检查并去除不愿公开的元数据；② 原型缩略图因 canvas 重绘自然不含元数据，属存储优化副作用，不作为产品隐私承诺；③ 原图元数据按 A3 保留。若后续隐私合规评估要求处理，可再切换 A1 / A2。' }
        ] },
        { h: '方案建议 B：内容安全过滤如何做（已确认：仅后端敏感词过滤，不涉及人工审核）', b: [
          { t: 'p', x: '内容安全由<b>后端敏感词过滤</b>承担，命中违规即拦截，不设人工复核、不设「先发布后审核」状态机。文本用 <code>security.msgSecCheck</code>；图片 / 视频用 <code>security.mediaCheckAsync</code>（异步接口，后端自行处理结果并回写，前端只需在发布前等待后端返回拦截结论）。' },
          { t: 'flow', steps: [
            { k: '提交', d: '前端发起' },
            { k: '后端敏感词过滤', d: 'msgSecCheck / mediaCheckAsync' },
            { k: '命中拦截', d: '不写入记录并提示原因' },
            { k: '未命中', d: '写入并对项目成员可见' }
          ] },
          { t: 'table', head: [{ x: '结果' }, { x: '含义' }, { x: '前端表现' }], rows: [
            ['通过', '未命中敏感词', '写入记录，同项目成员可见'],
            ['拦截', '命中违规敏感词', '不写入记录，提示修改原因，计入违规记录，可申诉']
          ] },
          { t: 'note', x: '<b>口径</b>：仅保留后端敏感词过滤这一道技术防线，整体不涉及人工审核 / 人工复核；保留 trace_id 与原始回包以满足审计；管理员定期巡查自查自清作为运营补充，不构成人工审核环节。原型不演示该交互，仅在需求描述中体现。' }
        ] },
        { h: '表单字段规则与校验（全局）', b: [
          { t: 'p', x: '所有用户可填写字段统一执行<b>一套全局字段规则库</b>（规则 / 字数显示 / 校验）；页面内所有填写框（含弹层内动态出现的输入框与可编辑图注）均纳入该口径，不留漏网字段。' },
          { t: 'table', head: [{ x: '字段' }, { x: '必填' }, { x: '长度 / 格式' }], rows: [
            ['项目名称', '是', '2–30 字'],
            ['项目地址', '是', '4–60 字'],
            ['阶段 / 施工项 / 工序名称', '是', '各 2–30 字'],
            ['执行 / 确认 / 担责标准', '是', '各 10–500 字'],
            ['姓名', '是', '2–20 字，仅中文 / 英文 / 空格 / 间隔号'],
            ['手机号', '是', '11 位，以 1 开头'],
            ['身份证号', '是', '18 位，前 17 位数字 + 校验位'],
            ['个人介绍', '否', '0–100 字'],
            ['成员备注', '否', '0–20 字'],
            ['流程 / 成员搜索', '否', '0–30 字；仅临时筛选，不保存'],
            ['执行 / 确认记录说明', '否', '0–200 字'],
            ['施工项评语', '否', '0–200 字；每卡独立计数'],
            ['工艺参考图注', '是', '1–20 字；超出自动截断']
          ] },
          { t: 'ol', items: [
            '<b>字数显示</b>：中文按 1 字计；有字段标签时显示在标签右侧，无标签时显示在输入框下方（搜索框显示在框内右侧）；达到上限 80% 转提示色、达到上限转红。',
            '<b>输入限制</b>：输入达到上限自动截断，粘贴超长内容同样截断；搜索框不阻塞过滤。',
            '<b>校验时机</b>：输入时更新计数并即时消除旧错误；<b>键盘收起即校验</b>——输入完成收起键盘（或点击键盘「完成」按钮）时对当前字段校验（必填空值 / 长度不足 / 格式不符），对应小程序输入框的失焦回调；小程序端无 PC 端「点击别处离开输入框」的交互，键盘收起即为唯一退出输入的时机；原型在浏览器中以失焦（blur）事件模拟该时机，触发效果一致；提交前按字段统一校验。',
            '<b>失败处理</b>：字段下方红字提示 + 输入框红框；首个错误项自动聚焦并弹出具体原因；不关闭弹层、不保存。',
            '<b>实名资料登记门联动</b>：个人信息页编辑弹层与各提交入口的补全弹层共用同一套规则（姓名 / 手机号必填；身份证号选填；个人介绍选填），避免两处口径分叉。'
          ] },
          { t: 'note', x: '字数显示与校验属于原型演示辅助，不改变现有业务内容，也不影响页面原有输入交互；弹层内动态出现的输入框自动纳入同一口径。' }
        ] },
        { h: '状态机与消息口径（补充）', b: [
          { t: 'list', items: [
            '<b>工序四态</b>：待开始 → 执行中 → 确认中 → 已完成；无确认人工序三态直通（提交即完成）；确认环节可确认通过 / 驳回，<b>驳回不改变状态（仍为确认中）、可再次确认，全员当前结论均 pass 才完成</b>。',
            '<b>项目生命周期两态</b>：进行中 / 已完工，只读展示、不可手动切换；由项目内工序完成度自动派生——存在工序且全部完成时更新为已完工，后续新增工序自动回退为进行中。',
            '<b>消息去重与留痕</b>：审批类同一申请只保留一张卡，处理后在原卡标识结果留痕；施工项完成每施工项仅 1 条消息。',
            '<b>项目动态口径</b>：项目动态采用白名单——仅工序提交、单条确认通过、工序完成三类操作生成动态；审批与权限类配置、阶段新增、模板引用、邀请与加入审批结果、无项目归属的平台级消息均不生成动态；新口径下阶段新增 / 模板引用 / 加入审批结果亦不生成消息（加入提醒定向平台管理员）；动态不设条数上限与清理入口，按屏分页上划加载。',
            '<b>阶段顺序</b>：在项目内依次排后；覆盖替换后从头重新排列。'
          ] }
        ] },
        { h: '数据与演示口径（补充）', b: [
          { t: 'list', items: [
            '本原型<b>无后端</b>：数据存于浏览器本地存储（8 类实体），种子数据带版本号保证演示链路可重放。',
            '<b>无真实微信能力</b>：不做 openid / 真实支付 / OCR / 订阅消息，授权与分享均为视觉模拟。',
            '<b>身份切换为演示控件</b>：仅切换当前登录用户视角，不改真实权限判定逻辑；判定函数始终以数据为准。',
            '敏感信息原则：身份证号等实名信息<b>编辑态仅本人完整输入；展示态默认脱敏，本人可查看完整号，平台管理员仅在争议处理中展开并记日志</b>——项目创建人、审批权限成员及其他角色均无他人完整号入口，且目标用户须已单独同意；成员列表、人员信息卡、审批列表、动态、评价、消息<b>不展示手机号（含脱敏）</b>与完整身份证号。真实端接口对无权限者只返回脱敏号，不能只靠前端隐藏。'
          ] }
        ] },
        { h: '真实端实现要求（身份证号）', b: [
          { t: 'list', items: [
            '<b>服务端鉴权</b>：完整身份证号只能由服务端在“本人 / 平台管理员争议处理 + 目标用户已单独同意”同时满足时返回；项目创建人与审批权限成员一律不返回完整号。成员列表、人员信息卡、审批列表、动态、评价、消息等接口<b>不返回手机号（含脱敏）、身份证只返回脱敏号</b>，禁止下发到无权限客户端；不能只靠前端隐藏按钮。',
            '<b>单独同意记录</b>：保存 <code>userId</code>、同意版本、同意时间、同意范围（平台核对 / 争议处理）、撤回时间；未同意不得保存或返回完整号；身份证号在填写时完成单独同意，无补同意与产品内删除流程（撤回走客服通道）。',
            '<b>查看审计表</b>：记录查看人、被查看人、项目、动作（成员信息 / 加入审批 / 后台核验）、时间、请求标识；审计日志<b>只增不改</b>，不记录完整身份证号本身；日志访问权限单独控制。',
            '<b>权限与后台</b>：小程序内只给“本人 + 平台管理员（争议处理）”点开查看；运营方后台另设岗位权限、最小范围、二次审批或工单依据；禁止批量导出完整号。',
            '<b>存储与清理</b>：完整号加密存储（建议字段级加密），传输 HTTPS；<b>不设固定年限</b>，按处理目的最短期限保存；账号注销、项目结束或同意撤回后删除或匿名化；清理任务可先手动/季度执行，后续转定时任务；有法定留存需求时单独隔离并限制访问。',
            '<b>原型差异</b>：当前原型用浏览器 localStorage 模拟上述记录与日志，真实端必须落到服务端数据库与接口鉴权，不能沿用前端开关或本地存储。'
          ] }
        ] },
        { h: '原型演示说明的呈现口径（全局）', b: [
          { t: 'p', x: '原型中所有<b>「这是模拟效果、真实端不同」</b>的说明一律<b>置于手机框外</b>；手机界面内只保留真实功能与真实文案，避免评审把模拟效果误读为真实产品设计。' },
          { t: 'table', head: [{ x: '承载位置' }, { x: '内容' }, { x: '说明' }], rows: [
            ['手机界面内', '仅真实功能与真实文案', '不出现「演示」「原型」「模拟」等标注字样；toast 与常驻提示行同样回归真实端文案'],
            ['手机框外侧「演示注记」条', '本页的演示差异点说明（模拟短信验证码、未接入微信分享 SDK、占位图、占位协议等）', '贴手机框右侧外侧、垂直居中；内容随操作动态更新（发出验证码后显示具体码值）'],
            ['手机框外侧演示控件', '身份切换、角色切换、绑定状态切换等<b>可交互</b>的演示入口', '与既有框外控件同款样式；控件自身标注「（演示）」——因其是可操作入口而非静态说明']
          ] },
          { t: 'list', items: [
            '<b>典型演示差异点</b>：短信验证码（前端随机生成，未接入短信服务）、微信分享（未接入微信分享 SDK，卡片为视觉模拟）、用户协议与隐私政策（文本为原型示例，运营主体 / 客服邮箱 / 电话<b>待补：尚未提供，不编造</b>，上线需按备案主体替换）、小程序码与邀请海报（占位图，未真实生成）、在线客服（会话界面为模拟，真实端走 button open-type="contact"）。',
            '<b>原型工具归位</b>：与产品功能无关的原型辅助能力（切换演示身份、重置演示数据）一律移出手机界面，收进手机框外侧的「演示工具」控件；手机界面内不出现原型专属菜单项。',
            '<b>界面内不保留演示入口</b>：扫码等演示链路入口一律移出手机界面，置于<b>手机框右侧外侧</b>的演示控件（与原弹层内位置同行），其说明同样由框外注记条承载。<b>登录页不保留游客浏览入口</b>：小程序必须登录才能访问。',
            '<b>演示数据不属本口径</b>：内置演示数据（演示动态、演示种子成员等）仍按各页既有口径在界面内展示，与「演示效果标识」区分处理。'
          ] }
        ] }
      ]
    },

    __default__: {
      title: '本页需求描述',
      sections: [
        { h: '功能定位', b: [
          { t: 'p', x: '当前页面暂未注册专属需求描述，展示通用口径。' },
          { t: 'note', x: '请在 js/prd.js 的 DOCS 中按文件名注册本页 PRD 内容。' }
        ] }
      ]
    }
  };

  /* ---------- 启动 ---------- */
  function boot() {
    build();
    // 暴露演示 / 测试辅助接口（不参与业务）
    window.__prd = { open: open, close: close, openSub: openSub, closeSub: closeSub };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
