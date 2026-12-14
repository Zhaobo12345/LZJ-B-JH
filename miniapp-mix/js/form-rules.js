/* ==========================================================================
   miniapp-mix/js/form-rules.js
   全局表单字段规则 / 字数显示 / 校验（原型演示用，无后端）
   - 字段声明：在输入框上加 data-fr="<规则 key>"，动态节点亦自动绑定
   - 字数显示：有 .field-label 的字段显示在标签右侧，其余显示在输入框下方
   - 校验时机：实时更新计数、键盘收起即校验（对应小程序输入框失焦回调 bindblur——收起键盘或点键盘「完成」触发；原型浏览器中以 blur 失焦事件模拟，效果一致）、提交前统一校验并聚焦首个错误项
   - 不改写业务字段值、不覆盖页面原有 oninput / onblur 处理器
   ========================================================================== */
(function (w) {
  'use strict';
  var d = w.document;

  var CSS_ID = 'frGlobalStyle';
  function injectCSS() {
    if (d.getElementById(CSS_ID)) return;
    var s = d.createElement('style');
    s.id = CSS_ID;
    s.textContent =
      '.fr-count { margin-left:auto; font-size:11px; color:var(--text-3); font-weight:400;' +
      '  flex-shrink:0; white-space:nowrap; font-variant-numeric:tabular-nums; }' +
      '.fr-count.solo { display:block; margin-left:0; margin-top:3px; text-align:right; font-size:10px; }' +
      '.fr-count.full { color:var(--warning); }' +
      '.fr-count.max { color:var(--danger); }' +
      '.fr-count.bad { color:var(--danger); font-weight:600; }' +
      '.fr-err { font-size:11px; color:var(--danger); margin-top:4px; line-height:1.5; }' +
      '.fr-invalid { border-color:var(--danger) !important; }' +
      '.fr-float { position:absolute; left:4px; top:3px; z-index:2; font-size:9px; line-height:1.4;' +
      '  color:#fff; background:rgba(0,0,0,.52); border-radius:6px; padding:1px 4px; white-space:nowrap; }';
    (d.head || d.documentElement).appendChild(s);
  }

  /* ---------- 字段规则表：长度按 Unicode 字符计，中文 1 字 = 1 ---------- */
  var RULES = {
    projectName:     { label: '项目名称', required: true,  min: 2,  max: 30,  tip: '2–30 字' },
    projectAddress:  { label: '项目地址', required: true,  min: 4,  max: 60,  tip: '4–60 字' },
    stageName:       { label: '阶段名称', required: true,  min: 2,  max: 30,  tip: '2–30 字' },
    itemName:        { label: '施工项名称', required: true, min: 2, max: 30,  tip: '2–30 字' },
    processName:     { label: '工序名称', required: true,  min: 2,  max: 30,  tip: '2–30 字' },
    execStandard:    { label: '执行标准', required: true,  min: 10, max: 500, tip: '10–500 字' },
    confirmStandard: { label: '确认标准', required: true,  min: 10, max: 500, tip: '10–500 字' },
    liableStandard:  { label: '担责标准', required: true,  min: 10, max: 500, tip: '10–500 字' },
    realName: {
      label: '姓名', required: true, min: 2, max: 20, tip: '2–20 字',
      pattern: /^[\u4e00-\u9fa5A-Za-z·\s]+$/, patternTip: '姓名仅支持中文、英文、空格与间隔号'
    },
    nickname: { label: '昵称', required: true, min: 2, max: 20, tip: '2–20 字' },
    avatarText: { label: '头像', required: false, min: 0, max: 4, tip: '0–4 字（选填）' },
    phone: {
      label: '手机号', required: true, min: 11, max: 11, tip: '11 位手机号',
      pattern: /^1\d{10}$/, patternTip: '请输入 11 位手机号（以 1 开头）'
    },
    idCard: {
      label: '身份证号', required: true, min: 18, max: 18, tip: '18 位身份证号',
      pattern: /^\d{17}[\dXx]$/, patternTip: '请输入 18 位身份证号（末位可为 X）'
    },
    idCardOptional: {
      label: '身份证号', required: false, min: 18, max: 18, tip: '18 位身份证号（选填）',
      pattern: /^\d{17}[\dXx]$/, patternTip: '请输入 18 位身份证号（末位可为 X）'
    },
    desc:       { label: '个人介绍', required: false, min: 0, max: 100, tip: '0–100 字' },
    craft:      { label: '备注', required: false, min: 0, max: 20,  tip: '0–20 字' },
    search:     { label: '搜索内容', required: false, min: 0, max: 30, tip: '0–30 字', mode: 'search' },
    recDesc:    { label: '记录说明', required: false, min: 0, max: 200, tip: '0–200 字' },
    comment:    { label: '评语', required: false, min: 0, max: 200, tip: '0–200 字' },
    refTitle:   { label: '图注', required: true, min: 1, max: 20, tip: '1–20 字', mode: 'content' }
  };

  function lengthOf(v) { return Array.from(String(v == null ? '' : v)).length; }
  function valueOf(el) {
    if (!el) return '';
    return el.isContentEditable || el.getAttribute('contenteditable') === 'true'
      ? (el.textContent || '') : (el.value || '');
  }
  function insertAfter(node, ref) {
    if (ref && ref.parentNode) ref.parentNode.insertBefore(node, ref.nextSibling);
  }

  /* ---------- 绑定：计数 / 错误提示 / 实时校验状态 ---------- */
  function onInput() {
    var el = this, m = el.__frMeta;
    if (!m) return;
    var isContent = el.isContentEditable || el.getAttribute('contenteditable') === 'true';
    var v = valueOf(el);
    // 主动截断：防止程序赋值 / 粘贴绕过 maxlength（maxlength 仅约束真实键盘输入）
    if (lengthOf(v) > m.rule.max) {
      var cut = Array.from(v).slice(0, m.rule.max).join('');
      if (isContent) el.textContent = cut; else el.value = cut;
    }
    paint(el);
    if (m.err && m.err.style.display !== 'none') checkEl(el);
  }
  /* 键盘收起即校验：小程序端等价于输入框 bindblur（收起键盘 / 点键盘「完成」触发）；
     原型运行在浏览器中，以 blur 失焦事件模拟同一时机——手机上点击输入框外即收起键盘，触发效果一致 */
  function onBlur() { checkEl(this); }

  function setupMeta(el, key, rule) {
    if (el.__frMeta) {
      ['count', 'err'].forEach(function (p) {
        var n = el.__frMeta[p];
        if (n && n.parentNode) n.parentNode.removeChild(n);
      });
    }
    var isContent = el.isContentEditable || el.getAttribute('contenteditable') === 'true';
    var isSearch = rule.mode === 'search';
    if (!isContent && rule.max > 0 && (el.maxLength === -1 || el.maxLength === 0)) el.maxLength = rule.max;

    var fld = el.closest('.field') || el.parentElement;
    var label = fld && fld.querySelector('.field-label');
    var count = d.createElement('span');
    count.className = 'fr-count';
    if (isContent) {
      count.className = 'fr-float';
      var card = el.closest('.cf-item') || el.parentElement;
      if (card) card.appendChild(count);
    } else if (label && !isSearch) {
      label.appendChild(count);
    } else {
      count.classList.add('solo');
      insertAfter(count, el);
    }
    // 可编辑图注位于方形图卡内，不插入行内错误节点（会撑破图卡），改用 toast 反馈
    var err = null;
    if (!isContent) {
      err = d.createElement('div');
      err.className = 'fr-err';
      err.style.display = 'none';
      if (!fld || !fld.classList.contains('field')) insertAfter(err, el);
      else fld.appendChild(err);
    }

    el.__frMeta = { count: count, err: err, rule: rule, key: key };
    el.setAttribute('title', rule.label + '：' + rule.tip);
    paint(el);
  }

  function bind(el) {
    if (!el || el.__frBound) return;
    var key = el.getAttribute('data-fr');
    var rule = RULES[key];
    if (!rule) return;
    el.__frBound = true;
    el.__frKey = key;
    if (!el.__frEvents) {
      el.__frEvents = true;
      el.addEventListener('input', onInput);
      el.addEventListener('blur', onBlur);
    }
    setupMeta(el, key, rule);
  }

  /* 同一输入框切换字段类型（如个人信息编辑弹层复用 editInput） */
  function setKey(el, key) {
    if (!el || !RULES[key]) return;
    el.setAttribute('data-fr', key);
    el.__frKey = key;
    if (el.__frBound) setupMeta(el, key, RULES[key]);
    else bind(el);
  }

  function paint(el) {
    var m = el && el.__frMeta;
    if (!m) return;
    var n = lengthOf(valueOf(el));
    var max = m.rule.max;
    m.count.textContent = n + '/' + max;
    m.count.classList.toggle('full', n > 0 && n >= max * 0.8 && n < max);
    m.count.classList.toggle('max', n >= max);
  }

  function checkEl(el) {
    var m = el && el.__frMeta;
    if (!m) return { ok: true, msg: '' };
    var r = m.rule;
    var v = valueOf(el);
    var n = lengthOf(v), tn = lengthOf(String(v).trim());
    var msg = '';
    if (r.required && !tn) msg = r.label + '为必填项（' + r.tip + '）';
    else if (tn && tn < r.min) msg = r.label + '至少 ' + r.min + ' 字，当前 ' + tn + ' 字';
    else if (n > r.max) msg = r.label + '最多 ' + r.max + ' 字，当前 ' + n + ' 字';
    else if (r.pattern && tn && !r.pattern.test(String(v).trim())) msg = r.patternTip;
    showErr(el, msg);
    if (msg && !m.err && w.Mix && w.Mix.toast) w.Mix.toast(msg);
    return { ok: !msg, msg: msg };
  }

  function showErr(el, msg) {
    var m = el && el.__frMeta;
    if (!m) return;
    if (m.err) {
      m.err.textContent = msg || '';
      m.err.style.display = msg ? 'block' : 'none';
    }
    if (m.count) m.count.classList.toggle('bad', !!msg);
    if (el.classList) el.classList.toggle('fr-invalid', !!msg);
  }

  function findEl(key) {
    var byId = d.getElementById(key);
    if (byId && byId.hasAttribute('data-fr')) return byId;
    return d.querySelector('[data-fr="' + key + '"]') || byId || null;
  }

  /* 校验单元素：用于一页多同类字段（如每条评价的评语、动态编辑框） */
  function validateEl(el) {
    if (!el) return true;
    if (!el.__frBound) bind(el);
    var r = checkEl(el);
    if (!r.ok) {
      try { if (el.focus) el.focus(); } catch (e) {}
      if (w.Mix && w.Mix.toast) w.Mix.toast(r.msg);
    }
    return r.ok;
  }

  /* 校验字段集合：失败时聚焦首个错误项并 toast，返回布尔 */
  function validate(keys, opts) {
    var first = null, firstMsg = '';
    (keys || []).forEach(function (k) {
      var el = typeof k === 'string' ? findEl(k) : k;
      if (!el) return;
      if (!el.__frBound) bind(el);
      var r = checkEl(el);
      if (!r.ok && !first) { first = el; firstMsg = r.msg; }
    });
    if (first) {
      try { if (first.focus) first.focus(); } catch (e) {}
      if (!opts || !opts.silent) if (w.Mix && w.Mix.toast) w.Mix.toast(firstMsg);
      return false;
    }
    return true;
  }

  function clear(keys) {
    (keys || []).forEach(function (k) {
      var el = typeof k === 'string' ? findEl(k) : k;
      if (el) showErr(el, '');
    });
  }

  function autoBind() {
    var list = d.querySelectorAll('[data-fr]:not([data-fr-bound])');
    for (var i = 0; i < list.length; i++) {
      list[i].setAttribute('data-fr-bound', '1');
      bind(list[i]);
    }
  }

  function start() {
    injectCSS();
    autoBind();
    if (w.MutationObserver) {
      new w.MutationObserver(function () { autoBind(); }).observe(d.documentElement, {
        childList: true, subtree: true
      });
    }
  }

  w.FormRules = {
    RULES: RULES,
    bind: bind,
    setKey: setKey,
    autoBind: autoBind,
    check: function (k) { var el = typeof k === 'string' ? findEl(k) : k; return checkEl(el); },
    validate: validate,
    validateEl: validateEl,
    clear: clear,
    value: valueOf,
    length: lengthOf
  };

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', start);
  else start();
})(window);
