/* ==========================================================================
   miniapp-mix/js/app.js — 原型通用工具层（登录态 / toast / 存储 / 导航）
   ========================================================================== */
(function (w) {
  'use strict';

  var LOGIN_KEY = 'mix_logged_in';
  var USER_KEY = 'mix_current_user';
  var RETURN_KEY = 'mix_login_return';

  function lsGet(key, fallback) {
    try { var v = w.localStorage.getItem(key); return v === null ? fallback : v; }
    catch (e) { return fallback; }
  }
  function lsSet(key, value) {
    try { w.localStorage.setItem(key, value); } catch (e) {}
  }
  function lsRemove(key) {
    try { w.localStorage.removeItem(key); } catch (e) {}
  }
  function jsGet(key, fallback) {
    try { return w.JSON.parse(lsGet(key, 'null')) || fallback; } catch (e) { return fallback; }
  }
  function jsSet(key, obj) { lsSet(key, w.JSON.stringify(obj)); }

  /* ---------- 登录态 ---------- */
  function isLoggedIn() {
    if (w.__MIX_LOGGED__ === true) return true;
    var s = w.location.search || '';
    if (/(?:^|[?&])logged=1(?:&|$)/.test(s)) return true;
    var flag = lsGet(LOGIN_KEY, '');
    if (flag === '1') return true;
    if (flag === '0') return false;
    // 守卫兜底：从未登录过（预览面板等 localStorage 不持久的环境）自动进入演示态，
    // 避免整站被重定向到登录页；显式退出登录（flag='0'）后仍保留登录页流程
    w.__MIX_LOGGED__ = true;
    lsSet(LOGIN_KEY, '1');
    return true;
  }
  function currentUser() {
    var u = jsGet(USER_KEY, null);
    if (u) return u;
    // 演示态（?logged=1）无本地用户时，回落到平台管理员种子用户，保证两层角色判定一致
    if (w.Store && w.Store.find) {
      var seeded = w.Store.find('users', 'u-admin');
      if (seeded) return seeded;
    }
    return { id: 'u-admin', name: '陈庄', craft: '平台管理员，负责项目整体协调', phone: '13800138000', avatar: '陈', isAdmin: true };
  }
  function doLogin(userId) {
    w.__MIX_LOGGED__ = true;
    lsSet(LOGIN_KEY, '1');
    var users = jsGet('mix_users', []);
    var u = null;
    for (var i = 0; i < users.length; i++) { if (users[i].id === userId) { u = users[i]; break; } }
    if (u) jsSet(USER_KEY, u);
  }
  function doLogout() {
    w.__MIX_LOGGED__ = false;
    lsSet(LOGIN_KEY, '0'); // 写 '0' 表示显式退出，isLoggedIn 不再兜底自动登录，保留登录页闭环
    lsRemove(USER_KEY);
  }
  function requireLogin(returnTo) {
    if (isLoggedIn()) return false;
    var target = returnTo || (w.location.pathname.split('/').pop() + (w.location.search || ''));
    if (target && !/^login\.html/.test(target)) lsSet(RETURN_KEY, target);
    w.location.replace('login.html?return=' + encodeURIComponent(target));
    return true;
  }
  function consumeReturn(fallback) {
    var t = lsGet(RETURN_KEY, '') || fallback || 'project-detail.html';
    lsRemove(RETURN_KEY);
    return t;
  }
  function safeUrl(url, fallback) {
    var u = String(url || '');
    if (!u || /^(?:https?:)?\/\//i.test(u) || /^javascript:/i.test(u)) return fallback;
    u = u.replace(/^\.\//, '').replace(/^\//, '');
    if (!/^[A-Za-z0-9_.-]+\.html(?:[?#].*)?$/.test(u)) return fallback;
    return u;
  }
  function withLoginFlag(url) {
    var u = String(url || 'project-detail.html');
    if (/[?&]logged=1(?:&|$)/.test(u)) return u;
    var parts = u.split('#');
    var sep = parts[0].indexOf('?') === -1 ? '?' : '&';
    parts[0] += sep + 'logged=1';
    return parts.join('#');
  }

  /* ---------- Toast（锚定手机框，不溢出） ---------- */
  function toast(msg, duration) {
    var old = w.document.querySelector('.app-toast');
    if (old) old.parentNode.removeChild(old);
    var t = w.document.createElement('div');
    t.className = 'app-toast';
    t.textContent = msg;
    var frame = w.document.querySelector('.phone-frame') || w.document.body;
    frame.appendChild(t);
    w.setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, duration || 1800);
  }

  /* ---------- 品牌标识（围绕「家」字） ----------
     主页面左上角展示 + 微信分享卡片封面图共用同一标识。
     设计：品牌底 + 上方屋顶装饰线 + 放大的「家」字主体（字为识别锚点，屋顶仅作点缀）。
     渐变 id 逐实例唯一，避免同页多实例引用冲突；返回 SVG 字符串，调用方直接 innerHTML。 */
  var logoSeq = 0;
  function brandLogo(size) {
    var s = size || 32;
    var gid = 'brandLogoGrad' + (++logoSeq);
    return '<svg class="brand-logo" viewBox="0 0 88 88" width="' + s + '" height="' + s + '" ' +
      'style="--logo-size:' + s + 'px" role="img" aria-label="家装服务平台">' +
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#2b8bff"/><stop offset="1" stop-color="#0b57d0"/>' +
      '</linearGradient></defs>' +
      '<rect x="0" y="0" width="88" height="88" rx="22" fill="url(#' + gid + ')"/>' +
      '<path class="lg-roof" d="M26 30 L44 14 L62 30"/>' +
      '<text class="lg-char" x="44" y="70" font-size="42">家</text>' +
      '</svg>';
  }

  /* ---------- 框外演示注记条 ----------
     原型演示差异点（模拟短信验证码、未接入微信分享 SDK、占位图等）的说明统一置于手机框外侧，
     手机界面内只保留真实功能与真实文案，避免评审把模拟效果误读为真实设计。 */
  function demoNote(items) {
    if (!w.document.querySelector('.phone-frame')) return;
    var el = w.document.getElementById('demoNote');
    if (!el) {
      el = w.document.createElement('div');
      el.id = 'demoNote';
      el.className = 'demo-note';
      w.document.body.appendChild(el);
    }
    var list = Array.isArray(items) ? items : [items];
    el.innerHTML = '<div class="dn-title">原型演示说明</div>' + list.filter(Boolean).map(function (t) {
      return '<div class="dn-item">' + t + '</div>';
    }).join('');
    el.style.display = '';
    placeDemoNote();
  }
  function hideDemoNote() {
    var el = w.document.getElementById('demoNote');
    if (el) el.style.display = 'none';
  }
  function placeDemoNote() {
    var el = w.document.getElementById('demoNote');
    var frame = w.document.querySelector('.phone-frame');
    if (!el || !frame || el.style.display === 'none') return;
    var r = frame.getBoundingClientRect();
    var nav = w.document.querySelector('.page-nav');
    var navLeft = nav ? nav.getBoundingClientRect().left : w.innerWidth;
    var width = el.offsetWidth;
    var left = r.right + 8;                       // 贴手机框右侧外侧
    if (left + width > navLeft - 8) left = Math.max(r.right + 8, navLeft - width - 8);
    el.style.right = 'auto';
    el.style.left = left + 'px';
    el.style.top = Math.round(r.top + r.height / 2 - el.offsetHeight / 2) + 'px';  // 垂直居中，避开顶部框外控件
  }
  w.addEventListener('resize', placeDemoNote);

  /* ---------- 浮层 ---------- */
  function showSheet(id) { var el = w.document.getElementById(id); if (el) el.classList.add('show'); }
  function hideSheet(id) { var el = w.document.getElementById(id); if (el) el.classList.remove('show'); }
  /* 点击遮罩关闭浮层（C23）：只有点在遮罩本身时关闭，点弹层内容不受影响 */
  w.document.addEventListener('click', function (e) {
    var t = e.target;
    if (t && t.classList && t.classList.contains('mask')) t.classList.remove('show');
  });

  /* ---------- 导航 ---------- */
  function go(url) { w.location.href = withLoginFlag(url); }
  function setActiveNav() {
    var here = w.location.pathname.split('/').pop();
    var links = w.document.querySelectorAll('.page-nav a');
    for (var i = 0; i < links.length; i++) {
      var href = (links[i].getAttribute('href') || '').split('?')[0];
      if (href === here) links[i].classList.add('active');
    }
  }

  w.Mix = {
    lsGet: lsGet, lsSet: lsSet, lsRemove: lsRemove, jsGet: jsGet, jsSet: jsSet,
    isLoggedIn: isLoggedIn, currentUser: currentUser, doLogin: doLogin, doLogout: doLogout,
    requireLogin: requireLogin, consumeReturn: consumeReturn, safeUrl: safeUrl, withLoginFlag: withLoginFlag,
    toast: toast, showSheet: showSheet, hideSheet: hideSheet, go: go, setActiveNav: setActiveNav,
    brandLogo: brandLogo,
    demoNote: demoNote, hideDemoNote: hideDemoNote, placeDemoNote: placeDemoNote
  };

  if (w.document.readyState === 'loading') {
    w.document.addEventListener('DOMContentLoaded', setActiveNav);
  } else { setActiveNav(); }
})(window);
