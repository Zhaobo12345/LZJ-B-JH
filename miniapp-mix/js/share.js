/* ==========================================================================
   miniapp-mix/js/share.js — 微信好友邀请：分享卡片预览 + 转发引导 + 落地链接
   --------------------------------------------------------------------------
   微信能力硬约束（决定本模块的全部形态，PRD 已按此口径书写）：
   ① 小程序转发面板一次仅可选 1 个会话（一个好友或一个群），无法多选好友；
      且小程序无法读取用户微信好友列表（无 getFriendList API）。
      → 因此不提供「平台内好友多选」，多人触达唯一路径是转发到群聊。
   ② 分享卡片只有三个开发者可控字段：title（建议 ≤14 字）/ imageUrl（5:4）/ path。
      卡片上没有「描述」字段；好友看到的是 标题 + 封面 + 微信强制的「小程序」标识。
   ③ 单聊转发不返回 shareTicket（仅转发到群聊时才有），
      → 好友点开卡片之前，平台无法得知接收人是谁，分享记录先处于「等待对方打开」态。
   ④ 落地链接永久有效，仅以「邀请是否已被处理」作为失效判定。

   共享两个入口（邀请动作就地完成，由 js/invite-way.js 的邀请方式弹层调度）：
     - my.html              小程序层级邀请（我的 → 邀请，加入小程序，无需审批）
     - project-detail.html  项目层级邀请（项目详情 → 成员 → 邀请成员加入，需创建人审批）
   ========================================================================== */
(function (w) {
  'use strict';

  var APP_NAME = '家装服务平台';

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ---------- 分享标题（微信卡片标题，建议 ≤14 字，超出被截断） ---------- */
  function shareTitle(opts) {
    var o = opts || {};
    var name = o.projectName || '';
    if (o.isApp) return '邀请你加入家装服务平台';
    return '邀请你加入「' + name + '」';
  }

  /* ---------- 落地链接 ----------
     path 必须以 / 开头并可带 query；参数值需 encodeURIComponent。
     真实端 path 形如 /pages/invite-accept?iv=xxx&t=yyy，原型用同名 html 页承载。 */
  function sharePath(iv) {
    return 'invite-accept.html?iv=' + encodeURIComponent(iv.id) +
           '&t=' + encodeURIComponent(iv.shareToken || '');
  }

  /* ---------- 分享卡片预览（模拟微信会话内的小程序卡片） ---------- */
  function cardHtml(opts) {
    var o = opts || {};
    var title = shareTitle(o);
    return '<div class="wx-card">' +
      '<div class="wx-cover">' + (w.Mix ? Mix.brandLogo(60) : '') + '</div>' +
      '<div class="wx-main">' +
        '<div class="wx-title">' + esc(title) + '</div>' +
        '<div class="wx-app"><span class="wx-badge">小程序</span>' + esc(APP_NAME) +
          (o.fromName ? ' · ' + esc(o.fromName) + ' 转发' : '') + '</div>' +
      '</div></div>';
  }

  /* ---------- 分享弹层内容 ----------
     只保留两件事：① 主要目的（把对方拉进来做什么）② 分享链路（对方怎么走完）。
     微信约束、字段规格、落地链接等说明不在弹层内展开（详见 PRD，框外注记条承载差异说明）。
     层级差异：
       项目层级：卡片标题含项目名；对方同意后进入项目审批流程
       小程序层级：标题为平台通用；对方登录即注册、无审批环节 */
  function sheetHtml(opts) {
    var o = opts || {};
    var isApp = !!o.isApp;
    var goal = isApp
      ? '目的：邀请 ' + (o.fromName || '好友') + ' 加入家装服务平台，登录即完成注册'
      : '目的：邀请 ' + (o.fromName || '好友') + ' 加入「' + (o.projectName || '') + '」，加入需项目审批人审批';
    var steps = isApp
      ? '链路：转发给好友 → 好友在微信会话点开卡片 → 登录即完成加入'
      : '链路：转发给好友 → 好友在微信会话点开卡片 → 登录后同意或拒绝 → 审批通过后正式加入';
    return '' +
      '<div class="sh-title">分享给微信好友</div>' +
      '<div class="sh-card">' + cardHtml(o) + '</div>' +
      '<div class="sh-goal">' + esc(goal) + '</div>' +
      '<div class="sh-steps">' + esc(steps) + '</div>' +
      '<button class="btn btn-primary btn-block" style="margin-top:14px" onclick="Mix.share.forward()">转发给好友</button>' +
      '<button class="btn btn-ghost btn-block" style="margin-top:8px" onclick="Mix.share.copyLink()">复制邀请链接</button>' +
      '<div class="sheet-close" onclick="Mix.hideSheet(\'shareMask\')">关闭</div>';
  }

  /* ---------- 打开分享弹层 ----------
     生成一条「已分享、接收人未绑定」的邀请记录，并展示卡片预览与转发引导。
     真实端这一步是唤起微信原生转发面板；原型用「转发给好友」按钮模拟，
     并在框外注记条中说明该差异。 */
  function ensureMask() {
    var el = w.document.getElementById('shareMask');
    if (el) return el;
    el = w.document.createElement('div');
    el.className = 'mask';
    el.id = 'shareMask';
    el.innerHTML = '<div class="sheet"><div class="sheet-body"></div></div>';
    (w.document.querySelector('.phone-frame') || w.document.body).appendChild(el);
    return el;
  }
  function open(opts) {
    var o = opts || {};
    if (!w.Store || !w.Mix) return;
    var iv = Store.createShareInvite({
      fromUser: Mix.currentUser(),
      fromName: Mix.currentUser() ? Mix.currentUser().name : '',
      projectId: o.projectId || '',
      projectName: o.projectName || ''
    });
    w.__MIX_SHARE_IV__ = iv;

    var mask = ensureMask();
    var body = mask.querySelector('.sheet-body');
    if (body) body.innerHTML = sheetHtml({
      isApp: !!o.isApp,
      projectName: o.projectName || '',
      fromName: iv.from
    });
    Mix.showSheet('shareMask');

    // 框外注记：说明微信原生转发面板的能力边界（界面内不出现演示字样）
    Mix.demoNote([
      '真实端「转发给好友」唤起微信原生转发面板，面板一次仅可选 1 个会话（好友或群）',
      '好友收到的是微信会话内的小程序卡片，不在平台消息中心',
      '单聊转发不返回 shareTicket，好友点开前平台不知接收人是谁',
      '落地链接永久有效，仅以「邀请是否已被处理」判定失效'
    ]);
  }

  /* ---------- 转发动作（模拟微信原生转发面板） ---------- */
  function forward() {
    var iv = w.__MIX_SHARE_IV__;
    if (!iv) return;
    Mix.hideSheet('shareMask');
    Mix.toast('已唤起微信转发面板，请选择 1 个会话');
  }

  /* ---------- 复制邀请链接 ---------- */
  function copyLink() {
    var iv = w.__MIX_SHARE_IV__;
    if (!iv) return;
    var url = sharePath(iv);
    try {
      if (w.navigator && w.navigator.clipboard && w.navigator.clipboard.writeText) {
        w.navigator.clipboard.writeText(url);
      }
    } catch (e) {}
    Mix.toast('邀请链接已复制');
  }

  w.Mix = w.Mix || {};
  w.Mix.share = {
    APP_NAME: APP_NAME,
    shareTitle: shareTitle,
    sharePath: sharePath,
    cardHtml: cardHtml,
    sheetHtml: sheetHtml,
    open: open,
    forward: forward,
    copyLink: copyLink
  };
})(window);
