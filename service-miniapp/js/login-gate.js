/**
 * login-gate.js - 按需登录（登录即注册）
 *
 * 微信合规要点：
 * - 首页可直接浏览，不强制授权手机号/头像昵称
 * - 仅进入 project-v2.html 时按需触发登录
 * - 登录页提供「暂不登录，先逛逛」返回入口
 * - 不在全局自动拦截，避免登录页被自身重定向
 */

(function () {
  'use strict';

  var KEY = 'bzj_bend_logged_in';
  var RETURN_KEY = 'bzj_bend_login_return';

  function currentName() {
    var path = (window.location.pathname || '').replace(/\\/g, '/');
    var name = path.substring(path.lastIndexOf('/') + 1);
    return name || 'home.html';
  }

  function currentPage() {
    return currentName() + (window.location.search || '');
  }

  function readLocal(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function writeLocal(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* noop */ }
  }
  function removeLocal(key) {
    try { window.localStorage.removeItem(key); } catch (e) { /* noop */ }
  }

  function readSession(key) {
    try { return window.sessionStorage.getItem(key); } catch (e) { return null; }
  }
  function writeSession(key, value) {
    try { window.sessionStorage.setItem(key, value); } catch (e) { /* noop */ }
  }
  function removeSession(key) {
    try { window.sessionStorage.removeItem(key); } catch (e) { /* noop */ }
  }

  function writeCookie(key, value) {
    try {
      document.cookie = key + '=' + encodeURIComponent(value) + '; path=/; max-age=86400';
    } catch (e) { /* noop */ }
  }
  function readCookie(key) {
    try {
      var m = document.cookie.match(new RegExp('(?:^|;\\s*)' + key + '=([^;]*)'));
      return m ? decodeURIComponent(m[1]) : null;
    } catch (e) { return null; }
  }
  function removeCookie(key) {
    try { document.cookie = key + '=; path=/; max-age=0'; } catch (e) { /* noop */ }
  }

  function hasLoggedFlag() {
    var s = window.location.search || '';
    return /(?:^|[?&])logged=1(?:&|$)/.test(s) || /(?:^|[?&])login=1(?:&|$)/.test(s);
  }

  function isLoggedIn() {
    if (window.__BEND_LOGGED_IN__ === true) return true;
    if (hasLoggedFlag()) return true;
    return readLocal(KEY) === '1' || readSession(KEY) === '1' || readCookie(KEY) === '1';
  }

  function login() {
    window.__BEND_LOGGED_IN__ = true;
    writeLocal(KEY, '1');
    writeSession(KEY, '1');
    writeCookie(KEY, '1');
  }

  function logout() {
    window.__BEND_LOGGED_IN__ = false;
    removeLocal(KEY); removeSession(KEY); removeCookie(KEY);
    removeLocal(RETURN_KEY); removeSession(RETURN_KEY); removeCookie(RETURN_KEY);
  }

  function requireLogin(returnTo) {
    if (isLoggedIn()) return false;

    var target = returnTo || currentPage();
    var validTarget = target && target !== 'login.html' && !/^login\.html(?:\?|$)/.test(target);
    if (validTarget) {
      writeLocal(RETURN_KEY, target);
      writeSession(RETURN_KEY, target);
      writeCookie(RETURN_KEY, target);
    }

    // 原型预览环境下 localStorage/cookie 可能不可用，回跳地址同时走 URL 参数
    var loginUrl = 'login.html' + (validTarget ? '?return=' + encodeURIComponent(target) : '');
    window.location.replace(loginUrl);
    return true;
  }

  function consumeReturn() {
    var saved = readLocal(RETURN_KEY) || readSession(RETURN_KEY) || readCookie(RETURN_KEY) || 'project-v2.html';
    removeLocal(RETURN_KEY); removeSession(RETURN_KEY); removeCookie(RETURN_KEY);
    return saved;
  }

  window.LoginGate = {
    isLoggedIn: isLoggedIn,
    login: login,
    logout: logout,
    requireLogin: requireLogin,
    consumeReturn: consumeReturn
  };

  // 全局不再自动拦截：仅由 project-v2.html 等需要身份的页面显式调用 requireLogin()
})();
