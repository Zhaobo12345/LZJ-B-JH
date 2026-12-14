/* ==========================================================================
   miniapp-mix/js/media-spec.js — 附件统一规格（执行媒体 / 工艺图 / 评价共用）
   --------------------------------------------------------------------------
   规格（三处一致）：
     · 图片 ≤ 9 张，视频 ≤ 2 个
     · 单文件 ≤ 20MB
     · 视频 ≤ 60s
     · 支持格式：图片 JPG / JPEG / PNG / GIF / WebP / HEIC；视频 MP4 / MOV
     · 图片上传即压缩（长边 ≤ 200px 缩略）
     · 去 EXIF 已确认方案 A3：不做处理，原图元数据保留（详见 PRD 方案建议 A）
     · 缩略图右下角绘制平台文字水印（原型演示水印位置；真实端由服务端合成原图水印）
   --------------------------------------------------------------------------
   失败与重试：
     · 校验失败（超限 / 格式错）→ 明确原因 toast，不入库
     · 处理 / 上传失败 → 保留失败项，显示「重试 / 删除」；真实端网络失败
       自动重试 3 次（指数退避），仍失败则手动重试
   --------------------------------------------------------------------------
   内容安全由后端敏感词过滤（命中即拦截、不涉及人工审核），方案见 PRD「方案建议 B」，本模块只落已定规格。
   ========================================================================== */
(function (w) {
  'use strict';

  var S = {
    IMG_MAX: 9,
    VIDEO_MAX: 2,
    FILE_MAX_MB: 20,
    VIDEO_MAX_SEC: 60,
    WATERMARK: '家装服务平台',

    /* 常用格式白名单：accept 属性 + JS 扩展名 / MIME 双重校验 */
    IMG_EXTS: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'heic'],
    VIDEO_EXTS: ['mp4', 'mov'],
    ACCEPT_IMG: '.jpg,.jpeg,.png,.gif,.webp,.heic',
    ACCEPT_VIDEO: '.mp4,.mov',

    isVideo: function (f) { return /^video\//.test((f && f.type) || ''); },
    isImage: function (f) { return /^image\//.test((f && f.type) || ''); },

    ext: function (f) {
      var n = String((f && f.name) || '');
      var i = n.lastIndexOf('.');
      return i < 0 ? '' : n.slice(i + 1).toLowerCase();
    },

    typeHint: function () {
      return '图片：' + S.IMG_EXTS.join(' / ').toUpperCase() + '；视频：' + S.VIDEO_EXTS.join(' / ').toUpperCase();
    },
    spec: function () {
      return '图片最多 ' + S.IMG_MAX + ' 张、视频最多 ' + S.VIDEO_MAX + ' 个；单文件 ≤' +
        S.FILE_MAX_MB + 'MB，视频 ≤' + S.VIDEO_MAX_SEC + 's';
    },
    tip: function () {
      return '支持 ' + S.typeHint() + '；已自动压缩并添加平台水印；' + S.spec();
    },

    /* 识别附件类型并校验格式白名单。返回 { ok, type, reason } */
    resolve: function (f) {
      var e = S.ext(f);
      var mime = String((f && f.type) || '').toLowerCase();
      var vidExt = S.VIDEO_EXTS.indexOf(e) !== -1;
      var imgExt = S.IMG_EXTS.indexOf(e) !== -1;
      if (vidExt || /^video\//.test(mime)) {
        if (e && !vidExt) return { ok: false, reason: '视频仅支持 MP4 / MOV 格式' };
        return { ok: true, type: 'video' };
      }
      if (imgExt || /^image\//.test(mime)) {
        if (e && !imgExt) return { ok: false, reason: '图片仅支持 JPG / PNG / GIF / WebP / HEIC 格式' };
        return { ok: true, type: 'image' };
      }
      return { ok: false, reason: '仅支持 JPG / PNG / GIF / WebP / HEIC 图片或 MP4 / MOV 视频' };
    },

    /* 校验单个文件。counts = { img: 当前图片数, video: 当前视频数 }（不含失败项）
       onlyImage=true 时禁止视频（工艺图 / 评价配图场景） */
    check: function (f, counts, onlyImage) {
      counts = counts || { img: 0, video: 0 };
      if (!f) return { ok: false, reason: '未读取到文件' };
      if (f.size > S.FILE_MAX_MB * 1024 * 1024) {
        return { ok: false, reason: '单个文件不能超过 ' + S.FILE_MAX_MB + 'MB' };
      }
      var r = S.resolve(f);
      if (!r.ok) return r;
      if (r.type === 'video') {
        if (onlyImage) return { ok: false, reason: '此处仅支持图片，不支持视频' };
        if (counts.video >= S.VIDEO_MAX) return { ok: false, reason: '视频最多 ' + S.VIDEO_MAX + ' 个' };
        return { ok: true, type: 'video' };
      }
      if (counts.img >= S.IMG_MAX) return { ok: false, reason: '图片最多 ' + S.IMG_MAX + ' 张' };
      return { ok: true, type: 'image' };
    },

    /* 读取视频时长（秒）；失败返回 -1 */
    videoDuration: function (f, cb) {
      try {
        var url = URL.createObjectURL(f);
        var v = w.document.createElement('video');
        v.preload = 'metadata';
        v.onloadedmetadata = function () { URL.revokeObjectURL(url); cb(v.duration || 0); };
        v.onerror = function () { URL.revokeObjectURL(url); cb(-1); };
        v.src = url;
      } catch (e) { cb(-1); }
    },

    /* 图片压缩 + 水印。方案 A3：不做去 EXIF 处理，原图元数据保留；
       缩略图因 canvas 重绘自然不含元数据，但不作为产品隐私承诺。
       cb(err, dataUrl)：err 为空表示成功 */
    compress: function (f, cb) {
      var fr = new FileReader();
      fr.onload = function () {
        var img = new Image();
        img.onload = function () {
          var W = 200, scale = Math.min(1, W / (img.width || W));
          var cv = w.document.createElement('canvas');
          cv.width = Math.max(1, Math.round(img.width * scale));
          cv.height = Math.max(1, Math.round(img.height * scale));
          var ctx = cv.getContext('2d');
          ctx.drawImage(img, 0, 0, cv.width, cv.height);
          try {
            ctx.font = '10px sans-serif';
            ctx.fillStyle = 'rgba(255,255,255,.8)';
            ctx.textAlign = 'right';
            ctx.fillText(S.WATERMARK, cv.width - 4, cv.height - 4);
            ctx.fillStyle = 'rgba(0,0,0,.25)';
            ctx.fillRect(0, cv.height - 14, cv.width, 14);
            ctx.fillStyle = 'rgba(255,255,255,.9)';
            ctx.fillText(S.WATERMARK, cv.width - 4, cv.height - 4);
          } catch (e) {}
          try { cb(null, cv.toDataURL('image/jpeg', 0.7)); }
          catch (e) { cb('图片处理失败，请重试'); }
        };
        img.onerror = function () { cb('图片读取失败，请重试'); };
        img.src = fr.result;
      };
      fr.onerror = function () { cb('文件读取失败，请重试'); };
      fr.readAsDataURL(f);
    },

    /* 提交前清洗：剥离临时字段与失败 / 处理中项，只保留可入库数据 */
    clean: function (list) {
      return (list || []).filter(function (m) {
        return m && m.state !== 'fail' && m.state !== 'loading' && (m.src || m.type === 'video');
      }).map(function (m) {
        var o = { type: m.type, name: m.name || '' };
        if (m.src) o.src = m.src;
        if (m.duration) o.duration = m.duration;
        return o;
      });
    },

    counts: function (list) {
      var c = { img: 0, video: 0 };
      (list || []).forEach(function (m) {
        if (!m || m.state === 'fail' || m.state === 'loading') return;
        if (m.type === 'video') c.video++; else c.img++;
      });
      return c;
    },

    FAIL_TEXT: '处理失败，可点击重试或删除',
    RETRY_NOTE: '真实端：网络失败自动重试 3 次（指数退避），仍失败显示手动重试'
  };

  w.MediaSpec = S;
})(window);
