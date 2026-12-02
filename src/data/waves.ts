import { WaveDef } from '../types';

/**
 * 暴走小王独立战役：《底层社畜大闹行政销售线》（8关）
 * 专属场景：写字楼早高峰(office) -> 会议室(conference) -> 深夜加班区(night) -> 天台(rooftop)
 * 专属敌军：实习生 / 内卷咖啡怪 / PPT怪 / 行政挡牌 / 甩锅主管 / HR魔王 / 画饼董事长
 */
export const WANG_STORY_WAVES: WaveDef[] = [
  {
    id: 1,
    biome: 'office',
    label: '小王线 1-1 · 09:00 打卡机生死线',
    triggerX: 220,
    arenaWidth: 1280,
    introBanter: '「滴！09:00:01 全勤扣500！抄起工位家伙收拾这帮考勤狗腿！」',
    cutscene: [
      {
        speaker: 'leader',
        name: '扣全勤班主任主管',
        text: '「小王！09:00:01！迟到1秒扣光500全勤！另外把第18版方案改回第1版再走！」'
      },
      {
        speaker: 'player',
        name: '暴走小王',
        text: '「改十八遍还扣老子全勤？今天先拿你们几个祭我的好折凳和铁拳！」'
      }
    ],
    dropCoffee: true,
    crates: 2,
    spawns: [
      { kind: 'intern', count: 4, side: 'right' },
      { kind: 'coffee_rush', count: 2, side: 'right' }
    ],
    subWaves: [
      [
        { kind: 'intern', count: 3, side: 'left' },
        { kind: 'ppt_slinger', count: 1, side: 'right' }
      ]
    ]
  },
  {
    id: 2,
    biome: 'office',
    label: '小王线 1-2 · 茶水间霸凌解救 & 假发伪装',
    triggerX: 740,
    arenaWidth: 1280,
    introBanter: '「😈 前方主管正在霸凌实习生！一拳救小弟 + 偷戴老总假发骗倒全场！」',
    skit: {
      kind: 'bully_intern',
      bullyName: '秃头行政主管',
      bullyLine: '「周报字体不是微软雅黑？！今晚全组通宵重做不许回家！」',
      victimLine: '「呜呜呜王哥救命，我三天没合眼了……」',
      rewardText: '🤝 实习生反水入队！奉上满血鸡腿盒饭！'
    },
    dropChair: true,
    dropWig: true,
    crates: 1,
    spawns: [
      { kind: 'intern', count: 3, side: 'right' },
      { kind: 'shield_guard', count: 1, side: 'right' },
      { kind: 'coffee_rush', count: 2, side: 'right' }
    ],
    subWaves: [
      [
        { kind: 'shield_guard', count: 1, side: 'left' },
        { kind: 'ppt_slinger', count: 2, side: 'right' }
      ]
    ]
  },
  {
    id: 3,
    biome: 'office',
    label: '小王线 1-3 · 行政碎纸 & 饮水机处刑走廊',
    triggerX: 1180,
    arenaWidth: 1280,
    introBanter: '「把晕倒的甩锅主管狠狠塞进碎纸机里物理超度！！」',
    dropWaterJug: true,
    shredders: 1,
    printers: 1,
    spawns: [
      { kind: 'shield_guard', count: 2, side: 'right' },
      { kind: 'blame_elite', count: 1, side: 'right' }
    ],
    subWaves: [
      [
        { kind: 'intern', count: 4, side: 'both' },
        { kind: 'ppt_slinger', count: 2, side: 'right' }
      ]
    ],
    routeChoices: [
      {
        id: 'hr_interview',
        tag: '高危赏金 +50%',
        title: '🔥 硬刚 HR 绩效面谈屋',
        desc: '下关多派1名甩锅主管围殴，但全关赔偿金收益 +50%！',
        effect: 'elite_double'
      },
      {
        id: 'pantry_loot',
        tag: '稳健回血补给',
        title: '🥤 洗劫行政茶水间冰柜',
        desc: '立刻回复 40% 血量并刷新折凳与灭火器！',
        effect: 'pantry_heal'
      }
    ]
  },
  {
    id: 4,
    biome: 'conference',
    label: '小王线 2-1 · HR 考勤约谈大魔王！',
    triggerX: 600,
    arenaWidth: 1280,
    isBossWave: true,
    cutscene: [
      {
        speaker: 'hr',
        name: 'BOSS·冷面考勤专员',
        text: '「王某人，你这个月离席 4 次、蹲坑超过 12 分钟，现在自愿签字放弃 N+1！」'
      },
      {
        speaker: 'player',
        name: '暴走小王',
        text: '「签你大爷！劳资今天用这发如来神掌教你做人！！」'
      }
    ],
    dropCoffee: true,
    dropChair: true,
    dropExtinguisher: true,
    crates: 1,
    shredders: 1,
    spawns: [
      { kind: 'boss_hr', count: 1, side: 'right' },
      { kind: 'shield_guard', count: 1, side: 'left' }
    ]
  },
  {
    id: 5,
    biome: 'conference',
    label: '小王线 2-2 · 狼性销售打鸡血大厅',
    triggerX: 1120,
    arenaWidth: 1280,
    introBanter: '「天天喊打鸡血冲业绩的销售狂魔冲上来了！抄高尔夫球杆挥爆！」',
    dropGolf: true,
    dropWig: true,
    microwaves: 1,
    crates: 1,
    spawns: [
      { kind: 'coffee_rush', count: 4, side: 'both' },
      { kind: 'shield_guard', count: 2, side: 'right' }
    ],
    subWaves: [
      [
        { kind: 'blame_elite', count: 1, side: 'left' },
        { kind: 'ppt_slinger', count: 2, side: 'right' }
      ],
      [
        { kind: 'intern', count: 4, side: 'both' },
        { kind: 'coffee_rush', count: 2, side: 'right' }
      ]
    ]
  },
  {
    id: 6,
    biome: 'conference',
    label: '小王线 2-3 · 背后偷袭拒签财务主任！',
    triggerX: 1480,
    arenaWidth: 1280,
    skit: {
      kind: 'boast_boss',
      bullyName: '报销卡审批大主任',
      bullyLine: '「打车发票差两毛不予报销！这群社畜压根不敢找我算账哈哈！」',
      rewardText: '💥 背后一记老拳打醒拒签财务大主任！'
    },
    dropChair: true,
    dropWaterJug: true,
    printers: 1,
    microwaves: 1,
    spawns: [
      { kind: 'blame_elite', count: 2, side: 'right' },
      { kind: 'shield_guard', count: 2, side: 'both' }
    ],
    subWaves: [
      [
        { kind: 'ppt_slinger', count: 3, side: 'both' },
        { kind: 'coffee_rush', count: 2, side: 'left' }
      ]
    ],
    routeChoices: [
      {
        id: 'printer_bomb',
        tag: '爆破开局',
        title: '🖨️ 拆掉楼道高压打印室',
        desc: '下一战刷出 3 台墨粉爆炸打印机，轰翻加班大队！',
        effect: 'printer_boom'
      },
      {
        id: 'angry_coffee',
        tag: '满怒进场',
        title: '⚡ 顺走财务室黑咖啡机',
        desc: '下一战直接 100% 满怒进场，开局砸如来神掌！',
        effect: 'server_rage'
      }
    ]
  },
  {
    id: 7,
    biome: 'night',
    label: '小王线 3-1 · 01:30 深夜第18版催命楼层',
    triggerX: 700,
    arenaWidth: 1280,
    introBanter: '「凌晨一点半还在拉通对齐第18版？拆爆桌椅统统扫清！」',
    dropExtinguisher: true,
    dropGolf: true,
    dropStapler: true,
    crates: 2,
    printers: 1,
    spawns: [
      { kind: 'ppt_slinger', count: 3, side: 'right' },
      { kind: 'shield_guard', count: 2, side: 'left' }
    ],
    subWaves: [
      [
        { kind: 'blame_elite', count: 2, side: 'both' },
        { kind: 'coffee_rush', count: 3, side: 'right' }
      ]
    ]
  },
  {
    id: 8,
    biome: 'rooftop',
    label: '小王线 终章 · 天台董事长大饼决战！',
    triggerX: 700,
    arenaWidth: 1360,
    isBossWave: true,
    skit: {
      kind: 'boast_boss',
      bullyName: '画饼董事长',
      bullyLine: '「这群基层牛马画张“年底双薪”大饼就能再白干三年哈哈！」',
      rewardText: '👊 走过去背后一拳敲醒老董事长！'
    },
    cutscene: [
      {
        speaker: 'ceo',
        name: '终极魔王·画饼董事长',
        text: '「小王你疯了？！敢偷袭我！全公司上市期权本来有你 0.0001% 的！」'
      },
      {
        speaker: 'player',
        name: '暴走小王',
        text: '「留着给你自己买膏药吧！吃我一发 N+1 如来神掌！！」'
      }
    ],
    victoryCutscene: [
      {
        speaker: 'player',
        name: '暴走小王',
        text: '「老总趴好了！天台老板椅、金库保险箱、总电闸，老子亲自挑一个一拳砸个稀巴烂！！」'
      }
    ],
    dropCoffee: true,
    dropChair: true,
    dropGolf: true,
    crates: 1,
    shredders: 1,
    spawns: [
      { kind: 'boss_pie', count: 1, side: 'right' },
      { kind: 'shield_guard', count: 1, side: 'left' },
      { kind: 'intern', count: 2, side: 'right' }
    ]
  }
];

/**
 * 格子衫老张独立战役：《全栈黑客杀穿代码矩阵》（8关）
 * 100% 全新赛博背景（scrum敏捷工坊 -> server机房 -> matrix报错矩阵 -> aicore云端主脑）
 * 100% 全新程序员敌军造型（卫衣pm_grunt / 黄马甲qa_shield / 秃顶ops_rusher / 墨镜boss_cto / 机械AI boss_ai_core）
 */
export const ZHANG_STORY_WAVES: WaveDef[] = [
  {
    id: 1,
    biome: 'scrum',
    label: '老张线 1-1 · 敏捷便利贴工坊「改一行」',
    triggerX: 220,
    arenaWidth: 1280,
    introBanter: '「墙上贴满伪需求便利贴？！抄起青轴机械键盘从头劈开！！」',
    cutscene: [
      {
        speaker: 'leader',
        name: '卫衣需求狂魔 PM',
        text: '「老张！刚才拍脑袋想了个小需求——根据手机壳颜色自动改按钮颜色，就一行代码今晚上线！」'
      },
      {
        speaker: 'player',
        name: '格子衫老张',
        text: '「滚你大爷的一行代码！老子今天物理层面帮你把看板全撕成碎片！！」'
      }
    ],
    dropCoffee: true,
    pcs: 1,
    spawns: [
      { kind: 'pm_grunt', count: 4, side: 'right' },
      { kind: 'ops_rusher', count: 1, side: 'right' }
    ],
    subWaves: [
      [
        { kind: 'qa_shield', count: 2, side: 'left' },
        { kind: 'pm_grunt', count: 2, side: 'right' }
      ]
    ]
  },
  {
    id: 2,
    biome: 'scrum',
    label: '老张线 1-2 · QA 甩锅测试“在我这没复现”',
    triggerX: 740,
    arenaWidth: 1280,
    introBanter: '「😈 前面测试组长正逼外包小弟写万字故障复盘！冲过去打爆他！」',
    skit: {
      kind: 'bully_intern',
      bullyName: '甩锅测试大组长',
      bullyLine: '「线上炸了全是因为开发写屎山！实习生写不完一万字复盘别想摸鱼！」',
      victimLine: '「张哥救命……明明是他跳过回归测试直接点的上线……」',
      rewardText: '🤝 技术小弟反水入队！送来热乎红牛猪脚饭！'
    },
    pcs: 1,
    crates: 1,
    spawns: [
      { kind: 'qa_shield', count: 2, side: 'right' },
      { kind: 'pm_grunt', count: 3, side: 'right' }
    ],
    subWaves: [
      [
        { kind: 'ops_rusher', count: 3, side: 'left' },
        { kind: 'qa_shield', count: 1, side: 'right' }
      ]
    ]
  },
  {
    id: 3,
    biome: 'scrum',
    label: '老张线 1-3 · 全票否决产品总监小 Boss！',
    triggerX: 1240,
    arenaWidth: 1280,
    isBossWave: true,
    wechatRain: true,
    cutscene: [
      {
        speaker: 'hr',
        name: 'BOSS·全票否决产品总监',
        text: '「老张！我要的是五彩斑斓的黑和会呼吸的 Logo！接我几发《在吗？59秒语音》轰炸！」'
      },
      {
        speaker: 'player',
        name: '格子衫老张',
        text: '「敢丢绿色微信语音砖块？老子键盘直接拍烂你的丑陋原型图！！」'
      }
    ],
    dropCoffee: true,
    dropExtinguisher: true,
    pcs: 2,
    spawns: [
      { kind: 'boss_pm', count: 1, side: 'right' },
      { kind: 'qa_shield', count: 1, side: 'left' }
    ],
    routeChoices: [
      {
        id: 'server_rage',
        tag: '满压开局',
        title: '⚡ 直插机房高压电总闸',
        desc: '进入服务器机房立刻 100% 满能量，开局引爆 404 蓝屏劫！',
        effect: 'server_rage'
      },
      {
        id: 'pantry_loot',
        tag: '散热回血',
        title: '🧊 搬走机房液氮降温桶',
        desc: '回复 40% 血量并带冰冻灭火器闯高压机房！',
        effect: 'pantry_heal'
      }
    ]
  },
  {
    id: 4,
    biome: 'server',
    label: '老张线 2-1 · 24H 高压机房 · 微信语音弹幕雨',
    triggerX: 480,
    arenaWidth: 1280,
    wechatRain: true,
    introBanter: '「⚠️ 全栈机房警报拉响！挥键盘把空降的绿色语音砖块反拍砸死运维！」',
    dropStapler: true,
    pcs: 2,
    spawns: [
      { kind: 'ops_rusher', count: 3, side: 'both' },
      { kind: 'qa_shield', count: 2, side: 'right' }
    ],
    subWaves: [
      [
        { kind: 'pm_grunt', count: 3, side: 'left' },
        { kind: 'ops_rusher', count: 2, side: 'right' }
      ]
    ]
  },
  {
    id: 5,
    biome: 'server',
    label: '老张线 2-2 · 祖传机柜代码围剿廊',
    triggerX: 1180,
    arenaWidth: 1280,
    introBanter: '「机房深处冲出大量戴监控护目镜的狂暴运维与高盾 QA！全栈清算！！」',
    dropExtinguisher: true,
    pcs: 2,
    shredders: 1,
    spawns: [
      { kind: 'qa_shield', count: 3, side: 'both' },
      { kind: 'ops_rusher', count: 2, side: 'right' }
    ],
    subWaves: [
      [
        { kind: 'ops_rusher', count: 3, side: 'left' },
        { kind: 'pm_grunt', count: 3, side: 'right' }
      ]
    ]
  },
  {
    id: 6,
    biome: 'server',
    label: '老张线 2-3 · 黑衣墨镜·架构狂魔 CTO！',
    triggerX: 1520,
    arenaWidth: 1280,
    isBossWave: true,
    skit: {
      kind: 'boast_boss',
      bullyName: '架构狂魔 CTO',
      bullyLine: '「把 35 岁以上高薪开发全交给 AI 自动重写，今年期权全落我袋里哈哈哈！」',
      rewardText: '⌨️ 背后一记机械键盘拍碎 CTO 的赛博红墨镜！'
    },
    cutscene: [
      {
        speaker: 'leader',
        name: 'BOSS·架构狂魔 CTO',
        text: '「老张？！你居然敢手撕生产机柜？！今天就让你见识【系统级优化】！」'
      },
      {
        speaker: 'player',
        name: '格子衫老张',
        text: '「优化个屁！`Ctrl+Alt+Del` 今天我亲手帮你删库下班！！」'
      }
    ],
    dropCoffee: true,
    dropStapler: true,
    pcs: 2,
    spawns: [
      { kind: 'boss_cto', count: 1, side: 'right' },
      { kind: 'ops_rusher', count: 2, side: 'left' }
    ],
    routeChoices: [
      {
        id: 'elite_double',
        tag: '高危赏金 +50%',
        title: '🐛 潜入深红 404 报错地狱',
        desc: '敌人暴增但全额 N+1 赏金收益 +50%！',
        effect: 'elite_double'
      },
      {
        id: 'server_rage_2',
        tag: '满压过载',
        title: '💾 超频 CPU 蓝屏芯片',
        desc: '下一战 100% 满能量开局，直接引爆 404 蓝屏！',
        effect: 'server_rage'
      }
    ]
  },
  {
    id: 7,
    biome: 'matrix',
    label: '老张线 3-1 · 404 Stack Overflow 报错矩阵虚空',
    triggerX: 700,
    arenaWidth: 1280,
    wechatRain: true,
    introBanter: '「欢迎进入赛博报错矩阵！Bug 小矮人、运维小队与需求砖块全面来袭！」',
    dropCoffee: true,
    dropExtinguisher: true,
    pcs: 2,
    spawns: [
      { kind: 'qa_shield', count: 3, side: 'right' },
      { kind: 'ops_rusher', count: 3, side: 'left' }
    ],
    subWaves: [
      [
        { kind: 'pm_grunt', count: 3, side: 'both' },
        { kind: 'qa_shield', count: 2, side: 'right' }
      ]
    ]
  },
  {
    id: 8,
    biome: 'aicore',
    label: '老张线 终章 · 云端天台「AI 裁员主脑」终极对决！',
    triggerX: 700,
    arenaWidth: 1360,
    isBossWave: true,
    wechatRain: true,
    skit: {
      kind: 'boast_boss',
      bullyName: 'AI 自动裁员主脑',
      bullyLine: '「正在生成第 999 份全自动裁员通知书，预计消灭全部人类程序员……」',
      rewardText: '⌨️ 背后重砸拔掉 AI 主脑的电源插头！！'
    },
    cutscene: [
      {
        speaker: 'ceo',
        name: '终极主脑·AI 裁员核心体',
        text: '「[警报] 35岁人类程序员拒绝接受优化——启动全屏死机弹幕与高压清洗协议！」'
      },
      {
        speaker: 'player',
        name: '格子衫老张',
        text: '「老子亲手写出来的 AI 还敢裁我？！`STOP CODE: 404_WORK_NOT_FOUND` —— 给爷炸碎！！」'
      }
    ],
    victoryCutscene: [
      {
        speaker: 'player',
        name: '格子衫老张',
        text: '「主脑核心彻底烧毁！前面三件战利品——老板椅、黄金金库、总电闸，砸爆一个彻底解锁物理下班！」'
      }
    ],
    dropCoffee: true,
    dropStapler: true,
    dropExtinguisher: true,
    pcs: 2,
    spawns: [
      { kind: 'boss_ai_core', count: 1, side: 'right' },
      { kind: 'qa_shield', count: 1, side: 'left' },
      { kind: 'ops_rusher', count: 2, side: 'right' }
    ]
  }
];

/**
 * 极速小哥独立战役：《午夜骑士掀翻超时算法线》（5关）
 * 100% 全新骑手街景与算法超算背景：小区门闸(xg_gate) -> 配送站点(xg_station) -> 午夜高架(xg_highway) -> 算法中枢塔顶(xg_hub)
 * 专属敌军：冷面门卫(gate_guard) / 催单调度(dispatcher) / 高压罚单督导(ops_rusher)
 * 专属 Boss：苛刻站点站长(boss_station) -> 平台超时算法中枢(boss_algo)
 */
export const XIAOGE_STORY_WAVES: WaveDef[] = [
  {
    id: 1,
    biome: 'xg_gate',
    label: '小哥线 1-1 · 小区铁闸拦路门卫',
    triggerX: 220,
    arenaWidth: 1280,
    introBanter: '「“外卖不许进小区，自己走三公里！”——老子保温箱直接抡上去！！」',
    cutscene: [
      {
        speaker: 'leader',
        name: '冷面门卫大爷',
        text: '「站住！业主说外卖员不许进大门，超时扣款自己认倒霉！」'
      },
      {
        speaker: 'player',
        name: '极速小哥',
        text: '「前面倒计时剩 12 秒了你还拦？今天连人带保温箱一起碾过去！」'
      }
    ],
    dropCoffee: true,
    crates: 2,
    spawns: [
      { kind: 'gate_guard', count: 4, side: 'right' },
      { kind: 'dispatcher', count: 2, side: 'right' }
    ],
    subWaves: [
      [
        { kind: 'gate_guard', count: 3, side: 'left' },
        { kind: 'dispatcher', count: 2, side: 'right' }
      ]
    ]
  },
  {
    id: 2,
    biome: 'xg_station',
    label: '小哥线 1-2 · 站点派单大厅大乱斗',
    triggerX: 740,
    arenaWidth: 1280,
    introBanter: '「语音催单狂响不停？用防爆保温箱把调度台直接掀翻！」',
    dropChair: true,
    dropExtinguisher: true,
    crates: 2,
    spawns: [
      { kind: 'dispatcher', count: 4, side: 'right' },
      { kind: 'gate_guard', count: 2, side: 'left' }
    ],
    subWaves: [
      [
        { kind: 'ops_rusher', count: 2, side: 'left' },
        { kind: 'dispatcher', count: 3, side: 'right' }
      ]
    ]
  },
  {
    id: 3,
    biome: 'xg_station',
    label: '小哥线 2-1 · 苛刻站点站长「锁车警告」',
    triggerX: 1180,
    arenaWidth: 1280,
    isBossWave: true,
    cutscene: [
      {
        speaker: 'hr',
        name: 'BOSS·苛刻站点站长',
        text: '「差评一个扣 200！敢反抗今天用大铁钳直接锁死你的电驴！」'
      },
      {
        speaker: 'player',
        name: '极速小哥',
        text: '「天天克扣单价还想锁我车？老子先拿你那大喇叭砸个稀巴烂！！」'
      }
    ],
    dropCoffee: true,
    dropExtinguisher: true,
    spawns: [
      { kind: 'boss_station', count: 1, side: 'right' },
      { kind: 'gate_guard', count: 2, side: 'left' }
    ],
    routeChoices: [
      {
        id: 'algo_overload',
        tag: '满压开局',
        title: '⚡ 拔掉站点限速监控桩',
        desc: '下关 100% 满怒进场，开局直接风火轮清场！',
        effect: 'server_rage'
      },
      {
        id: 'pantry_loot',
        tag: '稳健回血',
        title: '🥤 横扫夜宵补给站',
        desc: '立刻回复 40% 血量并带满冰美式加速！',
        effect: 'pantry_heal'
      }
    ]
  },
  {
    id: 4,
    biome: 'xg_highway',
    label: '小哥线 2-2 · 午夜高架算力追单疾驰廊',
    triggerX: 620,
    arenaWidth: 1280,
    wechatRain: true,
    introBanter: '「“系统已自动为您派单顺路8单”——顺你大爷！全部打碎！！」',
    dropGolf: true,
    pcs: 2,
    spawns: [
      { kind: 'dispatcher', count: 4, side: 'both' },
      { kind: 'gate_guard', count: 3, side: 'right' }
    ],
    subWaves: [
      [
        { kind: 'ops_rusher', count: 3, side: 'left' },
        { kind: 'dispatcher', count: 3, side: 'right' }
      ]
    ]
  },
  {
    id: 5,
    biome: 'xg_hub',
    label: '小哥线 终章 · 云端「超时算法中枢塔顶」决战！',
    triggerX: 700,
    arenaWidth: 1360,
    isBossWave: true,
    cutscene: [
      {
        speaker: 'ceo',
        name: '终极中枢·平台超时算法',
        text: '「[倒计时 00:00] 配送时间已压缩至物理极限，超时扣款程序启动！」'
      },
      {
        speaker: 'player',
        name: '极速小哥',
        text: '「压缩你大爷！看老子无敌风火轮今天物理免单、砸穿算法机房！！」'
      }
    ],
    victoryCutscene: [
      {
        speaker: 'player',
        name: '极速小哥',
        text: '「算法核心彻底烧毁！这单免单！前面金库和电闸挑一个一脚踹爆！！」'
      }
    ],
    dropCoffee: true,
    dropExtinguisher: true,
    pcs: 2,
    spawns: [
      { kind: 'boss_algo', count: 1, side: 'right' },
      { kind: 'dispatcher', count: 2, side: 'left' },
      { kind: 'gate_guard', count: 2, side: 'right' }
    ]
  }
];

/**
 * 毒舌阿美独立战役：《乙方设计师暴打甲方爸爸线》（5关）
 * 100% 全新设计圈背景：通宵工作室(am_studio) -> CMYK印刷车间(am_printing) -> 奢华甲方展厅(am_gallery) -> 99层翡翠董事殿堂(am_tower)
 * 专属敌军：改稿专员(revision_clerk) / PPT怪(ppt_slinger) / 甲方经理(client_exec)
 * 专属 Boss：空降 4A 设计总监(boss_4a) -> 终稿第99版甲方大鳄(boss_client_king)
 */
export const AMEI_STORY_WAVES: WaveDef[] = [
  {
    id: 1,
    biome: 'am_studio',
    label: '阿美线 1-1 · 4A 魔改通宵设计工作室',
    triggerX: 220,
    arenaWidth: 1280,
    introBanter: '「“这版挺好的，但再给我出 10 版选选！”——接我两米数位笔！！」',
    cutscene: [
      {
        speaker: 'leader',
        name: '改稿专员',
        text: '「阿美啊，客户说 Logo 要再放大同时显得小巧一点，今晚出 10 版！」'
      },
      {
        speaker: 'player',
        name: '毒舌阿美',
        text: '「放大小巧你个头！今天我用数位压感笔把你们全框选进回收站！！」'
      }
    ],
    dropCoffee: true,
    crates: 2,
    spawns: [
      { kind: 'revision_clerk', count: 4, side: 'right' },
      { kind: 'ppt_slinger', count: 2, side: 'right' }
    ],
    subWaves: [
      [
        { kind: 'revision_clerk', count: 3, side: 'left' },
        { kind: 'client_exec', count: 2, side: 'right' }
      ]
    ]
  },
  {
    id: 2,
    biome: 'am_printing',
    label: '阿美线 1-2 · CMYK 数码印刷加急车间',
    triggerX: 740,
    arenaWidth: 1280,
    introBanter: '「一堆指手画脚的甲方经理冲过来了！用 Ctrl+Z 矢量阵全部定身！」',
    dropChair: true,
    dropStapler: true,
    printers: 1,
    spawns: [
      { kind: 'client_exec', count: 3, side: 'right' },
      { kind: 'revision_clerk', count: 3, side: 'left' }
    ],
    subWaves: [
      [
        { kind: 'ppt_slinger', count: 3, side: 'right' },
        { kind: 'client_exec', count: 2, side: 'left' }
      ]
    ]
  },
  {
    id: 3,
    biome: 'am_gallery',
    label: '阿美线 2-1 · 空降 4A 设计总监「比例尺审判」',
    triggerX: 1180,
    arenaWidth: 1280,
    isBossWave: true,
    cutscene: [
      {
        speaker: 'hr',
        name: 'BOSS·空降 4A 设计总监',
        text: '「阿美，你的排版缺乏【呼吸感】和【松弛感】，留白要再满一点！」'
      },
      {
        speaker: 'player',
        name: '毒舌阿美',
        text: '「松弛你大爷！看我一笔戳穿你那根黄金比例尺！！」'
      }
    ],
    dropCoffee: true,
    dropExtinguisher: true,
    spawns: [
      { kind: 'boss_4a', count: 1, side: 'right' },
      { kind: 'client_exec', count: 2, side: 'left' }
    ],
    routeChoices: [
      {
        id: 'psd_rage',
        tag: '满怒开局',
        title: '🎨 超频数位板满怒图层',
        desc: '下关 100% 满怒进场，开局直接终稿.psd 轰炸！',
        effect: 'server_rage'
      },
      {
        id: 'pantry_loot',
        tag: '冰美式续命',
        title: '🥤 喝光总监珍藏手冲咖啡',
        desc: '回复 40% 血量并立刻刷出灭火器清场！',
        effect: 'pantry_heal'
      }
    ]
  },
  {
    id: 4,
    biome: 'am_gallery',
    label: '阿美线 2-2 · 02:30 终稿 V99_最终版_不改了',
    triggerX: 620,
    arenaWidth: 1280,
    wechatRain: true,
    introBanter: '「凌晨两点半连发 59 秒微信语音？全部用图层轰炸清出一条血路！」',
    dropGolf: true,
    printers: 2,
    spawns: [
      { kind: 'client_exec', count: 4, side: 'both' },
      { kind: 'revision_clerk', count: 3, side: 'right' }
    ],
    subWaves: [
      [
        { kind: 'ppt_slinger', count: 3, side: 'left' },
        { kind: 'client_exec', count: 3, side: 'right' }
      ]
    ]
  },
  {
    id: 5,
    biome: 'am_tower',
    label: '阿美线 终章 · 99层董事殿堂「终稿第99版甲方大鳄」决战！',
    triggerX: 700,
    arenaWidth: 1360,
    isBossWave: true,
    cutscene: [
      {
        speaker: 'ceo',
        name: '终极魔王·第99版甲方大鳄',
        text: '「阿美啊，最后再微调回第 1 版感觉就结款！接我“再改一版”玉玺！」'
      },
      {
        speaker: 'player',
        name: '毒舌阿美',
        text: '「微调回第1版？今天拿你这颗翡翠玉玺给你盖个【物理结款】印章！！」'
      }
    ],
    victoryCutscene: [
      {
        speaker: 'player',
        name: '毒舌阿美',
        text: '「甲方大鳄终于签字结款！前面老总椅和黄金金库随便挑一个砸烂庆祝下班！！」'
      }
    ],
    dropCoffee: true,
    dropExtinguisher: true,
    crates: 1,
    shredders: 1,
    spawns: [
      { kind: 'boss_client_king', count: 1, side: 'right' },
      { kind: 'client_exec', count: 2, side: 'left' },
      { kind: 'revision_clerk', count: 2, side: 'right' }
    ]
  }
];

export const STORY_WAVES: WaveDef[] = WANG_STORY_WAVES;

export function getCampaignWaves(characterId: string): WaveDef[] {
  if (characterId === 'laozhang') return ZHANG_STORY_WAVES;
  if (characterId === 'xiaoge') return XIAOGE_STORY_WAVES;
  if (characterId === 'amei') return AMEI_STORY_WAVES;
  return WANG_STORY_WAVES;
}

export function buildEndlessWave(waveNum: number, characterId = 'xiaowang'): WaveDef {
  const biomes: WaveDef['biome'][] =
    characterId === 'laozhang'
      ? ['scrum', 'server', 'matrix', 'aicore']
      : characterId === 'xiaoge'
        ? ['xg_gate', 'xg_station', 'xg_highway', 'xg_hub']
        : characterId === 'amei'
          ? ['am_studio', 'am_printing', 'am_gallery', 'am_tower']
          : ['office', 'conference', 'night', 'rooftop'];
  const biome = biomes[(waveNum - 1) % biomes.length];
  const isBoss = waveNum % 4 === 0;
  const countScale = Math.min(4, Math.floor(waveNum / 2));

  if (characterId === 'laozhang') {
    return {
      id: waveNum,
      biome,
      label: `极客无尽突围 第 ${waveNum} 波${isBoss ? ' ⚠️ 机房主脑空降!' : ''}`,
      triggerX: 300,
      arenaWidth: 1400,
      introBanter: isBoss ? '「架构高管带队杀到机房！Ctrl+Z 全部格式化！！」' : '「又来一波临时改需求！物理重构！」',
      wechatRain: waveNum % 2 === 0,
      dropCoffee: waveNum % 2 === 1,
      dropExtinguisher: waveNum % 2 === 0,
      dropStapler: waveNum % 2 === 0,
      pcs: 2,
      isBossWave: isBoss,
      spawns: [
        { kind: 'pm_grunt', count: 3 + countScale, side: 'both' },
        { kind: 'ops_rusher', count: 1 + Math.floor(waveNum / 3), side: 'right' },
        { kind: 'qa_shield', count: Math.max(1, Math.floor(waveNum / 2)), side: 'left' },
        ...(isBoss
          ? [{ kind: (waveNum % 8 === 0 ? 'boss_ai_core' : waveNum % 6 === 0 ? 'boss_cto' : 'boss_pm') as WaveDef['spawns'][0]['kind'], count: 1, side: 'right' as const }]
          : [])
      ]
    };
  }

  if (characterId === 'xiaoge') {
    return {
      id: waveNum,
      biome,
      label: `极速无尽突围 第 ${waveNum} 波${isBoss ? ' ⚠️ 算法BOSS空降!' : ''}`,
      triggerX: 300,
      arenaWidth: 1400,
      introBanter: isBoss ? '「站点站长带算法中枢封路！直接风火轮冲穿！！」' : '「又加8单超时单？看我保温箱横扫！」',
      wechatRain: waveNum % 2 === 0,
      dropCoffee: waveNum % 2 === 1,
      dropExtinguisher: waveNum % 2 === 0,
      isBossWave: isBoss,
      spawns: [
        { kind: 'gate_guard', count: 3 + countScale, side: 'both' },
        { kind: 'dispatcher', count: 2 + Math.floor(waveNum / 3), side: 'right' },
        { kind: 'ops_rusher', count: Math.max(1, Math.floor(waveNum / 2)), side: 'left' },
        ...(isBoss
          ? [{ kind: (waveNum % 8 === 0 ? 'boss_algo' : 'boss_station') as WaveDef['spawns'][0]['kind'], count: 1, side: 'right' as const }]
          : [])
      ]
    };
  }

  if (characterId === 'amei') {
    return {
      id: waveNum,
      biome,
      label: `设计无尽突围 第 ${waveNum} 波${isBoss ? ' ⚠️ 甲方大鳄空降!' : ''}`,
      triggerX: 300,
      arenaWidth: 1400,
      introBanter: isBoss ? '「甲方大鳄亲自督促改第99版！图层轰炸教他做人！！」' : '「又要五彩斑斓的黑？两米压感笔伺候！」',
      wechatRain: waveNum % 2 === 0,
      dropCoffee: waveNum % 2 === 1,
      dropExtinguisher: waveNum % 2 === 0,
      printers: 1,
      isBossWave: isBoss,
      spawns: [
        { kind: 'revision_clerk', count: 3 + countScale, side: 'both' },
        { kind: 'client_exec', count: 2 + Math.floor(waveNum / 3), side: 'right' },
        { kind: 'ppt_slinger', count: Math.max(1, Math.floor(waveNum / 2)), side: 'left' },
        ...(isBoss
          ? [{ kind: (waveNum % 8 === 0 ? 'boss_client_king' : 'boss_4a') as WaveDef['spawns'][0]['kind'], count: 1, side: 'right' as const }]
          : [])
      ]
    };
  }

  return {
    id: waveNum,
    biome,
    label: `无尽突围 第 ${waveNum} 波${isBoss ? ' ⚠️ 上司空降!' : ''}`,
    triggerX: 300,
    arenaWidth: 1400,
    introBanter: isBoss ? '「全公司领导齐上阵！砸碎他们夺回双休日！！」' : '「又来一波加塞需求！一个都别放过！」',
    dropCoffee: waveNum % 2 === 1,
    dropWaterJug: waveNum % 3 === 0,
    dropChair: true,
    dropExtinguisher: waveNum % 2 === 0,
    dropGolf: waveNum % 3 === 1,
    crates: 2,
    printers: waveNum % 2 === 1 ? 1 : 0,
    shredders: waveNum % 2 === 0 ? 1 : 0,
    isBossWave: isBoss,
    spawns: [
      { kind: 'intern', count: 3 + countScale, side: 'both' },
      { kind: 'coffee_rush', count: 1 + Math.floor(waveNum / 3), side: 'right' },
      { kind: 'shield_guard', count: Math.max(1, Math.floor(waveNum / 2)), side: 'left' },
      ...(waveNum >= 2 ? [{ kind: 'ppt_slinger' as const, count: 1 + Math.floor(waveNum / 4), side: 'right' as const }] : []),
      ...(waveNum >= 3 ? [{ kind: 'blame_elite' as const, count: 1 + Math.floor(waveNum / 5), side: 'left' as const }] : []),
      ...(isBoss
        ? [{ kind: (waveNum % 8 === 0 ? 'boss_pie' : 'boss_hr') as WaveDef['spawns'][0]['kind'], count: 1, side: 'right' as const }]
        : [])
    ]
  };
}
