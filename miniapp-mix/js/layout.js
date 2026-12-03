/* ==========================================================================
   miniapp-mix/js/layout.js — 统一注入状态栏 + 导航栏 + 微信胶囊 + 底部Tab
   页面约定：
     <body data-title="我的" data-tab="mine" data-back="project-detail.html">
       <div class="phone-frame">
         <div class="page-body"> ...页面内容... </div>
       </div>
     </body>
   data-tab 可选：home / project / mine
   data-back 可选：存在则显示返回箭头
   ========================================================================== */
(function () {
  'use strict';

  var TABS = [
    { key: 'project', href: 'project-detail.html', icon: '📋', label: '项目' },
    { key: 'mine',    href: 'my.html',           icon: '👤', label: '我的' }
  ];

  function el(html) {
    var d = document.createElement('div');
    d.innerHTML = html.trim();
    return d.firstChild;
  }

  // 跳转统一走 Mix.go，保证演示态登录标记不丢失
  function nav(url) {
    if (window.Mix && window.Mix.go) window.Mix.go(url);
    else location.href = url;
  }

  function build() {
    var frame = document.querySelector('.phone-frame');
    if (!frame) return;

    var title = document.body.getAttribute('data-title') || '家装服务平台';
    var back = document.body.getAttribute('data-back') || '';
    var tab = document.body.getAttribute('data-tab') || '';

    // 状态栏
    var statusHtml = '<div class="status-bar">' +
      '<span class="time">9:41</span>' +
      '<div class="sb-ic">' +
        '<span class="sb-signal"><i></i><i></i><i></i><i></i></span>' +
        '<span class="sb-battery"></span>' +
      '</div>' +
    '</div>';

    // 导航栏
    var navHtml = '<div class="nav-bar">';
    if (back) {
      navHtml += '<div class="back" onclick="nav(\'' + back + '\')">‹</div>';
    } else {
      navHtml += '<div class="back-slot"></div>';
    }
    navHtml += '<div class="title' + (back ? ' centered' : '') + '">' + title + '</div>';
    navHtml += '<div class="nb-actions"><div class="native-capsule" title="微信原生胶囊：由微信客户端渲染">' +
      '<span class="nc-left">⋯</span><span class="nc-divider"></span><span class="nc-right">○</span>' +
      '</div></div>';
    navHtml += '</div>';

    frame.insertBefore(el(statusHtml), frame.firstChild);
    frame.insertBefore(el(navHtml), frame.children[1] || null);

    // 底部 Tab
    if (tab) {
      var tabHtml = '<div class="tab-bar">';
      TABS.forEach(function (t) {
        tabHtml += '<div class="tab-item' + (t.key === tab ? ' active' : '') +
          '" onclick="nav(\'' + t.href + '\')">' +
          '<div class="icon">' + t.icon + '</div><div class="label">' + t.label + '</div></div>';
      });
      tabHtml += '</div>';
      frame.appendChild(el(tabHtml));
      var body = frame.querySelector('.page-body');
      if (body) body.classList.add('has-tabbar');
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();

  // 暴露给页面内联 onclick 调用
  window.nav = nav;
})();
