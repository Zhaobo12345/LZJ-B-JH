/* ==========================================================================
   miniapp-mix/js/invite-way.js — 邀请方式弹层（微信好友 / 二维码 / 小程序内人员）
   --------------------------------------------------------------------------
   设计口径：邀请动作「就地完成」，不再单独跳一个邀请页。
     · 小程序层级（我的 → 邀请）：微信好友邀请 / 二维码邀请
     · 项目层级（项目详情 → 成员 → 邀请成员加入）：微信好友邀请 / 二维码邀请 / 小程序内人员邀请
   微信好友邀请的卡片规格与转发引导由 js/share.js 承载；二维码邀请生成可转发的小程序码实例，
   扫码后统一走 invite-accept.html 落地页（一码多扫、一人一邀请）。
   邀请记录与加入审批仍留在 project-invite.html（记录与审批页，不承担发起职责）。
   ========================================================================== */
(function (w) {
  'use strict';

  /* 当前弹层上下文：层级 + 项目 */
  var CUR = { isApp: true, projectId: '', projectName: '' };

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  /* 弹层容器：统一挂在手机框内（.phone-frame），保证层级与框内页面一致 */
  function ensureMask(id) {
    var el = w.document.getElementById(id);
    if (el) return el;
    el = w.document.createElement('div');
    el.className = 'mask';
    el.id = id;
    (w.document.querySelector('.phone-frame') || w.document.body).appendChild(el);
    return el;
  }
  function wayRow(ic, t, s, kind) {
    return '<div class="way" data-kind="' + kind + '">' +
      '<div class="ic">' + ic + '</div>' +
      '<div class="main"><div class="t">' + esc(t) + '</div><div class="s">' + esc(s) + '</div></div>' +
      '<div class="arrow">›</div></div>';
  }

  /* ---------- 邀请方式弹层 ---------- */
  function open(opts) {
    var o = opts || {};
    CUR.isApp = !!o.isApp;
    CUR.projectId = o.projectId || '';
    CUR.projectName = o.projectName || '';
    hideQrScanDemo();   // 重新进入邀请方式弹层时收起框外扫码演示入口

    var items = '';
    items += wayRow('💬', '微信好友邀请',
      CUR.isApp ? '分享给好友，对方登录即完成注册'
                : '分享给好友，对方同意后由项目审批人确认', 'share');
    items += wayRow('▦', '二维码邀请',
      CUR.isApp ? '生成小程序码海报，扫码即注册加入'
                : '生成项目专属小程序码海报，扫码加入', 'qr');
    if (!CUR.isApp) {
      items += wayRow('👥', '小程序内人员邀请', '从平台内已有人员中选择加入本项目', 'inapp');
    }
    var tip = CUR.isApp
      ? '对方登录即完成注册并加入，无需任何人审批；若要把对方加入具体项目，请到「项目详情 → 邀请成员加入」发起项目邀请。'
      : '项目层级邀请流程：你发出邀请 → 对方同意 → 由项目审批人（创建人或被授权成员）审批通过，才正式加入项目成员。';

    var mask = ensureMask('inviteWayMask');
    mask.innerHTML = '<div class="sheet"><div class="sheet-title">邀请方式</div>' +
      '<div class="way-note">' + esc(tip) + '</div>' +
      '<div class="way-list">' + items + '</div>' +
      '<div class="sheet-close" onclick="Mix.hideSheet(\'inviteWayMask\')">取消</div></div>';
    Mix.showSheet('inviteWayMask');

    var nodes = mask.querySelectorAll('.way');
    for (var i = 0; i < nodes.length; i++) {
      (function (node) {
        node.addEventListener('click', function () { pick(node.getAttribute('data-kind')); });
      })(nodes[i]);
    }
  }

  function pick(kind) {
    Mix.hideSheet('inviteWayMask');
    if (kind === 'share') {
      Mix.share.open({ isApp: CUR.isApp, projectId: CUR.projectId, projectName: CUR.projectName });
    } else if (kind === 'qr') {
      openQR();
    } else if (kind === 'inapp') {
      openUserList();
    }
  }

  /* ---------- 二维码邀请（一码多扫，一人一邀请） ----------
     打开弹层即生成二维码实例（scene 短 token）；海报可保存或转发，多个用户扫码
     各自在落地页建邀请，不再由原型直接造人并置 accepted。 */
  var CUR_QR = null;
  /* 「模拟扫码打开（演示）」为原型辅助入口，按「原型工具归位」口径移出手机界面：
     置于手机框右侧外侧，高度与它在弹层中的原位置同行，弹层关闭时自动隐藏。 */
  var QR_DEMO_OFFSET = null;   // 演示入口所在行中心相对手机框底部的偏移（窗口变化时按同一位置重排）
  function injectQrDemoStyle() {
    if (w.document.getElementById('qrScanDemoStyle')) return;
    var s = w.document.createElement('style');
    s.id = 'qrScanDemoStyle';
    s.textContent =
      '.qr-scan-demo{position:fixed;z-index:1001;width:150px;background:#fff;border:1px solid var(--border);border-radius:12px;padding:10px;box-shadow:var(--shadow);}' +
      '.qr-scan-demo .qsd-title{font-size:11px;color:var(--text-3);text-align:center;margin-bottom:6px;}' +
      '.qr-scan-demo .qsd-btn{font-size:11px;line-height:1.4;text-align:center;padding:7px 4px;border-radius:8px;cursor:pointer;color:var(--primary);border:1px solid var(--primary);background:#fff;word-break:break-all;}' +
      '.qr-scan-demo.qsd-narrow{width:auto;padding:8px;}' +
      '.qr-scan-demo.qsd-narrow .qsd-btn{font-size:9px;line-height:1.5;padding:6px 3px;}' +
      '.qr-scan-demo .qsd-btn:active{opacity:.85;}';
    (w.document.head || w.document.documentElement).appendChild(s);
  }
  function ensureQrScanDemo() {
    injectQrDemoStyle();
    var el = w.document.getElementById('qrScanDemo');
    if (el) return el;
    el = w.document.createElement('div');
    el.id = 'qrScanDemo';
    el.className = 'qr-scan-demo';
    el.innerHTML = '<div class="qsd-title">扫码演示</div>' +
      '<div class="qsd-btn" onclick="Mix.inviteWay.simulateScan()">模拟扫码打开（演示）</div>';
    w.document.body.appendChild(el);
    return el;
  }
  function placeQrScanDemo() {
    var el = w.document.getElementById('qrScanDemo');
    var frame = w.document.querySelector('.phone-frame');
    if (!el || !frame || QR_DEMO_OFFSET == null) return;
    var r = frame.getBoundingClientRect();
    var nav = w.document.querySelector('.page-nav');
    var navCollapsed = nav && nav.classList.contains('collapsed');
    // 导航收起时不占位（与「我的」页演示工具同一规则）；展开时右侧空间不足则压缩控件宽度，不压到导航
    var navLeft = (nav && !navCollapsed) ? nav.getBoundingClientRect().left : w.innerWidth;
    var gap = navLeft - 8 - (r.right + 8);       // 手机框右侧到导航之间的可用空间
    el.classList.toggle('qsd-narrow', gap < 150);
    if (!el.classList.contains('qsd-narrow')) el.style.width = '150px';
    else el.style.width = Math.max(72, gap) + 'px';
    el.style.right = 'auto';
    el.style.left = Math.round(r.right + 8) + 'px';
    // 与原弹层内该按钮同一水平行：按原行中心对齐
    el.style.top = Math.round(r.bottom - QR_DEMO_OFFSET - el.offsetHeight / 2) + 'px';
    el.style.zIndex = '1001';
  }
  function showQrScanDemo(rowCenter) {
    var frame = w.document.querySelector('.phone-frame');
    if (!frame) return;
    // 以手机框底部为基准记录偏移，窗口尺寸变化时按同一位置重排
    QR_DEMO_OFFSET = frame.getBoundingClientRect().bottom - rowCenter;
    var el = ensureQrScanDemo();
    el.style.display = '';
    placeQrScanDemo();
  }
  function hideQrScanDemo() {
    var el = w.document.getElementById('qrScanDemo');
    if (el) el.style.display = 'none';
  }
  w.addEventListener('resize', placeQrScanDemo);
  w.addEventListener('scroll', placeQrScanDemo, true);

  /* ---------- 二维码海报视觉组件（可复用） ----------
     海报形态（真实端由服务端合成图片，原型为视觉占位）：
     品牌头（logo + 平台名）→ 邀请标题（含项目名）→ 小程序码占位 →
     扫码提示 → 发起人 / 项目信息 → 有效期与多人扫码说明。 */
  function injectPosterStyle() {
    if (w.document.getElementById('qrPosterStyle')) return;
    var s = w.document.createElement('style');
    s.id = 'qrPosterStyle';
    s.textContent =
      '.qr-poster{background:linear-gradient(180deg,#fff 0%,#f3f6fb 100%);border-radius:10px;overflow:hidden;text-align:center;box-shadow:0 2px 10px rgba(0,0,0,.08);}' +
      '.qr-poster .qp-brand{display:flex;align-items:center;justify-content:center;gap:7px;padding:12px 10px 0;}' +
      '.qr-poster .qp-brand .brand-logo{width:20px;height:20px;}' +
      '.qr-poster .qp-brand .qp-app{font-size:12px;font-weight:600;color:var(--text-1);}' +
      '.qr-poster .qp-title{font-size:14px;font-weight:600;color:var(--text-1);padding:10px 12px 0;line-height:1.45;}' +
      '.qr-poster .qp-code{position:relative;width:120px;height:120px;margin:12px auto 0;border:5px solid #fff;border-radius:6px;box-shadow:0 1px 6px rgba(0,0,0,.12);background:repeating-conic-gradient(#1f2430 0 25%,#fff 0 50%) 0 0/14px 14px;}' +
      '.qr-poster .qp-code .qp-logo{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:30px;height:30px;border-radius:6px;border:3px solid #fff;background:#fff;display:flex;align-items:center;justify-content:center;}' +
      '.qr-poster .qp-code .qp-logo .brand-logo{width:22px;height:22px;}' +
      '.qr-poster .qp-scan{font-size:11px;color:var(--text-2);padding-top:10px;}' +
      '.qr-poster .qp-meta{font-size:10px;color:var(--text-3);padding:6px 12px 0;line-height:1.6;}' +
      '.qr-poster .qp-foot{margin-top:10px;background:var(--primary);color:#fff;font-size:10px;padding:6px 8px;line-height:1.5;}';
    (w.document.head || w.document.documentElement).appendChild(s);
  }
  function posterHtml(opts) {
    var o = opts || {};
    var isApp = !!o.isApp;
    var logo = w.Mix && Mix.brandLogo ? Mix.brandLogo(20) : '';
    var centerLogo = w.Mix && Mix.brandLogo ? Mix.brandLogo(22) : '';
    var title = isApp ? '邀请你加入家装服务平台' : '邀请你加入「' + (o.projectName || '') + '」';
    var meta = '发起人：' + esc(o.fromName || '') +
      (isApp ? '' : (' · 项目：' + esc(o.projectName || '')));
    return '<div class="qr-poster">' +
      '<div class="qp-brand">' + logo + '<div class="qp-app">家装服务平台</div></div>' +
      '<div class="qp-title">' + esc(title) + '</div>' +
      '<div class="qp-code"><div class="qp-logo">' + centerLogo + '</div></div>' +
      '<div class="qp-scan">微信扫一扫 · ' + (isApp ? '登录即完成注册' : '同意后由项目审批人确认') + '</div>' +
      '<div class="qp-meta">' + meta + '</div>' +
      '<div class="qp-foot">二维码永久有效 · 多人扫码各自加入</div>' +
      '</div>';
  }

  function openQR() {
    var p = CUR.projectId ? Store.find('projects', CUR.projectId) : null;
    CUR_QR = Store.createQrCode({
      fromUser: Mix.currentUser(),
      fromName: Mix.currentUser() ? Mix.currentUser().name : '',
      projectId: p ? p.id : '',
      projectName: p ? p.name : ''
    });
    injectPosterStyle();
    var mask = ensureMask('inviteQrMask');
    var sub = CUR.isApp ? '小程序码海报 · 可保存或转发' : ('「' + (p ? p.name : '') + '」项目专属小程序码海报');
    mask.innerHTML = '<div class="sheet"><div class="sheet-title">' +
      (CUR.isApp ? '小程序码邀请' : '项目二维码邀请') + '</div>' +
      '<div class="qr">' +
      '<div style="width:170px;margin:0 auto">' + posterHtml({ isApp: CUR.isApp, projectName: p ? p.name : '', fromName: CUR_QR.from }) + '</div>' +
      '<div style="font-size:var(--fs-12);color:var(--text-3);margin-top:10px">' + esc(sub) + '</div>' +
      '<div style="font-size:var(--fs-11);color:var(--text-3);margin-top:6px">转发给好友 / 群聊，或保存到手机相册；多人扫码各自加入</div></div>' +
      '<button class="btn btn-primary btn-block" onclick="Mix.inviteWay.forwardQR()">转发海报</button>' +
      '<button class="btn btn-ghost btn-block" style="margin-top:8px" onclick="Mix.inviteWay.saveQR()">保存海报</button>' +
      '<button class="btn btn-ghost btn-block" style="margin-top:8px" id="qrScanDemoBtn" onclick="Mix.inviteWay.simulateScan()">模拟扫码打开（演示）</button>' +
      '<div class="sheet-close" onclick="Mix.inviteWay.closeQR()">关闭</div></div>';
    Mix.showSheet('inviteQrMask');
    // 演示入口移出手机界面：先量出它在弹层中的所在行（与「关闭」行上方同行），再从弹层移除
    var demoBtn = mask.querySelector('#qrScanDemoBtn');
    if (demoBtn) {
      var bRect = demoBtn.getBoundingClientRect();
      if (demoBtn.parentNode) demoBtn.parentNode.removeChild(demoBtn);
      showQrScanDemo(bRect.top + bRect.height / 2);
    }
  }

  /* 关闭二维码弹层：同步收起框外演示入口 */
  function closeQR() {
    Mix.hideSheet('inviteQrMask');
    hideQrScanDemo();
  }

  function forwardQR() {
    closeQR();
    Mix.toast('已生成小程序码海报，请选择 1 个会话转发');
  }

  function saveQR() {
    closeQR();
    Mix.toast('已保存邀请海报');
  }

  /* 模拟扫码（演示）：打开真实落地页，由落地页完成登录、身份回填与同意/拒绝；
     不再直接写入 accepted 邀请，避免绕过实名资料登记门与项目审批。 */
  function simulateScan() {
    closeQR();
    if (!CUR_QR || !Store.findQrByToken(CUR_QR.qrToken)) {
      CUR_QR = Store.createQrCode({
        fromUser: Mix.currentUser(),
        fromName: Mix.currentUser() ? Mix.currentUser().name : '',
        projectId: CUR.projectId || '',
        projectName: CUR.projectName || ''
      });
    }
    Mix.go('invite-accept.html?scene=' + encodeURIComponent(CUR_QR.qrToken) + '&demoScan=1');
  }

  /* 邀请记录写入后通知打开「邀请记录与审批」页的视图刷新 */
  function notifyChanged() {
    try { w.dispatchEvent(new w.CustomEvent('mix:invite-changed')); } catch (e) {}
  }

  /* ---------- 小程序内人员邀请（仅项目层级） ----------
     可邀请 / 无可邀请两种效果由「手机框外演示开关」切换（默认有可邀请人员）；
     有可邀请人员时名单顶部提供人员搜索框（姓名 / 工种 / 备注模糊匹配），
     满足后续平台人员较多时的查找交互。 */
  var INAPP_DEMO_KEY = 'mix_inapp_invite_demo';
  function inappDemoMode() {
    try { return localStorage.getItem(INAPP_DEMO_KEY) || 'has'; } catch (e) { return 'has'; }
  }
  function injectInappDemoStyle() {
    if (w.document.getElementById('inappDemoStyle')) return;
    var s = w.document.createElement('style');
    s.id = 'inappDemoStyle';
    s.textContent =
      '.inapp-demo{position:fixed;z-index:1001;width:130px;background:#fff;border:1px solid var(--border);border-radius:12px;padding:10px;box-shadow:var(--shadow);}' +
      '.inapp-demo .id-title{font-size:11px;color:var(--text-3);text-align:center;margin-bottom:8px;}' +
      '.inapp-demo .id-opt{font-size:11px;line-height:1.4;text-align:center;padding:7px 4px;border-radius:8px;cursor:pointer;color:var(--text-2);border:1px solid var(--border);background:#fff;}' +
      '.inapp-demo .id-opt + .id-opt{margin-top:6px;}' +
      '.inapp-demo .id-opt.active{background:var(--primary);color:#fff;font-weight:600;border-color:var(--primary);}' +
      '.inapp-demo.id-narrow .id-opt{font-size:9px;padding:6px 3px;}' +
      '.iu-search{width:100%;box-sizing:border-box;padding:8px 10px;margin-bottom:8px;border:1px solid var(--border);border-radius:8px;font-size:var(--fs-13);color:var(--text-1);background:#fff;outline:none;}' +
      '.iu-search:focus{border-color:var(--primary);}' +
      '.iu-search::placeholder{color:var(--text-3);}';
    (w.document.head || w.document.documentElement).appendChild(s);
  }
  function ensureInappDemo() {
    injectInappDemoStyle();
    var el = w.document.getElementById('inappDemo');
    if (el) return el;
    el = w.document.createElement('div');
    el.id = 'inappDemo';
    el.className = 'inapp-demo';
    el.innerHTML = '<div class="id-title">可邀请人员（演示）</div>' +
      '<div class="id-opt" data-m="has">有可邀请人员</div>' +
      '<div class="id-opt" data-m="none">无可邀请人员</div>';
    var opts = el.querySelectorAll('.id-opt');
    for (var i = 0; i < opts.length; i++) {
      (function (node) {
        node.addEventListener('click', function () { setInappDemo(node.getAttribute('data-m')); });
      })(opts[i]);
    }
    w.document.body.appendChild(el);
    return el;
  }
  function syncInappDemo() {
    var el = w.document.getElementById('inappDemo');
    if (!el) return;
    var m = inappDemoMode();
    var opts = el.querySelectorAll('.id-opt');
    for (var i = 0; i < opts.length; i++) {
      opts[i].classList.toggle('active', opts[i].getAttribute('data-m') === m);
    }
  }
  function placeInappDemo() {
    var el = w.document.getElementById('inappDemo');
    var frame = w.document.querySelector('.phone-frame');
    if (!el || !frame || el.style.display === 'none') return;
    var r = frame.getBoundingClientRect();
    var nav = w.document.querySelector('.page-nav');
    var navCollapsed = nav && nav.classList.contains('collapsed');
    // 导航收起时不占位；展开时右侧空间不足则压缩控件宽度，不压到导航
    var navLeft = (nav && !navCollapsed) ? nav.getBoundingClientRect().left : w.innerWidth;
    var gap = navLeft - 8 - (r.right + 8);
    el.classList.toggle('id-narrow', gap < 130);
    if (!el.classList.contains('id-narrow')) el.style.width = '130px';
    else el.style.width = Math.max(72, gap) + 'px';
    el.style.right = 'auto';
    el.style.left = Math.round(r.right + 8) + 'px';
    el.style.top = Math.round(r.top + r.height / 2 - el.offsetHeight / 2) + 'px';
  }
  function showInappDemo() {
    var el = ensureInappDemo();
    syncInappDemo();
    el.style.display = '';
    placeInappDemo();
  }
  function hideInappDemo() {
    var el = w.document.getElementById('inappDemo');
    if (el) el.style.display = 'none';
  }
  w.addEventListener('resize', placeInappDemo);
  w.addEventListener('scroll', placeInappDemo, true);
  /* 弹层关闭（取消 / 点行发出邀请 / 点遮罩）同步收起框外演示开关 */
  function watchUserMaskClose(mask) {
    if (!mask || mask.__demoWatch) return;
    mask.__demoWatch = true;
    new w.MutationObserver(function () {
      if (!mask.classList.contains('show')) hideInappDemo();
    }).observe(mask, { attributes: true, attributeFilter: ['class'] });
  }
  function setInappDemo(m) {
    try { localStorage.setItem(INAPP_DEMO_KEY, m === 'none' ? 'none' : 'has'); } catch (e) {}
    syncInappDemo();
    var mask = w.document.getElementById('inviteUserMask');
    if (mask && mask.classList.contains('show')) renderUserList(mask);
  }

  /* 按关键词过滤：姓名 / 工种 / 备注模糊匹配 */
  function matchUser(u, q) {
    if (!q) return true;
    var brief = '';
    try { brief = Store.userBrief(u) || ''; } catch (e) {}
    return (u.name || '').toLowerCase().indexOf(q) !== -1 ||
           String(brief).toLowerCase().indexOf(q) !== -1;
  }
  function userRowHtml(u) {
    return '<div class="menu-row" data-uid="' + esc(u.id) + '" data-name="' + esc(u.name) + '">' +
      '<div class="mr-ic">' + esc((u.avatar || u.name.slice(0, 1))) + '</div>' +
      '<div class="mr-main"><div class="mr-name">' + esc(u.name) + '</div>' +
      '<div class="mr-sub">' + esc(Store.userBrief(u)) + '</div></div>' +
      '<div class="mr-arrow">›</div></div>';
  }
  function bindUserRows(mask) {
    var rows = mask.querySelectorAll('#inviteUserList .menu-row');
    for (var i = 0; i < rows.length; i++) {
      (function (node) {
        node.addEventListener('click', function () {
          Mix.hideSheet('inviteUserMask');   // 关闭后由 watchUserMaskClose 同步收起演示开关
          sendInvite(node.getAttribute('data-uid'), node.getAttribute('data-name'));
        });
      })(rows[i]);
    }
  }
  /* 渲染名单主体：演示开关为 none 时强制空态；has 时用真实去重数据（兜底补孙磊）+ 搜索框 */
  function renderUserList(mask) {
    var me = Mix.currentUser();
    var p = CUR.projectId ? Store.find('projects', CUR.projectId) : null;
    var mode = inappDemoMode();
    var users = [];
    if (mode === 'has' && p) {
      // 去重：排除自己、已是成员、以及已有待处理邀请（invited / accepted）的人
      var pendingUids = Store.all('invites').filter(function (iv) {
        return iv.projectId === p.id && (iv.status === 'invited' || iv.status === 'accepted');
      }).map(function (iv) { return Store.inviteUserId(iv); });
      users = Store.all('users').filter(function (u) {
        return u.id !== me.id && (p.memberIds || []).indexOf(u.id) === -1 && pendingUids.indexOf(u.id) === -1;
      });
      if (!users.length) {
        // 演示兜底：真实数据全部被排除时仍呈现「有可邀请人员」效果（如种子孙磊）
        var sun = Store.find('users', 'u-sun');
        if (sun && sun.id !== me.id) users = [sun];
      }
    }
    var body;
    if (!users.length) {
      body = '<div class="empty"><div class="title">没有其他可邀请人员</div></div>';
    } else {
      body = '<input id="iuSearch" class="iu-search" type="text" placeholder="搜索姓名 / 工种 / 备注">' +
        '<div id="inviteUserList">' + users.map(userRowHtml).join('') + '</div>';
    }
    mask.innerHTML = '<div class="sheet"><div class="sheet-title">选择平台内人员</div>' +
      '<div id="inviteUserBody">' + body + '</div>' +
      '<div class="sheet-close" onclick="Mix.hideSheet(\'inviteUserMask\')">取消</div></div>';
    if (users.length) {
      var input = mask.querySelector('#iuSearch');
      input.addEventListener('input', function () {
        var q = input.value.trim().toLowerCase();
        var hit = users.filter(function (u) { return matchUser(u, q); });
        mask.querySelector('#inviteUserList').innerHTML = hit.length
          ? hit.map(userRowHtml).join('')
          : '<div class="empty"><div class="title">未找到匹配人员</div></div>';
        bindUserRows(mask);
      });
      bindUserRows(mask);
    }
  }
  function openUserList() {
    var p = CUR.projectId ? Store.find('projects', CUR.projectId) : null;
    if (!p) { Mix.toast('请先加入或创建项目'); return; }
    var mask = ensureMask('inviteUserMask');
    renderUserList(mask);
    Mix.showSheet('inviteUserMask');
    showInappDemo();        // 框外演示开关：仅在「选择平台内人员」弹层打开期间显示
    watchUserMaskClose(mask);
  }

  function sendInvite(uid, name) {
    ProfileGate.require('邀请人员加入项目', function () { doSendInvite(uid, name); });
  }
  function doSendInvite(uid, name) {
    var me = Mix.currentUser();
    var p = CUR.projectId ? Store.find('projects', CUR.projectId) : null;
    if (!p) { Mix.toast('请先加入或创建项目'); return; }
    Store.add('invites', {
      id: Store.uid('iv'), from: me.name, target: '小程序内用户', targetName: name, userId: uid,
      projectId: p.id, projectName: p.name, status: 'invited',
      createdAt: new Date().toISOString().slice(0, 10)
    });
    // 新口径：不再另发「人员加入提醒」消息——被邀请人的通知即「消息-项目邀请」Tab 的邀请决策卡
    // （直读邀请数据渲染），避免同一邀请产生「提醒消息 + 决策卡」两条重复记录。
    Mix.toast('邀请已发出，等待对方同意');
    notifyChanged();
  }

  w.Mix = w.Mix || {};
  w.Mix.inviteWay = {
    open: open, pick: pick, openQR: openQR, openUserList: openUserList,
    forwardQR: forwardQR, saveQR: saveQR, closeQR: closeQR,
    posterHtml: posterHtml, injectPosterStyle: injectPosterStyle,
    simulateScan: simulateScan, sendInvite: sendInvite,
    inappDemoMode: inappDemoMode, setInappDemo: setInappDemo
  };
})(window);
