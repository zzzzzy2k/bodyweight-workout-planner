/* 徒手动作库：仅含无器械动作，按部位 part 与难度 diff(1入门/2进阶/3高阶) 分类 */
const EXERCISES = [
  /* ===== 胸 chest ===== */
  { id:'3211', file:'3211-ZOuKWir.gif', name:'跪姿俯卧撑', en:'Kneeling Push-up', part:'chest', diff:1, tip:'膝盖着地，身体从膝到肩一条直线，适合零基础起步' },
  { id:'0493', file:'0493-B1EVP9F.gif', name:'上斜俯卧撑', en:'Incline Push-up', part:'chest', diff:1, tip:'手撑桌沿或床沿，身体越倾斜越轻松' },
  { id:'3021', file:'3021-jV65tKx.gif', name:'肩胛俯卧撑', en:'Scapula Push-up', part:'chest', diff:1, tip:'手臂伸直不动，只做肩胛骨的前伸后缩，激活前锯肌' },
  { id:'0662', file:'0662-I4hDWkc.gif', name:'标准俯卧撑', en:'Push-up', part:'chest', diff:2, tip:'身体一条直线，下落至胸近地面，核心收紧不塌腰' },
  { id:'1311', file:'1311-JmMVpR3.gif', name:'宽距俯卧撑', en:'Wide Push-up', part:'chest', diff:2, tip:'双手明显宽于肩，更侧重胸大肌外侧' },
  { id:'3294', file:'3294-A9qxk2F.gif', name:'射手俯卧撑', en:'Archer Push-up', part:'chest', diff:3, tip:'一侧手臂向旁伸直，重心压向另一侧，单臂力量进阶' },
  { id:'1306', file:'1306-Snj1wSv.gif', name:'击掌俯卧撑', en:'Plyo Push-up', part:'chest', diff:3, tip:'爆发推起腾空击掌，训练爆发力，先确保标准俯卧撑 20+ ' },

  /* ===== 背 back ===== */
  { id:'1352', file:'1352-ANbbry2.gif', name:'俯卧背伸展', en:'Back Extension', part:'back', diff:1, tip:'俯卧抬起上半身，顶峰停 2 秒，感受下背发力' },
  { id:'2300', file:'2300-VPPtusI.gif', name:'屈膝反向划船', en:'Inverted Row (Bent Knees)', part:'back', diff:1, tip:'屈膝降低难度，胸部拉向桌沿，先确认桌子牢固' },
  { id:'0499', file:'0499-bZGHsAZ.gif', name:'反向划船', en:'Inverted Row', part:'back', diff:2, tip:'身体绷直越水平越难，肩胛先收再拉' },
  { id:'1773', file:'1773-bKWbrTA.gif', name:'毛巾单臂划船', en:'One Arm Towel Row', part:'back', diff:2, tip:'毛巾绕牢固门把手，身体后倾单臂划船' },
  { id:'3168', file:'3168-3xK09Sk.gif', name:'自重蹲式划船', en:'Bodyweight Squatting Row', part:'back', diff:2, tip:'抓握稳固支点，蹲姿后倾划船，背阔全程发力' },

  /* ===== 肩 shoulder ===== */
  { id:'3662', file:'3662-XPUDTt7.gif', name:'派克俯卧撑', en:'Pike Push-up', part:'shoulder', diff:2, tip:'臀部抬高呈倒 V，头顶朝地面下落，徒手练肩王牌' },
  { id:'0699', file:'0699-qEse6fe.gif', name:'触肩俯卧撑', en:'Shoulder Tap Push-up', part:'shoulder', diff:2, tip:'俯卧撑顶端交替摸对侧肩，练肩也练核心抗旋' },
  { id:'0471', file:'0471-rQxwMxO.gif', name:'靠墙倒立俯卧撑', en:'Handstand Push-up', part:'shoulder', diff:3, tip:'背靠墙倒立屈肘，肩部力量终极挑战，需保护' },

  /* ===== 手臂 arm ===== */
  { id:'1399', file:'1399-9RT8oQW.gif', name:'地板臂屈伸', en:'Bench Dip on Floor', part:'arm', diff:1, tip:'坐地手撑身后，屈肘下沉再撑起，三头入门' },
  { id:'0129', file:'0129-RrLske5.gif', name:'凳上臂屈伸', en:'Bench Dip (Knees Bent)', part:'arm', diff:2, tip:'双手撑椅边臀部悬空，下至大臂平行地面即可' },
  { id:'0815', file:'0815-7aVz15j.gif', name:'仰卧三头撑起', en:'Triceps Dip on Floor', part:'arm', diff:2, tip:'仰卧屈臂撑地，用三头把上半身推离地面' },
  { id:'3287', file:'3287-LkoAWAE.gif', name:'屈肘支撑下压', en:'Elbow Dips', part:'arm', diff:2, tip:'前臂支撑姿势做肘部屈伸，静态与动态结合' },
  { id:'3288', file:'3288-rWoBmi5.gif', name:'韩式臂屈伸', en:'Korean Dips', part:'arm', diff:3, tip:'身后撑稳固台面，身体前穿，肩袖力量要求高' },
  { id:'0814', file:'0814-X6C6i5Y.gif', name:'双支撑臂屈伸', en:'Triceps Dip', part:'arm', diff:3, tip:'两把稳固椅子之间完成，幅度大难度高' },

  /* ===== 腿 leg ===== */
  { id:'3221', file:'3221-ia6kIIl.gif', name:'徒手半蹲', en:'Half Knee Bends', part:'leg', diff:1, tip:'浅幅度下蹲找发力感，膝盖对准脚尖方向' },
  { id:'1685', file:'1685-QChZi3x.gif', name:'深蹲伸展', en:'Squat to Overhead Reach', part:'leg', diff:1, tip:'蹲起同时双臂上举，下肢与柔韧性兼顾' },
  { id:'3013', file:'3013-u0cNiij.gif', name:'臀桥', en:'Glute Bridge', part:'leg', diff:1, tip:'顶髋至肩髋膝一线，顶峰夹臀 2 秒' },
  { id:'1490', file:'1490-6HmFgmx.gif', name:'站姿提踵', en:'Standing Calf Raise', part:'leg', diff:1, tip:'前脚掌踩台阶边缘，缓慢起落全程控制' },
  { id:'2368', file:'2368-9E25EOx.gif', name:'分腿蹲', en:'Split Squat', part:'leg', diff:2, tip:'前后分腿下蹲，躯干微前倾，臀腿均衡发展' },
  { id:'3523', file:'3523-aWedzZX.gif', name:'高位臀桥', en:'Glute Bridge on Bench', part:'leg', diff:2, tip:'双脚搭椅面做臀桥，行程更长刺激更强' },
  { id:'1387', file:'1387-0jp9Rlz.gif', name:'单腿提踵', en:'Single Leg Calf Raise', part:'leg', diff:2, tip:'单腿负重提踵，可扶墙保持平衡' },
  { id:'3645', file:'3645-rmEukuS.gif', name:'单腿臀桥', en:'Single Leg Bridge', part:'leg', diff:2, tip:'一腿伸直抬起，单腿顶髋，骨盆保持水平' },
  { id:'0514', file:'0514-LIlE5Tn.gif', name:'跳跃深蹲', en:'Jump Squat', part:'leg', diff:3, tip:'蹲到底爆发起跳，落地缓冲接下一次，心肺暴击' },
  { id:'1489', file:'1489-xdYPUtE.gif', name:'西斯深蹲', en:'Sissy Squat', part:'leg', diff:3, tip:'身体后仰屈膝下沉，股四头肌孤立刺激' },
  { id:'1476', file:'1476-C31LMnP.gif', name:'单腿深蹲', en:'Pistol Squat', part:'leg', diff:3, tip:'单腿全蹲，徒手腿部力量天花板，可先扶物辅助' },

  /* ===== 核心 core ===== */
  { id:'3665', file:'3665-hCjGsRQ.gif', name:'平板支撑', en:'Plank', part:'core', diff:1, tip:'前臂撑地身体一线，臀不塌不翘，均匀呼吸' },
  { id:'0276', file:'0276-iny3m5y.gif', name:'死虫式', en:'Dead Bug', part:'core', diff:1, tip:'对侧手脚缓慢伸展，腰部全程贴地' },
  { id:'0001', file:'0001-2gPfomN.gif', name:'卷腹', en:'Crunch', part:'core', diff:1, tip:'肩胛离地即可，腰部贴地，别抱头拽脖子' },
  { id:'0634', file:'0634-szIn2UK.gif', name:'慢速离心卷腹', en:'Negative Crunch', part:'core', diff:1, tip:'快速卷起、4 秒缓慢下放，离心刺激更深' },
  { id:'0872', file:'0872-nCU1Ekp.gif', name:'反向卷腹', en:'Reverse Crunch', part:'core', diff:2, tip:'抬腿卷骨盆向上，下腹发力，不靠惯性甩腿' },
  { id:'0705', file:'0705-RKjH6Lt.gif', name:'侧平板支撑', en:'Side Plank', part:'core', diff:2, tip:'身体一条直线，腹斜肌发力稳住骨盆' },
  { id:'0871', file:'0871-BMMolZ3.gif', name:'团身卷腹', en:'Tuck Crunch', part:'core', diff:2, tip:'收膝与卷身同时相向挤压，顶峰收缩 1 秒' },
  { id:'0464', file:'0464-CosupLu.gif', name:'平板支撑转体', en:'Front Plank with Twist', part:'core', diff:2, tip:'平板姿势转动髋部触地，抗旋与腹斜兼顾' },
  { id:'0443', file:'0443-jvp6DiD.gif', name:'肘触膝卷腹', en:'Elbow-to-Knee', part:'core', diff:2, tip:'对角线肘膝相触，节奏放慢别借力' },

  /* ===== 心肺 cardio ===== */
  { id:'3636', file:'3636-ealLwvX.gif', name:'高抬腿', en:'High Knees', part:'cardio', diff:1, tip:'原地快速提膝至髋高，前脚掌着地，热身燃脂两用' },
  { id:'0630', file:'0630-RJgzwny.gif', name:'登山者', en:'Mountain Climber', part:'cardio', diff:2, tip:'平板姿势交替收膝，核心收紧臀部不抬高' },
  { id:'3222', file:'3222-6FMU51h.gif', name:'半蹲跳', en:'Semi Squat Jump', part:'cardio', diff:2, tip:'半蹲姿势小幅度连续弹跳，落地轻盈' },
  { id:'3655', file:'3655-J9zIWig.gif', name:'弓步高抬腿走', en:'Walking High Knees Lunge', part:'cardio', diff:2, tip:'弓步前行结合提膝，下肢耐力与协调' },
  { id:'1160', file:'1160-dK9394r.gif', name:'波比跳', en:'Burpee', part:'cardio', diff:3, tip:'俯卧撑+收腿+纵跳一气呵成，全身燃脂之王' },
];

const PART_NAMES = { chest:'胸', back:'背', shoulder:'肩', arm:'手臂', leg:'腿', core:'核心', cardio:'心肺' };
const DIFF_NAMES = { 1:'入门', 2:'进阶', 3:'高阶' };
