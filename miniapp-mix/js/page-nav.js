// 原型导航折叠/展开（复用 service-miniapp 规范）
(function () {
  function init() {
    var nav = document.querySelector('.page-nav');
    if (!nav) return;
    var title = nav.querySelector('.page-nav-title');
    if (!title) return;
    var btn = document.getElementById('pageNavToggle');
    if (!btn) {
      btn = document.createElement('span');
      btn.className = 'toggle-btn';
      btn.id = 'pageNavToggle';
      btn.textContent = '▼';
      title.appendChild(btn);
    }
    title.addEventListener('click', function () {
      var collapsed = nav.classList.toggle('collapsed');
      btn.classList.toggle('collapsed', collapsed);
      try { localStorage.setItem('mixPageNavCollapsed', collapsed ? 'true' : 'false'); } catch (e) {}
    });
    try {
      if (localStorage.getItem('mixPageNavCollapsed') === 'true') {
        nav.classList.add('collapsed');
        btn.classList.add('collapsed');
      }
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
