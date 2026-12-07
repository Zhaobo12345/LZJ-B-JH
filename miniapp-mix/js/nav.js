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
    { href: 'project-detail.html',text: '项目主页 / 详情' },
    { href: 'project-detail.html?demo=empty', text: '项目主页（无项目空态演示）' },
    { href: 'project-create.html',text: '创建项目' },
    { href: 'invite.html',        text: '邀请（小程序层级）' },
    { href: 'project-invite.html', text: '项目邀请与审批（项目层级）' },
    { group: '任务与模板' },
    { href: 'task-detail.html',   text: '阶段详情 / 执行确认' },
    { href: 'task-maintain.html', text: '阶段维护（项目创建人增删改结构）' },
    { href: 'template-list.html', text: '引用模板（模板库浏览）' },
    { href: 'evaluation.html',    text: '施工项评价' },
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
      // 高亮判定：文件名一致，且 URL 中 demo 参数一致（区分「无项目空态演示」与常规入口）
      var hrefDemo = (/[?&]demo=([^&]+)/.exec(item.href) || [])[1] || '';
      var locDemo = (/[?&]demo=([^&]+)/.exec(window.location.search) || [])[1] || '';
      if (item.href.split('?')[0] === here && hrefDemo === locDemo) a.classList.add('active');
      box.appendChild(a);
    });
    document.body.appendChild(box);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
