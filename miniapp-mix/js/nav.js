/* ==========================================================================
   miniapp-mix/js/nav.js — 右侧原型导航（统一注入）
   页面清单对齐交付阶段规格（12 页）
   ========================================================================== */
(function () {
  'use strict';

  var LINKS = [
    { group: '闭环主流程' },
    { href: 'login.html',         text: '登录 / 注册（启动页）' },
    { href: 'my.html',            text: '我的' },
    { href: 'profile.html',       text: '个人信息' },
    { href: 'profile.html?wx=0',  text: '个人信息（账号绑定演示）' },
    { href: 'project-detail.html',text: '项目主页 / 详情' },
    { href: 'project-detail-v2.html?id=p-1&demo=part', text: '项目详情 V2（仅参与施工流程工序项视角）' },
    { href: 'project-detail.html?demo=empty', text: '项目主页（无项目空态演示）' },
    { href: 'project-create.html',text: '创建项目' },
    { href: 'project-invite.html', text: '项目邀请记录与审批（项目层级）' },
    { href: 'invite-accept.html?demo=1',  text: '接受邀请（微信分享落地页）' },
    { href: 'wx-invite-chat.html',        text: '微信会话 · 邀请消息（被邀请人视角）' },
    { href: 'wx-invite-poster.html',      text: '微信会话 · 转发海报（被转发人视角）' },
    { group: '协议与隐私' },
    { href: 'agreement.html?type=user',    text: '用户协议（全文）' },
    { href: 'agreement.html?type=privacy', text: '隐私政策（全文）' },
    { group: '帮助与反馈' },
    { href: 'report.html',        text: '投诉举报' },
    { href: 'content-rules.html', text: '内容规范 / 社区公约' },
    { group: '任务与模板' },
    { href: 'task-detail.html',   text: '阶段详情 / 执行确认' },
    { href: 'task-maintain.html', text: '阶段维护（项目创建人增删改结构）' },
    { href: 'template-list.html', text: '引用模板（模板库浏览）' },
    { href: 'evaluation.html',    text: '施工项评价' },
    { group: '工序详情（状态 × 视角演示）' },
    { href: 'process-detail.html?tid=task-2&iid=it-5&pid=pr-30', text: '待开始 · 有确认人' },
    { href: 'process-detail.html?tid=task-1&iid=it-1&pid=pr-7',  text: '待开始 · 无确认人' },
    { href: 'process-detail.html?tid=task-2&iid=it-5&pid=pr-29', text: '执行中 · 有确认人' },
    { href: 'process-detail.html?tid=task-1&iid=it-1&pid=pr-5',  text: '执行中 · 无确认人' },
    { href: 'process-detail.html?tid=task-3&iid=it-8&pid=pr-38', text: '确认中 · 待确认' },
    { href: 'process-detail.html?tid=task-2&iid=it-5&pid=pr-28', text: '已完成 · 有确认人' },
    { href: 'process-detail.html?tid=task-1&iid=it-1&pid=pr-1',  text: '已完成 · 无确认人' },
    { group: '消息' },
    { href: 'message-list.html',  text: '消息' }
  ];

  function build() {
    var box = document.createElement('div');
    box.className = 'page-nav';
    var title = document.createElement('div');
    title.className = 'page-nav-title';
    title.title = '收起 / 展开 原型导航';
    title.innerHTML = '原型导航 <span class="toggle-btn" id="pageNavToggle">▼</span>';
    box.appendChild(title);

    var here = (window.location.pathname || '').split('/').pop();
    var locSearch = (window.location.search || '').replace(/^\?/, '');
    function qsKey(s) { return (s || '').split('&').filter(function (x) { return x && x.indexOf('logged=') !== 0; }).sort().join('&'); }
    var locKey = qsKey(locSearch);
    // 高亮判定：文件名一致 + demo 参数一致；带参数条目按参数精确匹配优先，
    // 无精确匹配时回退到不带参数的条目（避免同类带参入口同时高亮）
    var fileItems = LINKS.filter(function (item) { return !item.group && item.href.split('?')[0] === here; });
    var hasExact = fileItems.some(function (item) {
      var q = item.href.split('?')[1];
      return q && qsKey(q) === locKey;
    });
    LINKS.forEach(function (item) {
      if (item.group) {
        var g = document.createElement('div');
        g.className = 'nav-sub';
        g.textContent = item.group;
        box.appendChild(g);
        return;
      }
      var a = document.createElement('a');
      a.href = item.href;
      a.textContent = item.text;
      var q = item.href.split('?')[1] || '';
      var hrefDemo = (/[?&]demo=([^&]+)/.exec(item.href) || [])[1] || '';
      var locDemo = (/[?&]demo=([^&]+)/.exec(window.location.search) || [])[1] || '';
      var fileOk = item.href.split('?')[0] === here;
      var active = fileOk && hrefDemo === locDemo && (q ? qsKey(q) === locKey : !hasExact);
      if (active) a.classList.add('active');
      box.appendChild(a);
    });
    document.body.appendChild(box);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();

  // 动态加载「需求描述」抽屉（prd.js）：与原型导航同属原型演示辅助，页面无需单独引入
  (function () {
    var s = document.createElement('script');
    s.src = 'js/prd.js?v=65';
    document.head.appendChild(s);
  })();
})();
