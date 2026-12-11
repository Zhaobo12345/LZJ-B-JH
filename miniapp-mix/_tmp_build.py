# -*- coding: utf-8 -*-
"""重建《施工流程模板-线下填写示例.xlsx》：新增两列工艺参考示例 + 图片视频上传方案。"""
import math
import openpyxl
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import FormulaRule

SRC = r"d:\TraeProject\LZJPro\LZJ-B-JH\miniapp-mix\施工流程模板-线下填写示例.xlsx"
OUT = r"d:\TraeProject\LZJPro\LZJ-B-JH\miniapp-mix\_tmp_out.xlsx"

# ---------- 读取原示例数据 ----------
src_wb = openpyxl.load_workbook(SRC)
src_ws = src_wb["02 示例-全屋整装标准流程"]
orig_rows = []
for r in range(2, src_ws.max_row + 1):
    vals = [src_ws.cell(row=r, column=c).value for c in range(1, 12)]
    if all(v is None for v in vals):
        continue
    orig_rows.append(vals)

# ---------- 51 道工序的工艺参考示例（键：阶段-施工项-工序） ----------
EXAMPLES = {
    (1, 1, 1): (
        "带图纸、卷尺和激光水平仪进场，逐房间核对开关插座点位与标高（普通插座底盒中心300mm、开关1300mm、空调插座2200mm），用美纹纸在墙面贴出每个点位并编号，业主逐点确认后拍照，交底单当天签字。",
        "现场随机抽3个点位用卷尺复测，标高误差≤5mm、同一墙面水平偏差≤3mm；交底单点位编号与墙面美纹纸一一对应，业主签字日期为施工当日，照片可看清编号与标高。",
    ),
    (1, 1, 2): (
        "按材料清单逐项核对线管壁厚（PVC≥1.6mm）、导线线径与品牌、底盒阻燃等级，用游标卡尺抽测线径，扫合格证二维码验真，材料按规格分区码放并拍全景加标签特写。",
        "抽测线管壁厚与导线线径符合清单，合格证批号与实物喷码一致，现场无代用品牌；进场照片能看清包装标签、数量与堆放位置。",
    ),
    (1, 1, 3): (
        "以入户门中线为基准，用墨斗弹出1m水平基准线，再按图纸尺寸弹出管槽边线、底盒中心十字线和家具定位线，弹线后用激光水平仪复核，业主或设计师现场签字后再开槽。",
        "基准线闭合、同一房间水平线误差≤3mm；底盒十字线与图纸尺寸偏差≤10mm；放线记录有业主或设计师签字及弹线全景照片。",
    ),
    (1, 1, 4): (
        "用云石机沿弹线双线切割、电锤剔槽，槽深为管外径加10mm、槽宽为管外径加20mm；承重墙只开竖槽，槽底拉毛并清除浮灰，转角处扩槽便于弯管。",
        "用卷尺抽测3处槽深槽宽均满足管外径加保护层；承重墙无横槽、钢筋未切断；槽内无浮灰，转角可顺利敷管，开槽后照片齐全。",
    ),
    (1, 1, 5): (
        "按回路分色布线（相线红黄绿、零线蓝、地线黄绿双色），单管穿线总截面不超过管内40%，强弱电分槽间距≥300mm、交叉处包锡箔，线管每600mm卡固、转弯处加密。",
        "逐回路核对线色与图纸一致；抽拉导线顺畅、管内无接头；强弱电间距用卷尺抽测≥300mm；卡固点无缺失，线管无压扁。",
    ),
    (1, 1, 6): (
        "穿线前用压缩空气吹净管内积水杂物，管口装护圈；同一回路导线一次穿到位，两端各预留150mm检修余量，线头用绝缘胶布包裹并按回路挂标签。",
        "逐根抽动导线无卡阻、绝缘层无破损；两端预留长度一致且≥150mm；回路标签与配电箱回路表对应；500V摇表测绝缘电阻≥0.5MΩ并记录。",
    ),
    (1, 1, 7): (
        "按洁具和橱柜到货尺寸，用卷尺从完成面反量出水口中心标高与间距（淋浴1000mm、台盆550mm、洗衣机1100mm），偏差处用弯头调整后热熔固定，管口用堵头封堵并贴标高标签。",
        "出水口中心标高误差≤5mm、冷热间距150mm且左热右冷；管口封堵无脱落；调整前后对比照片与洁具尺寸表齐全。",
    ),
    (1, 1, 8): (
        "按回路逐路通电试灯、用插座检测仪查接线，摇表测绝缘并记录；对照图纸核对底盒数量、标高与管线走向，隐蔽部位逐段拍照，整理成验收包提交。",
        "全部回路通电正常、插座检测仪显示接线正确；绝缘电阻≥0.5MΩ；底盒数量与图纸一致；隐蔽照片能对应到具体房间和回路。",
    ),
    (1, 2, 1): (
        "带图纸与业主逐项确认厨房、卫生间、阳台给水点位及热水器形式，用粉笔在墙面标出出水口标高（台盆550mm、淋浴1000mm），明确管材品牌、压力等级与打压标准后签字。",
        "交底单列出每个出水口编号、标高与对应设备；业主签字确认热水走向与设备位置；现场粉笔标记与交底单一致并拍照。",
    ),
    (1, 2, 2): (
        "核对PPR管材管件品牌、S系列压力等级（热水S3.2、冷水S5）与合格证，检查管壁无气泡裂纹，用游标卡尺抽测壁厚，按冷热水管分色码放并拍标签特写。",
        "管材喷码品牌、规格、压力等级与清单一致；抽测壁厚符合国标；管件无裂纹变形；进场照片可看清喷码与数量。",
    ),
    (1, 2, 3): (
        "从入户水表起弹出给水主管走向线，按图纸标注分支标高与阀门位置，过墙过梁处用红漆标出套管中心，弹线后与水电点位图核对一遍再开槽。",
        "主管与分支走向、标高与图纸一致；阀门和套管位置有醒目标记；放线全景照片可看清走向，业主或工长已确认。",
    ),
    (1, 2, 4): (
        "沿弹线切割开槽，槽深为管外径加15mm，过墙处开孔直径比套管大20mm；承重墙开槽深度不超过墙厚三分之一，槽内洒水湿润后清理干净。",
        "抽测槽深满足管外径加15mm且管道可完全嵌入；过墙孔位置准确；承重墙未超深开槽；槽内干净无碎块。",
    ),
    (1, 2, 5): (
        "热熔前用干净棉布擦净管口，按管径设定加热时间（20管5秒、25管7秒），插入深度到位后保持4秒不旋转；冷热水管分色敷设、间距≥100mm，管卡每600mm固定。",
        "热熔圈均匀饱满、无虚焊歪斜；冷热水管标识正确、间距≥100mm；管卡牢固无松动；打压前管道走向与图纸一致。",
    ),
    (1, 2, 6): (
        "封堵全部出水口，缓慢注水排净空气，加压至0.8MPa（试验压力为工作压力1.5倍且不低于0.6MPa），稳压30分钟记录压降，同时逐口摸查渗漏。",
        "30分钟压降≤0.05MPa；所有接口、堵头无渗水；压力表读数与打压时间同框拍照；打压记录有施工方与业主签字。",
    ),
    (1, 2, 7): (
        "对照图纸逐项核对出水口数量、标高、冷热位置与阀门开闭，复查打压记录，打开总阀通水试压，逐口放水检查流量，拍照后提交验收。",
        "出水口数量与图纸一致、标高误差≤5mm、左热右冷；通水后各口流量正常无渗漏；打压记录与验收照片齐全可追溯。",
    ),
    (1, 3, 1): (
        "与业主确认地漏、台盆、洗衣机、马桶排水位置及是否设存水弯，现场用粉笔标出立管与横管走向，明确坡度和检修口位置，形成交底单并签字。",
        "交底单标明每个排水点编号、管径与坡向；地漏与存水弯设置经业主确认；现场标记与交底单一致并拍照。",
    ),
    (1, 3, 2): (
        "核对PVC-U排水管管径（污水110、废水50或75）、壁厚与合格证，检查管身无裂纹、承口无变形，胶水在保质期内，按规格分类码放并拍进场照片。",
        "管材管件规格、壁厚与图纸一致；合格证与胶水保质期有效；外观无破损变形；照片可看清喷码与数量。",
    ),
    (1, 3, 3): (
        "从排水立管起弹出横管走向与坡向箭头，标注存水弯、检查口和地漏中心位置，用水平仪复核坡度，确认后再开槽。",
        "走向与坡向箭头清晰、坡度符合管径要求（50管≥2.5%、110管≥1.2%）；存水弯与检查口位置准确；放线照片留存。",
    ),
    (1, 3, 4): (
        "按坡向由高向低开槽，槽底做成与管道一致的坡度，楼板开洞前用钢筋探测仪定位，避开钢筋后取芯；开洞后孔壁凿毛并清理。",
        "槽底坡度连续、无倒坡；开洞位置避开受力钢筋；孔洞边缘整齐、无周边裂缝；开槽后照片与坡度记录齐全。",
    ),
    (1, 3, 5): (
        "按坡向从立管向末端敷设，承插口涂胶前擦净并涂两遍，插入后旋转四分之一圈保持10秒；每800mm设管卡，存水弯水封深度≥50mm，检查口朝外便于拆检。",
        "泼水试验排水顺畅、无倒坡积水；接口无渗漏；水封深度用卷尺抽测≥50mm；管卡牢固、检查口方向正确。",
    ),
    (1, 3, 6): (
        "封堵末端管口，从检查口注水至立管存水，静置2小时后记录水位，逐段检查管身、接口与楼板开洞处，放水后清理管内杂物。",
        "静置期间水位无明显下降；管身、接口与开洞处无渗水痕迹；楼下顶板干燥；闭水记录与照片齐全。",
    ),
    (1, 3, 7): (
        "逐个地漏、台盆、马桶口通水试验，观察排水速度与返水情况，检查存水弯水封与检修口，复核管卡与坡向，拍照留档后提交验收。",
        "各排水点排水通畅、无返水冒泡；水封正常、无臭味返溢；检修口可正常拆装；隐蔽照片与通水记录齐全。",
    ),
    (2, 1, 1): (
        "用激光测距仪逐房间测量净高、开间、进深，卷尺复核梁位、窗台与门洞尺寸，在墙面标注机电点位与灯具中心，实测数据当场记入测量表并画草图。",
        "每个房间净高至少测5点、极差≤20mm；梁位、门洞尺寸与图纸差异逐项列明；测量表有测量人和日期，草图与现场一致。",
    ),
    (2, 1, 2): (
        "依据实测尺寸用CAD出吊顶平面、龙骨排布与灯槽节点图，标注标高、检修口和窗帘盒尺寸，打印A3图与业主、设计师逐项确认并签字。",
        "深化图尺寸与实测记录一致；标高、灯位、检修口标注齐全；与空调、新风点位无冲突；图上有业主与设计师签字。",
    ),
    (2, 1, 3): (
        "弹标高线安装边龙骨，吊杆间距≤1000mm、主龙骨间距≤1000mm、副龙骨间距400mm；石膏板长边垂直副龙骨铺设、错缝封板，自攻钉间距150-170mm并沉入板面1mm。",
        "拉通线检查吊顶标高误差≤5mm、平整度≤3mm/2m；龙骨无松动、吊杆无弯曲；板缝错开、钉眼做防锈；转角处用整板套割。",
    ),
    (2, 1, 4): (
        "按深化图弹线，用18mm阻燃板做基层，龙骨与墙体用膨胀螺栓固定间距≤400mm，板缝留3mm V形槽并做防潮处理，阴阳角用靠尺找方。",
        "2m靠尺检查平整度≤3mm、垂直度≤3mm；造型尺寸与图纸偏差≤5mm；敲击无空响、固定点无遗漏；防潮膜搭接完整。",
    ),
    (2, 1, 5): (
        "用2m靠尺、塞尺和激光水平仪逐项检查平整度、标高与阴阳角，手扳龙骨检查牢固度，核对灯孔、检修口位置，逐项拍照后提交验收。",
        "平整度≤3mm/2m、标高误差≤5mm、阴阳角方正；龙骨与基层无松动空响；灯孔检修口位置与图纸一致；影像资料齐全。",
    ),
    (2, 2, 1): (
        "现场二次复尺后按排版单在数控锯台开料，板件编号并标注纹理方向，切割面用同色封边条热熔封边，封边后修边去毛刺。",
        "抽测板件长宽误差≤1mm、对角线误差≤2mm；封边牢固无崩边翘起；板件编号与排版单一致；板材无受潮破损。",
    ),
    (2, 2, 2): (
        "用32mm系统孔位组装柜体，三合一连接件拧紧到位，组装后测量对角线并调整，背板用码钉固定，柜体底部加可调脚。",
        "柜体对角线误差≤2mm、无晃动；层板水平、承重无下弯；背板固定牢固；柜体与墙面缝隙均匀。",
    ),
    (2, 2, 3): (
        "用五金定位样板划线开孔，铰链杯孔距板边22.5mm，滑轨前后水平，安装后逐门调试缝隙与阻尼，拉手按统一高度安装。",
        "柜门缝隙均匀2-3mm、开合顺畅无卡顿异响；阻尼回弹正常；拉手高度一致、左右对称；五金螺丝无漏装滑牙。",
    ),
    (2, 2, 4): (
        "逐柜核对尺寸、门缝、五金开合与收口，用靠尺检查柜体垂直度，检查台面与柜体接缝，逐项拍照后提交验收。",
        "柜体尺寸与复尺记录一致、垂直度≤2mm；门缝均匀、五金顺畅；收口打胶顺直无污染；照片可对应到每个柜体。",
    ),
    (2, 3, 1): (
        "按房间逐项检查吊顶、背景墙、柜体的尺寸、平整、牢固与饰面，用空鼓锤敲击基层，核对五金与收口，形成分项验收表并附照片。",
        "各分项尺寸与图纸一致、平整牢固；饰面无开裂破损；五金开合顺畅；隐蔽工程影像与分项验收表齐全并签字。",
    ),
    (3, 1, 1): (
        "清理基层并洒水湿润，按1:3水泥砂浆做找平层，用冲筋饼控制标高，向地漏方向按1%-2%找坡，阴角用圆弧抹子压光，养护24小时。",
        "2m靠尺检查平整度≤4mm；泼水试验水能自然流向地漏、无积水；阴角圆弧顺直；找平层无起砂、空鼓和裂缝。",
    ),
    (3, 1, 2): (
        "基层湿润无明水，先涂刷管根、阴角加强层（宽300mm），再分两遍垂直交叉涂刷，淋浴区墙面上翻1800mm、其他墙面300mm，总厚度≥1.5mm。",
        "防水层均匀无漏刷、无起鼓开裂；上翻高度用卷尺抽测达标；管根阴角加强层宽度≥300mm；涂膜厚度切片抽检≥1.5mm。",
    ),
    (3, 1, 3): (
        "封堵地漏与门口，蓄水深度≥20mm并做好水位标记，连续观察48小时，每天检查水位与楼下顶板、相邻墙面，拍照记录后放水。",
        "48小时后水位下降≤2mm；楼下顶板与相邻墙面无渗水印；蓄水深度与时间有照片和记录；发现问题已整改并重新闭水。",
    ),
    (3, 1, 4): (
        "检查防水层遍数、厚度、上翻高度与加强层，核对闭水记录，用测厚仪抽测涂膜厚度，破损处修补后重新闭水，拍照留档。",
        "涂膜厚度抽测≥1.5mm、无漏刷破损；上翻高度与加强层符合要求；闭水记录合格且签字齐全；影像可对应到具体房间。",
    ),
    (3, 2, 1): (
        "墙砖提前浸水2小时晾干，按排版图从阴角起铺，用6mm齿形刮板双面刮浆，橡皮锤敲实，缝宽用十字卡控制2mm，阳角磨45度拼角。",
        "空鼓锤逐块敲击，空鼓率≤5%且单块≤15%；2m靠尺平整度≤3mm、垂直度≤2mm；缝宽均匀、阳角顺直无崩边。",
    ),
    (3, 2, 2): (
        "按排版图放线，从门口向里铺贴，干硬性砂浆找平后砖背刮浆，橡皮锤敲实并用水平仪随铺随测，向地漏按1%找坡，铺完覆盖保护膜。",
        "空鼓率≤5%、无翘边；2m靠尺平整度≤3mm；泼水试验排水顺畅无积水；砖缝均匀顺直；成品保护膜覆盖到位。",
    ),
    (3, 2, 3): (
        "现场复尺后切割石材，试铺确认缝隙与标高，用1:2水泥砂浆座浆安装，两端嵌入墙体10-20mm，接缝用同色云石胶调色修补并打胶。",
        "石材尺寸与洞口吻合、接缝≤1mm；敲击无空响、安装牢固；表面无崩边划痕；打胶顺直、无污染相邻饰面。",
    ),
    (3, 2, 4): (
        "用空鼓锤逐块敲击墙地砖，2m靠尺检查平整度，塞尺测缝宽，泼水检查坡向，核对排版与阴阳角，逐项拍照后提交验收。",
        "空鼓率≤5%且无大面积空鼓；平整度≤3mm/2m；缝宽均匀、阴阳角顺直；坡向地漏无积水；验收照片分房间留存。",
    ),
    (3, 3, 1): (
        "汇总防水、闭水、墙地砖、石材安装的分项记录，逐房间复查空鼓、平整、坡向与收口，整理隐蔽照片和验收表提交。",
        "各分项记录齐全并签字；防水闭水合格；墙地砖空鼓率与平整度达标；门槛石窗台石牢固；整体观感与图纸一致。",
    ),
    (4, 1, 1): (
        "用铲刀配合角磨机铲除原墙纸、涂料和空鼓腻子，空鼓处凿除至坚实基层，用钢丝刷清除浮灰，洒水湿润后修补找平。",
        "基层坚实、无空鼓起砂；旧涂层铲除彻底、无残留；修补处与原基层结合牢固、平整；铲除后照片与空鼓标记记录齐全。",
    ),
    (4, 1, 2): (
        "在开槽处、不同材质交接处和石膏板接缝挂耐碱玻纤网，搭接宽度≥100mm，用抹面砂浆压入压实，阴阳角附加护角条。",
        "网格平整无翘边空鼓；搭接宽度用卷尺抽测≥100mm；开槽与接缝处全部覆盖；护角条顺直牢固。",
    ),
    (4, 1, 3): (
        "基层含水率≤10%后，用耐水腻子分三遍批刮，每遍厚度≤1mm、干燥后用240目砂纸打磨，阴阳角用靠尺和护角条找方。",
        "腻子层平整无砂眼、刀痕和开裂；2m靠尺平整度≤2mm、阴阳角方正；含水率检测≤10%；打磨后浮灰清理干净。",
    ),
    (4, 1, 4): (
        "用2m靠尺、塞尺和阴阳角尺逐面检查平整度与方正度，手摸检查砂眼刀痕，用含水率仪抽测，逐项拍照后提交验收。",
        "平整度≤2mm/2m、阴阳角方正误差≤3mm；无空鼓开裂、砂眼刀痕；含水率≤10%；照片可对应到每个房间。",
    ),
    (4, 2, 1): (
        "用240目砂纸配合打磨机逐面打磨，灯光侧照检查凹凸，打磨后用鸡毛掸和吸尘器清除浮灰，局部凹陷用腻子修补后再磨。",
        "侧光灯检查墙面平整、无砂纸痕和接槎；浮灰清除干净；修补处干燥后无色差；手感光滑无颗粒。",
    ),
    (4, 2, 2): (
        "按产品说明兑水不超过10%，用滚筒均匀滚涂一遍，边角与开槽处用羊毛刷补涂，室温25℃下干燥4小时以上再进行面漆。",
        "底漆覆盖均匀、无漏涂流坠；边角开槽处无露底；干燥时间符合产品说明；用手摸无掉粉。",
    ),
    (4, 2, 3): (
        "面漆按说明稀释，第一遍滚涂后干燥4小时，用600目砂纸轻磨除尘，再沿垂直方向滚涂第二遍，接槎处用羊毛刷过渡。",
        "漆面平整、无流坠透底和明显刷痕；侧光检查无接槎印；颜色与样板一致；阴阳角线条顺直。",
    ),
    (4, 2, 4): (
        "木饰面用240目砂纸打磨后擦净，涂刷底漆两遍、面漆两遍，每遍干燥后轻磨；木作与墙面交接处贴美纹纸打中性硅酮胶，压缝顺直。",
        "漆膜均匀饱满、无流挂颗粒；收口缝宽一致、打胶顺直无污染；木饰面与墙面交接平整；颜色与样板一致。",
    ),
    (4, 2, 5): (
        "在自然光和侧光灯下逐面检查漆面，核对遍数、颜色与样板，检查阴阳角、开关插座边和收口打胶，逐项拍照后提交验收。",
        "漆面无流坠透底、无明显刷痕和色差；阴阳角顺直；开关插座边缘切割整齐；收口打胶均匀；影像与样板对照齐全。",
    ),
    (4, 3, 1): (
        "汇总墙面基层、腻子、底漆面漆与木作油漆的分项记录，逐房间复查平整、颜色、收口，整理照片和验收表提交。",
        "各分项记录齐全并签字；墙面平整、颜色均匀、无流坠透底；阴阳角与收口顺直；整体观感与样板一致。",
    ),
}

# ---------- 样式 ----------
FONT_NAME = "微软雅黑"
C_TEXT = "FF1F2937"
C_TITLE = "FF1F3A5F"
C_WHITE = "FFFFFFFF"
C_SECTION = "FFEAF2FF"
C_ALT = "FFF7F9FC"
C_HEADER = "FF1F3A5F"
C_BORDER = "FFD9DEE7"
C_BORDER_MED = "FFAAB4C5"

thin = Side(style="thin", color=C_BORDER)
medium = Side(style="medium", color=C_BORDER_MED)
B_ALL = Border(left=thin, right=thin, top=thin, bottom=thin)
B_HEAD = Border(left=thin, right=thin, top=thin, bottom=medium)

F_SECTION = Font(name=FONT_NAME, size=12, bold=True, color=C_TITLE)
F_PARA = Font(name=FONT_NAME, size=10, color=C_TEXT)
F_HEAD = Font(name=FONT_NAME, size=10, bold=True, color=C_WHITE)
F_KEY = Font(name=FONT_NAME, size=10, bold=True, color=C_TEXT)
F_VAL = Font(name=FONT_NAME, size=10, color=C_TEXT)
F_NOTE = Font(name=FONT_NAME, size=9, color="FF6B7280")

A_SECTION = Alignment(horizontal="left", vertical="center")
A_PARA = Alignment(horizontal="left", vertical="center", wrap_text=True)
A_HEAD = Alignment(horizontal="center", vertical="center", wrap_text=True)
A_LEFT = Alignment(horizontal="left", vertical="center", wrap_text=True)
A_CENTER = Alignment(horizontal="center", vertical="center", wrap_text=True)

FILL_SECTION = PatternFill("solid", fgColor=C_SECTION)
FILL_ALT = PatternFill("solid", fgColor=C_ALT)
FILL_HEAD = PatternFill("solid", fgColor=C_HEADER)
FILL_WHITE = PatternFill("solid", fgColor=C_WHITE)
FILL_WARN = PatternFill("solid", fgColor="FFFDE2E2")

wb = Workbook()

# ============================================================
# Sheet 01 填写说明
# ============================================================
ws1 = wb.active
ws1.title = "01 填写说明"
ws1.sheet_view.showGridLines = False
ws1.sheet_view.zoomScale = 100
widths = {"A": 20, "B": 10, "C": 62, "D": 46}
for k, v in widths.items():
    ws1.column_dimensions[k].width = v
ws1.page_setup.orientation = "portrait"
ws1.page_setup.fitToWidth = 1
ws1.page_setup.fitToHeight = 0
ws1.sheet_properties.pageSetUpPr.fitToPage = True

row = 1


def sec01(text):
    global row
    ws1.merge_cells(start_row=row, start_column=1, end_row=row, end_column=4)
    c = ws1.cell(row=row, column=1, value=text)
    c.font = F_SECTION
    c.fill = FILL_SECTION
    c.alignment = A_SECTION
    ws1.row_dimensions[row].height = 26
    row += 1


def para01(text, height=None):
    global row
    ws1.merge_cells(start_row=row, start_column=1, end_row=row, end_column=4)
    c = ws1.cell(row=row, column=1, value=text)
    c.font = F_PARA
    c.alignment = A_PARA
    if height is None:
        lines = max(1, math.ceil(len(text) / 62))
        height = max(23, lines * 18 + 6)
    ws1.row_dimensions[row].height = height
    row += 1


def blank01():
    global row
    ws1.row_dimensions[row].height = 8
    row += 1


sec01("一、层级结构：模板 → 阶段 → 工序")
para01("一套模板 = 多个阶段；阶段内包含多个施工项；施工项内包含多道工序。\n表格每行代表「一道工序」，阶段名称、施工项名称在所属各行中重复填写，便于线下核对与导入解析。", 40)
para01("层级顺序按「阶段序号 → 施工项序号 → 工序序号」升序还原；序号均从 1 开始、组内连续、不可跳号。引用模板后，阶段在项目内依次排后，执行人默认「未指派」、确认人默认未指派。", 40)
blank01()
sec01("二、填写规则")
para01("① 三类标准（执行标准 / 确认标准 / 担责标准）为必填，不得空白、不得写「同上」「按要求」「符合规范」等不可判定的表述。")
para01("② 新增「执行标准的工艺参考示例」「确认标准的工艺参考示例」两列为选填（建议每道工序都写），只作线下施工与验收对照，不替代三类标准，也不改变三类标准必填的校验口径。", 40)
para01("③ 阶段名称建议以「XX施工阶段」结尾并保持全模板统一；工序名在同级内不得重名。")
para01("④ 模板一经引用即形成项目快照，后续修改模板不影响已引用的项目；项目中重新引用模板为覆盖替换（清空现有阶段及执行 / 确认记录，不可恢复）。", 40)
para01("⑤ 注：本项目模板中不设「工种」「评价人」字段；评价人在项目内按施工项单独指定。")
blank01()
sec01("三、三类标准与工艺参考示例的填写口径")

blocks = [
    ("执行标准｜施工动作与工艺要求",
     "定义：做什么、怎么做、做到什么程度。\n写法：写清工序动作、材料 / 工艺参数、过程留证要求，不写无法核验的口号式表述。\n示例：按回路穿管敷设导线，管内导线总截面不超过管内截面的40%，强弱电分管分盒敷设，弯曲半径与卡固间距符合规范。"),
    ("确认标准｜验收判据",
     "定义：验收时看什么、怎样判定合格。\n写法：写成可现场核验的客观判据，用「一致 / 无渗漏 / 无明显下降 / 达标」等可判定描述。\n示例：回路划分与图纸一致，导线规格与颜色标识正确，线管固定牢固无位移，强弱电间距达标。"),
    ("担责标准｜返工责任划分",
     "定义：何种情形返工、由谁承担。\n写法：统一写成「因……造成返工 / 整改，由执行人承担返工材料与人工费用」。\n示例：因回路划分错误或导线规格不符造成返工，由执行人承担返工材料与人工费用。"),
    ("执行标准的工艺参考示例｜可照做的动作示例",
     "定义：把执行标准翻译成现场可直接照做的动作。\n写法：写清工具、尺寸 / 时间 / 压力等参数、操作顺序和拍照留证节点，不写「按规范施工」这类空话。\n示例：用激光水平仪弹出1m基准线，插座底盒中心标高300mm、开关1300mm，用美纹纸逐点标注并编号，业主确认后拍照再开槽。"),
    ("确认标准的工艺参考示例｜可现场核验的判据示例",
     "定义：把确认标准翻译成可现场执行的检查动作。\n写法：写清检查工具、抽检数量、允许偏差和留证方式，结论要能当场判定合格 / 不合格。\n示例：随机抽3个点位用卷尺复测，标高误差≤5mm、同一墙面水平偏差≤3mm，点位编号与交底单一致并拍照。"),
]
for i, (head, body) in enumerate(blocks):
    fill = FILL_ALT if i % 2 == 0 else FILL_WHITE
    ws1.merge_cells(start_row=row, start_column=1, end_row=row, end_column=4)
    c = ws1.cell(row=row, column=1, value=head)
    c.font = Font(name=FONT_NAME, size=10, bold=True, color=C_TITLE)
    c.fill = fill
    c.alignment = A_LEFT
    c.border = B_ALL
    ws1.row_dimensions[row].height = 22
    row += 1
    ws1.merge_cells(start_row=row, start_column=1, end_row=row, end_column=4)
    c = ws1.cell(row=row, column=1, value=body)
    c.font = F_VAL
    c.fill = fill
    c.alignment = Alignment(horizontal="left", vertical="top", wrap_text=True)
    c.border = B_ALL
    ws1.row_dimensions[row].height = 56
    row += 1
blank01()
sec01("四、字段规范（对应「02 示例」表头）")

field_rows = [
    ("模板名称", "必填", "同一套模板全部行填写一致；多套模板可在同一张表中并存（按模板名称分组）。示例：全屋整装标准流程"),
    ("模板说明", "必填", "一句话说明适用项目类型与覆盖范围。示例：适用于全屋整装项目，覆盖水电 → 木工 → 瓦工 → 油工四大施工阶段完整闭环"),
    ("阶段序号", "必填", "整数，从 1 开始，决定阶段在项目内的排列顺序。空白模板限 1-99，组内连续不可跳号。"),
    ("阶段名称", "必填", "阶段名称，同模板内不得重名。示例：水电施工阶段"),
    ("施工项序号", "必填", "整数，从 1 开始，表示该施工项在本阶段内的顺序。空白模板限 1-99，组内连续不可跳号。"),
    ("施工项名称", "必填", "本阶段内的施工项名称。示例：强弱电"),
    ("工序序号", "必填", "整数，从 1 开始，表示该工序在本施工项内的顺序。空白模板限 1-99，组内连续不可跳号。"),
    ("工序名称", "必填", "工序名称，同一施工项内不得重名。示例：交底"),
    ("执行标准", "必填", "施工动作与工艺要求，写法见第三节。导入时作为工序执行标准保存。"),
    ("执行标准的工艺参考示例", "建议填写", "把执行标准落到工具、参数、步骤和留证动作的示例，可直接照做。导入时作为参考说明保存，可为空，不参与必填校验。"),
    ("确认标准", "必填", "验收判据，写法见第三节。导入时作为工序确认标准保存。"),
    ("确认标准的工艺参考示例", "建议填写", "把确认标准落到检查工具、抽检数量、允许偏差和留证要求的示例，可直接照做。导入时作为参考说明保存，可为空，不参与必填校验。"),
    ("担责标准", "必填", "返工责任划分，写法见第三节。导入时作为工序担责标准保存。"),
]
# 表头
ws1.merge_cells(start_row=row, start_column=3, end_row=row, end_column=4)
for col, text in [(1, "列名"), (2, "必填"), (3, "填写要求")]:
    c = ws1.cell(row=row, column=col, value=text)
    c.font = F_HEAD
    c.fill = FILL_HEAD
    c.alignment = A_HEAD
    c.border = B_ALL
for col in (1, 2, 3, 4):
    ws1.cell(row=row, column=col).border = B_ALL
ws1.row_dimensions[row].height = 24
row += 1
for i, (name, req, desc) in enumerate(field_rows):
    fill = FILL_ALT if i % 2 == 0 else FILL_WHITE
    ws1.merge_cells(start_row=row, start_column=3, end_row=row, end_column=4)
    for col in (1, 2, 3, 4):
        ws1.cell(row=row, column=col).border = B_ALL
        ws1.cell(row=row, column=col).fill = fill
    ca = ws1.cell(row=row, column=1, value=name)
    ca.font = F_KEY
    ca.alignment = A_LEFT
    cb = ws1.cell(row=row, column=2, value=req)
    cb.font = F_VAL
    cb.alignment = A_CENTER
    cc = ws1.cell(row=row, column=3, value=desc)
    cc.font = F_VAL
    cc.alignment = A_LEFT
    lines = max(1, math.ceil(len(desc) / 48))
    ws1.row_dimensions[row].height = max(23, lines * 16 + 7)
    row += 1
blank01()
sec01("五、与本项目现有需求口径的对应关系")
bullets5 = [
    "• 模板结构：一套模板 = 多个阶段（阶段 → 施工项 → 工序），整体验收工序随模板预置。",
    "• 引用生成规则：阶段在项目内依次排后，工序执行人默认「未指派」、确认人默认未指派 → 模板中不填写执行人 / 确认人。",
    "• 覆盖替换口径：项目已有施工流程时引用模板为覆盖替换（清空现有阶段与执行 / 确认记录，不可恢复）；空态时为从零生成。",
    "• 覆盖前状态校验：引用前校验现有工序，若存在执行中 / 确认中 / 已完成的工序，按数量提示覆盖风险 → 属线上行为，不受本文件影响。",
    "• 模板更新不影响已引用生成过阶段的项目（引用即快照）。",
    "• 平台内不存在「工种」字段，因此模板文件同样不设工种列，请勿自行添加。",
    "• 两个「工艺参考示例」列为线下施工 / 验收对照用，导入时为选填；不替代三类标准，也不改变「三类标准必填」的校验口径。",
    "• 图片 / 视频不嵌入 Excel，按「04 图片视频上传方案」归档、命名和登记；线上上传绑定到工序执行 / 确认记录。",
]
for b in bullets5:
    para01(b)
blank01()
sec01("六、图片 / 视频参考素材")
for b in [
    "• 线下：参考素材与模板放在同一项目文件夹，按「阶段序号-施工项序号-工序序号_工序名称_用途_序号」命名，详见「04」。",
    "• Excel 内：不新增文件列、不把图片贴进单元格；在「04」第四节登记表逐条登记文件名，按三序号与工序对应。",
    "• 线上：工序执行人 / 确认人在记录中上传，项目内成员可见；格式、大小、存储命名与内容安全见「04」。",
]:
    para01(b)
blank01()
para01("填写完成后请自查：序号连续、三类标准可现场判定、必填项无空值；工艺参考示例建议逐条填写；图片 / 视频已按「04」登记或上传。", 40)

# ============================================================
# Sheet 02 示例
# ============================================================
ws2 = wb.create_sheet("02 示例-全屋整装标准流程")
ws2.sheet_view.showGridLines = False
w2 = {"A": 18, "B": 28, "C": 8, "D": 15, "E": 10, "F": 15, "G": 8, "H": 20,
      "I": 52, "J": 52, "K": 46, "L": 46, "M": 38}
for k, v in w2.items():
    ws2.column_dimensions[k].width = v

headers2 = ["模板名称", "模板说明", "阶段序号", "阶段名称", "施工项序号", "施工项名称",
            "工序序号", "工序名称", "执行标准", "执行标准的工艺参考示例",
            "确认标准", "确认标准的工艺参考示例", "担责标准"]
for col, h in enumerate(headers2, 1):
    c = ws2.cell(row=1, column=col, value=h)
    c.font = F_HEAD
    c.fill = FILL_HEAD
    c.alignment = A_HEAD
    c.border = B_HEAD
ws2.row_dimensions[1].height = 32

r_out = 2
for vals in orig_rows:
    stage, item, proc = vals[2], vals[4], vals[6]
    key = (int(stage), int(item), int(proc))
    ex, cf = EXAMPLES[key]
    new_vals = [vals[0], vals[1], vals[2], vals[3], vals[4], vals[5], vals[6], vals[7],
                vals[8], ex, vals[9], cf, vals[10]]
    for col, v in enumerate(new_vals, 1):
        c = ws2.cell(row=r_out, column=col, value=v)
        c.font = F_VAL
        c.alignment = A_LEFT
        c.border = B_ALL
    ws2.row_dimensions[r_out].height = 86
    r_out += 1

ws2.freeze_panes = "A2"
ws2.auto_filter.ref = f"A1:M{r_out - 1}"
ws2.print_title_rows = "1:1"
ws2.page_setup.orientation = "landscape"
ws2.page_setup.fitToWidth = 1
ws2.page_setup.fitToHeight = 0
ws2.sheet_properties.pageSetUpPr.fitToPage = True

# ============================================================
# Sheet 03 空白模板
# ============================================================
ws3 = wb.create_sheet("03 空白模板")
ws3.sheet_view.showGridLines = False
for k, v in w2.items():
    ws3.column_dimensions[k].width = v
for col, h in enumerate(headers2, 1):
    c = ws3.cell(row=1, column=col, value=h)
    c.font = F_HEAD
    c.fill = FILL_HEAD
    c.alignment = A_HEAD
    c.border = B_HEAD
ws3.row_dimensions[1].height = 32

BLANK_ROWS = 60
for i in range(BLANK_ROWS):
    r = 2 + i
    fill = FILL_ALT if i % 2 == 1 else FILL_WHITE
    for col in range(1, 14):
        c = ws3.cell(row=r, column=col, value=None)
        c.font = F_VAL
        c.fill = fill
        c.alignment = A_LEFT
        c.border = B_ALL
    ws3.row_dimensions[r].height = 52

ws3.freeze_panes = "A2"
ws3.auto_filter.ref = f"A1:M{1 + BLANK_ROWS}"
ws3.print_title_rows = "1:1"
ws3.page_setup.orientation = "landscape"
ws3.page_setup.fitToWidth = 1
ws3.page_setup.fitToHeight = 0
ws3.sheet_properties.pageSetUpPr.fitToPage = True

# 序号列：整数校验
for col_letter in ("C", "E", "G"):
    dv = DataValidation(
        type="whole", operator="between", formula1="1", formula2="99",
        allow_blank=True, showErrorMessage=True, errorStyle="stop",
        errorTitle="序号不合法",
        error="请输入 1-99 的整数；同组内从 1 开始连续编号，不可跳号。",
        showInputMessage=True, promptTitle="序号",
        prompt="整数，从 1 开始，组内连续不可跳号（1-99）。",
    )
    ws3.add_data_validation(dv)
    dv.add(f"{col_letter}2:{col_letter}{1 + BLANK_ROWS}")

# 文本列：长度提示
text_limits = {
    "A": (1, 50, "模板名称需 1-50 字。"),
    "B": (1, 200, "模板说明需 1-200 字，一句话写清适用范围。"),
    "D": (1, 30, "阶段名称需 1-30 字，建议以「XX施工阶段」结尾。"),
    "F": (1, 40, "施工项名称需 1-40 字。"),
    "H": (1, 40, "工序名称需 1-40 字，同一施工项内不得重名。"),
    "I": (6, 500, "执行标准不少于 6 字，需写清施工动作与工艺要求，不得写「同上」「按要求」。"),
    "K": (6, 500, "确认标准不少于 6 字，需写成可现场核验的判据。"),
    "M": (6, 500, "担责标准不少于 6 字，需写清返工情形与费用承担。"),
}
for col_letter, (lo, hi, msg) in text_limits.items():
    dv = DataValidation(
        type="textLength", operator="between", formula1=str(lo), formula2=str(hi),
        allow_blank=True, showErrorMessage=True, errorStyle="warning",
        errorTitle="内容长度提示", error=msg,
    )
    ws3.add_data_validation(dv)
    dv.add(f"{col_letter}2:{col_letter}{1 + BLANK_ROWS}")

# 必填项空值高亮（该行已有内容时）
required_cols = ["A", "B", "D", "F", "H", "I", "K", "M"]
for col_letter in required_cols:
    ws3.conditional_formatting.add(
        f"{col_letter}2:{col_letter}{1 + BLANK_ROWS}",
        FormulaRule(
            formula=[f'AND(COUNTA($A2:$M2)>0,${col_letter}2="")'],
            fill=FILL_WARN,
            stopIfTrue=False,
        ),
    )

# 表尾提示
note_row = 1 + BLANK_ROWS + 2
ws3.merge_cells(start_row=note_row, start_column=1, end_row=note_row, end_column=13)
c = ws3.cell(row=note_row, column=1,
             value="校验说明：序号列仅接受 1-99 的整数；文本列超出长度会提示；该行已填写但必填项为空时，单元格显示浅红底。")
c.font = F_NOTE
c.alignment = A_LEFT
ws3.row_dimensions[note_row].height = 23

# ============================================================
# Sheet 04 图片视频上传方案
# ============================================================
ws4 = wb.create_sheet("04 图片视频上传方案")
ws4.sheet_view.showGridLines = False
w4 = {"A": 6, "B": 11, "C": 12, "D": 11, "E": 22, "F": 11, "G": 10, "H": 48, "I": 38}
for k, v in w4.items():
    ws4.column_dimensions[k].width = v
ws4.page_setup.orientation = "landscape"
ws4.page_setup.fitToWidth = 1
ws4.page_setup.fitToHeight = 0
ws4.sheet_properties.pageSetUpPr.fitToPage = True

r4 = 1


def sec04(text):
    global r4
    ws4.merge_cells(start_row=r4, start_column=1, end_row=r4, end_column=9)
    c = ws4.cell(row=r4, column=1, value=text)
    c.font = F_SECTION
    c.fill = FILL_SECTION
    c.alignment = A_SECTION
    ws4.row_dimensions[r4].height = 26
    r4 += 1


def para04(text, height=None, font=None, fill=None, border=None, align=None):
    global r4
    ws4.merge_cells(start_row=r4, start_column=1, end_row=r4, end_column=9)
    c = ws4.cell(row=r4, column=1, value=text)
    c.font = font or F_PARA
    c.alignment = align or Alignment(horizontal="left", vertical="top", wrap_text=True)
    if fill:
        c.fill = fill
    if border:
        c.border = border
    if height is None:
        lines = 0
        for seg in str(text).split("\n"):
            lines += max(1, math.ceil(len(seg) / 78))
        height = max(23, lines * 17 + 8)
    ws4.row_dimensions[r4].height = height
    r4 += 1


def blank04(h=8):
    global r4
    ws4.row_dimensions[r4].height = h
    r4 += 1


sec04("一、总原则")
para04("模板只承载工序标准与文字示例，图片 / 视频作为独立附件管理：线下随文件夹归档，线上绑定工序记录上传，均不嵌入 Excel 单元格（避免文件膨胀、打开缓慢或损坏）。", 40)
para04("统一用「阶段序号-施工项序号-工序序号」作为工序唯一关联键；线下文件名、登记表、线上存储路径都围绕这个键组织，导入时据此回填到对应工序。", 40)
blank04()
sec04("二、线下：参考图 / 视频如何随模板走")
para04("1. 目录结构（模板与「参考附件」文件夹同级）\n项目文件夹/\n├─ 施工流程模板-线下填写示例.xlsx\n└─ 参考附件/\n   └─ 01水电施工阶段/01强弱电/01交底/\n      ├─ 1-1-1_交底_执行_01.jpg\n      └─ 1-1-1_交底_确认_01.mp4", 130, font=Font(name="Consolas", size=9, color=C_TEXT))
para04("2. 命名规则：阶段序号-施工项序号-工序序号_工序名称_用途_序号.扩展名。用途仅「执行」「确认」；序号两位（01-09）；工序名称与模板 H 列完全一致，不含空格和斜杠。示例：1-1-5_布线_执行_01.jpg、3-1-3_闭水试验48小时_确认_01.mp4。", 56)
para04("3. 格式与大小：图片 JPG / PNG，单张 ≤10MB；视频 MP4，单个 ≤100MB 且时长 ≤60 秒；同一工序同一用途最多 9 个文件；文件名只用中文、数字、下划线、短横线。", 40)
para04("4. 在 Excel 里怎么标注：不新增文件列、不把图片贴进单元格。在「04」第四节登记表逐条登记（阶段 / 施工项 / 工序序号 + 文件名 + 用途），登记表按三序号与「02 / 03」对应，导入时据此回填；如只想在文字里快速引用，可在「工艺参考示例」末尾加〔见1-1-5_执行_01.jpg〕，但仍以登记表为准。", 72)
para04("5. 打包与交付：xlsx 与「参考附件」文件夹同级打包为「项目名_施工流程模板_YYYYMMDD.zip」；单个 zip ≤500MB，超出按阶段拆分（如「..._01水电.zip」）。", 40)
blank04()
sec04("三、线上小程序：工序图片 / 视频上传方案")
upload_lines = [
    ("上传入口", "工序详情 → 执行记录区「上传记录」；执行人首次上传即进入执行中，可继续追加；确认人在确认时可附确认影像。创建人 / 仅查看不可上传。"),
    ("谁能上传", "当前工序执行人可上传执行记录（前置工序未完成时禁用并提示）；确认人可上传确认记录；执行人上传过记录后创建人不可再更换执行人。"),
    ("格式与数量", "图片 JPG / PNG，单张 ≤10MB，单次最多 9 张；视频 MP4，≤60 秒、≤100MB，单次最多 1 条；一条记录至少 1 张图片 / 1 条视频或 1 段文字描述。"),
    ("上传流程", "chooseMedia 选图或拍摄 → 前端压缩（图片长边 ≤1920px、质量 80%；视频 ≤720p）→ 服务端签发临时凭证直传对象存储 → 回调写入 mediaId → 内容安全异步审核 → 通过后展示。"),
    ("存储与命名", "对象存储路径 projects/{projectId}/tasks/{taskId}/items/{itemId}/procs/{procId}/{recordId}/{mediaId}.{ext}；业务库只存 mediaId、fileId、类型、大小、时长、宽高、审核状态、上传人、时间；展示用 2 小时有效的 CDN 签名 URL。"),
    ("与工序绑定", "媒体挂在「记录」下，记录挂在「工序」下；一条记录可带多条媒体；工序详情按记录时间倒序展示，追加不覆盖历史；删除只影响当前记录，历史保留。"),
    ("谁能看", "项目内成员全员可见（与项目动态口径一致）；未加入项目的人不可见；对外转发 / 分享默认不带媒体，需显式授权并加水印。"),
    ("内容安全", "文本 security.msgSecCheck；图片 / 视频 security.mediaCheckAsync 异步审核；审核中先隐藏并显示「审核中」，未通过下架并提示；上传区固定提示「请勿上传含广告、二维码、网址或与施工无关的图片 / 视频」；保留 trace_id 与就近举报入口。"),
    ("异常与清理", "上传失败提示重试，不自动重复上传；弱网可存本地草稿 7 天；单项目媒体上限 20GB，超限提示联系管理员；项目结束或账号注销后按隐私政策删除或匿名化。"),
]
for k, v in upload_lines:
    ws4.merge_cells(start_row=r4, start_column=1, end_row=r4, end_column=2)
    c1 = ws4.cell(row=r4, column=1, value=k)
    c1.font = F_KEY
    c1.fill = FILL_ALT
    c1.alignment = A_CENTER
    c1.border = B_ALL
    ws4.cell(row=r4, column=2).border = B_ALL
    ws4.cell(row=r4, column=2).fill = FILL_ALT
    ws4.merge_cells(start_row=r4, start_column=3, end_row=r4, end_column=9)
    c2 = ws4.cell(row=r4, column=3, value=v)
    c2.font = F_VAL
    c2.alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)
    c2.border = B_ALL
    for cc in (4, 5, 6, 7, 8, 9):
        ws4.cell(row=r4, column=cc).border = B_ALL
    lines = max(1, math.ceil(len(v) / 68))
    ws4.row_dimensions[r4].height = max(26, lines * 17 + 8)
    r4 += 1
blank04()
sec04("四、线下参考素材登记表（按工序三序号关联，可复制扩展）")
para04("填写方式：每条素材一行；文件名只写文件名不含路径；同一工序执行 / 确认素材分别登记。导入时按 B、C、D 三列序号匹配工序。", 26)

reg_headers = ["序号", "阶段序号", "施工项序号", "工序序号", "工序名称", "素材用途", "素材类型", "文件名", "说明"]
for col, h in enumerate(reg_headers, 1):
    c = ws4.cell(row=r4, column=col, value=h)
    c.font = F_HEAD
    c.fill = FILL_HEAD
    c.alignment = A_HEAD
    c.border = B_ALL
ws4.row_dimensions[r4].height = 30
r4 += 1

reg_example = [1, 1, 1, 5, "布线", "执行", "图片", "1-1-5_布线_执行_01.jpg", "强弱电分管敷设现场，用于对照布线工艺"]
for i in range(20):
    fill = FILL_ALT if i % 2 == 1 else FILL_WHITE
    vals = reg_example if i == 0 else [i + 1, None, None, None, None, None, None, None, None]
    for col in range(1, 10):
        c = ws4.cell(row=r4, column=col, value=vals[col - 1])
        c.font = F_VAL
        c.fill = fill
        c.alignment = A_CENTER if col in (1, 2, 3, 4, 6, 7) else A_LEFT
        c.border = B_ALL
    ws4.row_dimensions[r4].height = 30
    r4 += 1

reg_first = r4 - 20
reg_last = r4 - 1
for col_letter in ("B", "C", "D"):
    dv = DataValidation(type="whole", operator="between", formula1="1", formula2="99",
                        allow_blank=True, showErrorMessage=True, errorStyle="stop",
                        errorTitle="序号不合法", error="请输入 1-99 的整数。")
    ws4.add_data_validation(dv)
    dv.add(f"{col_letter}{reg_first}:{col_letter}{reg_last}")
dv_use = DataValidation(type="list", formula1='"执行,确认"', allow_blank=True,
                        showErrorMessage=True, errorStyle="stop",
                        errorTitle="用途不合法", error="请选择「执行」或「确认」。")
ws4.add_data_validation(dv_use)
dv_use.add(f"F{reg_first}:F{reg_last}")
dv_type = DataValidation(type="list", formula1='"图片,视频"', allow_blank=True,
                         showErrorMessage=True, errorStyle="stop",
                         errorTitle="类型不合法", error="请选择「图片」或「视频」。")
ws4.add_data_validation(dv_type)
dv_type.add(f"G{reg_first}:G{reg_last}")

blank04()
para04("说明：登记表只用于线下归档与导入前核对，不改变「02 / 03」的 13 列结构；线上上传后以系统记录为准，无需回填本表。", 26, font=F_NOTE)

# ---------- 工作簿属性 ----------
wb.properties.creator = "施工流程模板"
wb.properties.title = "施工流程模板-线下填写示例"
wb.properties.description = "含工艺参考示例与图片视频上传方案"

wb.save(OUT)
print("saved", OUT)
