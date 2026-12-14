/* ==========================================================================
   miniapp-mix/js/store.js — 演示数据层（localStorage 持久化）
   实体：users / projects / tasks(阶段：施工项-工序) / templates / qrCodes / invites / messages / evaluations
   层级口径（3 层）：阶段 → 施工项 → 工序；「阶段」即 tasks 实体顶层，其下直接是施工项，施工项下是工序
   ========================================================================== */
(function (w) {
  'use strict';

  var K = {
    users: 'mix_users',
    projects: 'mix_projects',
    tasks: 'mix_tasks',
    templates: 'mix_templates',
    qrCodes: 'mix_qr_codes',
    invites: 'mix_invites',
    messages: 'mix_messages',
    activities: 'mix_activities',
    evals: 'mix_evals',
    reports: 'mix_reports',
    idViewLogs: 'mix_id_view_logs',
    projectAccessLogs: 'mix_project_access_logs',
    seeded: 'mix_seeded',
    seedVersion: 'mix_seed_version',
    seedFp: 'mix_seed_fingerprint'
  };
  var SEED_VER = 'v16-compliance';      // v17：取消昵称与「补同意/删除身份证号」操作（身份证号填写时单独同意，种子用户默认已同意）；身份证完整号仅本人/平台管理员争议处理可见；v15：确认记录加 result(pass/reject) + pr-21 预置驳回演示；v14：已完成工序补确认记录
  // 演示访客身份：仅用于「接受邀请」落地页演示好友视角（非项目成员）。
  // 该身份由演示开关按需写入 users 表，但不参与种子指纹（见 fpData.users），
  // 否则一旦写入就会改变内容指纹、触发整体重建并清空用户已做的演示操作。
  var DEMO_VISITOR_ID = 'u-demo-visitor';
  var DEMO_VISITOR = { id: DEMO_VISITOR_ID, name: '周师傅', craft: '', phone: '13500002222',
    idCard: '610101199203048877', desc: '水电施工', avatar: '周', isAdmin: false };
  function ensureDemoVisitor() {
    var u = find('users', DEMO_VISITOR_ID);
    if (!u) { add('users', DEMO_VISITOR); u = find('users', DEMO_VISITOR_ID); }
    return u;
  }
  // 项目切换面板只列当前用户可见项目，地址按完整明文展示（不做脱敏）。
  // 旧种子地址为脱敏占位：读取时按映射迁移，且指纹继续沿用旧值，避免旧 localStorage 被整体重建清掉已有演示操作。
  var SEED_ADDR_FULL = {
    'p-1': '西安市雁塔区科技路78号紫薇臻品3栋2单元1202室',
    'p-2': '西安市高新区锦业路88号绿地世纪城A区5栋1单元901室'
  };
  var SEED_LEGACY_ADDR = {
    'p-1': '西安市雁塔区***号***室',
    'p-2': '西安市高新区***路***号'
  };
  // 演示动态文案升级：源码收敛到白名单三类（D1 工序提交 / D2 单条确认 / D3 工序完成），
  // 与运行时动态同构。旧文案保留用于指纹归一 —— 指纹继续沿用旧值，读取时再迁移为新文案，
  // 避免旧 localStorage 被整体重建清掉已有演示操作。
  var SEED_ACTIVITIES = [
    { id: 'ac-1', projectId: 'p-1', userId: 'u-wang', time: '2026-12-02 10:30',
      text: '王强 确认了工序「强弱电开槽」（第 2/3 位确认人）', highlight: '强弱电开槽', source: '水电施工阶段',
      media: [{ color: '#cdd5dc', video: true }, { color: '#d7dde2' }, { color: '#c9d0d6' }] },
    { id: 'ac-2', projectId: 'p-1', userId: 'u-li', time: '2026-12-02 09:40',
      text: '李四 确认了工序「吊顶与基层」（第 3/3 位确认人），全部确认完成，工序已完成', highlight: '吊顶与基层', source: '木工施工阶段',
      media: [{ color: '#d7dde2' }, { color: '#c9d0d6' }],
      // 工序线路载荷（D3 末位确认人触发）：与运行时 procDoneExtra 同构，动态下方渲染施工项工序清单
      procDone: true, taskId: 'task-2', taskName: '木工施工阶段',
      itemId: 'it-4', itemName: '吊顶与基层', procId: 'pr-27',
      itemProcs: [
        { id: 'pr-23', name: '现场测量',             status: 'done', statusText: '已完成' },
        { id: 'pr-24', name: '深化图纸',             status: 'done', statusText: '已完成' },
        { id: 'pr-25', name: '轻钢龙骨吊顶封板',     status: 'done', statusText: '已完成' },
        { id: 'pr-26', name: '背景墙基层与造型制作', status: 'done', statusText: '已完成' },
        { id: 'pr-27', name: '验收',                 status: 'done', statusText: '已完成' }
      ] },
    { id: 'ac-3', projectId: 'p-1', userId: 'u-admin', time: '2026-12-01 18:20',
      text: '陈庄 提交了工序「防水防渗闭水试验」执行记录，请 王强、李四 确认', highlight: '防水防渗闭水试验', source: '瓦工施工阶段',
      media: [] },
    { id: 'ac-4', projectId: 'p-1', userId: 'u-zhao', time: '2026-12-01 15:10',
      text: '赵六 确认了工序「墙面基层施工」（第 1/2 位确认人）', highlight: '墙面基层施工', source: '油工施工阶段',
      media: [{ color: '#cdd5dc' }, { color: '#d7dde2' }] },
    { id: 'ac-5', projectId: 'p-1', userId: 'u-wang', time: '2026-11-30 11:00',
      text: '王强 已完成工序「给水水路打压测试」', highlight: '给水水路打压测试', source: '水电施工阶段',
      media: [{ color: '#c9d0d6' }],
      // 工序线路载荷（D3 无确认人执行完成）：与运行时 procDoneExtra 同构
      procDone: true, taskId: 'task-1', taskName: '水电施工阶段',
      itemId: 'it-2', itemName: '给水', procId: 'pr-14',
      itemProcs: [
        { id: 'pr-9',  name: '交底',         status: 'done', statusText: '已完成' },
        { id: 'pr-10', name: '材料验收',     status: 'done', statusText: '已完成' },
        { id: 'pr-11', name: '放线',         status: 'done', statusText: '已完成' },
        { id: 'pr-12', name: '开槽',         status: 'done', statusText: '已完成' },
        { id: 'pr-13', name: '布管',         status: 'done', statusText: '已完成' },
        { id: 'pr-14', name: '水路打压测试', status: 'done', statusText: '已完成' },
        { id: 'pr-15', name: '验收',         status: 'done', statusText: '已完成' }
      ] }
  ];
  // 旧版演示动态文案与关键词（指纹归一用）：仅用于哈希反算，不参与展示
  var SEED_ACT_OLD = {
    'ac-1': { text: '确认了 强弱电 开槽验收，进入下一阶段', hl: '强弱电' },
    'ac-2': { text: '完成了 吊顶与基层 的现场测量确认', hl: '吊顶与基层' },
    'ac-3': { text: '提交了 防水防渗 闭水试验记录', hl: '防水防渗' },
    'ac-4': { text: '更新了 墙面基层 施工计划', hl: '墙面基层' },
    'ac-5': { text: '上传了 给水 水路打压测试记录', hl: '给水' }
  };
  // 旧版人员备注（craft）值（指纹归一用）：原字段实为「工种」，现语义改为「管理员写给成员的备注」
  var SEED_CRAFT_OLD = {
    'u-admin': '平台管理员',
    'u-wang': '水电工',
    'u-li': '瓦工',
    'u-zhao': '油漆工'
  };
  // 人员种子（模块级）：seed() 落盘用，all('users') 读取时做旧备注 → 新备注的语义迁移
  var SEED_USERS = [
    { id: 'u-admin', name: '陈庄', craft: '平台管理员，负责项目整体协调', phone: '13800138000', idCard: '', desc: '', avatar: '陈', isAdmin: true },
    // 王强 / 李四：身份证号填写时已单独同意（无补同意流程），管理员争议处理可展开完整号
    { id: 'u-wang',  name: '王强', craft: '水电施工主力，10 年经验', phone: '13912345678', idCard: '610101199003071234', idCardConsent: true, idCardConsentAt: '2026-12-01 10:00', idCardConsentVersion: 'v1', desc: '从事水电施工 10 年', avatar: '王', isAdmin: false },
    { id: 'u-li',    name: '李四', craft: '瓦工，贴砖手艺好',     phone: '13756781234', idCard: '610101199204153321', idCardConsent: true, idCardConsentAt: '2026-12-01 10:05', idCardConsentVersion: 'v1', desc: '瓦工 / 贴砖', avatar: '李', isAdmin: false },
    { id: 'u-zhao',  name: '赵六', craft: '油漆施工',             phone: '13690123456', idCard: '', desc: '', avatar: '赵', isAdmin: false },
    // 孙磊：已加入小程序、未加入任何项目——演示「小程序内人员邀请」存在可邀请人的效果
    { id: 'u-sun',   name: '孙磊', craft: '杂工 / 力工，随叫随到', phone: '13567890123', idCard: '', desc: '做杂工 3 年', avatar: '孙', isAdmin: false }
  ];

  /* ---------- 用户身份解析（id 优先、姓名回落）----------
     6 个比对字段 ID 化：executorId / confirmerIds / evaluatorId / invites.userId /
     messages.toUserId / confirmRecs[].byId。展示文案仍用姓名历史快照，不参与比对。
     旧 localStorage 缺 ID 时按姓名回落，保证平滑升级。 */
  function userIdByName(name, list) {
    if (!name) return '';
    var users = list || all('users');
    for (var i = 0; i < users.length; i++) if (users[i].name === name) return users[i].id;
    return '';
  }
  function resolveUser(id, name) {
    var u = id ? find('users', id) : null;
    if (u) return u;
    return name ? (userIdByName(name) ? find('users', userIdByName(name)) : null) : null;
  }
  function procExecutorId(pr) {
    if (!pr) return '';
    return pr.executorId || userIdByName(pr.executor) || '';
  }
  function procConfirmerIds(pr) {
    if (!pr) return [];
    if (Array.isArray(pr.confirmerIds) && pr.confirmerIds.length) return pr.confirmerIds.filter(Boolean);
    return procConfirmers(pr).map(function (n) { return userIdByName(n); }).filter(Boolean);
  }
  function evaluatorIdOf(it) {
    if (!it) return '';
    return it.evaluatorId || userIdByName(it.evaluator) || '';
  }
  function inviteUserId(iv) {
    if (!iv) return '';
    return iv.userId || userIdByName(iv.targetName) || '';
  }
  function msgToUserId(m) {
    if (!m) return '';
    return m.toUserId || userIdByName(m.toUser) || '';
  }
  function recByUserId(r) {
    if (!r) return '';
    return r.byId || userIdByName(r.by) || '';
  }
  /* ---------- 工序确认结论（支持驳回 + 再次确认追加） ----------
     confirmRecs 为「追加式轨迹」：同一确认人可先驳回、后再次确认通过，历史全部留痕。
     某人的「当前结论」= 其最后一条记录的 result；无记录 = ''（待确认），缺省 result 视为 pass（兼容旧数据）。
     全员当前结论均为 pass → 工序完成；任一人为 reject 或待确认 → 停留 confirming。 */
  function confirmVerdict(pr, userId) {
    if (!pr || !userId) return '';
    var recs = pr.confirmRecs || [];
    for (var i = recs.length - 1; i >= 0; i--) {
      if (recByUserId(recs[i]) === userId) return recs[i].result === 'reject' ? 'reject' : 'pass';
    }
    return '';
  }
  /* 当前结论为 pass 的确认人 id 列表（按确认人名单顺序去重计数） */
  function confirmPassIds(pr) {
    var ids = procConfirmerIds(pr);
    return ids.filter(function (id) { return confirmVerdict(pr, id) === 'pass'; });
  }
  /* 全员是否均已通过（确认人名单非空且全部当前结论 pass） */
  function confirmAllPass(pr) {
    var ids = procConfirmerIds(pr);
    return ids.length > 0 && ids.every(function (id) { return confirmVerdict(pr, id) === 'pass'; });
  }
  /* 邀请状态机：统一 6 态文案与样式，消除三套硬编码分支 */
  var INVITE_STATUS = {
    joined:    { text: '已加入',          cls: '' },
    invited:   { text: '待我确认',        cls: 'tag-gray' },
    accepted:  { text: '已同意 · 待审批', cls: 'tag-warning' },
    approved:  { text: '已通过 · 已加入', cls: 'tag-success' },
    rejected:  { text: '已驳回',          cls: '' },
    declined:  { text: '对方已放弃',      cls: '' },
    withdrawn: { text: '已撤回',          cls: '' }
  };
  function inviteStatusMeta(st) { return INVITE_STATUS[st] || { text: st || '未知', cls: '' }; }

  // 种子内容指纹：数据源任意变动都会改变指纹，触发自动重建。
  // 解决「版本号已写入但数据未落盘」导致的旧数据被永久焊死（Ctrl+F5 也无法恢复）。
  function fingerprint(data) {
    var s = JSON.stringify([data.users, data.projects, data.templates, data.tasks, data.invites, data.messages, data.activities]);
    var h = 5381, i = s.length;
    while (i) { h = (h * 33) ^ s.charCodeAt(--i); }
    return (h >>> 0).toString(36) + '-' + data.tasks.length + '-' + data.templates.length + '-' + data.projects.length + '-' + data.activities.length;
  }

  function read(key, fallback) {
    try { var v = w.localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); }
    catch (e) { return fallback; }
  }
  function write(key, val) {
    try { w.localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }
  function uid(prefix) { return prefix + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  /* ---------- 工序标准预置（口径对齐 service-miniapp「编辑任务」三类标准） ----------
     每个施工项一套：执行标准（施工动作与工艺要求）/ 确认标准（验收判据）/ 担责标准（返工责任划分）。
     {n} 会替换为工序名。模块级定义，供新增工序时预填默认值使用。 */
  var STD_PRESETS = {
    '强弱电': {
      exec: '按放线记录开挖管槽并敷设线管，弯曲半径、卡固间距符合规范；导线规格与回路数量按图纸执行，穿线前清理管内杂物，强弱电分管敷设。',
      confirm: '管线走向与标高同图纸一致、固定牢固无位移；导线规格与颜色标识正确，开关插座底盒位置与放线记录吻合，通电试运行正常。',
      liable: '因管线敷设或导线规格不符造成返工，由执行人承担返工材料与人工费用。'
    },
    '给水': {
      exec: '按放线记录开槽布管，管道走向、坡度与固定间距符合规范；热熔接口加热到位，管内清洁无杂物，管道试压合格后方可封槽。',
      confirm: '管道走向与标高同图纸一致，接口无渗漏，固定牢固；水压试验与冲洗合格，出水口位置与高度符合设计要求。',
      liable: '因管道敷设或热熔工艺不合格造成渗漏返工，由执行人承担返工材料与人工费用。'
    },
    '排水': {
      exec: '按放线记录敷设排水管道，坡向正确、接口严密并做通水试验；存水弯、检修口位置符合图纸，管道固定牢靠不松动。',
      confirm: '排水管道坡向正确无倒坡，接口无渗漏，通水通畅无积水；存水弯水封正常，管道固定与检修口位置符合图纸。',
      liable: '因排水管坡度不足或接口不合格造成返工与漏水，由执行人承担返工材料与人工费用。'
    },
    '吊顶与基层': {
      exec: '现场复核尺寸后深化图纸并经业主确认；轻钢龙骨吊杆间距与主龙骨安装符合规范，吊顶封板平整、接缝错开，石膏板与龙骨连接牢固。',
      confirm: '吊顶标高、造型与深化图一致，龙骨与板面固定牢固无松动；接缝平整、切口无破损，背景墙基层垂直度与平整度合格。',
      liable: '因龙骨间距不足或封板不牢导致开裂、下沉返工的，由执行人承担返工材料与人工费用。'
    },
    '柜体制作': {
      exec: '现场复核尺寸后下料，板材尺寸误差控制在允许范围内；柜体组装榫接或螺丝固定牢靠，五金安装开合顺畅、缝隙均匀。',
      confirm: '柜体尺寸与现场复尺一致，板面平整无破损；五金开合顺畅无卡顿，收口与收边严密，柜门缝隙均匀一致。',
      liable: '因下料尺寸偏差或五金安装不良造成返工与更换，由执行人承担返工材料与人工费用。'
    },
    '木工完工验收': {
      exec: '按木作施工图与工艺标准逐项自检：尺寸、造型、结构稳固、饰面完好，逐项拍照留档后提交整体验收。',
      confirm: '木作整体尺寸与造型符合图纸，结构稳固无晃动；饰面平整无开裂破损，五金顺畅，隐蔽部位影像资料齐全。',
      liable: '因木作质量不合格造成整改返工，由执行人承担整改材料与人工费用。'
    },
    '防水防渗': {
      exec: '基层清理干净并做找平，阴角圆弧过渡；防水涂料分遍涂刷、方向垂直交叉，厚度与搭接符合规范，墙地面上翻高度达标。',
      confirm: '防水层表面平整无漏刷、无起鼓空鼓，厚度达标；48 小时闭水试验水位无明显下降，相邻墙体与楼下无渗水痕迹。',
      liable: '因防水涂刷不均或闭水不合格造成渗漏返工，并承担相应损失，由执行人负责。'
    },
    '墙地砖铺贴': {
      exec: '按排版图弹线铺贴，空鼓不大于规范要求；砖缝均匀、宽窄一致，表面平整，阴阳角方正；铺贴完成后及时养护。',
      confirm: '砖面平整无空鼓翘边，缝宽均匀一致；排版与设计一致，阴阳角顺直，地面排水坡向正确、无积水。',
      liable: '因空鼓、排版错误或坡向不合要求造成返工的，由执行人承担返工材料与人工费用。'
    },
    '瓦工完工验收': {
      exec: '按泥瓦工程标准逐项自检：防水、铺贴、找平、门洞与窗台石安装，逐项拍照留档后提交整体验收。',
      confirm: '泥瓦工程整体观感与尺寸符合图纸，防水与闭水合格，铺贴无空鼓，门槛石与窗台石安装牢固。',
      liable: '因泥瓦工程质量不合格造成整改返工的，由执行人承担整改材料与人工费用。'
    },
    '墙面基层': {
      exec: '铲除原墙面浮灰与空鼓层，基层清理干净后挂网，网格搭接符合规范；分三遍批刮腻子，每遍干燥后打磨平整，阴阳角顺直。',
      confirm: '墙面基层平整无空鼓开裂，网布搭接牢固无翘边；阴阳角方正垂直，腻子层无砂眼、无刀痕，基层含水率符合涂装要求。',
      liable: '因基层空鼓、挂网缺失或腻子不平造成涂装返工的，由执行人承担返工材料与人工费用。'
    },
    '乳胶漆涂饰': {
      exec: '打磨后除尘并补涂底漆，底漆干燥后滚涂面漆两遍；滚涂均匀无流坠、无透底，分色清晰，收口与木作收边处顺直。',
      confirm: '漆面平整无流坠、无透底、无明显刷痕；颜色与样板一致，木作收口与开槽收边顺直，地面保护完好无污染。',
      liable: '因涂刷工艺或基层问题造成的返工补漆，由执行人承担返工材料与人工费用。'
    },
    '油工完工验收': {
      exec: '按油漆涂饰标准逐项自检：基层、底漆、面漆遍数与收口工艺，逐项拍照留档后提交整体验收。',
      confirm: '整体涂饰观感与样板一致，无流坠透底；收口顺直、颜色均匀，基层与面漆资料齐全。',
      liable: '因油工作业质量不合格造成整改返工的，由执行人承担整改材料与人工费用。'
    },
    '_default': {
      exec: '按{n}相关工艺标准与施工图作业，材料进场经验收合格，施工过程留存影像资料，完成后自检合格再提交确认。',
      confirm: '{n}施工结果符合设计与工艺规范，无明显质量缺陷，隐蔽部位与关键节点影像资料齐全可追溯。',
      liable: '因未按标准施工造成返工整改，由执行人承担返工材料与人工费用。'
    }
  };
  // 取某个施工项的标准预置（返回副本，避免调用方误改共享对象）
  function stdPreset(itemName) {
    var p = STD_PRESETS[itemName] || STD_PRESETS._default;
    return { exec: p.exec, confirm: p.confirm, liable: p.liable };
  }
  /* ---------- 模板 → 阶段构建（共用：创建阶段 / 创建项目引用模板） ----------
     P2-5 口径：order 由调用方传入（项目内顺延）；执行人默认「未指派」；确认人默认未指派（无确认人 = 无需确认，由创建人后续在阶段维护中指派）。
     返回 task 实体（未入库），调用方自行 Store.add('tasks', task)。 */
  function buildTaskFromTemplate(t, projectId, order) {
    if (!t) return null;
    return {
      id: uid('task'), projectId: projectId || '', templateId: t.id, name: t.name,
      order: order || 1,
      items: (t.items || []).map(function (it) {
        var preset = stdPreset(it.name);
        return {
          id: uid('it'), name: it.name, evaluator: '', sequential: (it.sequential !== false),
          processes: (it.processes || []).map(function (pr, i) {
            var n = pr.name || '';
            return {
              id: uid('pr'), name: pr.name, isFinal: !!pr.isFinal, status: 'todo',
              executor: '未指派',
              confirmers: [],
              execStandard: (preset.exec || '').replace(/\{n\}/g, n),
              confirmStandard: (preset.confirm || '').replace(/\{n\}/g, n),
              liableStandard: (preset.liable || '').replace(/\{n\}/g, n),
              execRefs: [{ title: n + '施工示例', color: ['#6fa8ff','#82d4c8','#f6c177','#b0a4f5','#f08fa0','#7fc4e0'][i % 6] }],
              confirmRefs: [{ title: n + '验收参考', color: ['#7fc4e0','#f08fa0','#b0a4f5','#f6c177','#82d4c8','#6fa8ff'][i % 6] }]
            };
          })
        };
      })
    };
  }
  // 项目内阶段 order 顺延：取现有最大 order + 1（可传 startOrder 起始批量顺延时由调用方自行计算）
  function nextTaskOrder(projectId) {
    var max = 0;
    all('tasks').forEach(function (x) { if (x.projectId === projectId && (x.order || 0) > max) max = x.order; });
    return max + 1;
  }
  /* ---------- 模板套引用（共用：创建项目引用模板 / 项目详情引用模板创建） ----------
     一套模板包含多个阶段（阶段 -> 施工项 -> 工序），引用后按阶段顺序在项目内批量生成阶段。
     startOrder 缺省自动取 nextTaskOrder 顺延；返回 task 实体数组（未入库），调用方自行逐个 Store.add('tasks', task)。 */
  function buildTasksFromTemplateSet(set, projectId, startOrder) {
    if (!set || !(set.stages || []).length) return [];
    var order = startOrder || nextTaskOrder(projectId);
    return set.stages.map(function (st) {
      return buildTaskFromTemplate({ id: set.id, name: st.name, items: st.items }, projectId, order++);
    });
  }

  /* ---------- 演示数据 ---------- */
  function seed() {
    // 阶段 / 施工项 / 工序与模板覆盖均改为物理删除：无条件清除历史回收站残留。
    try { w.localStorage.removeItem('mix_recycle_bin'); } catch (e) {}
    // 先定义种子数据，再按「内容指纹」判断是否需要重建（见本函数末尾）。
    // 不用手动版本号的原因：分多次编辑数据源时，版本号可能先落盘而数据尚未更新，
    // 一旦 mix_seeded='1' 写入，旧数据会被永久焊死，Ctrl+F5 也无法恢复。
    // 两层角色：管理员=小程序层级（isAdmin，维护平台基本功能与人员信息）；项目创建人=项目层级（项目 ownerId，每个项目可不同）
    // 实名资料登记：name/phone 必填；idCard 选填，完整号需单独同意后才可向管理员/项目审核人员展示
    // craft = 备注（平台管理员在「人员信息」弹层写给该成员的标注）；desc = 个人介绍（用户本人在「我的 · 个人信息」写）
    var users = SEED_USERS.map(function (u) { return Object.assign({}, u); });
    var projects = [
      { id: 'p-1', name: '西安全屋整装', address: SEED_ADDR_FULL['p-1'], ownerId: 'u-wang', status: 'ongoing',
        memberIds: ['u-admin','u-wang','u-li','u-zhao'], perm: { 'u-admin':'all','u-wang':'all','u-li':'part','u-zhao':'part' },
        // 功能权限演示：王强授予陈庄「用户加入项目审批」权限，可在消息 / 项目邀请页审批加入申请
        approvePerm: { 'u-admin': true }, createdAt: '2026-11-20' },
      { id: 'p-2', name: '高新简美软装', address: SEED_ADDR_FULL['p-2'], ownerId: 'u-li',
        memberIds: ['u-li','u-wang','u-zhao'], perm: { 'u-li':'all','u-wang':'all','u-zhao':'part' },
        // 邀请演示链路：陈庄（u-admin）被授予审批权，iv-2 同意后可由当前登录用户审批通过，全程可演示
        approvePerm: { 'u-admin': true }, status: 'ongoing', createdAt: '2026-11-28' }
    ];
    // 模板（一套完整施工流程模板）：层级 阶段 -> 施工项 -> 工序；引用后按阶段在项目内批量生成阶段（order 顺延）
    // 口径统一：创建项目引用模板 与 项目详情「引用模板创建」共用同一套模板数据与构建函数
    var STAGE_HYD = { name: '水电施工阶段', items: [
        { name: '强弱电', processes: [
          { name: '交底' },
          { name: '材料验收' },
          { name: '放线' },
          { name: '开槽' },
          { name: '布线' },
          { name: '穿线' },
          { name: '出水口位置调整' },
          { name: '验收', isFinal: true }
        ]},
        { name: '给水', processes: [
          { name: '交底' },
          { name: '材料验收' },
          { name: '放线' },
          { name: '开槽' },
          { name: '布管' },
          { name: '水路打压测试' },
          { name: '验收', isFinal: true }
        ]},
        { name: '排水', processes: [
          { name: '交底' },
          { name: '材料验收' },
          { name: '放线' },
          { name: '开槽' },
          { name: '布管' },
          { name: '闭水试验' },
          { name: '验收', isFinal: true }
        ]}
    ]};
    var STAGE_WOOD = { name: '木工施工阶段', items: [
        { name: '吊顶与基层', processes: [
          { name: '现场测量' },
          { name: '深化图纸' },
          { name: '轻钢龙骨吊顶封板' },
          { name: '背景墙基层与造型制作' },
          { name: '验收', isFinal: true }
        ]},
        { name: '柜体制作', processes: [
          { name: '现场柜体下料' },
          { name: '柜体组装' },
          { name: '五金安装' },
          { name: '验收', isFinal: true }
        ]},
        { name: '木工完工验收', processes: [
          { name: '木工工程完工验收', isFinal: true }
        ]}
    ]};
    var STAGE_TILE = { name: '瓦工施工阶段', items: [
        { name: '防水防渗', processes: [
          { name: '地面找平' },
          { name: '高分子防水刷制' },
          { name: '闭水试验48小时' },
          { name: '验收', isFinal: true }
        ]},
        { name: '墙地砖铺贴', processes: [
          { name: '墙砖铺贴' },
          { name: '地砖铺贴' },
          { name: '窗台石与门槛石安装' },
          { name: '验收', isFinal: true }
        ]},
        { name: '瓦工完工验收', processes: [
          { name: '泥瓦工程完工验收', isFinal: true }
        ]}
    ]};
    var STAGE_PAINT = { name: '油工施工阶段', items: [
        { name: '墙面基层', processes: [
          { name: '墙面铲除' },
          { name: '墙面挂网' },
          { name: '批刮腻子三遍' },
          { name: '验收', isFinal: true }
        ]},
        { name: '乳胶漆涂饰', processes: [
          { name: '打磨' },
          { name: '底漆' },
          { name: '顶面乳胶漆滚涂两遍' },
          { name: '木作油漆与收口补缝' },
          { name: '验收', isFinal: true }
        ]},
        { name: '油工完工验收', processes: [
          { name: '基础施工完工验收', isFinal: true }
        ]}
    ]};
    var templates = [
      { id: 'ts-1', name: '全屋整装标准流程', order: 1,
        desc: '适用于全屋整装项目，覆盖水电 → 木工 → 瓦工 → 油工四大施工阶段完整闭环',
        stages: [STAGE_HYD, STAGE_WOOD, STAGE_TILE, STAGE_PAINT] },
      { id: 'ts-2', name: '局改翻新精简流程', order: 2,
        desc: '适用于局部改造与旧房翻新，水电 → 瓦工两大阶段快速开工',
        stages: [STAGE_HYD, STAGE_TILE] }
    ];
    // 工序记录示例缩略图（纯色占位，避免外链；与 process-detail 提交后的真实缩略图同结构）
    // 定义前置：tasks 种子回填执行记录时需要使用
    var THUMB_BLUE = 'data:image/svg+xml;utf8,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2780%27 height=%2780%27%3E%3Crect width=%2780%27 height=%2780%27 fill=%27%236fa8ff%27/%3E%3C/svg%3E';
    var THUMB_TEAL = 'data:image/svg+xml;utf8,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2780%27 height=%2780%27%3E%3Crect width=%2780%27 height=%2780%27 fill=%27%2382d4c8%27/%3E%3C/svg%3E';
    // 阶段（tasks 实体，顶层即「阶段」）：施工项 -> 工序
    var tasks = [
      { id: 'task-1', projectId: 'p-1', templateId: 'ts-1', name: '水电施工阶段', order: 1,
        items: [
          { id: 'it-1', name: '强弱电', evaluator: '陈庄', sequential: false, processes: [
            // 前 7 道工序无需确认（noConfirm）：执行完成即工序完成；末道验收配置多确认人（最多 5，全部确认后才完成）
            { id: 'pr-1', name: '交底',           status: 'done', executor: '王强', noConfirm: true },
            { id: 'pr-2', name: '材料验收',       status: 'done', executor: '王强', noConfirm: true },
            { id: 'pr-3', name: '放线',           status: 'done', executor: '王强', noConfirm: true },
            { id: 'pr-4', name: '开槽',           status: 'done', executor: '王强', noConfirm: true },
            { id: 'pr-5', name: '布线',           status: 'doing', executor: '王强', noConfirm: true },
            { id: 'pr-6', name: '穿线',           status: 'done', executor: '王强', noConfirm: true },
            { id: 'pr-7', name: '出水口位置调整', status: 'todo', executor: '王强', noConfirm: true },
            { id: 'pr-8', name: '验收',           status: 'todo', executor: '王强', confirmers: ['陈庄', '李四', '赵六'], isFinal: true }
          ]},
          { id: 'it-2', name: '给水', evaluator: '陈庄', processes: [
            { id: 'pr-9',  name: '交底',         status: 'done', executor: '王强', confirmers: ['陈庄'] },
            { id: 'pr-10', name: '材料验收',     status: 'done', executor: '王强', confirmers: ['陈庄'] },
            { id: 'pr-11', name: '放线',         status: 'done', executor: '王强', confirmers: ['陈庄'] },
            { id: 'pr-12', name: '开槽',         status: 'done', executor: '王强', confirmers: ['陈庄'] },
            { id: 'pr-13', name: '布管',         status: 'done', executor: '王强', confirmers: ['陈庄'] },
            { id: 'pr-14', name: '水路打压测试', status: 'done', executor: '王强', confirmers: ['陈庄'] },
            { id: 'pr-15', name: '验收',         status: 'done', executor: '王强', confirmers: ['陈庄'], isFinal: true }
          ]},
          { id: 'it-3', name: '排水', processes: [
            { id: 'pr-16', name: '交底',     status: 'done',      executor: '王强', confirmers: ['陈庄'] },
            { id: 'pr-17', name: '材料验收', status: 'done',      executor: '王强', confirmers: ['陈庄'] },
            { id: 'pr-18', name: '放线',     status: 'done',      executor: '王强', confirmers: ['陈庄'] },
            { id: 'pr-19', name: '开槽',     status: 'done',      executor: '王强', confirmers: ['陈庄'] },
            { id: 'pr-20', name: '布管',     status: 'done',      executor: '王强', confirmers: ['陈庄'] },
            { id: 'pr-21', name: '闭水试验', status: 'confirming',executor: '王强', confirmers: ['陈庄'] },
            { id: 'pr-22', name: '验收',     status: 'todo',      executor: '王强', confirmers: ['陈庄'], isFinal: true }
          ]}
        ]
      },
      { id: 'task-2', projectId: 'p-1', templateId: 'ts-1', name: '木工施工阶段', order: 2,
        items: [
          { id: 'it-4', name: '吊顶与基层', evaluator: '陈庄', processes: [
            { id: 'pr-23', name: '现场测量',             status: 'done', executor: '李四', confirmers: ['陈庄'] },
            { id: 'pr-24', name: '深化图纸',             status: 'done', executor: '李四', confirmers: ['陈庄'] },
            { id: 'pr-25', name: '轻钢龙骨吊顶封板',     status: 'done', executor: '李四', confirmers: ['陈庄'] },
            { id: 'pr-26', name: '背景墙基层与造型制作', status: 'done', executor: '李四', confirmers: ['陈庄'] },
            { id: 'pr-27', name: '验收',                 status: 'done', executor: '李四', confirmers: ['陈庄'], isFinal: true }
          ]},
          { id: 'it-5', name: '柜体制作', sequential: false, processes: [
            { id: 'pr-28', name: '现场柜体下料', status: 'done',  executor: '李四', confirmers: ['陈庄'] },
            { id: 'pr-29', name: '柜体组装',     status: 'doing', executor: '李四', confirmers: ['陈庄'] },
            { id: 'pr-30', name: '五金安装',     status: 'todo',  executor: '李四', confirmers: ['陈庄'] },
            { id: 'pr-31', name: '验收',         status: 'todo',  executor: '李四', confirmers: ['陈庄'], isFinal: true }
          ]},
          { id: 'it-6', name: '木工完工验收', processes: [
            { id: 'pr-32', name: '木工工程完工验收', status: 'todo', executor: '李四', confirmers: ['陈庄'], isFinal: true }
          ]}
        ]
      },
      { id: 'task-3', projectId: 'p-1', templateId: 'ts-1', name: '瓦工施工阶段', order: 3,
        items: [
          { id: 'it-7', name: '防水防渗', evaluator: '陈庄', processes: [
            { id: 'pr-33', name: '地面找平',         status: 'done', executor: '李四', confirmers: ['陈庄'] },
            { id: 'pr-34', name: '高分子防水刷制',   status: 'done', executor: '李四', confirmers: ['陈庄'] },
            { id: 'pr-35', name: '闭水试验48小时',   status: 'done', executor: '李四', confirmers: ['陈庄'] },
            { id: 'pr-36', name: '验收',             status: 'done', executor: '李四', confirmers: ['陈庄'], isFinal: true }
          ]},
          { id: 'it-8', name: '墙地砖铺贴', processes: [
            { id: 'pr-37', name: '墙砖铺贴',         status: 'done',      executor: '李四', confirmers: ['陈庄'] },
            { id: 'pr-38', name: '地砖铺贴',         status: 'confirming',executor: '李四', confirmers: ['陈庄'] },
            { id: 'pr-39', name: '窗台石与门槛石安装',status: 'todo',     executor: '李四', confirmers: ['陈庄'] },
            { id: 'pr-40', name: '验收',             status: 'todo',      executor: '李四', confirmers: ['陈庄'], isFinal: true }
          ]},
          { id: 'it-9', name: '瓦工完工验收', processes: [
            { id: 'pr-41', name: '泥瓦工程完工验收', status: 'todo', executor: '李四', confirmers: ['陈庄'], isFinal: true }
          ]}
        ]
      },
      { id: 'task-4', projectId: 'p-1', templateId: 'ts-1', name: '油工施工阶段', order: 4,
        items: [
          { id: 'it-10', name: '墙面基层', processes: [
            { id: 'pr-42', name: '墙面铲除',     status: 'todo', executor: '赵六', confirmers: ['陈庄'] },
            { id: 'pr-43', name: '墙面挂网',     status: 'todo', executor: '赵六', confirmers: ['陈庄'] },
            { id: 'pr-44', name: '批刮腻子三遍', status: 'todo', executor: '赵六', confirmers: ['陈庄'] },
            { id: 'pr-45', name: '验收',         status: 'todo', executor: '赵六', confirmers: ['陈庄'], isFinal: true }
          ]},
          { id: 'it-11', name: '乳胶漆涂饰', processes: [
            { id: 'pr-46', name: '打磨',                 status: 'todo', executor: '赵六', confirmers: ['陈庄'] },
            { id: 'pr-47', name: '底漆',                 status: 'todo', executor: '赵六', confirmers: ['陈庄'] },
            { id: 'pr-48', name: '顶面乳胶漆滚涂两遍',   status: 'todo', executor: '赵六', confirmers: ['陈庄'] },
            { id: 'pr-49', name: '木作油漆与收口补缝',   status: 'todo', executor: '赵六', confirmers: ['陈庄'] },
            { id: 'pr-50', name: '验收',                 status: 'todo', executor: '赵六', confirmers: ['陈庄'], isFinal: true }
          ]},
          { id: 'it-12', name: '油工完工验收', processes: [
            { id: 'pr-51', name: '基础施工完工验收', status: 'todo', executor: '赵六', confirmers: ['陈庄'], isFinal: true }
          ]}
        ]
      }
    ];
    // ---------- 工序标准与工艺参考示例（口径对齐 service-miniapp「编辑任务」） ----------
    var REF_COLORS = ['#6fa8ff', '#82d4c8', '#f6c177', '#b0a4f5', '#f08fa0', '#7fc4e0'];
    // 为每个工序补齐三类标准与工艺参考示例（可在「阶段维护 - 编辑工序」中修改）
    function fillProcessStd(task) {
      (task.items || []).forEach(function (it) {
        var preset = stdPreset(it.name);
        (it.processes || []).forEach(function (pr, i) {
          var n = pr.name || '';
          pr.execStandard = (preset.exec || '').replace(/\{n\}/g, n);
          pr.confirmStandard = (preset.confirm || '').replace(/\{n\}/g, n);
          pr.liableStandard = (preset.liable || '').replace(/\{n\}/g, n);
          if (!pr.execRefs) {
            pr.execRefs = [{ title: n + '施工示例', color: REF_COLORS[i % REF_COLORS.length] }];
            if (pr.isFinal) pr.execRefs.push({ title: n + '完成效果', color: REF_COLORS[(i + 2) % REF_COLORS.length] });
          }
          if (!pr.confirmRefs) {
            pr.confirmRefs = [{ title: n + '验收参考', color: REF_COLORS[(i + 3) % REF_COLORS.length] }];
          }
        });
      });
    }
    tasks.forEach(fillProcessStd);

    // 6 个比对字段种子回填：展示姓名保留历史快照，同时补 id 供比对优先使用。
    // 用 users 数组本地查表（seed 期间尚未落盘，不能调用 all()）。
    function sidByName(name) {
      if (!name) return '';
      for (var i = 0; i < users.length; i++) if (users[i].name === name) return users[i].id;
      return '';
    }
    tasks.forEach(function (t) {
      (t.items || []).forEach(function (it) {
        if (it.evaluator) it.evaluatorId = sidByName(it.evaluator);
        (it.processes || []).forEach(function (pr) {
          if (pr.executor && pr.executor !== '未指派') pr.executorId = sidByName(pr.executor);
          if ((pr.confirmers || []).length) pr.confirmerIds = pr.confirmers.map(sidByName).filter(Boolean);
          // P5：进行中 / 确认中 / 已完成工序补执行记录，保证详情页各状态均有执行记录信息可演示
          if (!pr.execRec && (pr.status === 'doing' || pr.status === 'confirming' || pr.status === 'done') && pr.executor && pr.executor !== '未指派') {
            pr.execRec = {
              by: pr.executor, time: '2026-12-05 10:30',
              desc: '「' + (pr.name || '工序') + '」按工艺标准施工完成，现场影像已留档，自检符合要求。',
              media: [{ type: 'image', src: THUMB_BLUE, name: '施工记录.jpg' }]
            };
          }
          // P6：已完成工序补确认记录——状态已完成即全部确认人已确认，缺记录时按确认人逐一补齐
          // （时间晚于执行记录提交时间），保证详情页确认人「已确认」标识与确认记录卡和状态一致
          if (pr.status === 'done' && !pr.noConfirm && (pr.confirmers || []).length && !(pr.confirmRecs || []).length) {
            pr.confirmRecs = pr.confirmers.map(function (cn, ci) {
              return {
                by: cn, byId: sidByName(cn), time: '2026-12-05 14:' + (20 + ci), result: 'pass',
                desc: '「' + (pr.name || '工序') + '」现场核验完成，施工结果符合执行标准与确认标准，同意确认。',
                media: [{ type: 'image', src: THUMB_TEAL, name: '核验影像.jpg' }]
              };
            });
          }
          // v15 驳回演示：pr-21「闭水试验」预置一条陈庄的驳回记录，供确认人视角演示「驳回 → 再次确认（追加）」链路。
          // 工序仍停留 confirming；该确认人当前结论为 reject，再次确认通过后可推进 done。
          if (pr.id === 'pr-21' && pr.status === 'confirming' && !(pr.confirmRecs || []).length) {
            pr.confirmRecs = [{
              by: '陈庄', byId: sidByName('陈庄'), time: '2026-12-06 09:12', result: 'reject',
              desc: '闭水试验蓄水时间不足 24 小时，且靠厨房侧墙面有轻微渗水痕迹，请补做闭水并重新提交核验。',
              media: [{ type: 'image', src: THUMB_BLUE, name: '渗水点.jpg' }]
            }];
          }
        });
      });
    });

    var invites = [
      // 加入小程序：登录即注册，无需任何人审批，记录为 joined
      { id: 'iv-0', userId: 'u-zhao', target: '小程序', targetName: '赵六', projectId: '', projectName: '', status: 'joined', from: '登录注册', via: 'inapp', createdAt: '2026-12-02' },
      // 加入项目：对方同意后，需该项目创建人审批
      { id: 'iv-1', userId: 'u-zhao', target: '小程序内用户', targetName: '赵六', projectId: 'p-1', projectName: '西安全屋整装', status: 'accepted', from: '王强', via: 'inapp', createdAt: '2026-12-01' },
      // 待被邀请人确认：用于演示「收到邀请 → 加入项目」时校验实名资料
      { id: 'iv-2', userId: 'u-admin', target: '小程序内用户', targetName: '陈庄', projectId: 'p-2', projectName: '高新简美软装', status: 'invited', from: '李四', via: 'inapp', createdAt: '2026-12-02' },
      // 身份切换演示链路（第 2/3 步）：赵六（被邀请人）名下的待确认邀请，同意后转 accepted 等待审批
      { id: 'iv-3', userId: 'u-zhao', target: '小程序内用户', targetName: '赵六', projectId: 'p-2', projectName: '高新简美软装', status: 'invited', from: '李四', via: 'inapp', createdAt: '2026-12-02' }
    ];
    var messages = [
      // 消息示例与 PRD「消息触发总览」一一对应；项目邀请决策卡 / 加入审批待办卡由 invites 直读渲染（iv-1 / iv-2 / iv-3）
      // m-7 施工验证提醒（执行提交 → 确认人）｜m-6 施工验收驳回（驳回 → 执行人）｜
      // m-3 评价提醒（施工项完成 → 指定评价人）｜m-5 加入提醒（同意加入小程序 → 平台管理员）
      // 执行提交示例：pr-21「闭水试验」王强提交 → 确认人陈庄（targetConfirmers 定向，与运行时 addDyn('submit') 产物一致）
      { id: 'm-7', type: 'verify', title: '施工验证提醒', text: '王强 提交了工序「闭水试验」执行记录，请 陈庄 确认', read: false, time: '2026-12-05 10:31',
        dyn: true, dynKind: 'submit', needConfirm: true, targetConfirmers: ['陈庄'], userId: 'u-wang',
        projectId: 'p-1', taskId: 'task-1', taskName: '水电施工阶段',
        itemId: 'it-3', itemName: '排水', procId: 'pr-21', procName: '闭水试验',
        execRec: {
          by: '王强', time: '2026-12-05 10:30',
          desc: '「闭水试验」按工艺标准施工完成，现场影像已留档，自检符合要求。',
          media: [{ type: 'image', src: THUMB_BLUE, name: '施工记录.jpg' }]
        },
        itemProcs: [
          { id: 'pr-16', name: '交底', status: 'done', statusText: '已完成' },
          { id: 'pr-17', name: '材料验收', status: 'done', statusText: '已完成' },
          { id: 'pr-18', name: '放线', status: 'done', statusText: '已完成' },
          { id: 'pr-19', name: '开槽', status: 'done', statusText: '已完成' },
          { id: 'pr-20', name: '布管', status: 'done', statusText: '已完成' },
          { id: 'pr-21', name: '闭水试验', status: 'confirming', statusText: '确认中' },
          { id: 'pr-22', name: '验收', status: 'todo', statusText: '待执行' }
        ] },
      // 施工验收驳回示例：pr-21「闭水试验」陈庄驳回（与种子驳回确认记录一致）→ 定向工序执行人王强
      // 字段与运行时 addDyn('reject') 产物一致（rejected + 三级定位 + 执行/确认记录快照）；toUser 由下方回填 toUserId
      { id: 'm-6', type: 'verify', title: '施工验收驳回', text: '陈庄 驳回了工序「闭水试验」：闭水试验蓄水时间不足 24 小时，且靠厨房侧墙面有轻微渗水痕迹，请补做闭水并重新提交核验，请整改后再次确认', read: false, time: '2026-12-06 09:12',
        dyn: true, dynKind: 'reject', rejected: true, toUser: '王强', userId: 'u-admin',
        projectId: 'p-1', taskId: 'task-1', taskName: '水电施工阶段',
        itemId: 'it-3', itemName: '排水', procId: 'pr-21', procName: '闭水试验',
        execRec: {
          by: '王强', time: '2026-12-05 10:30',
          desc: '「闭水试验」按工艺标准施工完成，现场影像已留档，自检符合要求。',
          media: [{ type: 'image', src: THUMB_BLUE, name: '施工记录.jpg' }]
        },
        confirmRecs: [{
          by: '陈庄', byId: 'u-admin', time: '2026-12-06 09:12', result: 'reject',
          desc: '闭水试验蓄水时间不足 24 小时，且靠厨房侧墙面有轻微渗水痕迹，请补做闭水并重新提交核验。',
          media: [{ type: 'image', src: THUMB_BLUE, name: '渗水点.jpg' }]
        }],
        itemProcs: [
          { id: 'pr-16', name: '交底', status: 'done', statusText: '已完成' },
          { id: 'pr-17', name: '材料验收', status: 'done', statusText: '已完成' },
          { id: 'pr-18', name: '放线', status: 'done', statusText: '已完成' },
          { id: 'pr-19', name: '开槽', status: 'done', statusText: '已完成' },
          { id: 'pr-20', name: '布管', status: 'done', statusText: '已完成' },
          { id: 'pr-21', name: '闭水试验', status: 'confirming', statusText: '确认中' },
          { id: 'pr-22', name: '验收', status: 'todo', statusText: '待执行' }
        ] },
      // 评价提醒示例：it-2「给水」全部工序已完成、已指定陈庄为评价人、尚未评价 → 定向提醒
      // 字段与运行时 notifyItemEval 产物一致（evalRemind + toUser 定向 + 三级定位）；toUser 由下方回填 toUserId
      { id: 'm-3', type: 'verify', title: '评价提醒', text: '您是施工项「给水」的评价人，该施工项全部工序已完成，点击前往评价', read: false, time: '2026-12-03 10:05',
        evalRemind: true, toUser: '陈庄',
        projectId: 'p-1', taskId: 'task-1', taskName: '水电施工阶段',
        itemId: 'it-2', itemName: '给水' },
      // 加入提醒示例：iv-0 赵六同意加入小程序（2026-12-02）→ 定向平台管理员陈庄
      { id: 'm-5', type: 'audit', title: '加入提醒', text: '赵六 已同意加入小程序，已完成登记', read: false, time: '2026-12-02 08:40',
        toUser: '陈庄', toUserId: 'u-admin' }
    ];
    // 消息侧 ID 回填：toUser → toUserId；confirmRecs[].by → byId（展示姓名保留）
    messages.forEach(function (m) {
      if (m.toUser) m.toUserId = sidByName(m.toUser);
      (m.confirmRecs || []).forEach(function (r) { if (r.by) r.byId = sidByName(r.by); });
    });

    // 项目动态（对齐 service-miniapp 项目详情页「今日动态」的数据结构）
    // media：图片/视频缩略图占位，video=true 显示播放三角
    // dateLabel 统一由展示层按 time 推导（今天/昨天/MM-DD），此处不硬编码
    // 文案口径与运行时动态同构：仅白名单三类（工序提交 / 单条确认 / 工序完成）
    var activities = SEED_ACTIVITIES.map(function (a) { return Object.assign({}, a, { media: (a.media || []).slice() }); });
    // 评价示例：it-4 吊顶与基层 / it-7 防水防渗 已评价（锁定评价人）；it-2 给水 已指定陈庄待评价
    var evals = [
      { id: 'ev-1', itemId: 'it-4', rating: 5, tags: ['责任心棒', '服务态度好'],
        comment: '吊顶龙骨间距与封板平整度达标，造型收口细致。', evaluator: '陈庄', time: '2026-12-02 10:30' },
      { id: 'ev-2', itemId: 'it-7', rating: 4, tags: ['专业能力强'],
        comment: '防水涂刷均匀，48小时闭水无渗漏。', evaluator: '陈庄', time: '2026-12-01 16:45' }
    ];

    var data = {
      users: users, projects: projects, templates: templates,
      tasks: tasks, invites: invites, messages: messages, activities: activities, evals: evals
    };

    // ---- 指纹自愈：数据源变了就重建，版本号只是附加条件 ----
    // 项目 status 是向后兼容新增字段：不计入内容指纹，避免旧 localStorage 被整体重建清空。
    // 旧数据缺 status 时由 all('projects') 兜底为 ongoing，新建项目由 add() 显式写入。
    var fpData = Object.assign({}, data, {
      // 人员备注（craft）语义由「工种」改为「管理员写给成员的备注」：指纹继续沿用旧值，
      // 仅展示口径调整，不触发整体重建（重建会清空用户已做的演示操作）
      users: data.users.filter(function (u) { return u.id !== DEMO_VISITOR_ID; }).map(function (u) {
        var q = Object.assign({}, u);
        if (SEED_CRAFT_OLD[q.id]) q.craft = SEED_CRAFT_OLD[q.id];
        return q;
      }),
      projects: data.projects.map(function (p) {
        var q = Object.assign({}, p); delete q.status;
        // 地址已改为明文展示，指纹继续沿用旧脱敏值：仅展示口径调整，不触发整体重建
        if (SEED_ADDR_FULL[p.id] && q.address === SEED_ADDR_FULL[p.id]) q.address = SEED_LEGACY_ADDR[p.id];
        return q;
      }),
      // 演示动态文案升级为白名单三类句式 + 工序完成类补工序线路载荷：指纹仅按旧版字段形态参与
      // （文案沿用旧值、新增载荷字段剔除），不触发整体重建（重建会清空用户已做的演示操作）；
      // 新字段由 all('activities') 读取时全字段同步迁移
      activities: data.activities.map(function (a) {
        var q = { id: a.id, projectId: a.projectId, userId: a.userId, time: a.time, source: a.source, media: a.media };
        var old = SEED_ACT_OLD[a.id];
        q.text = old ? old.text : a.text;
        q.highlight = old ? old.hl : a.highlight;
        return q;
      }),
      // m-2 种子消息升级为带操作人（陈庄）的人员动态：指纹继续沿用旧文案与旧结构，
      // 仅展示口径调整，不触发整体重建（重建会清空用户已做的演示操作）
      messages: data.messages.map(function (m) {
        if (m.id !== 'm-2') return m;
        var q = Object.assign({}, m);
        q.text = '工序「穿线」执行完成';
        delete q.userId;
        return q;
      }),
      // 邀请记录新增分享渠道字段（via / shareToken / openedBy / openedAt）：
      // 种子邀请按旧字段形态参与哈希，新增字段剔除，不触发整体重建
      // （重建会清空用户已做的演示操作）；运行时新建的分享邀请不参与种子指纹
      invites: data.invites.map(function (iv) {
        var q = Object.assign({}, iv);
        delete q.via; delete q.shareToken; delete q.openedBy; delete q.openedAt;
        return q;
      })
    });
    var fp = fingerprint(fpData);
    var storedFp = w.localStorage.getItem(K.seedFp);
    var verOk = w.localStorage.getItem(K.seedVersion) === SEED_VER;
    if (storedFp === fp && verOk) return;   // 数据与源码一致，保留用户已做的操作

    // 需要重建：先记录当前登录用户，重建后恢复（避免登录态丢失）
    var keepUser = null;
    try { keepUser = JSON.parse(w.localStorage.getItem('mix_current_user') || 'null'); } catch (e) {}

    try {
      Object.keys(K).forEach(function (k) {
        if (k !== 'seedVersion' && k !== 'seedFp') w.localStorage.removeItem(K[k]);
      });
    } catch (e) {}

    write(K.users, users); write(K.projects, projects); write(K.tasks, tasks);
    write(K.templates, templates); write(K.qrCodes, []); write(K.invites, invites); write(K.messages, messages);
    write(K.activities, activities); write(K.evals, evals);
    try { w.localStorage.setItem(K.seeded, '1'); } catch (e) {}
    try { w.localStorage.setItem(K.seedVersion, SEED_VER); } catch (e) {}
    try { w.localStorage.setItem(K.seedFp, fp); } catch (e) {}

    // 恢复登录态：若当前用户不在新种子中（例如自注册用户），则追加回用户表
    if (keepUser && keepUser.id) {
      var list = all('users'), exist = false;
      for (var i = 0; i < list.length; i++) { if (list[i].id === keepUser.id) { exist = true; break; } }
      if (!exist) { list.push(keepUser); save('users', list); }
      try { w.localStorage.setItem('mix_current_user', JSON.stringify(keepUser)); } catch (e) {}
    }
  }

  /* ---------- CRUD ---------- */
  // 项目状态由工序完成度自动派生：项目内存在工序且全部 done → 已完工；否则 → 进行中（新增工序自动回退）
  // 收口在 all('projects')：任何页面完成 / 新增 / 删除工序后，下次读取即同步并持久化，无需各写入点单独处理
  function derivedProjectStatus(projectId) {
    var total = 0, done = 0;
    all('tasks').forEach(function (t) {
      if (!t || t.projectId !== projectId) return;
      (t.items || []).forEach(function (it) {
        (it.processes || []).forEach(function (pr) { total++; if (pr.status === 'done') done++; });
      });
    });
    return (total > 0 && done === total) ? 'completed' : 'ongoing';
  }
  function all(name) {
    var list = read(K[name], []);
    // 兼容旧 localStorage：旧脱敏地址迁移为完整明文；项目状态按工序完成度自动归一
    if (name === 'projects') {
      var changed = false;
      list.forEach(function (p) {
        var next = derivedProjectStatus(p.id);
        if (p.status !== next) { p.status = next; changed = true; }
        if (SEED_LEGACY_ADDR[p.id] && p.address === SEED_LEGACY_ADDR[p.id]) { p.address = SEED_ADDR_FULL[p.id]; changed = true; }
      });
      if (changed) write(K.projects, list);   // 底层写入，不递归走 all()
    }
    // 人员备注（craft）语义迁移：旧「工种」值升级为新版备注文案（仅对仍是旧种子值的成员生效）
    if (name === 'users') {
      var uChanged = false;
      list.forEach(function (u) {
        var old = SEED_CRAFT_OLD[u.id];
        var now = null;
        for (var i = 0; i < SEED_USERS.length; i++) { if (SEED_USERS[i].id === u.id) { now = SEED_USERS[i]; break; } }
        if (old && now && u.craft === old) { u.craft = now.craft; uChanged = true; }
      });
      if (uChanged) write(K.users, list);
    }
    // 邀请渠道字段迁移：旧记录无 via（默认为小程序内邀请），读取时补齐，不影响既有记录
    if (name === 'invites') {
      var ivChanged = false;
      list.forEach(function (iv) {
        if (!iv.via) { iv.via = 'inapp'; ivChanged = true; }
      });
      if (ivChanged) write(K.invites, list);
    }
    // 演示动态升级：按 id 对齐当前种子全量字段（文案/关键词/来源 + D3 类工序线路载荷）——
    // 无论停留在哪个历史版本，读取时一律同步为最新种子形态，无需重置演示数据
    if (name === 'activities') {
      var actChanged = false;
      // 已注销用户的动态保持脱敏态：不再被种子回填（否则注销时的姓名快照脱敏会被读取逻辑还原）
      var closedIds = {};
      read(K.users, []).forEach(function (u) { if (u && u.closed) closedIds[u.id] = 1; });
      list.forEach(function (a) {
        var now = null;
        for (var i = 0; i < SEED_ACTIVITIES.length; i++) { if (SEED_ACTIVITIES[i].id === a.id) { now = SEED_ACTIVITIES[i]; break; } }
        if (!now) return;
        if (closedIds[a.userId]) return;
        // 正文已脱敏（含「已注销用户」而种子原文不含）→ 视为注销数据，保持脱敏态
        if (String(a.text || '').indexOf('已注销用户') !== -1 &&
            String(now.text || '').indexOf('已注销用户') === -1) return;
        var changed = false;
        Object.keys(now).forEach(function (k) {
          if (JSON.stringify(a[k]) !== JSON.stringify(now[k])) { a[k] = now[k]; changed = true; }
        });
        if (changed) actChanged = true;
      });
      if (actChanged) write(K.activities, list);
    }
    // m-2 种子消息升级：补操作人（陈庄）+ 文案升级为人员动态句式（读取时迁移，不触发种子重建）
    if (name === 'messages') {
      var mChanged = false;
      list.forEach(function (m) {
        if (m.id === 'm-2' && (m.text !== '陈庄 已完成工序「穿线」' || m.userId !== 'u-admin')) {
          m.text = '陈庄 已完成工序「穿线」';
          m.userId = 'u-admin';
          mChanged = true;
        }
      });
      if (mChanged) write(K.messages, list);
    }
    return list;
  }
  function save(name, list) { write(K[name], list); }
  function find(name, id) {
    var list = all(name);
    for (var i = 0; i < list.length; i++) { if (list[i].id === id) return list[i]; }
    return null;
  }
  function update(name, id, patch) {
    var list = all(name);
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) { list[i] = Object.assign({}, list[i], patch); break; }
    }
    save(name, list);
  }
  function add(name, item) {
    // 项目生命周期两态：新建项目默认进行中
    if (name === 'projects' && item && !item.status) item.status = 'ongoing';
    var list = all(name); list.push(item); save(name, list); return item;
  }
  function remove(name, id) { save(name, all(name).filter(function (x) { return x.id !== id; })); }
  function reset() {
    Object.keys(K).forEach(function (k) { try { w.localStorage.removeItem(K[k]); } catch (e) {} });
    // 重置演示数据同时清登录态与当前用户，回到初始身份（平台管理员）
    // （否则残留的当前用户身份会带进新一轮演示，导致「以谁的身份分享」等场景错乱）
    try { w.localStorage.removeItem('mix_current_user'); } catch (e) {}
    try { w.localStorage.removeItem('mix_logged_in'); } catch (e) {}
    try { w.__MIX_LOGGED__ = true; } catch (e) {}
    seed();
  }
  /* ---------- 业务规则 ---------- */
  // 工序状态：todo 待开始 → doing 执行中 → confirming 确认中 → done 已完成（展示口径与工序详情一致）
  // 施工项执行模式：sequential !== false → 顺序执行（前序工序全部完成后，下道工序才能开始）
  //                   sequential === false → 并行执行（各工序可同时推进）
  // 末道工序（isFinal）：仅当同施工项内其他工序全部 done 时可执行
  function isSequential(item) { return !item || item.sequential !== false; }
  function canStartProcess(item, processId) {
    var ps = (item && item.processes) || [], p = null, idx = -1, i;
    for (i = 0; i < ps.length; i++) { if (ps[i].id === processId) { p = ps[i]; idx = i; break; } }
    if (!p) return false;
    // 顺序执行：前序工序必须全部完成
    if (isSequential(item)) {
      for (i = 0; i < idx; i++) { if (ps[i].status !== 'done') return false; }
    }
    if (!p.isFinal) return true;
    return ps.every(function (x) { return x.isFinal || x.status === 'done'; });
  }
  // 阻塞原因：seq = 前序未完成（顺序执行拦截）；final = 末道整体验收未解锁；空 = 可执行
  function processBlockReason(item, processId) {
    var ps = (item && item.processes) || [], p = null, idx = -1, i;
    for (i = 0; i < ps.length; i++) { if (ps[i].id === processId) { p = ps[i]; idx = i; break; } }
    if (!p) return 'notfound';
    if (isSequential(item)) {
      for (i = 0; i < idx; i++) { if (ps[i].status !== 'done') return 'seq'; }
    }
    if (p.isFinal && !ps.every(function (x) { return x.isFinal || x.status === 'done'; })) return 'final';
    return '';
  }
  function itemStatus(item) {
    var ps = item.processes;
    if (ps.every(function (p) { return p.status === 'done'; })) return 'done';
    if (ps.some(function (p) { return p.status !== 'todo'; })) return 'doing';
    return 'todo';
  }
  /* ---------- S5 施工项完成事件：末道工序完成即触发（已不再生成「施工完成提醒」消息） ----------
     新口径：施工项完成不产生消息（种子 m-4 为历史示例，保留仅作卡片样式演示）；
     本函数保留作完成事件收口，负责触发评价提醒（S6）。 */
  function notifyItemDone(task, item) {
    if (!task || !item || !item.processes) return;
    if (itemStatus(item) !== 'done') return;
    notifyItemEval(task, item);
  }
  /* ---------- S6 评价提醒：施工项全部工序完成 → 定向发给指定评价人 ----------
     展示在「消息-施工确认」内；点击跳转该施工项评价页（evaluation.html?tid&iid&from）。
     去重：同一施工项只提醒一次；评价人已提交评价后不再提醒；未指定评价人不发。 */
  function notifyItemEval(task, item) {
    if (!task || !item || !item.evaluator) return;
    var evaluated = all('evals').some(function (e) { return e.itemId === item.id; });
    if (evaluated) return;
    var dup = all('messages').some(function (m) {
      return m.evalRemind === true && m.taskId === task.id && m.itemId === item.id;
    });
    if (dup) return;
    addMessage('verify', '评价提醒',
      '您是施工项「' + item.name + '」的评价人，该施工项全部工序已完成，点击前往评价',
      { evalRemind: true, toUser: item.evaluator,
        projectId: task.projectId || '', taskId: task.id, itemId: item.id,
        taskName: task.name, itemName: item.name });
  }
  // extra：工序完成动态的结构化字段（procDone / projectId / taskId / itemId / procId /
  //        procName / itemName / taskName / itemProcs 工序名+状态快照 /
  //        execRec + confirmRecs 当前工序的影像与描述快照），供动态展示层渲染所属施工项与执行记录
  function addMessage(type, title, text, extra) {
    var m = {
      id: uid('m'), type: type, title: title, text: text, read: false,
      time: new Date().toLocaleString('zh-CN', { hour12: false }).slice(0, 16)
    };
    if (extra) Object.keys(extra).forEach(function (k) { m[k] = extra[k]; });
    add('messages', m);
    return m;
  }
  var ACT_STATUS = { todo: '待开始', doing: '执行中', confirming: '确认中', done: '已完成' };
  // 工序完成动态的结构化载荷：项目/阶段/施工项/本工序 + 本工序执行/确认记录 + 施工项工序清单快照
  function procDoneExtra(task, item, proc) {
    var snapshot = (item && item.processes || []).map(function (p) {
      return { id: p.id, name: p.name, status: p.status, statusText: ACT_STATUS[p.status] || '' };
    });
    // 影像与描述按提交时快照写入动态，避免后续重新提交覆盖历史记录
    function recSnap(r) {
      if (!r) return null;
      return {
        by: r.by || '', time: r.time || '', desc: r.desc || '',
        media: (r.media || []).map(function (m) {
          return { type: m.type || 'image', src: m.src || '', name: m.name || '' };
        })
      };
    }
    return {
      procDone: true,
      projectId: task && task.projectId || '',
      taskId: task && task.id || '', taskName: task && task.name || '',
      itemId: item && item.id || '', itemName: item && item.name || '',
      procId: proc && proc.id || '', procName: proc && proc.name || '',
      execRec: recSnap(proc && proc.execRec),
      confirmRecs: (proc && proc.confirmRecs || []).map(recSnap),
      itemProcs: snapshot
    };
  }

  /* ---------- 项目动态写入（统一入口） ----------
     生成口径（白名单）：仅「工序提交确认 / 单条确认通过 / 确认人驳回 / 工序完成」四类操作生成动态；
     审批与权限类、阶段新增、模板引用、邀请与加入审批结果等事件<b>不生成动态</b>（仍进消息中心）。
     标记：dyn=true → 进入项目动态流；dynOnly=true → 仅进动态流、不进消息中心（单条确认）。 */
  function addDyn(kind, title, text, extra) {
    var e = Object.assign({}, extra || {});
    e.dyn = true;
    e.dynKind = kind;                     // submit 工序提交 / confirm 单条确认 / reject 驳回 / done 工序完成
    if (kind === 'confirm') e.dynOnly = true;
    return addMessage('verify', title, text, e);
  }
  /* ---------- 阶段结构维护（仅项目创建人） ----------
     层级：阶段（tasks 实体顶层）→ 施工项 → 工序
     施工项级开关 sequential：true = 顺序执行（默认），false = 并行执行
  */
  function saveTask(t) {
    var list = all('tasks'), i;
    for (i = 0; i < list.length; i++) { if (list[i].id === t.id) { list[i] = t; break; } }
    save('tasks', list);
    return t;
  }
  function findItem(task, itemId) {
    var its = (task && task.items) || [], i;
    for (i = 0; i < its.length; i++) { if (its[i].id === itemId) return its[i]; }
    return null;
  }
  function findProcess(task, procId) {
    var its = (task && task.items) || [], i, j;
    for (i = 0; i < its.length; i++) {
      var ps = its[i].processes || [];
      for (j = 0; j < ps.length; j++) { if (ps[j].id === procId) return ps[j]; }
    }
    return null;
  }
  // 新增阶段：默认排到本项目现有阶段之后（order 顺延）
  function addTask(projectId, name, order) {
    var list = all('tasks'), i;
    if (order == null) {
      order = 1;
      for (i = 0; i < list.length; i++) {
        if (list[i].projectId === projectId && list[i].order >= order) order = list[i].order + 1;
      }
    }
    var t = { id: uid('task'), projectId: projectId, name: name, order: order, items: [] };
    list.push(t); save('tasks', list);
    return t;
  }
  // 阶段排序（同项目内）：dir = -1 上移 / 1 下移，交换相邻 order
  function moveTask(taskId, dir) {
    var t = find('tasks', taskId); if (!t) return false;
    var siblings = byOrder(all('tasks').filter(function (x) { return x.projectId === t.projectId; }));
    var idx = -1, i;
    for (i = 0; i < siblings.length; i++) { if (siblings[i].id === taskId) { idx = i; break; } }
    var j = idx + dir;
    if (idx < 0 || j < 0 || j >= siblings.length) return false;
    var a = siblings[idx], b = siblings[j], tmp = a.order;
    update('tasks', a.id, { order: b.order == null ? tmp : b.order });
    update('tasks', b.id, { order: tmp });
    return true;
  }
  function addItem(task, name, sequential) {
    var it = { id: uid('it'), name: name, sequential: (sequential !== false), evaluator: '', processes: [] };
    task.items = task.items || [];
    task.items.push(it); saveTask(task); return it;
  }
  // 验收工序规则：每个施工项的末道工序即验收工序（isFinal）。
  // 新增 / 删除 / 排序工序后统一重算：清除全部旧标记，仅末道工序设 isFinal:true。
  function refreshFinalFlags(item) {
    var ps = (item && item.processes) || [];
    ps.forEach(function (p) { p.isFinal = false; });
    if (ps.length) ps[ps.length - 1].isFinal = true;
  }
  function addProcess(task, itemId, proc) {
    var it = findItem(task, itemId); if (!it) return null;
    it.processes = it.processes || [];
    var p = {
      id: uid('pr'), name: (proc && proc.name) || '',
      status: 'todo', executor: (proc && proc.executor) || '未指派',
      confirmers: (proc && proc.confirmers) || [], noConfirm: !!(proc && proc.noConfirm),
      isFinal: false,
      // 三类标准 + 工艺参考示例（口径对齐 service-miniapp「编辑任务」）
      execStandard: (proc && proc.execStandard) || '',
      confirmStandard: (proc && proc.confirmStandard) || '',
      liableStandard: (proc && proc.liableStandard) || '',
      execRefs: (proc && proc.execRefs) || [],
      confirmRefs: (proc && proc.confirmRefs) || []
    };
    it.processes.push(p);
    refreshFinalFlags(it);   // 新增工序自动成为本施工项验收工序
    saveTask(task); return p;
  }
  /* ---------- 模板整版替换（物理替换，不生成快照） ----------
     已执行包括状态推进或任何执行 / 确认留痕；存在任一项即禁止覆盖。
     覆盖替换直接物理替换原施工流程，不生成快照、不进入回收站。 */
  function hasExecutedWork(projectId) {
    return all('tasks').some(function (t) {
      return t.projectId === projectId && (t.items || []).some(function (it) {
        return (it.processes || []).some(function (pr) {
          return pr.status === 'doing' || pr.status === 'confirming' || pr.status === 'done' ||
            !!pr.execRec || !!(pr.execRecs && pr.execRecs.length) || !!(pr.confirmRecs && pr.confirmRecs.length);
        });
      });
    });
  }
  function replaceTasksFromTemplate(projectId, template, operatorId) {
    var p = find('projects', projectId);
    if (!p || !template) return { ok: false, reason: 'not-found' };
    if (p.ownerClosed || !p.ownerId || p.ownerId !== operatorId) return { ok: false, reason: 'forbidden' };
    var existing = all('tasks').filter(function (t) { return t.projectId === projectId; });
    if (hasExecutedWork(projectId)) return { ok: false, reason: 'started' };
    var tasks = buildTasksFromTemplateSet(template, projectId, 1);
    var others = all('tasks').filter(function (t) { return t.projectId !== projectId; });
    save('tasks', others.concat(tasks));
    return { ok: true, tasks: tasks, replaced: existing.length };
  }

  /* ---------- 阶段 / 施工项 / 工序物理删除（无回收站、不可恢复） ----------
     保护规则：删除对象自身或其子级存在「执行中 / 确认中 / 已完成」工序时禁止删除，
     防止已推进的施工记录被物理清除。数据层强制校验，UI 层前置拦截并提示具体工序。 */
  function procStarted(pr) {
    return !!pr && ['doing', 'confirming', 'done'].indexOf(pr.status) >= 0;
  }
  // 在给定工序集合中查找首个已开始工序，返回「施工项 · 工序」描述，无则 ''
  function firstStartedProc(items) {
    for (var i = 0; i < (items || []).length; i++) {
      var ps = items[i].processes || [];
      for (var j = 0; j < ps.length; j++) {
        if (procStarted(ps[j])) return items[i].name + ' · ' + ps[j].name;
      }
    }
    return '';
  }
  function removeTask(taskId) {
    var list = all('tasks'), idx = -1;
    for (var i = 0; i < list.length; i++) { if (list[i].id === taskId) { idx = i; break; } }
    if (idx < 0) return { ok: false, reason: 'not-found' };
    var task = list[idx];
    var hit = firstStartedProc(task.items || []);
    if (hit) return { ok: false, reason: 'started', hit: hit };
    list.splice(idx, 1); save('tasks', list);
    return { ok: true };
  }
  function removeItem(task, itemId) {
    var items = (task && task.items) || [], idx = -1;
    for (var i = 0; i < items.length; i++) { if (items[i].id === itemId) { idx = i; break; } }
    if (idx < 0) return { ok: false, reason: 'not-found' };
    var hit = firstStartedProc([items[idx]]);
    if (hit) return { ok: false, reason: 'started', hit: hit };
    items.splice(idx, 1); saveTask(task);
    return { ok: true };
  }
  function removeProcess(task, procId) {
    var items = (task && task.items) || [];
    for (var i = 0; i < items.length; i++) {
      var ps = items[i].processes || [], idx = -1;
      for (var j = 0; j < ps.length; j++) { if (ps[j].id === procId) { idx = j; break; } }
      if (idx < 0) continue;
      if (procStarted(ps[idx])) return { ok: false, reason: 'started', hit: items[i].name + ' · ' + ps[idx].name };
      ps.splice(idx, 1); refreshFinalFlags(items[i]); saveTask(task);
      return { ok: true };
    }
    return { ok: false, reason: 'not-found' };
  }
  // 同级排序：dir = -1 上移 / 1 下移
  function moveIn(list, id, dir) {
    if (!list) return false;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) {
        var j = i + dir;
        if (j < 0 || j >= list.length) return false;
        var tmp = list[i]; list[i] = list[j]; list[j] = tmp;
        return true;
      }
    }
    return false;
  }
  function moveItem(task, itemId, dir) {
    if (moveIn(task.items, itemId, dir)) { saveTask(task); return true; }
    return false;
  }
  function moveProcess(task, itemId, procId, dir) {
    var it = findItem(task, itemId); if (!it) return false;
    if (moveIn(it.processes, procId, dir)) {
      refreshFinalFlags(it);   // 排序后末道重新接管验收
      saveTask(task); return true;
    }
    return false;
  }
  function setSequential(task, itemId, on) {
    var it = findItem(task, itemId); if (!it) return false;
    it.sequential = !!on; saveTask(task); return true;
  }
  // 阶段结构统计：施工项数 / 工序数
  function taskStat(task) {
    var it = 0, pr = 0;
    ((task && task.items) || []).forEach(function (i2) {
      it++;
      pr += ((i2.processes) || []).length;
    });
    return { items: it, processes: pr };
  }

  /* ---------- 登录即注册 ----------
     小程序层级不设审批：任意手机号/微信登录成功即写入人员库，成为小程序用户。
     幂等：已存在（同 id 或同手机号）则直接返回，不重复创建、不提权。
  */
  function ensureRegistered(profile) {
    var users = all('users');
    var found = null, i;
    profile = profile || {};
    for (i = 0; i < users.length; i++) {
      if (profile.id && users[i].id === profile.id) { found = users[i]; break; }
      if (profile.phone && users[i].phone === profile.phone) { found = users[i]; break; }
    }
    if (found) return found;
    var name = profile.name || '微信用户';
    var u = {
      id: uid('u'), name: name, craft: '', phone: profile.phone || '',
      avatar: '', isAdmin: false, joinedAt: new Date().toISOString().slice(0, 10)
    };
    users.push(u);
    save('users', users);
    addMessage('audit', '加入审批结果', name + ' 已通过登录完成注册，加入小程序（无需项目审批）', { result: true });
    return u;
  }
  // 无 projectId 的邀请属于小程序层级：登录即注册，不进入审批列表
  function isAppInvite(inv) { return !!(inv && !inv.projectId); }

  /* ---------- 微信好友邀请（分享渠道） ----------
     微信转发面板一次仅可选 1 个会话（好友或群），小程序无法读取用户微信好友列表，
     故「多选好友」在真实端不可实现；多人触达唯一路径是转发到群聊。
     分享出去的邀请在好友点开前接收人未知，故 userId / targetName 为空，
     以 shareToken 作为落地页校验凭据，好友打开后回填身份（openedBy / openedAt）。
     via 区分来源渠道：share 微信分享 / inapp 小程序内人员邀请 / qr 扫码。
     邀请卡片 / 小程序码长期有效，仅以「是否已被处理」作为失效判定；
     分享侧不提供复制链接入口（URL Link 最长 30 天且单人可访问）。 */
  function shareToken() {
    return Math.random().toString(36).slice(2, 8) + Math.random().toString(36).slice(2, 8);
  }
  // 生成一条「已分享、接收人未绑定」的邀请记录，返回含 token 的记录
  function createShareInvite(opts) {
    var o = opts || {};
    var me = o.fromUser || {};
    var iv = {
      id: uid('iv'),
      from: o.fromName || me.name || '未知',
      fromUserId: me.id || '',
      target: '微信好友',
      targetName: '',          // 好友点开前未知，落地页打开后回填
      userId: '',              // 同上
      projectId: o.projectId || '',
      projectName: o.projectName || '',
      status: 'invited',
      via: 'share',
      shareToken: shareToken(),
      openedBy: '',
      openedAt: '',
      createdAt: new Date().toISOString().slice(0, 10)
    };
    add('invites', iv);
    return iv;
  }
  // 按 token 找分享邀请（落地页入口）
  function findInviteByToken(token) {
    if (!token) return null;
    var list = all('invites');
    for (var i = 0; i < list.length; i++) {
      if (list[i].shareToken && list[i].shareToken === token) return list[i];
    }
    return null;
  }
  // 好友打开落地页后回填身份：绑定 userId / targetName，记录打开时间
  function bindShareInvite(inviteId, user) {
    var iv = find('invites', inviteId);
    if (!iv || !user) return iv;
    var patch = { openedBy: user.id, openedAt: new Date().toISOString().slice(0, 16).replace('T', ' ') };
    if (!iv.userId) {
      patch.userId = user.id;
      patch.targetName = user.name;
      patch.target = '微信好友';
    }
    update('invites', inviteId, patch);
    return find('invites', inviteId);
  }
  // 分享邀请在发起方视角的展示文案（接收人未绑定时与已绑定时不同）
  function shareInviteLabel(iv) {
    if (!iv) return '';
    if (iv.openedBy) return iv.targetName || '微信好友';
    return '等待对方打开';
  }

  /* ---------- 二维码邀请（一码多扫，一人一邀请） ----------
     二维码本身是「入口实例」，不是一条只属于某个人的邀请：海报可被转发、群内多人可扫。
     生成时只落 qrCodes（含短 token，适配微信 scene ≤32 可见字符）；扫码落地后按当前
     登录用户在 invites 中幂等建一条 via='qr' 的邀请，状态机与分享/小程序内邀请完全一致。 */
  function createQrCode(opts) {
    var o = opts || {};
    var me = o.fromUser || {};
    var qr = {
      id: uid('qr'),
      qrToken: shareToken(),
      from: o.fromName || me.name || '未知',
      fromUserId: me.id || '',
      projectId: o.projectId || '',
      projectName: o.projectName || '',
      scanCount: 0,
      createdAt: new Date().toISOString().slice(0, 10)
    };
    add('qrCodes', qr);
    return qr;
  }
  function findQrByToken(token) {
    if (!token) return null;
    var list = all('qrCodes');
    for (var i = 0; i < list.length; i++) { if (list[i].qrToken === token) return list[i]; }
    return null;
  }
  // 同一人重复扫同一码返回原邀请；不同人扫码各建一条，保证转发场景可用
  function findOrCreateQrInvite(qrToken, user) {
    var qr = findQrByToken(qrToken);
    if (!qr || !user || !user.id) return null;
    var list = all('invites');
    for (var i = 0; i < list.length; i++) {
      if (list[i].qrToken === qrToken && inviteUserId(list[i]) === user.id) return list[i];
    }
    var now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    var iv = {
      id: uid('iv'),
      from: qr.from,
      fromUserId: qr.fromUserId || '',
      target: '扫码用户',
      targetName: user.name,
      userId: user.id,
      projectId: qr.projectId,
      projectName: qr.projectName,
      status: 'invited',
      via: 'qr',
      qrCodeId: qr.id,
      qrToken: qrToken,
      openedBy: user.id,
      openedAt: now,
      createdAt: now.slice(0, 10)
    };
    add('invites', iv);
    update('qrCodes', qr.id, { scanCount: (qr.scanCount || 0) + 1 });
    return iv;
  }

  /* ---------- 两层角色判定 ----------
     管理员 isAdmin：小程序层级，维护平台基本功能与人员信息（写成员备注）
     项目创建人 ownerId：项目层级，每个项目可不同，拥有该项目最高权限
  */
  function isPlatformAdmin(user) { return !!(user && user.isAdmin); }
  function isProjectOwner(project, user) {
    return !!(project && user && project.ownerId === user.id);
  }
  /* ---------- 项目可见性 ----------
     项目内容（详情 / 动态 / 成员 / 邀请记录与审批）仅对「与该项目有关系的人」可见：
       ① 已加入该项目的成员；
       ② 项目创建人；
       ③ 被授予「用户加入项目审批」权限的成员（含平台管理员在项目上的授权）。
     未加入项目的人（待审核申请者、被邀请人、扫码访客等）不具备查看权限——
     需求口径：未加入项目无法查看项目内部页面。
     注意：同意加入（status=accepted）只代表「已提交申请」，此时尚未写入 memberIds，
     因此申请人同样不可查看项目，须待审批通过后才可查看。
  */
  function isAdminFallback(project, user) {
    return !!(project && user && isPlatformAdmin(user) &&
      (project.memberIds || []).indexOf(user.id) === -1 &&
      !isProjectOwner(project, user) && !hasApprovePerm(project, user.id));
  }
  var lastAdminAccessKey = '';
  function logAdminProjectAccess(project, user) {
    if (!isAdminFallback(project, user)) return false;
    var key = user.id + ':' + project.id;
    if (lastAdminAccessKey === key) return false;
    lastAdminAccessKey = key;
    var logs = read(K.projectAccessLogs, []);
    logs.unshift({
      id: uid('pal'), viewerId: user.id, viewerName: user.name || '',
      projectId: project.id, projectName: project.name || '',
      action: '管理员查看非本人项目', at: new Date().toISOString().slice(0, 16).replace('T', ' ')
    });
    write(K.projectAccessLogs, logs.slice(0, 500));
    return true;
  }
  /* 两版项目详情共用同一数据范围；排版差异由各自页面负责。
     普通成员缺省为 part，仅返回其执行 / 确认 / 评价分工涉及的工序。 */
  function visibleProjectTasks(project, user, options) {
    if (!project || !user) return [];
    var tasks = byOrder(all('tasks').filter(function (t) { return t.projectId === project.id; }));
    var opts = options || {}, uid = user.id;
    if (isProjectOwner(project, user) || isAdminFallback(project, user)) return tasks;
    if (opts.demoOwner && !project.ownerClosed) return tasks;
    if (opts.demoPart) {
      var ids = project.memberIds || [];
      for (var i = 0; i < ids.length; i++) {
        if (ids[i] !== project.ownerId && (!project.perm || !project.perm[ids[i]] || project.perm[ids[i]] === 'part')) {
          uid = ids[i]; break;
        }
      }
    }
    var isMember = (project.memberIds || []).indexOf(uid) !== -1;
    var scope = (project.perm && project.perm[uid]) || (isMember ? 'part' : 'all');
    if (scope === 'all') return tasks;
    return tasks.map(function (t) {
      return Object.assign({}, t, {
        items: (t.items || []).map(function (it) {
          return Object.assign({}, it, {
            processes: (it.processes || []).filter(function (pr) {
              return procExecutorId(pr) === uid || procConfirmerIds(pr).indexOf(uid) !== -1 || evaluatorIdOf(it) === uid;
            })
          });
        }).filter(function (it) { return (it.processes || []).length; })
      });
    }).filter(function (t) { return (t.items || []).length; });
  }
  /* 工序查看权限：创建人 / 平台管理员 / 全部流程范围可见全部；仅参与范围只看本人执行、确认、验收的工序 */
  function canViewProcess(task, itemId, procId, user) {
    if (!task || !user) return false;
    var project = find('projects', task.projectId);
    if (!project) return false;
    if (isProjectOwner(project, user) || isAdminFallback(project, user)) return true;
    var uid = user.id;
    var isMember = (project.memberIds || []).indexOf(uid) !== -1;
    var scope = (project.perm && project.perm[uid]) || (isMember ? 'part' : 'all');
    if (scope === 'all') return true;
    var item = findItem(task, itemId);
    var proc = item ? findProcess(task, procId) : null;
    if (!proc) return false;
    return procExecutorId(proc) === uid ||
      procConfirmerIds(proc).indexOf(uid) !== -1 ||
      evaluatorIdOf(item) === uid;
  }
  function canViewProject(project, user) {
    if (!project || !user) return false;
    if ((project.memberIds || []).indexOf(user.id) !== -1) return true;
    if (isProjectOwner(project, user)) return true;
    if (hasApprovePerm(project, user.id)) return true;
    // B01：平台管理员兜底可查看全部项目（含非本人项目）；项目内成员敏感信息仍按脱敏规则展示
    if (isPlatformAdmin(user)) return true;
    return false;
  }
  /* 该用户对某项目是否有「待审核」的加入申请（已同意但审批未通过） */
  function hasPendingJoin(projectId, userId) {
    if (!projectId || !userId) return false;
    return all('invites').some(function (iv) {
      return iv.projectId === projectId && iv.status === 'accepted' && inviteUserId(iv) === userId;
    });
  }
  /* 口径：未登录才是访客（停留 login.html）。凡注册进入小程序的人员——包括接受邀请落地页的
     周师傅、扫码加入的待审批用户——均为正式用户，与其他成员一样可创建项目、使用小程序主界面；
     能否查看某个项目内容只看项目成员关系（canViewProject），与身份来源无关。 */
  // 平台级人员信息维护：仅管理员
  function canMaintainMembers(user) { return isPlatformAdmin(user); }
  /* ---------- 备注维护能力 ----------
     非本人项目的管理员仅受控查看；本人参与项目的管理员与项目审批权成员可维护。
  */
  function canMaintainRemarks(project, user, demoOwner) {
    if (!project || project.ownerClosed || !project.ownerId || isAdminFallback(project, user)) return false;
    if (isPlatformAdmin(user)) return true;
    return canApproveJoin(project, user, demoOwner);
  }
  // 项目级最高权限（审批邀请/建任务/配置任务权限）：仅该项目创建人
  function canManageProject(project, user) {
    return !!(project && !project.ownerClosed && project.ownerId) && isProjectOwner(project, user);
  }
  /* ---------- 功能权限：维护施工流程 ----------
     项目创建人天然拥有；其他成员须拥有全部流程查看范围，再由创建人授予维护权限。
     demoOwner：原型演示的角色切换视角，与真实项目创建人等价，但不能突破管理员只读与项目冻结。
  */
  function hasFlowPerm(project, uid) { return !!(project && uid && project.flowPerm && project.flowPerm[uid]); }
  function canMaintainFlow(project, user, demoOwner) {
    if (!project || !user || project.ownerClosed || !project.ownerId || isAdminFallback(project, user)) return false;
    if (isProjectOwner(project, user) || demoOwner) return true;
    return (project.memberIds || []).indexOf(user.id) !== -1 &&
      !!(project.perm && project.perm[user.id] === 'all') && hasFlowPerm(project, user.id);
  }
  function setFlowPerm(project, uid, on) {
    if (!project || !uid) return;
    var fp = Object.assign({}, project.flowPerm || {});
    var perm = Object.assign({}, project.perm || {});
    if (on) fp[uid] = true; else delete fp[uid];
    var patch = { flowPerm: fp };
    if (on) { perm[uid] = 'all'; patch.perm = perm; }
    update('projects', project.id, patch);
  }
  /* ---------- 功能权限：用户加入项目审批 ----------
     项目创建人天然拥有；其他成员可由项目创建人在「成员权限设置」中单独授予（project.approvePerm[uid] = true）。
     demoOwner：原型演示的角色切换视角，与真实项目创建人等价。
  */
  function hasApprovePerm(project, uid) { return !!(project && uid && project.approvePerm && project.approvePerm[uid]); }
  function canApproveJoin(project, user, demoOwner) {
    if (!project || !user || project.ownerClosed || !project.ownerId || isAdminFallback(project, user)) return false;
    if (isProjectOwner(project, user) || demoOwner || hasApprovePerm(project, user.id)) return true;
    return false;
  }
  /* ---------- 实名信息完整查看（身份证号） ----------
     展示态默认脱敏；仅两类场景可展开完整号码：
     ① 查看本人信息（任何角色看自己均不脱敏）；
     ② 平台管理员在争议处理中核验（目标须已单独同意，展开写查看日志）。
     项目创建人、被授权审批人、仅查看成员均无完整号入口；项目成员列表与人员信息卡不展示手机号。 */
  function canViewFullRealName(project, user, demoOwner, targetUid) {
    if (!user) return false;
    if (targetUid && targetUid === user.id) return true;   // 查看自己：本人可见完整号
    var target = targetUid ? find('users', targetUid) : null;
    // 目标用户未填写完整号，或尚未单独同意展示：任何人只能看脱敏号
    if (!target || !String(target.idCard || '').trim() || !hasIdCardConsent(target)) return false;
    return isPlatformAdmin(user);                         // 仅平台管理员（争议处理）可展开
  }
  /* 完整身份证号查看日志：原型写入 localStorage；真实端必须落服务端审计表，
     记录查看人、被查看人、项目、动作、时间，不能只在前端隐藏按钮。 */
  function logIdCardView(project, viewer, target, action) {
    if (!viewer || !target || viewer.id === target.id) return;
    var logs = read(K.idViewLogs, []);
    logs.unshift({
      id: uid('ivl'),
      viewerId: viewer.id,
      viewerName: viewer.name || '',
      targetId: target.id,
      targetName: target.name || '',
      projectId: project ? project.id : '',
      projectName: project ? project.name : '',
      action: action || '查看完整身份证号',
      at: new Date().toISOString().slice(0, 16).replace('T', ' ')
    });
    write(K.idViewLogs, logs.slice(0, 500));
  }
  function idCardViewLogs() { return read(K.idViewLogs, []); }
  function setApprovePerm(project, uid, on) {
    if (!project || !uid) return;
    var ap = Object.assign({}, project.approvePerm || {});
    if (on) ap[uid] = true; else delete ap[uid];
    update('projects', project.id, { approvePerm: ap });
    // S8 权限孤儿保护：撤销授权且存在待审批申请时，定向提醒创建人及时处理（无申请不打扰）
    if (!on) notifyOrphanApprovals(project, uid, '撤销「用户加入项目审批」权限');
  }
  /* S8：审批权限变更后，若项目仍有「对方已同意待审批」申请，定向提醒创建人（申请不丢失） */
  function notifyOrphanApprovals(project, uid, action) {
    if (!project) return;
    var pend = all('invites').filter(function (iv) { return iv.projectId === project.id && iv.status === 'accepted'; });
    if (!pend.length) return;
    var u = uid ? find('users', uid) : null;
    addMessage('audit', '审批权限变更提醒',
      '项目「' + project.name + '」中 ' + (u ? u.name : '成员') + ' 的' + (action || '审批权限') + '已生效' +
      '，当前有 ' + pend.length + ' 条待审批申请等待处理',
      { projectId: project.id, toUserId: project.ownerId, permChanged: true });
  }
  /* ---------- 项目成员移除（仅项目创建人；创建人本人不可移除）----------
     统一收口：memberIds + 三类权限 + 该人名下待审批邀请；历史快照（工序执行/确认、
     evals、消息正文）一律不动，保证可追溯。 */
  function removeProjectMember(projectId, uid) {
    var p = find('projects', projectId);
    if (!p || !uid) return false;
    if (p.ownerId === uid) return false;                       // 创建人不可移除
    var ids = (p.memberIds || []).slice();
    if (ids.indexOf(uid) === -1) return false;                 // 不在项目内，重复移除无效
    // 数据层兜底：未完工工序与待评价事项必须先改派，不能仅靠页面流程约束
    if (memberAssignments(projectId, uid).length) return false;
    ids = ids.filter(function (x) { return x !== uid; });
    var perm = Object.assign({}, p.perm || {});
    var flow = Object.assign({}, p.flowPerm || {});
    var ap = Object.assign({}, p.approvePerm || {});
    var hadApprove = !!ap[uid];
    delete perm[uid]; delete flow[uid]; delete ap[uid];
    // S8：移除前先统计待审批申请（失效后再查就查不到了）
    var pendBefore = hadApprove ? all('invites').filter(function (iv) { return iv.projectId === projectId && iv.status === 'accepted'; }) : [];
    update('projects', projectId, { memberIds: ids, perm: perm, flowPerm: flow, approvePerm: ap });
    // 该人名下邀请：待确认/已同意待审批 → 失效；已通过等历史不动
    var ivs = all('invites');
    var touched = false;
    ivs.forEach(function (iv) {
      if (iv.projectId === projectId && (iv.userId || userIdByName(iv.targetName)) === uid &&
          (iv.status === 'invited' || iv.status === 'accepted')) {
        iv.status = 'withdrawn'; touched = true;
      }
    });
    if (touched) save('invites', ivs);
    // S8：被移除成员原本拥有审批权且移除前有待审批申请时，定向提醒创建人
    if (hadApprove && pendBefore.length) {
      var rm = find('users', uid);
      addMessage('audit', '审批权限变更提醒',
        '项目「' + p.name + '」成员移除已生效：' + (rm ? rm.name : '成员') + ' 的审批权限随之收回，移除前有 ' +
        pendBefore.length + ' 条待审批申请，其中其名下申请已作废，其余申请请及时处理',
        { projectId: projectId, toUserId: p.ownerId, permChanged: true });
    }
    return true;
  }
  // 待接手事项：未完工工序中的执行 / 确认分工，以及尚未评价施工项的评价人分工。
  // 已完成工序与已评价内容属于历史记录，不改派、不改写。
  function memberAssignments(projectId, uid) {
    var rows = [], evals = all('evals');
    all('tasks').forEach(function (t) {
      if (t.projectId !== projectId) return;
      (t.items || []).forEach(function (it) {
        (it.processes || []).forEach(function (pr) {
          if (pr.status === 'done') return;
          var roles = [];
          if (procExecutorId(pr) === uid) roles.push('执行人');
          if (procConfirmerIds(pr).indexOf(uid) !== -1) roles.push('确认人');
          if (roles.length) rows.push({ kind: 'process', taskId: t.id, itemId: it.id, procId: pr.id,
            name: pr.name, path: t.name + ' / ' + it.name + ' / ' + pr.name, roles: roles });
        });
        if (evaluatorIdOf(it) === uid && !evals.some(function (ev) { return ev.itemId === it.id; })) {
          rows.push({ kind: 'item', taskId: t.id, itemId: it.id, name: it.name,
            path: t.name + ' / ' + it.name, roles: ['评价人'] });
        }
      });
    });
    return rows;
  }
  /* 精简改派：一次选择接手人，批量接管上述待办；原确认记录继续留痕，
     新确认人仍需本人确认后才计入当前确认人名单的完成数。 */
  function reassignMemberWork(projectId, fromUid, toUid) {
    var p = find('projects', projectId), from = find('users', fromUid), to = find('users', toUid);
    var ids = (p && p.memberIds) || [];
    if (!p || !fromUid || !to || fromUid === toUid || ids.indexOf(toUid) === -1) {
      return { ok: false, processes: 0, items: 0 };
    }
    // 创建人注销 / 管理员接管时，原成员可能已退出或注销；分工改派仍须可按原 ID 完成
    if (!from) from = { id: fromUid, name: CLOSED_NAME };
    var tasks = all('tasks'), evals = all('evals'), procCount = 0, itemCount = 0;
    tasks.forEach(function (t) {
      if (t.projectId !== projectId) return;
      (t.items || []).forEach(function (it) {
        (it.processes || []).forEach(function (pr) {
          if (pr.status === 'done') return;
          var touched = false;
          if (procExecutorId(pr) === fromUid) {
            pr.executorId = toUid; pr.executor = to.name; touched = true;
          }
          var cfIds = procConfirmerIds(pr);
          if (cfIds.indexOf(fromUid) !== -1) {
            var oldNames = procConfirmers(pr), nextIds = [], nextNames = [];
            cfIds.forEach(function (id, idx) {
              var nextId = id === fromUid ? toUid : id;
              if (nextIds.indexOf(nextId) !== -1) return;
              var ru = find('users', nextId);
              nextIds.push(nextId);
              nextNames.push(nextId === toUid ? to.name : (ru ? ru.name : (oldNames[idx] || '')));
            });
            pr.confirmerIds = nextIds; pr.confirmers = nextNames; touched = true;
          }
          if (touched) procCount++;
        });
        if (evaluatorIdOf(it) === fromUid && !evals.some(function (ev) { return ev.itemId === it.id; })) {
          it.evaluatorId = toUid; it.evaluator = to.name; itemCount++;
        }
      });
    });
    save('tasks', tasks);
    var total = procCount + itemCount;
    addMessage('audit', '成员工作改派留痕',
      '项目「' + p.name + '」成员 ' + from.name + ' 的 ' + total + ' 项待接手工作已改派给 ' + to.name +
      '（未完成工序 ' + procCount + ' 项、待评价施工项 ' + itemCount + ' 项）；历史执行与确认记录保留',
      { projectId: projectId, toUserId: p.ownerId, memberReassign: true, fromUserId: fromUid, assigneeId: toUid });
    if (p.ownerId !== toUid) {
      addMessage('verify', '接手工作提醒',
        '项目「' + p.name + '」中 ' + from.name + ' 的 ' + total + ' 项待接手工作已改派给你，请及时处理',
        { projectId: projectId, toUserId: toUid, memberReassign: true });
    }
    return { ok: true, processes: procCount, items: itemCount, total: total };
  }
  /* ---------- 注销账号：数据处置收口 ----------
     规则：
       ⓪ 平台仅剩一个管理员时禁止注销（不做管理员自动顺位），返回 reason = last-admin；
       ① 非创建人 → 待办先改派创建人（冻结项目则改派可行继任者），完成后退出项目并回收权限；
       ② 创建人 → 先确定继任者，再将未完成分工改派新主并移交最高权限；
          项目无其他成员时记录 closedOwnerId、清空 ownerId 并冻结，等待管理员接管；
       ③ 姓名快照脱敏：消息 / 动态 / 评价 / 邀请 / 任务内执行人·确认人·确认记录中的本人姓名
          统一替换为「已注销用户」，记录结构与时间线保留；
       ④ 用户记录匿名化：保留 id（历史引用不失效），删除实名资料，供本人再次登录时重新注册。 */
  var CLOSED_NAME = '已注销用户';
  function scrubName(s, name) {
    var t = String(s == null ? '' : s);
    return (!name || t.indexOf(name) === -1) ? t : t.split(name).join(CLOSED_NAME);
  }
  // 深扫对象内全部字符串字段（覆盖姓名历史快照，含嵌套影像 / 确认记录）
  function scrubDeep(obj, name) {
    var changed = false;
    (function walk(o) {
      if (!o || typeof o !== 'object') return;
      Object.keys(o).forEach(function (k) {
        var v = o[k];
        if (typeof v === 'string') {
          var nv = scrubName(v, name);
          if (nv !== v) { o[k] = nv; changed = true; }
        } else if (v && typeof v === 'object') walk(v);
      });
    })(obj);
    return changed;
  }
  function canAdminTakeover(project, user) {
    if (!project || !isPlatformAdmin(user) || isProjectOwner(project, user)) return false;
    var owner = project.ownerId ? find('users', project.ownerId) : null;
    return !!(project.ownerClosed || !project.ownerId || (owner && owner.closed));
  }
  /* 主动移交 / 管理员接管：
     普通移交由真实创建人操作并保留旧主为普通成员；冻结项目可由管理员凭原因接管，
     管理员可将自己加入项目并接任。两种路径都会把旧主未完成待办改派给新主。 */
  function transferOwner(projectId, newOwnerId, operatorId, reason) {
    var p = find('projects', projectId);
    if (!p) return { ok: false, reason: 'not-found' };
    var operator = operatorId ? find('users', operatorId) : null;
    var adminTakeover = canAdminTakeover(p, operator);
    if (adminTakeover) {
      if (!String(reason || '').trim()) return { ok: false, reason: 'reason-required' };
    } else {
      if (!p.ownerId || p.ownerClosed) return { ok: false, reason: 'frozen' };
      if (!operatorId || operatorId !== p.ownerId) return { ok: false, reason: 'forbidden' };
    }
    if (!newOwnerId || newOwnerId === p.ownerId) return { ok: false, reason: 'same-owner' };
    var ids = (p.memberIds || []).slice();
    var adminSelf = adminTakeover && newOwnerId === operatorId;
    if (ids.indexOf(newOwnerId) === -1 && !adminSelf) return { ok: false, reason: 'not-member' };
    var oldOwnerId = p.ownerId || p.closedOwnerId || '';
    var oldUser = oldOwnerId ? find('users', oldOwnerId) : null;
    var newUser = find('users', newOwnerId);
    if (!newUser || newUser.closed) return { ok: false, reason: 'not-member' };
    if (ids.indexOf(newOwnerId) === -1) ids.push(newOwnerId);
    if (oldOwnerId && oldOwnerId !== newOwnerId && !adminTakeover && ids.indexOf(oldOwnerId) === -1) ids.push(oldOwnerId);
    var perm = Object.assign({}, p.perm || {});
    var flow = Object.assign({}, p.flowPerm || {});
    var ap = Object.assign({}, p.approvePerm || {});
    if (oldOwnerId) { delete perm[oldOwnerId]; delete flow[oldOwnerId]; delete ap[oldOwnerId]; }
    perm[newOwnerId] = 'all';
    delete flow[newOwnerId]; delete ap[newOwnerId];
    update('projects', projectId, { ownerId: newOwnerId, ownerClosed: false, closedOwnerId: '',
      memberIds: ids, perm: perm, flowPerm: flow, approvePerm: ap });
    var moved = 0;
    if (oldOwnerId && oldOwnerId !== newOwnerId && memberAssignments(projectId, oldOwnerId).length) {
      var rr = reassignMemberWork(projectId, oldOwnerId, newOwnerId);
      if (!rr.ok) return { ok: false, reason: 'reassign-failed' };
      moved = rr.total;
    }
    var text = adminTakeover
      ? '平台管理员 ' + operator.name + ' 凭原因「' + String(reason).trim() + '」接管项目「' + p.name +
        '」，新创建人为 ' + newUser.name + '，原创建人 ' + moved + ' 项待办已同步改派'
      : '项目「' + p.name + '」创建人已由 ' + (oldUser ? oldUser.name : '原创建人') +
        ' 移交为 ' + newUser.name + '，原创建人 ' + moved + ' 项待办已同步改派，无需接收确认';
    ids.forEach(function (uid, idx) {
      if (ids.indexOf(uid) !== idx) return;
      addMessage('audit', adminTakeover ? '管理员接管项目留痕' : '项目创建人移交留痕', text,
        { projectId: projectId, toUserId: uid, ownerTransfer: true, adminTakeover: adminTakeover,
          reason: adminTakeover ? String(reason).trim() : '', operatorId: operatorId || '',
          oldOwnerId: oldOwnerId, newOwnerId: newOwnerId });
    });
    return { ok: true, oldOwnerId: oldOwnerId, newOwnerId: newOwnerId, adminTakeover: adminTakeover, reassigned: moved };
  }
  // 创建人继任者：权限分优先，同分按成员顺序
  function ownerSuccessor(project, excludeUid) {
    var ids = (project.memberIds || []).filter(function (x) { return x && x !== excludeUid; });
    if (!ids.length) return '';
    var perm = project.perm || {}, ap = project.approvePerm || {}, fp = project.flowPerm || {};
    function score(u) {
      var s = perm[u] === 'all' ? 100 : (perm[u] === 'part' ? 10 : 0);
      if (ap[u]) s += 5;
      if (fp[u]) s += 5;
      return s;
    }
    var best = ids[0], top = score(ids[0]);
    for (var i = 1; i < ids.length; i++) {
      var sc = score(ids[i]);
      if (sc > top) { best = ids[i]; top = sc; }
    }
    return best;
  }
  function adminCount() {
    return all('users').filter(function (x) { return x && x.isAdmin && !x.closed; }).length;
  }
  function closeAccount(uid) {
    var u = find('users', uid);
    if (!u) return { ok: false, reason: 'not-found', left: 0, transferred: 0, orphan: 0 };
    // 管理员顺位不做自动移交：平台上仅剩一个管理员时禁止注销，由运营侧先授予他人管理员身份
    if (isPlatformAdmin(u) && adminCount() <= 1) {
      return { ok: false, reason: 'last-admin', left: 0, transferred: 0, orphan: 0 };
    }
    var name = u.name || '';
    var res = { ok: true, left: 0, transferred: 0, orphan: 0, reassigned: 0 };
    var projects = all('projects');
    // 前置检查：普通成员所在冻结项目若无人可接手，先由管理员接管，避免注销做到一半才失败
    for (var pi = 0; pi < projects.length; pi++) {
      var cp = projects[pi], cids = cp.memberIds || [];
      if (cp.ownerId !== uid && cids.indexOf(uid) !== -1 && memberAssignments(cp.id, uid).length) {
        var ownerCanTake = cp.ownerId && cp.ownerId !== uid && cids.indexOf(cp.ownerId) !== -1;
        if (!ownerCanTake && !ownerSuccessor(cp, uid)) {
          return { ok: false, reason: 'no-assignee', left: 0, transferred: 0, orphan: 0, reassigned: 0 };
        }
      }
    }
    // ① ② 项目：普通成员待办先改派创建人；创建人先确定继任者，再改派并移交
    projects.forEach(function (p) {
      var ids = (p.memberIds || []).slice();
      if (p.ownerId === uid) {
        var next = ownerSuccessor(p, uid);
        var perm = Object.assign({}, p.perm || {});
        var flow = Object.assign({}, p.flowPerm || {});
        var ap = Object.assign({}, p.approvePerm || {});
        delete perm[uid]; delete flow[uid]; delete ap[uid];
        if (next) {
          var ownerMove = reassignMemberWork(p.id, uid, next);
          if (!ownerMove.ok) { res.ok = false; res.reason = 'reassign-failed'; return; }
          res.reassigned += ownerMove.total;
          perm[next] = 'all';
          delete flow[next]; delete ap[next];
        }
        update('projects', p.id, {
          ownerId: next || '', ownerClosed: !next, closedOwnerId: next ? '' : uid,
          memberIds: ids.filter(function (x) { return x !== uid; }),
          perm: perm, flowPerm: flow, approvePerm: ap
        });
        if (next) {
          res.transferred++;
          addMessage('audit', '创建人变更提醒',
            '项目「' + p.name + '」的创建人已注销，其 ' + ownerMove.total + ' 项待办与创建人权限已移交给继任创建人',
            { projectId: p.id, toUserId: next, ownerTransfer: true });
        } else {
          res.orphan++;
          addMessage('audit', '项目冻结待接管',
            '项目「' + p.name + '」的创建人已注销且无继任成员，项目已冻结；历史分工保留，待平台管理员凭原因接管',
            { projectId: p.id, ownerClosed: true });
        }
      } else if (ids.indexOf(uid) !== -1) {
        var target = p.ownerId && p.ownerId !== uid && ids.indexOf(p.ownerId) !== -1
          ? p.ownerId : ownerSuccessor(p, uid);
        var pending = memberAssignments(p.id, uid).length;
        if (pending && target) {
          var memberMove = reassignMemberWork(p.id, uid, target);
          if (!memberMove.ok) { res.ok = false; res.reason = 'reassign-failed'; return; }
          res.reassigned += memberMove.total;
        }
        if (removeProjectMember(p.id, uid)) res.left++;
        else { res.ok = false; res.reason = 'pending-work'; }
      }
    });
    if (!res.ok) return res;
    // ③ 姓名快照脱敏
    ['messages', 'activities', 'evals', 'tasks', 'invites'].forEach(function (name0) {
      var list = all(name0), changed = false;
      list.forEach(function (x) { if (scrubDeep(x, name)) changed = true; });
      if (name0 === 'invites') {
        list.forEach(function (iv) {
          if (inviteUserId(iv) === uid && (iv.status === 'invited' || iv.status === 'accepted')) {
            iv.status = 'withdrawn'; changed = true;
          }
        });
      }
      if (changed) save(name0, list);
    });
    // ④ 用户记录匿名化
    var users = all('users');
    for (var i = 0; i < users.length; i++) {
      if (users[i].id !== uid) continue;
      users[i].name = CLOSED_NAME;
      users[i].avatar = '注';
      users[i].phone = ''; users[i].phoneBak = '';
      users[i].idCard = ''; users[i].desc = ''; users[i].craft = '';
      users[i].wxBound = false; users[i].wxNick = '';
      users[i].isAdmin = false;
      users[i].closed = true;
      users[i].closedAt = new Date().toISOString().slice(0, 10);
      break;
    }
    save('users', users);
    return res;
  }

  // 角色标签（仅用于「我的」等说明性展示，项目内不展示角色标识）
  function roleLabels(user) {
    var a = [];
    if (isPlatformAdmin(user)) a.push('平台管理员');
    return a;
  }

  /* ---------- 项目动态：展示层辅助 ----------
     说明：人员姓名后的彩色角色标签已整体下线（无「工种」字段可取，标签无可靠来源）。
     项目内身份信息由「项目成员」Tab 的「项目创建人」标识承载；动态流只保留姓名 + 时间。
  */
  // 人员副标题：展示公开的「个人介绍」（用户本人自填），空则回落「成员」；
  // 超长按 12 字截断加省略号，避免撑破选择器 / 卡片单行布局。
  function userBrief(user) {
    if (!user) return '成员';
    var d = String(user.desc || '').trim();
    if (!d) return '成员';
    return d.length > 12 ? d.slice(0, 12) + '…' : d;
  }
  // 头像底色：按 id 稳定取色，保证同一人在各页颜色一致
  var AVATAR_COLORS = ['#1890FF', '#52C41A', '#722ED1', '#FA8C16', '#13C2C2', '#F5222D'];
  function avatarColor(user) {
    if (!user || !user.id) return AVATAR_COLORS[0];
    var h = 0, i;
    for (i = 0; i < user.id.length; i++) h = (h * 31 + user.id.charCodeAt(i)) >>> 0;
    return AVATAR_COLORS[h % AVATAR_COLORS.length];
  }
  // 排序：优先 order 字段（越小越靠前），无 order 的排最后
  function byOrder(list) {
    return (list || []).slice().sort(function (a, b) {
      var oa = (a.order == null ? 999 : a.order), ob = (b.order == null ? 999 : b.order);
      return oa - ob;
    });
  }

  /* ---------- 实名资料（姓名、手机号必填；身份证号选填；描述选填） ---------- */
  function isProfileComplete(u) {
    // 实名资料登记：姓名、手机号必填；头像与身份证号选填（头像未上传时以姓名首字展示）
    // 校验点在「创建项目 / 加入项目 / 执行确认 / 评价 / 邀请」等主要操作前，不在登录时强制
    return !!(u && String(u.name || '').trim() && String(u.phone || '').trim());
  }
  function missingProfileFields(u) {
    var m = [];
    if (!u || !String(u.name || '').trim()) m.push('姓名');
    if (!u || !String(u.phone || '').trim()) m.push('手机号');
    return m;
  }
  function maskPhone(v) {
    var s = String(v || '');
    return s.length >= 7 ? s.slice(0, 3) + '****' + s.slice(-4) : (s || '未填写');
  }
  function maskIdCard(v) {
    var s = String(v || '');
    // 仅保留前 3 位与后 4 位，中间统一 11 个星号；避免“脱敏后仍暴露大部分号码”
    return s.length >= 8 ? s.slice(0, 3) + '***********' + s.slice(-4) : (s || '未填写');
  }
  function hasIdCardConsent(u) {
    return !!(u && u.idCardConsent === true);
  }
  function saveProfile(patch) {
    var cur = null;
    try { cur = JSON.parse(w.localStorage.getItem('mix_current_user') || 'null'); } catch (e) {}
    if (!cur && w.Mix && w.Mix.currentUser) cur = w.Mix.currentUser();
    var id = cur && cur.id;
    var users = all('users');
    var hit = null, i;
    for (i = 0; i < users.length; i++) { if (users[i].id === id) { hit = users[i]; break; } }
    if (!hit && cur) { hit = cur; users.push(hit); }
    if (!hit) return null;
    Object.keys(patch || {}).forEach(function (k) { hit[k] = patch[k]; });
    save('users', users);
    w.localStorage.setItem('mix_current_user', JSON.stringify(hit));
    return hit;
  }

  /* ---------- 操作前资料校验（软引导可跳过，业务动作必填） ---------- */
  var pendingAction = null;
  function ensureGateSheet() {
    var frame = w.document.querySelector('.phone-frame') || w.document.body;
    var mask = w.document.getElementById('profileGateMask');
    if (mask) return mask;
    mask = w.document.createElement('div');
    mask.className = 'mask';
    mask.id = 'profileGateMask';
    mask.innerHTML = '<div class="sheet pg-sheet">' +
      '<div class="sheet-title">完善个人资料</div>' +
      '<div class="pg-tip" id="pgTip"></div>' +
      '<div class="field"><div class="field-label">姓名 <span class="req">*</span></div><input class="field-input" id="pgName" data-fr="realName" placeholder="请输入姓名（2–20 字）"></div>' +
      '<div class="field"><div class="field-label">手机号 <span class="req">*</span></div><input class="field-input" id="pgPhone" data-fr="phone" placeholder="11 位手机号"></div>' +
      '<div class="field"><div class="field-label">身份证号（选填）</div><input class="field-input" id="pgIdCard" data-fr="idCardOptional" placeholder="18 位身份证号（可暂不提供）" oninput="ProfileGate.syncIdConsent()"></div>' +
      '<div class="field-hint" style="font-size:11px;color:#667085;line-height:1.7;padding:2px 2px 0">用于平台持有方身份核对与争议处理；完整号仅你本人与平台管理员（争议处理）可见，其他成员仅见脱敏号。暂不提供可由管理员线下核验。</div>' +
      '<div id="pgIdConsentWrap" style="display:none;margin-top:10px">' +
        '<label style="display:flex;align-items:flex-start;gap:8px;font-size:12px;color:#344054;line-height:1.6;cursor:pointer">' +
          '<input type="checkbox" id="pgIdConsent" style="margin-top:3px">' +
          '<span>我已阅读并同意上述处理。该同意仅针对身份证号，不与登录协议捆绑。</span>' +
        '</label>' +
      '</div>' +
      '<div class="field"><div class="field-label">个人介绍（选填）</div><input class="field-input" id="pgDesc" data-fr="desc" placeholder="简单介绍自己（0–100 字）"></div>' +
      '<button class="btn btn-primary btn-block" onclick="ProfileGate.submit()">保存并继续</button>' +
      '<div class="sheet-close" onclick="ProfileGate.skipIdCard()">暂不提供身份证号，继续</div>' +
      '<div class="sheet-close" onclick="ProfileGate.close()">稍后再说</div>' +
      '</div>';
    frame.appendChild(mask);
    return mask;
  }
  /* gateRequire(actionName, onPass, opts)
     - 默认：资料已齐（姓名+手机号）直接放行，不重复弹出；
     - opts.force = true：跳过「已齐放行」，强制进入填写步骤（供邀请落地页「未加入小程序」的
       首次注册被邀请人使用——无论演示记录里是否已有资料，同意后一律先填写再继续），
       且表单按首次登记处理：不回填既有值，模拟未注册用户的空白填写。 */
  function gateRequire(actionName, onPass, opts) {
    var u = null;
    try { u = JSON.parse(w.localStorage.getItem('mix_current_user') || 'null'); } catch (e) {}
    if (!u && w.Mix && w.Mix.currentUser) u = w.Mix.currentUser();
    var force = !!(opts && opts.force);
    if (!force && isProfileComplete(u)) { onPass(); return; }
    var miss = missingProfileFields(u);
    if (force) miss = ['姓名', '手机号'];
    ensureGateSheet();
    w.document.getElementById('pgTip').textContent = '进行「' + actionName + '」前需完善资料：' + miss.join('、') + '。头像、身份证号可选，暂不提供身份证号可由管理员线下核验。';
    w.document.getElementById('pgName').value = force ? '' : (u && u.name || '');
    w.document.getElementById('pgPhone').value = force ? '' : (u && u.phone || '');
    w.document.getElementById('pgIdCard').value = force ? '' : (u && u.idCard || '');
    w.document.getElementById('pgDesc').value = force ? '' : (u && u.desc || '');
    w.document.getElementById('pgIdConsent').checked = force ? false : !!(u && u.idCardConsent);
    syncGateIdConsent();
    pendingAction = onPass;
    w.Mix.showSheet('profileGateMask');
  }
  function syncGateIdConsent() {
    var idEl = w.document.getElementById('pgIdCard');
    var wrap = w.document.getElementById('pgIdConsentWrap');
    if (!idEl || !wrap) return;
    wrap.style.display = String(idEl.value || '').trim() ? '' : 'none';
  }
  function gateClose() { pendingAction = null; w.Mix.hideSheet('profileGateMask'); }
  function gateSave(ignoreTypedId) {
    if (w.FormRules && !w.FormRules.validate(['pgName', 'pgPhone', 'pgDesc'])) return;
    var name = w.document.getElementById('pgName').value.trim();
    var phone = w.document.getElementById('pgPhone').value.trim();
    var typedId = w.document.getElementById('pgIdCard').value.trim();
    var idCard = ignoreTypedId ? '' : typedId;
    var desc = w.document.getElementById('pgDesc').value.trim();
    var consent = !!w.document.getElementById('pgIdConsent').checked;
    if (!name) { w.Mix.toast('请输入姓名'); return; }
    if (!phone) { w.Mix.toast('请输入手机号'); return; }
    if (!/^1\d{10}$/.test(phone)) { w.Mix.toast('请输入 11 位手机号'); return; }
    if (idCard && !/^\d{17}[\dXx]$/.test(idCard)) { w.Mix.toast('请输入 18 位身份证号'); return; }
    if (idCard && !consent) { w.Mix.toast('请勾选身份证号单独同意，或点击下方“暂不提供身份证号，继续”'); return; }
    var curUser = w.Mix && w.Mix.currentUser ? w.Mix.currentUser() : null;
    var patch = { name: name, phone: phone, desc: desc, avatar: (curUser && curUser.avatar) || name.slice(0, 1) };
    if (idCard) {
      patch.idCard = idCard;
      patch.idCardConsent = true;
      patch.idCardConsentAt = new Date().toISOString().slice(0, 16).replace('T', ' ');
      patch.idCardConsentVersion = 'v1';
    } else if (ignoreTypedId) {
      // 暂不提供：不清除历史上已保存的完整号，也不产生新的展示授权
      var cur = w.Mix && w.Mix.currentUser ? w.Mix.currentUser() : null;
      if (cur && cur.idCard) { patch.idCard = cur.idCard; patch.idCardConsent = !!cur.idCardConsent; }
    }
    saveProfile(patch);
    var cb = pendingAction; pendingAction = null;
    w.Mix.hideSheet('profileGateMask');
    if (typeof cb === 'function') cb();
  }
  function gateSubmit() { gateSave(false); }
  function gateSkipIdCard() { gateSave(true); }
  w.ProfileGate = { require: gateRequire, close: gateClose, submit: gateSubmit, skipIdCard: gateSkipIdCard, syncIdConsent: syncGateIdConsent };

  seed();

  /* ---------- 工序确认人（多选，最多 5 人；全部确认后才完成） ----------
     procConfirmers：兼容读取——优先 confirmers 数组，旧数据 confirmer 字符串自动转数组 */
  var CONFIRMERS_MAX = 5;
  function procConfirmers(pr) {
    if (!pr) return [];
    if (Array.isArray(pr.confirmers)) return pr.confirmers.filter(Boolean);
    return pr.confirmer ? [pr.confirmer] : [];
  }
  /* 需确认判定：确认环节由「确认人名单」动态决定——配置了确认人即需确认，
     未配置（含旧数据 noConfirm 标记，等价于无确认人）则执行完成即工序完成。
     创建人未提交确认前可随时增删改确认人，清空即转为无需确认。 */
  function procNeedConfirm(pr) {
    return !!(pr && procConfirmers(pr).length);
  }

  w.Store = {
    K: K, all: all, save: save, find: find, update: update, add: add, remove: remove, reset: reset,
    canStartProcess: canStartProcess, itemStatus: itemStatus, notifyItemDone: notifyItemDone, notifyItemEval: notifyItemEval, addMessage: addMessage, addDyn: addDyn, procDoneExtra: procDoneExtra, uid: uid,
    procConfirmers: procConfirmers, procNeedConfirm: procNeedConfirm, CONFIRMERS_MAX: CONFIRMERS_MAX,
    isSequential: isSequential, processBlockReason: processBlockReason,
    saveTask: saveTask, findItem: findItem, findProcess: findProcess, stdPreset: stdPreset,
    buildTaskFromTemplate: buildTaskFromTemplate, nextTaskOrder: nextTaskOrder,
    buildTasksFromTemplateSet: buildTasksFromTemplateSet,
    hasExecutedWork: hasExecutedWork, replaceTasksFromTemplate: replaceTasksFromTemplate,
    addTask: addTask, moveTask: moveTask, removeTask: removeTask,
    addItem: addItem, addProcess: addProcess,
    removeItem: removeItem, removeProcess: removeProcess,
    moveItem: moveItem, moveProcess: moveProcess,
    setSequential: setSequential, taskStat: taskStat,
    ensureRegistered: ensureRegistered, isAppInvite: isAppInvite,
    createShareInvite: createShareInvite, findInviteByToken: findInviteByToken,
    bindShareInvite: bindShareInvite, shareInviteLabel: shareInviteLabel,
    createQrCode: createQrCode, findQrByToken: findQrByToken, findOrCreateQrInvite: findOrCreateQrInvite,
    DEMO_VISITOR: DEMO_VISITOR, ensureDemoVisitor: ensureDemoVisitor,
    isProfileComplete: isProfileComplete, missingProfileFields: missingProfileFields,
    maskPhone: maskPhone, maskIdCard: maskIdCard, saveProfile: saveProfile,
    hasIdCardConsent: hasIdCardConsent, logIdCardView: logIdCardView, idCardViewLogs: idCardViewLogs,
    isPlatformAdmin: isPlatformAdmin, isProjectOwner: isProjectOwner, isAdminFallback: isAdminFallback,
    canViewProject: canViewProject, hasPendingJoin: hasPendingJoin,
    visibleProjectTasks: visibleProjectTasks,
    canViewProcess: canViewProcess, logAdminProjectAccess: logAdminProjectAccess,
    canMaintainMembers: canMaintainMembers, canMaintainRemarks: canMaintainRemarks, canManageProject: canManageProject, roleLabels: roleLabels,
    hasFlowPerm: hasFlowPerm, canMaintainFlow: canMaintainFlow, setFlowPerm: setFlowPerm,
    hasApprovePerm: hasApprovePerm, canApproveJoin: canApproveJoin, setApprovePerm: setApprovePerm,
    canViewFullRealName: canViewFullRealName,
    removeProjectMember: removeProjectMember,
    memberAssignments: memberAssignments, reassignMemberWork: reassignMemberWork,
    closeAccount: closeAccount, ownerSuccessor: ownerSuccessor, transferOwner: transferOwner, canAdminTakeover: canAdminTakeover, adminCount: adminCount,
    userIdByName: userIdByName, resolveUser: resolveUser,
    procExecutorId: procExecutorId, procConfirmerIds: procConfirmerIds, evaluatorIdOf: evaluatorIdOf,
    inviteUserId: inviteUserId, msgToUserId: msgToUserId, recByUserId: recByUserId,
    confirmVerdict: confirmVerdict, confirmPassIds: confirmPassIds, confirmAllPass: confirmAllPass,
    INVITE_STATUS: INVITE_STATUS, inviteStatusMeta: inviteStatusMeta,
    avatarColor: avatarColor, byOrder: byOrder, userBrief: userBrief
  };
})(window);
