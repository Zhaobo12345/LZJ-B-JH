/* ==========================================================================
   miniapp-mix/js/store.js — 演示数据层（localStorage 持久化）
   实体：users / projects / tasks(阶段：施工项-工序) / templates / invites / messages / evaluations
   层级口径（3 层）：阶段 → 施工项 → 工序；「阶段」即 tasks 实体顶层，其下直接是施工项，施工项下是工序
   ========================================================================== */
(function (w) {
  'use strict';

  var K = {
    users: 'mix_users',
    projects: 'mix_projects',
    tasks: 'mix_tasks',
    templates: 'mix_templates',
    invites: 'mix_invites',
    messages: 'mix_messages',
    activities: 'mix_activities',
    evals: 'mix_evals',
    seeded: 'mix_seeded',
    seedVersion: 'mix_seed_version',
    seedFp: 'mix_seed_fingerprint'
  };
  var SEED_VER = 'v12-p2-invite';   // v12：新增 iv-3（李四邀请赵六加入 p-2，待确认）支撑身份切换演示链路；v11：m-2 去掉确认记录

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
     P2-5 口径：order 由调用方传入（项目内顺延）；执行人默认「未指派」；确认人取项目创建人。
     返回 task 实体（未入库），调用方自行 Store.add('tasks', task)。 */
  function buildTaskFromTemplate(t, projectId, order) {
    if (!t) return null;
    var p = find('projects', projectId);
    var owner = p ? find('users', p.ownerId) : null;
    var ownerName = owner ? owner.name : '未指派';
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
              confirmers: [ownerName],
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
    // 先定义种子数据，再按「内容指纹」判断是否需要重建（见本函数末尾）。
    // 不用手动版本号的原因：分多次编辑数据源时，版本号可能先落盘而数据尚未更新，
    // 一旦 mix_seeded='1' 写入，旧数据会被永久焊死，Ctrl+F5 也无法恢复。
    // 两层角色：管理员=小程序层级（isAdmin，维护平台基本功能与人员信息）；项目创建人=项目层级（项目 ownerId，每个项目可不同）
    // 实名资料：phone/name/idCard 必填，desc 选填；默认管理员未填身份证号，用于演示软引导与操作前校验
    var users = [
      { id: 'u-admin', name: '陈庄', craft: '平台管理员', phone: '13800138000', idCard: '', desc: '', avatar: '陈', isAdmin: true },
      { id: 'u-wang',  name: '王强', craft: '水电工',     phone: '13912345678', idCard: '610101199003071234', desc: '从事水电施工 10 年', avatar: '王', isAdmin: false },
      { id: 'u-li',    name: '李四', craft: '瓦工',       phone: '13756781234', idCard: '610101199204153321', desc: '瓦工 / 贴砖', avatar: '李', isAdmin: false },
      { id: 'u-zhao',  name: '赵六', craft: '油漆工',     phone: '13690123456', idCard: '', desc: '', avatar: '赵', isAdmin: false }
    ];
    var projects = [
      { id: 'p-1', name: '西安全屋整装', address: '西安市雁塔区***号***室', ownerId: 'u-wang', status: 'ongoing',
        memberIds: ['u-admin','u-wang','u-li','u-zhao'], perm: { 'u-admin':'all','u-wang':'all','u-li':'part','u-zhao':'part' },
        // 功能权限演示：王强授予陈庄「用户加入项目审批」权限，可在消息 / 项目邀请页审批加入申请
        approvePerm: { 'u-admin': true }, createdAt: '2026-11-20' },
      { id: 'p-2', name: '高新简美软装', address: '西安市高新区***路***号', ownerId: 'u-li',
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
        });
      });
    });

    var invites = [
      // 加入小程序：登录即注册，无需任何人审批，记录为 joined
      { id: 'iv-0', userId: 'u-zhao', target: '小程序', targetName: '赵六', projectId: '', projectName: '', status: 'joined', from: '登录注册', createdAt: '2026-12-02' },
      // 加入项目：对方同意后，需该项目创建人审批
      { id: 'iv-1', userId: 'u-zhao', target: '小程序内用户', targetName: '赵六', projectId: 'p-1', projectName: '西安全屋整装', status: 'accepted', from: '王强', createdAt: '2026-12-01' },
      // 待被邀请人确认：用于演示「收到邀请 → 加入项目」时校验实名资料
      { id: 'iv-2', userId: 'u-admin', target: '小程序内用户', targetName: '陈庄', projectId: 'p-2', projectName: '高新简美软装', status: 'invited', from: '李四', createdAt: '2026-12-02' },
      // 身份切换演示链路（第 2/3 步）：赵六（被邀请人）名下的待确认邀请，同意后转 accepted 等待审批
      { id: 'iv-3', userId: 'u-zhao', target: '小程序内用户', targetName: '赵六', projectId: 'p-2', projectName: '高新简美软装', status: 'invited', from: '李四', createdAt: '2026-12-02' }
    ];
    // 工序记录示例缩略图（纯色占位，避免外链；与 process-detail 提交后的真实缩略图同结构）
    var THUMB_BLUE = 'data:image/svg+xml;utf8,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2780%27 height=%2780%27%3E%3Crect width=%2780%27 height=%2780%27 fill=%27%236fa8ff%27/%3E%3C/svg%3E';
    var THUMB_TEAL = 'data:image/svg+xml;utf8,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2780%27 height=%2780%27%3E%3Crect width=%2780%27 height=%2780%27 fill=%27%2382d4c8%27/%3E%3C/svg%3E';
    var messages = [
      // 两类示例：m-1 审批结果（全员可见）；m-2 施工确认。项目邀请以 invites 为唯一数据源，不再生成重复通知。
      // S2：审批结果定向给被邀请人（toUser/toUserId 双写），无关用户不可见；from 姓名快照保留在 text
      { id: 'm-1', type: 'audit', title: '加入审批结果', text: '你申请加入项目「西安全屋整装」的申请已审批通过，正式加入项目', read: false, time: '2026-12-01 10:20', projectId: 'p-1', result: true, toUser: '赵六', toUserId: 'u-zhao' },
      { id: 'm-2', type: 'verify', title: '施工验证提醒', text: '工序「穿线」执行完成', read: false, time: '2026-12-02 09:15',
        procDone: true, projectId: 'p-1', taskId: 'task-1', taskName: '水电施工阶段',
        itemId: 'it-1', itemName: '强弱电', procId: 'pr-6', procName: '穿线',
        // 当前工序的执行影像与描述快照（动态为历史记录，不随工序后续编辑变化）
        // P2-6 种子自洽：pr-6 为 noConfirm 工序（执行完成即完成），不应携带确认记录
        execRec: {
          by: '陈庄', time: '2026-12-02 09:10',
          desc: '穿线完成：线管内导线无接头，强弱电分槽间距符合工艺要求，线头已做绝缘保护，现场影像已留档。',
          media: [
            { type: 'image', src: THUMB_BLUE, name: '穿线施工.jpg' },
            { type: 'video', name: '穿线过程.mp4' },
            { type: 'image', src: THUMB_TEAL, name: '线盒整理.jpg' }
          ]
        },
        // 施工项工序清单快照（动态为历史记录，状态不随后续进度变化）
        itemProcs: [
          { id: 'pr-1', name: '交底', status: 'done', statusText: '已完成' },
          { id: 'pr-2', name: '材料验收', status: 'done', statusText: '已完成' },
          { id: 'pr-3', name: '放线', status: 'done', statusText: '已完成' },
          { id: 'pr-4', name: '开槽', status: 'done', statusText: '已完成' },
          { id: 'pr-5', name: '布线', status: 'done', statusText: '已完成' },
          { id: 'pr-6', name: '穿线', status: 'done', statusText: '已完成' },
          { id: 'pr-7', name: '出水口位置调整', status: 'todo', statusText: '待执行' },
          { id: 'pr-8', name: '验收', status: 'todo', statusText: '待执行' }
        ] }
    ];
    // 消息侧 ID 回填：toUser → toUserId；confirmRecs[].by → byId（展示姓名保留）
    messages.forEach(function (m) {
      if (m.toUser) m.toUserId = sidByName(m.toUser);
      (m.confirmRecs || []).forEach(function (r) { if (r.by) r.byId = sidByName(r.by); });
    });

    // 项目动态（对齐 service-miniapp 项目详情页「今日动态」的数据结构）
    // media：图片/视频缩略图占位，video=true 显示播放三角
    // dateLabel 统一由展示层按 time 推导（今天/昨天/MM-DD），此处不硬编码
    var activities = [
      { id: 'ac-1', projectId: 'p-1', userId: 'u-wang', time: '2026-12-02 10:30',
        text: '确认了 强弱电 开槽验收，进入下一阶段', highlight: '强弱电', source: '水电施工阶段',
        media: [{ color: '#cdd5dc', video: true }, { color: '#d7dde2' }, { color: '#c9d0d6' }] },
      { id: 'ac-2', projectId: 'p-1', userId: 'u-li', time: '2026-12-02 09:40',
        text: '完成了 吊顶与基层 的现场测量确认', highlight: '吊顶与基层', source: '木工施工阶段',
        media: [{ color: '#d7dde2' }, { color: '#c9d0d6' }] },
      { id: 'ac-3', projectId: 'p-1', userId: 'u-admin', time: '2026-12-01 18:20',
        text: '提交了 防水防渗 闭水试验记录', highlight: '防水防渗', source: '瓦工施工阶段',
        media: [] },
      { id: 'ac-4', projectId: 'p-1', userId: 'u-zhao', time: '2026-12-01 15:10',
        text: '更新了 墙面基层 施工计划', highlight: '墙面基层', source: '油工施工阶段',
        media: [{ color: '#cdd5dc' }, { color: '#d7dde2' }] },
      { id: 'ac-5', projectId: 'p-1', userId: 'u-wang', time: '2026-11-30 11:00',
        text: '上传了 给水 水路打压测试记录', highlight: '给水', source: '水电施工阶段',
        media: [{ color: '#c9d0d6' }] }
    ];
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
      projects: data.projects.map(function (p) {
        var q = Object.assign({}, p); delete q.status; return q;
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
    write(K.templates, templates); write(K.invites, invites); write(K.messages, messages);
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
  function all(name) {
    var list = read(K[name], []);
    // 兼容旧 localStorage：项目无 status 时按「进行中」兜底，不改写其他实体
    if (name === 'projects') list.forEach(function (p) { if (!p.status) p.status = 'ongoing'; });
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
    seed();
  }
  /* ---------- 业务规则 ---------- */
  // 工序状态：todo 待执行 → doing 执行中 → confirming 待确认 → done 已完成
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
  /* ---------- S5 施工项完成事件：末道工序完成即触发，同一施工项只发一次 ----------
     与工序级「施工验证提醒」区分：这是施工项级提醒（itemDone 标记），按 taskId+itemId 去重，
     重复确认 / 重复进入不重发。携带三级定位供消息卡片跳转阶段详情。 */
  function notifyItemDone(task, item) {
    if (!task || !item || !item.processes) return;
    if (itemStatus(item) !== 'done') return;
    var dup = all('messages').some(function (m) {
      return m.itemDone === true && m.taskId === task.id && m.itemId === item.id;
    });
    if (dup) return;
    addMessage('verify', '施工完成提醒',
      '施工项「' + item.name + '」全部工序已完成，可指定评价人',
      { itemDone: true, projectId: task.projectId || '', taskId: task.id, itemId: item.id,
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
  var ACT_STATUS = { todo: '待执行', doing: '执行中', confirming: '待确认', done: '已完成' };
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
  function removeItem(task, itemId) {
    task.items = (task.items || []).filter(function (it) { return it.id !== itemId; });
    saveTask(task);
  }
  function removeProcess(task, procId) {
    (task.items || []).forEach(function (it) {
      var before = (it.processes || []).length;
      it.processes = (it.processes || []).filter(function (p) { return p.id !== procId; });
      if (it.processes.length !== before) refreshFinalFlags(it);   // 删除后末道重新接管验收
    });
    saveTask(task);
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
      avatar: name.slice(0, 1), isAdmin: false, joinedAt: new Date().toISOString().slice(0, 10)
    };
    users.push(u);
    save('users', users);
    addMessage('audit', '加入审批结果', name + ' 已通过登录完成注册，加入小程序（无需项目审批）', { result: true });
    return u;
  }
  // 无 projectId 的邀请属于小程序层级：登录即注册，不进入审批列表
  function isAppInvite(inv) { return !!(inv && !inv.projectId); }

  /* ---------- 两层角色判定 ----------
     管理员 isAdmin：小程序层级，维护平台基本功能与人员信息（备注工种）
     项目创建人 ownerId：项目层级，每个项目可不同，拥有该项目最高权限
  */
  function isPlatformAdmin(user) { return !!(user && user.isAdmin); }
  function isProjectOwner(project, user) {
    return !!(project && user && project.ownerId === user.id);
  }
  // 平台级人员信息维护：仅管理员
  function canMaintainMembers(user) { return isPlatformAdmin(user); }
  // 项目级最高权限（审批邀请/建任务/配置任务权限/指定评价人）：仅该项目创建人
  function canManageProject(project, user) { return isProjectOwner(project, user); }
  /* ---------- 功能权限：维护施工流程 ----------
     项目创建人天然拥有；其他成员可由项目创建人在「人员信息 · 权限」中单独授予（project.flowPerm[uid] = true）。
     demoOwner：原型演示的角色切换视角，与真实项目创建人等价。
  */
  function hasFlowPerm(project, uid) { return !!(project && uid && project.flowPerm && project.flowPerm[uid]); }
  function canMaintainFlow(project, user, demoOwner) {
    if (!project || !user) return false;
    if (isProjectOwner(project, user) || demoOwner || hasFlowPerm(project, user.id)) return true;
    return false;
  }
  function setFlowPerm(project, uid, on) {
    if (!project || !uid) return;
    var fp = Object.assign({}, project.flowPerm || {});
    if (on) fp[uid] = true; else delete fp[uid];
    update('projects', project.id, { flowPerm: fp });
  }
  /* ---------- 功能权限：用户加入项目审批 ----------
     项目创建人天然拥有；其他成员可由项目创建人在「成员权限设置」中单独授予（project.approvePerm[uid] = true）。
     demoOwner：原型演示的角色切换视角，与真实项目创建人等价。
  */
  function hasApprovePerm(project, uid) { return !!(project && uid && project.approvePerm && project.approvePerm[uid]); }
  function canApproveJoin(project, user, demoOwner) {
    if (!project || !user) return false;
    if (isProjectOwner(project, user) || demoOwner || hasApprovePerm(project, user.id)) return true;
    return false;
  }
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
  // 受影响工序数：该用户被指派为执行人或确认人的工序（用于移除二次确认提示）
  function memberAffectedProcCount(projectId, uid) {
    var n = 0;
    all('tasks').forEach(function (t) {
      if (t.projectId !== projectId) return;
      (t.items || []).forEach(function (it) {
        (it.processes || []).forEach(function (pr) {
          if (procExecutorId(pr) === uid || procConfirmerIds(pr).indexOf(uid) !== -1) n++;
        });
      });
    });
    return n;
  }
  // 角色标签（仅用于「我的」等说明性展示，项目内不展示角色标识）
  function roleLabels(user) {
    var a = [];
    if (isPlatformAdmin(user)) a.push('平台管理员');
    return a;
  }

  /* ---------- 项目动态：展示层辅助 ----------
     角色标签映射（对齐 service-miniapp 动态卡片的彩色角色标签）
     craft：水电工/瓦工/油漆工/平台管理员
     projectManager：项目创建人
  */
  var ROLE_TAGS = {
    '平台管理员': { text: '项目总', cls: 'project-manager' },
    '水电工':     { text: '水电',   cls: 'plumbing-worker' },
    '瓦工':       { text: '瓦工',   cls: 'worker' },
    '油漆工':     { text: '油漆',   cls: 'worker' }
  };
  function roleTag(user, project) {
    if (!user) return { text: '成员', cls: 'worker' };
    if (project && project.ownerId === user.id) return { text: '项目总', cls: 'project-manager' };
    return ROLE_TAGS[user.craft] || { text: '施工', cls: 'worker' };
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

  /* ---------- 实名资料（手机号 / 姓名 / 身份证号必填，描述选填） ---------- */
  function isProfileComplete(u) {
    return !!(u && String(u.name || '').trim() && String(u.phone || '').trim() && String(u.idCard || '').trim());
  }
  function missingProfileFields(u) {
    var m = [];
    if (!u || !String(u.name || '').trim()) m.push('姓名');
    if (!u || !String(u.phone || '').trim()) m.push('手机号');
    if (!u || !String(u.idCard || '').trim()) m.push('身份证号');
    return m;
  }
  function maskPhone(v) {
    var s = String(v || '');
    return s.length >= 7 ? s.slice(0, 3) + '****' + s.slice(-4) : (s || '未填写');
  }
  function maskIdCard(v) {
    var s = String(v || '');
    return s.length >= 8 ? s.slice(0, 6) + '********' + s.slice(-4) : (s || '未填写');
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
      '<div class="sheet-title">完善个人信息</div>' +
      '<div class="pg-tip" id="pgTip"></div>' +
      '<div class="field"><div class="field-label">姓名 <span class="req">*</span></div><input class="field-input" id="pgName" placeholder="请输入姓名"></div>' +
      '<div class="field"><div class="field-label">手机号 <span class="req">*</span></div><input class="field-input" id="pgPhone" placeholder="请输入手机号"></div>' +
      '<div class="field"><div class="field-label">身份证号 <span class="req">*</span></div><input class="field-input" id="pgIdCard" placeholder="18 位身份证号"></div>' +
      '<div class="field"><div class="field-label">描述（选填）</div><input class="field-input" id="pgDesc" placeholder="个人简介 / 擅长工种"></div>' +
      '<button class="btn btn-primary btn-block" onclick="ProfileGate.submit()">保存并继续</button>' +
      '<div class="sheet-close" onclick="ProfileGate.close()">稍后再说</div>' +
      '</div>';
    frame.appendChild(mask);
    return mask;
  }
  function gateRequire(actionName, onPass) {
    var u = null;
    try { u = JSON.parse(w.localStorage.getItem('mix_current_user') || 'null'); } catch (e) {}
    if (!u && w.Mix && w.Mix.currentUser) u = w.Mix.currentUser();
    if (isProfileComplete(u)) { onPass(); return; }
    var miss = missingProfileFields(u);
    ensureGateSheet();
    w.document.getElementById('pgTip').textContent = '进行「' + actionName + '」前需完善实名资料：' + miss.join('、') + '。资料仅用于项目实名与责任追溯。';
    w.document.getElementById('pgName').value = u && u.name || '';
    w.document.getElementById('pgPhone').value = u && u.phone || '';
    w.document.getElementById('pgIdCard').value = u && u.idCard || '';
    w.document.getElementById('pgDesc').value = u && u.desc || '';
    pendingAction = onPass;
    w.Mix.showSheet('profileGateMask');
  }
  function gateClose() { pendingAction = null; w.Mix.hideSheet('profileGateMask'); }
  function gateSubmit() {
    var name = w.document.getElementById('pgName').value.trim();
    var phone = w.document.getElementById('pgPhone').value.trim();
    var idCard = w.document.getElementById('pgIdCard').value.trim();
    var desc = w.document.getElementById('pgDesc').value.trim();
    if (!name) { w.Mix.toast('请输入姓名'); return; }
    if (!phone) { w.Mix.toast('请输入手机号'); return; }
    if (!/^1\d{10}$/.test(phone)) { w.Mix.toast('请输入 11 位手机号'); return; }
    if (!idCard) { w.Mix.toast('请输入身份证号'); return; }
    if (!/^\d{17}[\dXx]$/.test(idCard)) { w.Mix.toast('请输入 18 位身份证号'); return; }
    saveProfile({ name: name, phone: phone, idCard: idCard, desc: desc });
    var cb = pendingAction; pendingAction = null;
    w.Mix.hideSheet('profileGateMask');
    if (typeof cb === 'function') cb();
  }
  w.ProfileGate = { require: gateRequire, close: gateClose, submit: gateSubmit, dismissGuide: dismissGuide };

  /* ---------- 登录后软引导（可跳过，不阻断浏览） ---------- */
  function renderGuide() {
    var box = w.document.getElementById('pgGuide');
    if (!box) return;
    var dismissed = w.localStorage.getItem('mix_pg_guide_dismissed') === '1';
    var u = null;
    try { u = JSON.parse(w.localStorage.getItem('mix_current_user') || 'null'); } catch (e) {}
    if (!u && w.Mix && w.Mix.currentUser) u = w.Mix.currentUser();
    if (dismissed || isProfileComplete(u)) { box.style.display = 'none'; return; }
    var miss = missingProfileFields(u);
    box.style.display = 'flex';
    box.innerHTML = '<div class="ic">✎</div><div class="main"><div class="t">完善实名资料，解锁完整协作</div>' +
      '<div class="s">还缺：' + miss.join('、') + ' · 创建/加入项目、任务、邀请前需完善</div></div>' +
      '<div class="go" onclick="Mix.go(\'profile.html\')">去完善</div>' +
      '<div class="x" onclick="ProfileGate.dismissGuide()" title="稍后再说">×</div>';
  }
  function dismissGuide() {
    w.localStorage.setItem('mix_pg_guide_dismissed', '1');
    var box = w.document.getElementById('pgGuide');
    if (box) box.style.display = 'none';
    w.Mix.toast('已收起，可在「我的 - 个人信息」中完善');
  }
  w.ProfileGuide = { render: renderGuide, dismiss: dismissGuide };

  seed();

  /* ---------- 工序确认人（多选，最多 5 人；全部确认后才完成） ----------
     procConfirmers：兼容读取——优先 confirmers 数组，旧数据 confirmer 字符串自动转数组 */
  var CONFIRMERS_MAX = 5;
  function procConfirmers(pr) {
    if (!pr) return [];
    if (Array.isArray(pr.confirmers)) return pr.confirmers.filter(Boolean);
    return pr.confirmer ? [pr.confirmer] : [];
  }
  function procNeedConfirm(pr) {
    return !!(pr && !pr.noConfirm && procConfirmers(pr).length);
  }

  w.Store = {
    K: K, all: all, save: save, find: find, update: update, add: add, remove: remove, reset: reset,
    canStartProcess: canStartProcess, itemStatus: itemStatus, notifyItemDone: notifyItemDone, addMessage: addMessage, procDoneExtra: procDoneExtra, uid: uid,
    procConfirmers: procConfirmers, procNeedConfirm: procNeedConfirm, CONFIRMERS_MAX: CONFIRMERS_MAX,
    isSequential: isSequential, processBlockReason: processBlockReason,
    saveTask: saveTask, findItem: findItem, findProcess: findProcess, stdPreset: stdPreset,
    buildTaskFromTemplate: buildTaskFromTemplate, nextTaskOrder: nextTaskOrder,
    buildTasksFromTemplateSet: buildTasksFromTemplateSet,
    addTask: addTask, moveTask: moveTask,
    addItem: addItem, addProcess: addProcess,
    removeItem: removeItem, removeProcess: removeProcess,
    moveItem: moveItem, moveProcess: moveProcess,
    setSequential: setSequential, taskStat: taskStat,
    ensureRegistered: ensureRegistered, isAppInvite: isAppInvite,
    isProfileComplete: isProfileComplete, missingProfileFields: missingProfileFields,
    maskPhone: maskPhone, maskIdCard: maskIdCard, saveProfile: saveProfile,
    isPlatformAdmin: isPlatformAdmin, isProjectOwner: isProjectOwner,
    canMaintainMembers: canMaintainMembers, canManageProject: canManageProject, roleLabels: roleLabels,
    hasFlowPerm: hasFlowPerm, canMaintainFlow: canMaintainFlow, setFlowPerm: setFlowPerm,
    hasApprovePerm: hasApprovePerm, canApproveJoin: canApproveJoin, setApprovePerm: setApprovePerm,
    removeProjectMember: removeProjectMember, memberAffectedProcCount: memberAffectedProcCount,
    userIdByName: userIdByName, resolveUser: resolveUser,
    procExecutorId: procExecutorId, procConfirmerIds: procConfirmerIds, evaluatorIdOf: evaluatorIdOf,
    inviteUserId: inviteUserId, msgToUserId: msgToUserId, recByUserId: recByUserId,
    INVITE_STATUS: INVITE_STATUS, inviteStatusMeta: inviteStatusMeta,
    roleTag: roleTag, avatarColor: avatarColor, byOrder: byOrder
  };
})(window);
