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
    '.prd-head { padding: 14px 16px 10px; border-bottom: 1px solid var(--line-light); flex-shrink: 0; }' +
    '.prd-head .src { font-size: var(--fs-11); color: var(--text-3); margin-bottom: 6px; }' +
    '.prd-head .row { display: flex; align-items: center; justify-content: space-between; gap: 10px; }' +
    '.prd-head .ttl { font-size: 15px; font-weight: 700; color: var(--text); }' +
    '.prd-head .acts { display: flex; align-items: center; gap: 8px; }' +
    '.prd-copy { border: 1px solid var(--border); background: #fff; color: var(--text-2); border-radius: var(--r-block);' +
    '  font-size: var(--fs-12); padding: 4px 12px; cursor: pointer; font-family: inherit; }' +
    '.prd-copy:hover { color: var(--primary); border-color: var(--primary-light); }' +
    '.prd-x { width: 26px; height: 26px; border-radius: 50%; border: none; background: var(--line-light); color: var(--text-2);' +
    '  cursor: pointer; font-size: 13px; line-height: 1; font-family: inherit; }' +
    '.prd-x:hover { background: var(--border); }' +
    '.prd-toc { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; }' +
    '.prd-toc a { font-size: var(--fs-11); color: var(--primary); background: var(--primary-bg); border-radius: var(--r-pill);' +
    '  padding: 3px 10px; text-decoration: none; cursor: pointer; }' +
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
    '@media (max-width: 900px) { .prd-panel { left: 12px; right: 12px; width: auto; max-width: none; } }';

  /* ---------- 渲染 ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function blockHtml(b) {
    if (b.t === 'p') return '<p class="prd-p">' + b.x + '</p>';
    if (b.t === 'note') return '<div class="prd-note' + (b.cls ? ' ' + b.cls : '') + '">' + b.x + '</div>';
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
  var curDoc = null;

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
    fab.innerHTML = '<span class="ico">📄</span>需求描述<span class="cnt" id="prdCnt"></span>';
    fab.title = '查看本页需求描述（PRD）';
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
      '  <div class="acts"><button class="prd-copy" id="prdCopyBtn">复制</button>' +
      '  <button class="prd-x" id="prdClose" title="关闭">✕</button></div></div>' +
      '  <div class="prd-toc" id="prdToc"></div>' +
      '</div>' +
      '<div class="prd-body" id="prdBody"></div>';
    document.body.appendChild(panel);

    document.getElementById('prdClose').onclick = close;
    document.getElementById('prdCopyBtn').onclick = copyDoc;
    document.getElementById('prdToc').addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        var el = document.getElementById(e.target.getAttribute('data-t'));
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  function open(docKey) {
    var here = (window.location.pathname || '').split('/').pop();
    var doc = DOCS[docKey] || DOCS[here] || DOCS.__default__;
    curDoc = doc;
    document.getElementById('prdTtl').textContent = doc.title;
    document.getElementById('prdSrc').textContent = '来源：' + (doc.src || 'miniapp-mix 需求描述库') + ' · 本地文件可访问 · 原型演示内容，非小程序功能';
    document.getElementById('prdCnt').textContent = doc.sections.length;
    document.getElementById('prdBody').innerHTML = docHtml(doc);
    document.getElementById('prdBody').scrollTop = 0;
    document.getElementById('prdToc').innerHTML = doc.sections.map(function (s, i) {
      return '<a data-t="prdSec' + i + '">' + s.h + '</a>';
    }).join('');
    document.getElementById('prdMask').classList.add('show');
    document.getElementById('prdPanel').classList.add('show');
  }

  function close() {
    document.getElementById('prdMask').classList.remove('show');
    document.getElementById('prdPanel').classList.remove('show');
  }

  function copyDoc() {
    if (!curDoc) return;
    var lines = [curDoc.title, ''];
    curDoc.sections.forEach(function (sec, i) {
      lines.push((i + 1) + '. ' + sec.h);
      sec.b.forEach(function (b) {
        if (b.t === 'p' || b.t === 'note') lines.push('  ' + b.x.replace(/<[^>]+>/g, ''));
        else if (b.t === 'list' || b.t === 'ol') b.items.forEach(function (it) { lines.push('  · ' + it.replace(/<[^>]+>/g, '')); });
        else if (b.t === 'table') {
          lines.push('  ' + b.head.map(function (c) { return c.x.replace(/<[^>]+>/g, ''); }).join(' | '));
          b.rows.forEach(function (r) { lines.push('  ' + r.map(function (c) { return String(c).replace(/<[^>]+>/g, ''); }).join(' | ')); });
        }
        else if (b.t === 'flow') lines.push('  ' + b.steps.map(function (s) { return s.k; }).join(' → '));
        else if (b.t === 'states') b.steps.forEach(function (s) {
          lines.push('  [' + s.k + '] ' + (s.d || ''));
          if (s.arrow) lines.push('    ' + s.arrow.replace(/<[^>]+>/g, ''));
          if (s.br) lines.push('    ' + s.br.replace(/<[^>]+>/g, ''));
        });
      });
      lines.push('');
    });
    var text = lines.join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { if (window.Mix && Mix.toast) Mix.toast('已复制本页需求描述'); }, function () { fallbackCopy(text); });
    } else fallbackCopy(text);
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); if (window.Mix && Mix.toast) Mix.toast('已复制本页需求描述'); } catch (e) { /* 忽略 */ }
    document.body.removeChild(ta);
  }

  /* ==========================================================================
     PRD 内容注册（按文件名）
     ========================================================================== */
  var DOCS = {

    'login.html': {
      title: '登录 / 注册（启动页）需求描述',
      sections: [
        { h: '功能定位', b: [
          { t: 'p', x: '小程序<b>启动页与统一登录入口</b>。未登录用户打开小程序首先进入本页；登录成功后写入演示登录标记并跳转「项目主页」。原型提供手机号一键登录与微信授权两条演示链路。' },
          { t: 'list', items: [
            '<b>入口</b>：小程序冷启动；退出登录后再次进入任意受守卫页面被重定向至此。',
            '<b>出口</b>：登录成功 → project-detail.html（项目主页）；取消授权 → 停留本页。'
          ] }
        ] },
        { h: '页面结构', b: [
          { t: 'list', items: [
            '<b>品牌区</b>：平台 Logo / 名称 / 一句话价值主张。',
            '<b>登录操作区</b>：「手机号一键登录」主按钮、「微信授权登录」次按钮、协议勾选框。',
            '<b>引导区（guideBox）</b>：演示提示文案，说明原型口径（无真实短信 / 无真实 openid）。',
            '<b>授权弹层（authMask / wxAuthMask）</b>：模拟微信授权确认弹窗与 loading 过程。'
          ] }
        ] },
        { h: '交互逻辑', b: [
          { t: 'ol', items: [
            '未勾选协议时点击任一登录按钮 → toast「请先阅读并同意协议」，不发登录流程。',
            '<b>手机号一键登录</b>：点击 → 弹出模拟运营商授权层（authMask）→ 确认 → auth loading → 写入演示登录标记（默认身份：陈庄）→ 跳转项目主页。',
            '<b>微信授权登录</b>：点击 → 模拟微信授权弹层（wxAuthMask）→ 确认 → loading → 同上。',
            '原型口径：<b>不做真实短信验证码、不做 openid / unionid</b>，身份由演示种子数据提供，可通过「我的」页身份切换查看不同视角。'
          ] },
          { t: 'flow', steps: [
            { k: '打开小程序', d: '守卫检测未登录' },
            { k: '勾选协议', d: '必选前置' },
            { k: '选择登录方式', d: '手机号 / 微信' },
            { k: '模拟授权', d: '确认弹层' },
            { k: '写入登录态', d: '演示标记' },
            { k: '项目主页', d: '登录成功' }
          ] }
        ] },
        { h: '字段规格与校验规则', b: [
          { t: 'table', head: [{ x: '字段 / 控件' }, { x: '类型' }, { x: '校验规则' }, { x: '失败提示' }], rows: [
            ['协议勾选框', '布尔（点击切换）', '必须为 true 才允许进入登录流程', 'toast「请先阅读并同意协议」'],
            ['手机号一键登录', '按钮', '依赖协议勾选；原型不校验真实手机号', '—'],
            ['微信授权登录', '按钮', '依赖协议勾选；原型不调起真实微信', '—']
          ] }
        ] },
        { h: '状态定义与路径', b: [
          { t: 'states', steps: [
            { k: '未登录', d: '默认态；守卫页面访问被重定向至本页', cls: 'gray', arrow: '勾选协议并完成任一模拟授权 ↓' },
            { k: '已登录', d: '演示标记写入 localStorage；此后受守卫页面直通', cls: 'green' }
          ] },
          { t: 'note', x: '退出登录：「我的」页退出后写入显式退出标记，不再自动兜底演示登录；清除标记后访问守卫页会自动演示登录（默认陈庄）。' }
        ] },
        { h: '边界与异常', b: [
          { t: 'list', items: [
            '授权弹层中取消 → 关闭弹层停留本页，无副作用。',
            '已登录状态直接访问本页 → 页面加载时检测登录态，自动跳转项目主页，避免重复登录。',
            'loading 期间重复点击 → 弹层遮挡拦截，不可重复触发。'
          ] }
        ] },
        { h: '验收标准（原型口径）', b: [
          { t: 'list', items: [
            '未勾选协议点击登录必须被拦截且提示明确。',
            '两条登录链路均可到达项目主页，登录态可被后续页面识别。',
            '协议勾选框状态在页面内即时切换（✓ / 空）。'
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
            '<b>出口</b>：个人信息（profile）、消息（message-list）、邀请（invite）、评价（evaluation）、退出登录（回 login）。'
          ] }
        ] },
        { h: '页面结构', b: [
          { t: 'list', items: [
            '<b>用户卡</b>：头像（姓名首字）、姓名、资料完善度标识（资料待完善 / 资料已完善）。',
            '<b>功能列表</b>：个人信息、消息（含未读数角标）、邀请、施工项评价。',
            '<b>身份切换（演示）</b>：手机框外演示控件，可切换种子身份（陈庄 / 李四 / 王强 / 赵六）查看不同视角。',
            '<b>退出登录</b>：底部危险操作项。'
          ] }
        ] },
        { h: '交互逻辑', b: [
          { t: 'ol', items: [
            '页面加载读取当前登录用户（Store 当前用户），渲染用户卡与未读消息角标。',
            '点击各列表项跳转对应页面（统一走 Mix.go 保留登录态）。',
            '<b>退出登录</b>：写入显式退出标记（区别于未登录），跳转 login.html；此后访问守卫页不自动兜底登录。',
            '身份切换后页面数据（消息角标、评价入口可见性等）随当前身份变化。'
          ] }
        ] },
        { h: '字段规格与校验规则', b: [
          { t: 'table', head: [{ x: '展示字段' }, { x: '来源' }, { x: '空值兜底' }], rows: [
            ['姓名 / 头像字', '当前用户.name', '未登录时由守卫兜底演示登录，不出现空态'],
            ['资料完善度', '姓名+手机号+身份证号是否齐全', '缺任一项显示「资料待完善」'],
            ['消息未读数', '当前用户相关未读消息条数', '0 条不显示角标']
          ] }
        ] },
        { h: '权限与视角', b: [
          { t: 'table', head: [{ x: '身份' }, { x: '差异' }], rows: [
            ['任意登录用户', '均可访问；消息、评价等入口按当前用户数据渲染'],
            ['演示身份切换', '切换后重进本页生效，用于核对不同用户视角']
          ] }
        ] },
        { h: '边界与异常', b: [
          { t: 'list', items: [
            '未登录直接访问 → 登录守卫重定向至 login.html。',
            '消息角标点击直达消息页并定位未读上下文。',
            '退出登录后回退键不应再进入本页（历史栈由守卫兜底）。'
          ] }
        ] }
      ]
    },

    'profile.html': {
      title: '个人信息页需求描述',
      sections: [
        { h: '功能定位', b: [
          { t: 'p', x: '查看与编辑<b>当前用户的实名资料</b>。姓名、手机号、身份证号为实名门（ProfileGate）校验字段，三项齐全即「资料已完善」，可正常通过实名资料门；缺项时各提交入口会触发资料补全弹层。' }
        ] },
        { h: '页面结构', b: [
          { t: 'list', items: [
            '<b>资料卡</b>：头像、姓名、平台角色 + 资料完善度标识。',
            '<b>信息行</b>：姓名*、手机号*、身份证号*（可点击编辑）、描述（选填）、平台角色（只读）、登录方式（只读）。',
            '<b>编辑弹层（editMask）</b>：单字段输入 + 提示行 + 确认按钮。'
          ] }
        ] },
        { h: '字段规格与校验规则', b: [
          { t: 'table', head: [{ x: '字段' }, { x: '必填' }, { x: '类型 / 格式' }, { x: '校验规则' }], rows: [
            ['姓名 name', '<b style="color:var(--danger)">是</b>', '文本 ≤ 20 字', '非空；去除首尾空格'],
            ['手机号 phone', '<b style="color:var(--danger)">是</b>', '11 位数字', '/^1\\d{10}$/，不符提示「请输入正确的手机号」'],
            ['身份证号 idCard', '<b style="color:var(--danger)">是</b>', '18 位', '/^\\d{17}[\\dXx]$/，不符提示「请输入正确的身份证号」'],
            ['描述 desc', '否', '文本 ≤ 50 字', '可为空；仅展示用途']
          ] },
          { t: 'note', x: '任一必填字段保存成功后即时刷新「资料已完善 / 待完善」标识；身份证号展示时仅可脱敏查看（原型从简，编辑态完整输入）。' }
        ] },
        { h: '交互逻辑', b: [
          { t: 'ol', items: [
            '点击可编辑信息行 → 打开编辑弹层，预填当前值，展示该字段校验提示（editHint）。',
            '确认保存 → 前端校验通过后写入 Store 用户资料并刷新页面；校验失败 → 弹层内红字提示，不关闭弹层。',
            '只读行（平台角色 / 登录方式）无点击态。',
            '资料完善度 = 三必填项全部非空；编辑保存后同步刷新顶部标识。'
          ] },
          { t: 'flow', steps: [
            { k: '点击信息行', d: '打开编辑弹层' },
            { k: '输入并确认', d: '前端格式校验' },
            { k: '校验通过', d: '写 Store 刷新' },
            { k: '校验失败', d: '弹层内提示不关闭' }
          ] }
        ] },
        { h: '与其他模块的关系', b: [
          { t: 'note', x: '<b>实名门 ProfileGate</b>：创建项目、提交执行记录、确认工序、提交评价等关键动作前统一校验实名三项；缺项时弹出补全弹层（姓名 / 手机号 / 身份证号），保存后继续原操作。本页是实名资料的查看与维护入口，两处校验口径完全一致。' }
        ] },
        { h: '边界与异常', b: [
          { t: 'list', items: [
            '手机号 / 身份证号输入过程中仅允许数字（原型从简，靠提交校验兜底）。',
            '编辑弹层取消 → 不落任何变更。',
            '资料未完善不影响浏览类页面，仅拦截提交类动作。'
          ] }
        ] }
      ]
    },

    'project-detail.html': {
      title: '项目主页 / 详情需求描述',
      sections: [
        { h: '功能定位', b: [
          { t: 'p', x: '<b>项目的核心聚合页</b>：按 Tab 组织「施工流程 / 项目成员 / 审批」三大板块，是阶段执行、成员管理、加入审批、引用模板等一切项目内操作的枢纽。支持 ?demo=empty 强制空态演示（无项目）。' }
        ] },
        { h: '页面结构', b: [
          { t: 'list', items: [
            '<b>顶部切换条</b>：当前项目名 + 项目状态徽章（进行中 / 已完工）+「切换」入口（展开项目面板）。',
            '<b>Tab：施工流程</b>——阶段卡片列表（阶段 → 施工项 → 工序三层结构，含进度与状态标识）；Tab 行下方为「搜索框 + 筛选」聚合搜索区；阶段卡上含「维护 / 收起」操作与工序行入口；底部操作：增加阶段（创建人）、引用模板 / 引用模板创建；空态时展示「＋增加阶段 / 引用模板创建」双按钮。',
            '<b>Tab：项目成员</b>——成员行（头像 + 姓名 + 角色 + 管理入口）；待加入（invited）成员以红色数字角标展示在 Tab 头，点击直达审批面板。',
            '<b>Tab：审批</b>——成员加入申请卡（待审批操作）与已处理留痕记录。',
            '<b>查看信息弹层</b>：项目完整信息 + 备注（按权限查看 / 编辑）。',
            '<b>无项目空态</b>：?demo=empty 或无项目时展示引导创建页。'
          ] }
        ] },
        { h: '顶部切换条与项目切换', b: [
          { t: 'ol', items: [
            '点击「切换」→ 向下展开<b>项目面板</b>：全部可见项目列表 + 顶部筛选（<b>全部 / 我发起的 / 我加入的</b>）+ 底部「＋ 创建项目」入口。',
            '项目选项卡展示：项目名（当前项目带「当前」标签）、地址、meta 行（我发起 / 我加入 · 成员数 · 项目状态）；点击即切换当前项目并收起面板。',
            '面板筛选即时生效；无符合条件项目展示空态引导（与主区域空态口径一致，?demo=empty 下面板同步呈现「暂无项目」）。',
            '可见范围按项目权限模型收敛（我发起 + 我加入；平台管理员可查看全部项目）。'
          ] }
        ] },
        { h: '项目状态展示与切换', b: [
          { t: 'states', steps: [
            { k: '进行中', d: '默认态；全部业务入口可用', cls: '', arrow: '创建人点击状态徽章 → 二次确认「标记为已完工？」 ↓', br: '已完工项目创建人可随时切回进行中（双向可切换）' },
            { k: '已完工', d: '状态变更；仍可继续编辑任务与查看执行', cls: 'green', arrow: '创建人确认「恢复为进行中？」 ↓' }
          ] },
          { t: 'table', head: [{ x: '规则' }, { x: '说明' }], rows: [
            ['切换权限', '仅<b>项目创建人</b>（含演示创建人视角）；非创建人点击 toast「只有项目创建人可以切换项目状态」'],
            ['二次确认', '点击徽章弹出确认弹层（标题 / 提示语随目标状态变化），确认后才写入'],
            ['状态独立', '项目状态（进行中 / 已完工）与工序四态完全独立，互不影响'],
            ['持久化', '写入 Store，刷新后保持；切换后顶部徽章、项目面板、详情即时同步']
          ] }
        ] },
        { h: '施工流程搜索与筛选', b: [
          { t: 'p', x: '施工流程 Tab 内为<b>聚合搜索</b>：搜索框与筛选按钮同行（搜索框弹性占满、聚焦主色描边），命中关键词或启用状态筛选时，阶段卡片列表切换为<b>扁平结果列表</b>。' },
          { t: 'table', head: [{ x: '控件' }, { x: '规则与交互效果' }], rows: [
            ['搜索框', '按<b>阶段 / 施工项 / 工序名称</b>关键字匹配；输入即时过滤；有值时展示 ✕ 清除按钮；处理中文输入法 composition（组词中不误触发过滤）'],
            ['筛选按钮', '漏斗图标 + 文字；启用状态筛选后按钮高亮并显示<b>已选数量角标</b>'],
            ['筛选浮层', '点击向下展开<b>绝对定位浮层</b>（覆盖内容、不推挤布局、不占纵向空间）；「按状态筛选（可多选）」chip 组 + 清除 + 完成'],
            ['状态枚举', '全部 / 待执行 / 执行中 / 待确认 / 已完成（各带状态色点）；多选即时生效，面板保持展开便于连续勾选；「全部」即清除所有状态筛选'],
            ['结果列表', '扁平行列表：面包屑（阶段 › 施工项 › 工序）+ 状态徽章；点击行进入对应<b>阶段详情</b>'],
            ['无结果', '展示「无匹配工序，换个关键词或筛选条件试试」空态']
          ] },
          { t: 'note', x: '搜索 / 筛选状态仅本页内存态（flowQuery / flowStatuses），不写入 Store；切 Tab 或刷新后重置。' }
        ] },
        { h: '操作入口交互明细（施工流程 Tab）', b: [
          { t: 'table', head: [{ x: '入口' }, { x: '位置' }, { x: '权限' }, { x: '行为' }], rows: [
            ['阶段卡头部', '阶段名行', '成员可点', '进入阶段详情（task-detail）'],
            ['维护', '阶段卡第二行右侧', '创建人 / 被授权成员', '进入阶段维护（task-maintain），携带来源返回参数'],
            ['收起 / 展开 ▾', '阶段卡第二行右侧', '所有人', '折叠 / 展开该阶段施工项区；<b>仅影响本页渲染，不写入 Store</b>；折叠态不展示「已收起」标识'],
            ['施工项行', '施工项头行', '所有人', '展开 / 收起该施工项的工序行（含 n/m 工序进度）'],
            ['工序行', '工序名行', '所有人', '进入工序详情（process-detail），携带阶段 / 施工项 / 工序与来源参数'],
            ['＋ 增加阶段', 'Tab 底部', '创建人 / 被授权成员', '底部弹层输入阶段名（非空校验）→ 创建（order 顺延）+ 留痕消息 + 自动滚动定位到新阶段卡'],
            ['引用模板 / 引用模板创建', 'Tab 底部', '创建人 / 被授权成员', '进入统一引用模板页（template-list）；空态文案「引用模板创建」，已有流程文案「引用模板」（覆盖替换语义）']
          ] }
        ] },
        { h: '交互逻辑（施工流程 Tab）', b: [
          { t: 'ol', items: [
            '阶段卡片点击进入 task-detail（阶段详情）。',
            '<b>增加阶段</b>：仅项目创建人可见，进入阶段维护（task-maintain）。',
            '<b>引用模板</b>：进入 template-list（统一引用模板页）；空态时按钮文案为「引用模板创建」，已有施工流程时为「引用模板」。',
            '工序状态色标与进度条实时反映执行 / 确认进度。'
          ] }
        ] },
        { h: '交互逻辑（成员与审批）', b: [
          { t: 'ol', items: [
            '<b>待加入角标</b>：统计当前项目 invited 状态成员数；仅对有审批权用户（创建人）显示；点击直达成员管理 / 审批面板。',
            '<b>成员行</b>：创建人标识「创建人」；非创建人可被移除（创建人操作）。',
            '<b>审批 Tab</b>：一张申请卡只保留「需同意 / 驳回」的操作卡；同意 / 驳回后原卡转为留痕记录（标识结果、置灰），不再产生额外提醒消息。',
            '备注查看 / 编辑收敛在「查看信息」弹层内，按权限展示（无编辑权仅只读）。'
          ] }
        ] },
        { h: '权限与用户视角', b: [
          { t: 'table', head: [{ x: '能力' }, { x: '项目创建人' }, { x: '普通成员' }, { x: '非成员' }], rows: [
            ['查看项目 / 流程 / 成员', '✓', '✓', '✗（提示暂无权限）'],
            ['增加阶段 / 阶段维护', '✓', '✗', '✗'],
            ['引用模板', '✓', '✗', '✗'],
            ['移除成员 / 审批加入', '✓', '✗', '✗'],
            ['编辑备注', '✓', '✗', '✗'],
            ['执行 / 确认工序', '按工序指派', '按工序指派', '✗']
          ] }
        ] },
        { h: '状态定义与路径（成员加入）', b: [
          { t: 'states', steps: [
            { k: 'invited 待加入', d: '已发起邀请，等待被邀请人接受或审批', cls: 'orange', arrow: '被邀请人接受 → 待审批 ↓' },
            { k: 'accepted 待审批', d: '被邀请人已接受，等待项目创建人审批（角标数来源）', cls: '', arrow: '创建人同意 ↓', br: '创建人驳回 → rejected（记录留痕，可重新邀请）' },
            { k: 'approved 已加入', d: '审批通过，成为项目正式成员', cls: 'green' }
          ] }
        ] },
        { h: '边界与异常', b: [
          { t: 'list', items: [
            '无项目访问（或 ?demo=empty）→ 空态引导页，首屏展示全部引导模块。',
            '折叠态不展示「已收起」标识；备注入口收敛进查看信息弹层。',
            '审批 Tab 不重复展示同一条申请（去重口径：只保留审批卡 + 结果留痕）。'
          ] }
        ] }
      ]
    },

    'project-detail-v2.html': {
      title: '项目主页 / 详情 V2 需求描述',
      sections: [
        { h: '功能定位', b: [
          { t: 'p', x: 'project-detail 的 <b>V2 视觉升级版</b>：功能口径与 V1 完全一致（施工流程 / 成员 / 审批三 Tab、引用模板、待加入角标、空态演示），仅页面布局与视觉风格迭代（卡片化更强、信息密度与层级重排）。' }
        ] },
        { h: '与 V1 的差异', b: [
          { t: 'table', head: [{ x: '维度' }, { x: 'V1' }, { x: 'V2' }], rows: [
            ['功能口径', '基准', '与 V1 保持一致（同一套 Store 数据与规则）'],
            ['布局风格', '经典卡片列表', '强化卡片层级 / 分组视觉'],
            ['空态演示', '?demo=empty', '同 V1 支持一致'],
            ['底栏引用模板按钮', '空态「引用模板创建」/ 已有流程「引用模板」', '同 V1 条件文案']
          ] },
          { t: 'note', x: '两版页面共用数据源与规则函数；任何规则变更必须两版同步，验收脚本分别覆盖（p0_verify / p0_verify2）。' }
        ] },
        { h: '验收标准（原型口径）', b: [
          { t: 'list', items: [
            '所有交互行为与 V1 断言一致（回归 p0v2 8 项全过）。',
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
          { t: 'p', x: '创建新项目：<b>填写基本信息 → （可选）单选引用一套施工流程模板 → 预览确认 → 实名门校验 → 创建成功效果页</b>。引用模板后自动按模板内的阶段结构批量生成施工流程。' }
        ] },
        { h: '页面结构', b: [
          { t: 'list', items: [
            '<b>基本信息表单</b>：项目名称*、项目地址*。',
            '<b>引用模板区</b>：模板卡列表（单选一套；卡片含模板名、说明与阶段 / 施工项 / 工序规模），选中即高亮；选中后页内展示完整预览（阶段 → 施工项 → 工序）。',
            '<b>确认引用弹层（cfMask）</b>：摘要统计 + 完整结构预览 + 确认按钮（两步确认交互）。',
            '<b>创建成功效果页（okMask）</b>：项目名 + 已生成阶段摘要 + 「进入项目 / 再创建一个」。'
          ] }
        ] },
        { h: '字段规格与校验规则', b: [
          { t: 'table', head: [{ x: '字段' }, { x: '必填' }, { x: '校验规则' }, { x: '失败提示' }], rows: [
            ['项目名称 pname', '<b style="color:var(--danger)">是</b>', '非空、去除首尾空格', 'toast「请输入项目名称」'],
            ['项目地址 paddr', '<b style="color:var(--danger)">是</b>', '非空', 'toast「请输入项目地址」'],
            ['模板选择', '否', '单选一套；未选则创建无施工流程的项目', '—']
          ] }
        ] },
        { h: '交互逻辑', b: [
          { t: 'ol', items: [
            '点击模板卡片 → 单选切换（重复点击取消选择），下方同步渲染完整流程预览。',
            '点击「创建」：<b>已选模板</b> → 先弹「确认引用模板」弹层（预览阶段 / 施工项 / 工序与统计摘要）→ 确认 → 实名门 → 创建；<b>未选模板</b> → 直接实名门 → 创建。',
            '实名门（ProfileGate）：姓名 / 手机号 / 身份证号不齐时弹出补全弹层，补全后继续创建。',
            '创建成功：生成项目（创建人 = 当前用户、perm all）、按所选模板顺序批量生成阶段（order 顺延、执行人「未指派」、确认人 = 项目创建人），并产生一条「施工准备提醒」留痕消息。',
            '成功页「进入项目」→ project-detail；「再创建一个」→ 清空表单与模板选择可继续创建。'
          ] },
          { t: 'flow', steps: [
            { k: '填基本信息', d: '名称 / 地址必填' },
            { k: '单选模板', d: '可选，预览即时联动' },
            { k: '确认引用', d: '弹层两步确认' },
            { k: '实名门', d: '资料不齐补全' },
            { k: '创建成功页', d: '阶段生成摘要' }
          ] }
        ] },
        { h: '模板引用口径（与详情页统一）', b: [
          { t: 'note', x: '创建项目引用模板与项目详情引用模板<b>共用同一构建函数与同一套模板数据</b>：一套模板 = 多个阶段（阶段 → 施工项 → 工序）；区别仅在创建项目为「从零生成」，详情页在已有流程时为覆盖替换。' }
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
          { t: 'p', x: '<b>统一的模板引用入口</b>：展示模板库（一套模板 = 多个阶段），支持预览完整流程结构与确认引用。带项目 id 进入时可引用生成 / 覆盖替换阶段；无 id 时为只读浏览模式（仅预览）。' }
        ] },
        { h: '页面结构', b: [
          { t: 'list', items: [
            '<b>顶部提示条（tip）</b>：按场景说明引用行为（浏览模式 / 空态生成 / 已有流程覆盖替换）。',
            '<b>模板卡列表</b>：模板名 + 说明 + 阶段规模；操作：预览、引用（有项目 id 时）。',
            '<b>预览弹层（pvMask）</b>：完整结构（阶段 → 施工项 → 工序，整体验收标识）+ 引用行为说明。',
            '<b>确认引用弹层（cfMask）</b>：摘要 + 完整预览；覆盖替换模式下顶部有红色警示条。'
          ] }
        ] },
        { h: '交互逻辑（按项目状态双模式）', b: [
          { t: 'table', head: [{ x: '项目状态' }, { x: '入口按钮文案' }, { x: '引用行为' }], rows: [
            ['无施工流程（空态）', '引用模板创建', '按模板阶段顺序生成阶段，order 从 1 开始'],
            ['已有施工流程', '引用模板', '<b style="color:var(--danger)">覆盖替换</b>：清空现有全部阶段（含执行与确认记录）后按模板重建']
          ] },
          { t: 'ol', items: [
            '预览：任意模式可预览，弹层说明按「生成 / 覆盖替换」区分文案。',
            '确认引用（覆盖模式）：弹层红色警示条列出项目名 + 现有阶段名单 + 「执行与确认记录将被全部清除，不可恢复」，确认按钮文案为「确认引用并覆盖替换」。',
            '引用成功：调用与创建项目共用的构建函数批量生成阶段（order 顺延、执行人「未指派」、确认人 = 项目创建人），产生留痕消息（生成 / 覆盖替换文案区分），跳回项目详情。'
          ] }
        ] },
        { h: '状态路径（引用行为）', b: [
          { t: 'states', steps: [
            { k: '浏览模板', d: '列表 / 预览，无副作用', cls: 'gray', arrow: '带项目 id 时出现引用入口 ↓' },
            { k: '确认引用弹层', d: '空态：生成预览；已有流程：红色覆盖警示', cls: 'orange', arrow: '确认 ↓', br: '取消 → 回列表，无变更' },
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
            '覆盖替换不可恢复（原型含二次强警示）。',
            '引用后生成的阶段执行人「未指派」，需在阶段维护中指派。'
          ] }
        ] }
      ]
    },

    'task-detail.html': {
      title: '阶段详情 / 执行确认需求描述',
      sections: [
        { h: '功能定位', b: [
          { t: 'p', x: '<b>单个施工阶段的详情页</b>：展示阶段内施工项 → 工序两层结构的执行与确认进度，是工序执行的列表入口（进入 process-detail 逐工序操作）。' }
        ] },
        { h: '页面结构', b: [
          { t: 'list', items: [
            '<b>阶段信息头</b>：阶段名、进度概览（完成工序数 / 总数）。',
            '<b>施工项分组</b>：按施工项折叠分组（可展开 / 收起），每组头部显示施工项名与完成度。',
            '<b>工序行</b>：工序名、状态标签（待开始 / 执行中 / 确认中 / 已完成）、执行人与确认人摘要；点击进入工序详情。',
            '<b>评价入口</b>：施工项全部工序完成后可进入施工项评价。'
          ] }
        ] },
        { h: '交互逻辑', b: [
          { t: 'ol', items: [
            '点击施工项分组头 → 折叠 / 展开该组（折叠态不显示「已收起」标识）。',
            '点击工序行 → 跳转 process-detail（带 tid / iid / pid / from 参数，from 用于返回定位）。',
            '工序状态实时取 Store；进入页面即刷新（无缓存）。',
            '整体验收工序（isFinal）在该施工项其余工序全部完成后方可开始。'
          ] }
        ] },
        { h: '状态定义与路径（工序，本页为聚合展示）', b: [
          { t: 'states', steps: [
            { k: '待开始', d: '前置工序未完成或未开始', cls: 'gray', arrow: '执行人点击「开始执行」 ↓' },
            { k: '执行中', d: '执行人作业中', cls: 'orange', arrow: '有确认人：提交确认 ↓；无确认人：完成即已完成 ↓' },
            { k: '确认中', d: '等待全部确认人逐一确认', cls: '', arrow: '全部确认人确认 ↓' },
            { k: '已完成', d: '工序闭环', cls: 'green' }
          ] },
          { t: 'note', x: '确认环节<b>仅可确认、无驳回</b>；任一确认人未确认前工序停留在确认中。' }
        ] },
        { h: '权限与用户视角', b: [
          { t: 'table', head: [{ x: '身份' }, { x: '本页能力' }], rows: [
            ['项目成员', '查看阶段全部结构与进度'],
            ['工序执行人 / 确认人', '可进入对应工序详情执行操作'],
            ['项目创建人', '额外可见阶段维护入口（结构性增删改）']
          ] }
        ] },
        { h: '边界与异常', b: [
          { t: 'list', items: [
            '阶段不存在或参数缺失 → 提示并返回项目详情。',
            '全部工序完成时产生「施工项完成」消息（每施工项仅 1 条，不重复）。'
          ] }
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
            '<b>阶段结构树</b>：当前项目全部阶段（阶段 → 施工项 → 工序）。',
            '<b>维护操作</b>：增加阶段（引用模板 / 自建）、调整顺序等结构性操作。',
            '<b>角色切换控件（演示）</b>：切换创建人 / 普通成员视角，页面即时反馈判定结果提示行；锁定态下切换被禁用。'
          ] }
        ] },
        { h: '交互逻辑', b: [
          { t: 'ol', items: [
            '页面校验当前用户是否项目创建人：是 → 维护操作可用；否 → 操作禁用并展示「仅项目创建人可维护」提示。',
            '角色切换演示：切换后判定结果提示行即时刷新（模拟非创建人视角的禁用效果）。',
            '增加阶段（引用模板）→ 跳转 template-list 统一引用流程（与本页共享构建口径）。'
          ] }
        ] },
        { h: '权限与用户视角', b: [
          { t: 'table', head: [{ x: '身份' }, { x: '维护能力' }, { x: '视角演示' }], rows: [
            ['项目创建人', '全部维护操作', '默认视角'],
            ['普通成员', '只读（操作禁用）', '切换后模拟禁用效果']
          ] }
        ] },
        { h: '边界与异常', b: [
          { t: 'list', items: [
            '结构性变更（删除阶段）在原型内不做物理删除演示，以引用模板覆盖替换为主要重建手段。',
            '维护动作统一留痕到项目消息。'
          ] }
        ] }
      ]
    },

    'process-detail.html': {
      title: '工序详情（状态 × 视角）需求描述',
      sections: [
        { h: '功能定位', b: [
          { t: 'p', x: '<b>单个工序的执行与确认闭环页</b>：按工序状态（待开始 / 执行中 / 确认中 / 已完成）× 用户视角（执行人 / 确认人 / 工序创建人 / 仅查看）呈现不同页面效果，是施工执行的最小操作单元。右侧原型导航提供全部「状态 × 确认人配置」演示入口。' }
        ] },
        { h: '页面结构', b: [
          { t: 'list', items: [
            '<b>头部状态区</b>：工序名 + 状态标签 + 流程条（有确认人 4 步：开始 → 提交 → 确认 → 完成；无确认人 3 步）+ 进度提示。',
            '<b>视角提示条（rolebar）</b>：当前视角（执行人 / 确认人 / 工序创建人 / 仅查看，多角色合并展示）+ 该状态下此角色可做什么的提示，可操作时高亮。',
            '<b>执行记录区</b>：执行提交的图片 / 视频 / 描述与时间、提交人。',
            '<b>确认记录区（有确认人）</b>：逐个确认人的确认进度（已确认 ✓ / 待确认）。',
            '<b>底部操作区（ops）</b>：按状态 × 角色渲染主按钮 / 禁用按钮。',
            '<b>身份切换（演示）</b>：手机框外一键切换种子身份，联动视角条与按钮。'
          ] }
        ] },
        { h: '状态定义与路径', b: [
          { t: 'states', steps: [
            { k: '待开始', d: '前置工序未完成时展示「前置未完成」禁用按钮', cls: 'gray', arrow: '执行人「开始执行」 ↓', br: '非执行人：展示「由执行人开始执行」等禁用文案' },
            { k: '执行中', d: '执行人提交图片 / 视频 / 描述（媒体有最低数量要求）', cls: 'orange', arrow: '有确认人：提交确认 → 确认中 ↓；无确认人：提交即完成 ↓' },
            { k: '确认中', d: '等待全部确认人逐一确认；已确认者按钮变为「已确认 · 等待其他确认人」', cls: '', arrow: '全部确认人确认 ↓', br: '未指定确认人名单的工序不经过此状态' },
            { k: '已完成', d: '工序闭环；全部只读展示执行与确认记录', cls: 'green' }
          ] },
          { t: 'note', x: '确认环节<b>仅可确认、无驳回</b>（与阶段详情口径一致）；整体验收工序（isFinal）在该施工项其余工序全部完成后才允许开始。' }
        ] },
        { h: '状态 × 视角操作矩阵', b: [
          { t: 'table', head: [{ x: '状态' }, { x: '执行人' }, { x: '确认人' }, { x: '工序创建人' }, { x: '仅查看' }], rows: [
            ['待开始', '<b>开始执行</b>', '等待执行（禁用）', '「由执行人开始执行」（禁用）', '禁用'],
            ['执行中', '<b>提交确认 / 完成工序</b>', '等待提交（禁用）', '等待执行人提交（禁用）', '禁用'],
            ['确认中', '已提交 · 等待确认（禁用）', '<b>确认完成</b>（未确认时）', '等待确认人确认（禁用）', '禁用'],
            ['已完成', '只读', '只读', '只读', '只读']
          ] },
          { t: 'note', x: '操作函数内部做角色与状态双重校验（防 URL 绕过直接调用）；无确认人场景确认环节整段隐藏，流程条为 3 步版本。' }
        ] },
        { h: '字段规格与校验规则（执行 / 确认提交）', b: [
          { t: 'table', head: [{ x: '字段' }, { x: '必填' }, { x: '校验规则' }], rows: [
            ['执行媒体（图片 / 视频）', '<b style="color:var(--danger)">是</b>', '最低数量要求（S7 口径）：不足不可提交，弹层内提示'],
            ['执行描述 desc', '否', '文本 ≤ 100 字；展示于执行记录'],
            ['实名资料', '<b style="color:var(--danger)">是</b>', '提交触发实名门（ProfileGate），资料不齐先补全']
          ] }
        ] },
        { h: '交互逻辑', b: [
          { t: 'flow', steps: [
            { k: '待开始', d: '执行人可开始' },
            { k: '开始执行', d: '前置校验' },
            { k: '提交媒体+描述', d: '实名门' },
            { k: '确认人逐一确认', d: '无确认人则直通完成' },
            { k: '已完成', d: '施工项完成事件' }
          ] },
          { t: 'ol', items: [
            '开始执行：执行人点击 → 状态待开始 → 执行中（前置工序校验不通过则 toast「前置工序未完成」）。',
            '提交：执行人上传媒体 + 描述 → 实名门 → 写执行记录；有确认人 → 状态确认中并给确认人生成「施工验证提醒」消息；无确认人 → 直接已完成。',
            '确认：确认人在确认中状态点击「确认完成」→ 写入本人确认记录；全部确认人确认后工序已完成。',
            '施工项内全部工序完成 → 产生一条「施工项完成」消息（去重：每施工项仅 1 条）；施工项完成且配置了评价人 → 产生评价提醒。',
            '视角条与按钮随当前登录身份（含演示身份切换）与工序状态实时重算。'
          ] }
        ] },
        { h: '权限与用户视角', b: [
          { t: 'table', head: [{ x: '视角' }, { x: '判定规则' }, { x: '页面差异' }], rows: [
            ['执行人', '当前用户 = 工序 executor', '可开始 / 提交'],
            ['确认人', '当前用户 ∈ 工序确认人名单', '确认中可确认'],
            ['工序创建人', '当前用户 = 阶段 / 流程创建人（非执行 / 确认人时）', '提示由执行人操作'],
            ['仅查看', '以上皆非的项目成员', '全禁用提示']
          ] }
        ] },
        { h: '边界与异常', b: [
          { t: 'list', items: [
            '前置工序未完成时「开始执行」不可用（canStartProcess 校验 + toast）。',
            '确认人重复确认被拦截（已有本人确认记录则不再出现确认按钮）。',
            '参数缺失 / 工序不存在 → 提示并返回来源页（from 参数）。'
          ] }
        ] }
      ]
    },

    'message-list.html': {
      title: '消息页需求描述',
      sections: [
        { h: '功能定位', b: [
          { t: 'p', x: '<b>站内消息中心</b>：按类型分区展示施工验证提醒、审批提醒、完工通知、评价提醒等。审批类消息执行<b>去重口径</b>：同一申请只保留一张「需同意 / 驳回」审批卡，处理后原位留痕。' }
        ] },
        { h: '页面结构', b: [
          { t: 'list', items: [
            '<b>消息分组</b>：审批（加入审批 Tab 渲染申请卡与留痕）/ 施工验证 / 完工通知 / 其他提醒。',
            '<b>审批卡（待处理）</b>：申请人 + 项目 + 操作按钮（同意 / 驳回），tag-warn 样式。',
            '<b>留痕卡（已处理）</b>：同一条申请原位转换为结果标识（已同意 tag 绿 / 已驳回 tag 红）+ 置灰 + meta「审批已完成，记录留痕」。',
            '<b>身份切换（演示）</b>：手机框外控件，切换后消息列表按当前身份重渲染。'
          ] }
        ] },
        { h: '交互逻辑', b: [
          { t: 'ol', items: [
            '消息生成口径：执行提交 → 确认人「施工验证提醒」；施工项完成 → 相关成员 1 条；加入审批<b>不产生额外提醒消息</b>（审批 Tab 直读邀请数据，避免双卡）。',
            '审批 Tab 渲染：遍历邀请记录，accepted 渲染待审批卡（有审批权者可见操作按钮），approved / rejected 渲染留痕卡。',
            '同意 / 驳回 → 更新邀请状态 → 原卡转留痕 → 角标数减少；被邀请人成为正式成员（同意）。',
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
            ['项目创建人', '对待审批卡可见同意 / 驳回按钮'],
            ['其他成员', '只读查看申请与留痕'],
            ['申请人本人', '查看自己的申请进度（留痕）']
          ] }
        ] },
        { h: '边界与异常', b: [
          { t: 'list', items: [
            '同一申请重复同意 / 驳回被状态机拦截。',
            '消息空态居中展示引导。',
            '演示身份切换后角标与列表即时联动。'
          ] }
        ] }
      ]
    },

    'project-invite.html': {
      title: '项目邀请与审批需求描述',
      sections: [
        { h: '功能定位', b: [
          { t: 'p', x: '<b>项目层级的成员邀请与审批闭环页</b>：发起邀请（生成邀请记录）→ 被邀请人接受 → 项目创建人审批（同意 / 驳回）→ 结果留痕。与消息页审批 Tab 共用同一数据与去重口径。' }
        ] },
        { h: '页面结构', b: [
          { t: 'list', items: [
            '<b>邀请发起区</b>：选择被邀请人 → 生成 invited 邀请记录。',
            '<b>审批 Tab</b>：待审批卡（同意 / 驳回）+ 已处理留痕卡（tag 标识 + 置灰 + meta 说明）。',
            '<b>成员列表联动</b>：审批通过后成员列表即时新增该成员。'
          ] }
        ] },
        { h: '交互逻辑', b: [
          { t: 'ol', items: [
            '发起邀请 → 邀请记录状态 invited（被邀请人视角可见待接受邀请）。',
            '被邀请人接受 → accepted，进入审批队列；项目创建人 Tab 头出现待审批角标。',
            '创建人同意 → approved：被邀请人加入 memberIds，产生留痕；驳回 → rejected：仅留痕记录，可重新邀请。',
            '审批操作不额外生成「提醒」消息（与消息页去重口径一致），结果在原卡留痕。'
          ] },
          { t: 'flow', steps: [
            { k: '发起邀请', d: 'invited' },
            { k: '被邀请人接受', d: 'accepted' },
            { k: '创建人审批', d: '同意 / 驳回' },
            { k: '结果留痕', d: 'approved / rejected' }
          ] }
        ] },
        { h: '状态定义与路径', b: [
          { t: 'states', steps: [
            { k: 'invited', d: '已邀请待接受', cls: 'orange', arrow: '被邀请人接受 ↓', br: '超时 / 撤回：原型内不做撤回（口径已定：撤回永久不做）' },
            { k: 'accepted', d: '已接受待审批', cls: '', arrow: '创建人审批 ↓' },
            { k: 'approved', d: '已加入项目', cls: 'green', br: 'rejected：驳回留痕（记录保留，可重新发起）' }
          ] }
        ] },
        { h: '权限与用户视角', b: [
          { t: 'table', head: [{ x: '身份' }, { x: '能力' }], rows: [
            ['项目创建人', '审批（同意 / 驳回）、查看全部申请与留痕'],
            ['被邀请人', '接受邀请、查看自己申请进度'],
            ['其他成员', '只读']
          ] }
        ] },
        { h: '边界与异常', b: [
          { t: 'list', items: [
            '重复邀请同一在册成员被拦截。',
            '驳回后邀请记录保留（留痕），可重新发起新邀请。',
            '审批按钮仅创建人可见；非创建人只读。'
          ] }
        ] }
      ]
    },

    'invite.html': {
      title: '邀请（小程序层级）需求描述',
      sections: [
        { h: '功能定位', b: [
          { t: 'p', x: '<b>小程序层级的邀请方式选择页</b>：提供二维码邀请海报与微信好友邀请两种方式（原型演示）。项目层级的邀请审批闭环在 project-invite 页。' }
        ] },
        { h: '页面结构', b: [
          { t: 'list', items: [
            '<b>邀请方式列表</b>：二维码邀请（生成小程序码海报）、微信好友邀请（唤起微信会话选择好友，原型仅 toast 演示）。',
            '<b>海报弹层（qrMask）</b>：模拟小程序码海报预览 + 「保存海报」。'
          ] }
        ] },
        { h: '交互逻辑', b: [
          { t: 'ol', items: [
            '点击「二维码邀请」→ 打开海报弹层；「保存海报」→ toast 演示成功并关闭弹层。',
            '点击「微信好友邀请」→ toast 提示原型演示行为（真实环境将唤起微信会话分享）。',
            '扫码方进入注册 / 登录链路（原型内由演示种子承接）。'
          ] }
        ] },
        { h: '边界与异常', b: [
          { t: 'list', items: [
            '海报弹层可关闭，无副作用。',
            '两条邀请路径均为演示态，不产生真实分享 / 保存。'
          ] }
        ] }
      ]
    },

    'evaluation.html': {
      title: '施工项评价需求描述',
      sections: [
        { h: '功能定位', b: [
          { t: 'p', x: '<b>对已完成的施工项进行星级 + 标签评价</b>。评价资格按口径收口：<b>仅被指定为该施工项确认人的用户可评价</b>（或配置的评价人），评价前过实名门。' }
        ] },
        { h: '页面结构', b: [
          { t: 'list', items: [
            '<b>可评价列表</b>：按阶段 → 施工项展示已完成（全部工序完成）的施工项卡片。',
            '<b>评价卡</b>：星级（1–5 星）、评价标签（多选）、提交按钮；已评价的施工项展示结果摘要且不可重复评价。'
          ] }
        ] },
        { h: '字段规格与校验规则', b: [
          { t: 'table', head: [{ x: '字段' }, { x: '必填' }, { x: '校验规则' }], rows: [
            ['星级 rating', '<b style="color:var(--danger)">是</b>', '1–5；未选提交被拦截提示'],
            ['标签 tags', '否', '多选；来自预置标签集'],
            ['实名资料', '<b style="color:var(--danger)">是</b>', '提交触发实名门（ProfileGate）']
          ] }
        ] },
        { h: '交互逻辑', b: [
          { t: 'ol', items: [
            '列表仅展示 itemStatus = done 的施工项（工序全部完成）。',
            '点星选中评级；点标签切换选中态（可多选）。',
            '提交 → 实名门 → 写入评价记录（含施工项、评价人、星级、标签、时间）→ 卡片转为已评价态。',
            '重复提交被拦截：同一施工项同一评价人仅一条有效评价。'
          ] }
        ] },
        { h: '权限与用户视角', b: [
          { t: 'table', head: [{ x: '身份' }, { x: '能力' }], rows: [
            ['被指定的确认人 / 评价人', '可评价已完成的施工项'],
            ['其他用户', '不可评价（无提交入口）'],
            ['所有人', '可查看已完成施工项的已完成评价摘要']
          ] }
        ] },
        { h: '边界与异常', b: [
          { t: 'list', items: [
            '施工项未全部完成 → 不出现在可评价列表。',
            '未选星级提交 → 拦截提示。',
            '无任何可评价项 → 空态引导。'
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
            '管理员编辑备注：仅限人员备注字段，不改他人实名资料（姓名 / 手机号 / 身份证号）。',
            '角色标识变更属线下数据操作，小程序内不提供角色管理界面。'
          ] }
        ] },
        { h: '施工流程模板（数据来源）', b: [
          { t: 'p', x: '施工流程模板由<b>数据库预置</b>，通过<b>线下文件导入</b>方式维护（非线上化操作）；小程序内模板为<b>只读引用</b>，不提供线上新增 / 编辑模板入口。' },
          { t: 'list', items: [
            '<b>模板结构</b>：一套模板 = 多个阶段（阶段 → 施工项 → 工序），整体验收工序随模板预置。',
            '<b>引用生成规则</b>：order 项目内顺延、工序执行人「未指派」、确认人 = 项目创建人；与创建项目 / 详情引用共用同一构建函数。',
            '<b>覆盖替换口径</b>：项目已有施工流程时引用模板为覆盖替换（清空现有阶段与执行 / 确认记录，强警示 + 不可恢复）；空态时为从零生成。',
            '模板更新不影响已引用生成过阶段的项目（引用即快照）。'
          ] }
        ] },
        { h: '项目权限模型', b: [
          { t: 'p', x: '项目内由<b>创建人及其配置的权限</b>控制成员的查看范围与可操作功能；<b>平台管理员可查看全部内容</b>（含非本人项目）。' },
          { t: 'table', head: [{ x: '身份' }, { x: '查看范围' }, { x: '可操作功能' }], rows: [
            ['项目创建人', '本项目全部', '流程维护 / 引用模板 / 成员与审批 / 备注 / 状态切换 / 全部业务操作'],
            ['被授权成员', '按 perm 配置', '按授权项执行（执行 / 确认 / 评价等）'],
            ['普通成员', '所在项目内容', '只读 + 被指派的工序操作'],
            ['平台管理员', '<b>全部项目</b>（含非本人项目）', '查看全部内容；操作仍按其在项目内的角色判定'],
            ['非成员', '不可见（提示暂无权限）', '—']
          ] }
        ] },
        { h: '实名信息门（创建项目前置）', b: [
          { t: 'p', x: '个人信息<b>必填字段已完善</b>（姓名 + 手机号 + 身份证号）的用户方可<b>创建项目</b>；未完善时提示<b>「请完善个人信息」</b>并弹出补全弹层，补全保存后原操作继续。' },
          { t: 'list', items: [
            '实名门（ProfileGate）统一覆盖全部提交类动作：创建项目、提交执行记录、工序确认、提交评价等，口径完全一致。',
            '资料查看与维护入口在「个人信息」页；三必填项齐全即「资料已完善」。',
            '资料未完善不影响浏览类页面，仅拦截提交类动作。'
          ] },
          { t: 'flow', steps: [
            { k: '提交类动作', d: '创建 / 执行 / 确认 / 评价' },
            { k: '实名校验', d: '三必填项' },
            { k: '已完善', d: '继续原操作' },
            { k: '未完善', d: '提示并补全' }
          ] }
        ] },
        { h: '状态机与消息口径（补充）', b: [
          { t: 'list', items: [
            '<b>工序四态</b>：待开始 → 执行中 → 确认中 → 已完成；无确认人工序三态直通（提交即完成）；确认环节<b>仅可确认、无驳回</b>。',
            '<b>项目生命周期两态</b>：进行中 / 已完工，与工序状态完全独立；仅创建人可切换（二次确认、双向可切回）。',
            '<b>消息去重与留痕</b>：审批类同一申请只保留一张卡，处理后在原卡标识结果留痕；施工项完成每施工项仅 1 条消息。',
            '<b>阶段 order</b>：项目内顺延；覆盖替换后从 1 重排。'
          ] }
        ] },
        { h: '数据与演示口径（补充）', b: [
          { t: 'list', items: [
            '本原型<b>无后端</b>：数据存于 localStorage（8 类实体），种子数据版本化（SEED_VER）保证演示链路可重放。',
            '<b>无真实微信能力</b>：不做 openid / 真实支付 / OCR / 订阅消息，授权与分享均为视觉模拟。',
            '<b>身份切换为演示控件</b>：仅切换当前登录用户视角，不改真实权限判定逻辑；判定函数始终以数据为准。',
            '敏感信息原则：身份证号等实名信息编辑态完整输入、展示态脱敏。'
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
    window.__prd = { open: open, close: close, copy: copyDoc };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
