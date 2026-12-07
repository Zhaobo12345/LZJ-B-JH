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
    return { id: 'u-admin', name: '陈庄', craft: '平台管理员', phone: '138****8000', avatar: '陈', isAdmin: true };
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

  /* ---------- 浮层 ---------- */
  function showSheet(id) { var el = w.document.getElementById(id); if (el) el.classList.add('show'); }
  function hideSheet(id) { var el = w.document.getElementById(id); if (el) el.classList.remove('show'); }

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
    toast: toast, showSheet: showSheet, hideSheet: hideSheet, go: go, setActiveNav: setActiveNav
  };

  if (w.document.readyState === 'loading') {
    w.document.addEventListener('DOMContentLoaded', setActiveNav);
  } else { setActiveNav(); }
})(window);
