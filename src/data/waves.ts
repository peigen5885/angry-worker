import { WaveDef } from '../types';

/**
 * 暴走小王专属战役：《底层社畜大闹行政销售线》
 * 主题：考勤打卡走廊 → 茶水间霸凌与碎纸处刑 → 狼性销售区 → 财务报销窗口 → 甲方18版会议室 → 董事长天台大结局
 */
export const WANG_STORY_WAVES: WaveDef[] = [
  {
    id: 1,
    biome: 'office',
    label: '小王线 1-1 · 09:00 打卡机生死线',
    triggerX: 220,
    arenaWidth: 1280,
    introBanter: '「滴！09:00:01 全勤扣500！把堵路考勤狗腿子全部扁飞！！」',
    cutscene: [
      {
        speaker: 'leader',
        name: '扣全勤班主任主管',
        text: '「小王！09:00:01！迟到1秒扣光500全勤！另外甲方刚发语音说把第18版方案改回第1版！」'
      },
      {
        speaker: 'player',
        name: '暴走小王',
        text: '「改十八遍还扣老子全勤？今天先拿你们几个狗腿子祭我的好折凳！」'
      }
    ],
    dropCoffee: true,
    crates: 2,
    pcs: 1,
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
    label: '小王线 1-2 · 茶水间霸凌解救',
    triggerX: 720,
    arenaWidth: 1280,
    introBanter: '「😈 前方行政主管正在霸凌实习生！一拳救人触发叛变 + 拿好老板假发！」',
    skit: {
      kind: 'bully_intern',
      bullyName: '秃头行政主管',
      bullyLine: '「周报字体不是微软雅黑？！今晚全组通宵重做不许回家！」',
      victimLine: '「呜呜呜王哥救命，我三天没合眼了……」',
      rewardText: '🤝 实习生反水入队！鸡腿盒饭给你！'
    },
    dropChair: true,
    dropWig: true,
    crates: 2,
    microwaves: 1,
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
    label: '小王线 1-3 · 行政碎纸 & 饮水机处刑区',
    triggerX: 1120,
    arenaWidth: 1280,
    introBanter: '「把晕倒和免责盾牌怪狠狠塞进碎纸机 / 微波炉处刑！！」',
    dropWaterJug: true,
    dropStapler: true,
    crates: 2,
    printers: 1,
    pcs: 1,
    shredders: 1,
    microwaves: 1,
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
        desc: '下关额外派1名甩锅主管围殴，但全关赔偿金收益 +50%！',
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
        text: '「王某人，你这个月工位离席多达 4 次、上厕所超过 12 分钟，现在自愿签字放弃 N+1！」'
      },
      {
        speaker: 'player',
        name: '暴走小王',
        text: '「签你大爷！劳资今天就把你连人带工牌一起塞进碎纸机！！」'
      }
    ],
    dropCoffee: true,
    dropChair: true,
    dropExtinguisher: true,
    crates: 2,
    printers: 1,
    shredders: 1,
    spawns: [
      { kind: 'boss_hr', count: 1, side: 'right' },
      { kind: 'shield_guard', count: 1, side: 'left' }
    ]
  },
  {
    id: 5,
    biome: 'conference',
    label: '小王线 2-2 · 狼性销售洗脑大厅',
    triggerX: 1120,
    arenaWidth: 1280,
    introBanter: '「一帮天天喊“打鸡血冲业绩”的销售狂魔冲过来了！全放倒！！」',
    dropGolf: true,
    dropWig: true,
    crates: 2,
    pcs: 2,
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
    label: '小王线 2-3 · 偷袭吹牛财务大总管！',
    triggerX: 1480,
    arenaWidth: 1280,
    skit: {
      kind: 'boast_boss',
      bullyName: '报销卡审批大主任',
      bullyLine: '「发票差两毛不予报销！这群社畜压根不敢找我算账哈哈！」',
      rewardText: '💥 背后一拳偷袭拒签大主任！'
    },
    dropChair: true,
    dropWaterJug: true,
    printers: 2,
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
    label: '小王线 3-1 · 23:30 甲方第18版催命团',
    triggerX: 480,
    arenaWidth: 1280,
    introBanter: '「熬到深夜还敢催第18版方案？拆爆桌椅微波炉教他们做人！」',
    dropExtinguisher: true,
    dropGolf: true,
    crates: 2,
    pcs: 2,
    microwaves: 1,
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
    biome: 'night',
    label: '小王线 3-2 · 01:45 电梯门全员总攻！',
    triggerX: 1120,
    arenaWidth: 1280,
    introBanter: '「凌晨两点还在拉通对齐？三波电梯援军全给你打成番茄酱！」',
    dropChair: true,
    dropStapler: true,
    dropWig: true,
    printers: 2,
    shredders: 1,
    spawns: [
      { kind: 'blame_elite', count: 1, side: 'right' },
      { kind: 'shield_guard', count: 2, side: 'right' }
    ],
    subWaves: [
      [
        { kind: 'coffee_rush', count: 4, side: 'left' },
        { kind: 'ppt_slinger', count: 2, side: 'right' }
      ],
      [
        { kind: 'blame_elite', count: 2, side: 'both' },
        { kind: 'intern', count: 3, side: 'left' }
      ]
    ]
  },
  {
    id: 9,
    biome: 'rooftop',
    label: '小王线 终章 · 天台董事长大饼决战！',
    triggerX: 700,
    arenaWidth: 1360,
    isBossWave: true,
    skit: {
      kind: 'boast_boss',
      bullyName: '画饼董事长',
      bullyLine: '「张总放心，底层牛马画张“年底双薪”大饼就能再白干三年！」',
      rewardText: '👊 走过去背后一拳敲醒老董事长！'
    },
    cutscene: [
      {
        speaker: 'ceo',
        name: '终极魔王·画饼董事长',
        text: '「小王你疯了？！敢从背后偷袭我！今年全公司上市期权本来有你 0.0001% 的！」'
      },
      {
        speaker: 'player',
        name: '暴走小王',
        text: '「0.0001% 留着给你自己买膏药吧！吃我一发 N+1 物理暴揍！！」'
      }
    ],
    victoryCutscene: [
      {
        speaker: 'player',
        name: '暴走小王',
        text: '「老总趴好了！天台三件宝贝——老板椅、金库保险箱、总电闸，老子随便挑一个砸个痛快！！」'
      }
    ],
    dropCoffee: true,
    dropChair: true,
    dropGolf: true,
    dropStapler: true,
    crates: 2,
    pcs: 2,
    shredders: 1,
    spawns: [
      { kind: 'boss_pie', count: 1, side: 'right' },
      { kind: 'shield_guard', count: 1, side: 'left' },
      { kind: 'intern', count: 2, side: 'right' }
    ]
  }
];

/**
 * 格子衫老张专属战役：《全栈极客杀穿需求机房线》
 * 主题：敏捷评审室 → QA复现不了护盾围剿 → 产品总监小Boss → 24H服务器机房&微信砖块雨 → 架构狂魔CTO → AI主脑大结局
 */
export const ZHANG_STORY_WAVES: WaveDef[] = [
  {
    id: 1,
    biome: 'conference',
    label: '老张线 1-1 · 09:30 敏捷站会改需求',
    triggerX: 220,
    arenaWidth: 1280,
    introBanter: '「“就改一行代码今天能上线吧？” 抄起机械键盘物理重构！！」',
    cutscene: [
      {
        speaker: 'leader',
        name: '需求变态产品经理',
        text: '「老张！昨天写好的架构先删了，老板刚刷抖音想出一个根据心情变色的 App 逻辑，今天上线哈！」'
      },
      {
        speaker: 'player',
        name: '格子衫老张',
        text: '「需求朝令夕改还天天甩锅给研发？键盘敲烂我先砸碎你们的需求评审表！！」'
      }
    ],
    dropCoffee: true,
    crates: 2,
    pcs: 2,
    spawns: [
      { kind: 'ppt_slinger', count: 3, side: 'right' },
      { kind: 'intern', count: 3, side: 'right' }
    ],
    subWaves: [
      [
        { kind: 'shield_guard', count: 2, side: 'left' },
        { kind: 'coffee_rush', count: 2, side: 'right' }
      ]
    ]
  },
  {
    id: 2,
    biome: 'conference',
    label: '老张线 1-2 · QA 测试“我这没复现”救实习生',
    triggerX: 740,
    arenaWidth: 1280,
    introBanter: '「😈 测试总监正在逼背锅实习生写万字故障复盘！冲过去打爆他！」',
    skit: {
      kind: 'bully_intern',
      bullyName: '甩锅测试大组长',
      bullyLine: '「线上炸了全是开发写的烂代码！实习生不写满一万字检讨别想领电脑！」',
      victimLine: '「张哥救命……明明是他没测兼容直接点发布的……」',
      rewardText: '🤝 实习生反水入队！奉上满血鸡腿盒饭！'
    },
    dropChair: true,
    crates: 2,
    pcs: 2,
    shredders: 1,
    spawns: [
      { kind: 'shield_guard', count: 2, side: 'right' },
      { kind: 'intern', count: 3, side: 'right' }
    ],
    subWaves: [
      [
        { kind: 'ppt_slinger', count: 2, side: 'left' },
        { kind: 'coffee_rush', count: 2, side: 'right' }
      ]
    ]
  },
  {
    id: 3,
    biome: 'conference',
    label: '老张线 1-3 · 产品总监·全票否决魔王！',
    triggerX: 1240,
    arenaWidth: 1280,
    isBossWave: true,
    wechatRain: true,
    cutscene: [
      {
        speaker: 'hr',
        name: 'BOSS·加需求产品总监',
        text: '「老张，这页面不够“五彩斑斓的黑”！看我给你空中丢几条《在吗？59秒语音》催命！」'
      },
      {
        speaker: 'player',
        name: '格子衫老张',
        text: '「敢丢微信语音砖块？老子机械键盘一挥全给你反拍回脸上！！」'
      }
    ],
    dropCoffee: true,
    dropExtinguisher: true,
    crates: 2,
    pcs: 2,
    spawns: [
      { kind: 'boss_pm', count: 1, side: 'right' },
      { kind: 'shield_guard', count: 1, side: 'left' }
    ],
    routeChoices: [
      {
        id: 'server_rage',
        tag: '满怒刷本',
        title: '🖥️ 直插高压机房总闸',
        desc: '下一战 100% 满怒进机房，开局 404 蓝屏洗礼全场！',
        effect: 'server_rage'
      },
      {
        id: 'pantry_loot',
        tag: '补血加装',
        title: '🧊 搬走机房降温灭火器',
        desc: '回血 40%，带折凳与冰冻灭火器闯机房！',
        effect: 'pantry_heal'
      }
    ]
  },
  {
    id: 4,
    biome: 'night',
    label: '老张线 2-1 · 24H 机房！微信语音砖块轰炸',
    triggerX: 480,
    arenaWidth: 1280,
    wechatRain: true,
    introBanter: '「⚠️ 甲方疯狂在吗轰炸中！挥键盘把绿色微信框狠狠打飞砸死他们！」',
    dropStapler: true,
    crates: 2,
    pcs: 3,
    microwaves: 1,
    spawns: [
      { kind: 'coffee_rush', count: 3, side: 'both' },
      { kind: 'shield_guard', count: 2, side: 'right' }
    ],
    subWaves: [
      [
        { kind: 'blame_elite', count: 1, side: 'left' },
        { kind: 'ppt_slinger', count: 3, side: 'right' }
      ]
    ]
  },
  {
    id: 5,
    biome: 'night',
    label: '老张线 2-2 · 祖传屎山代码黑箱围剿',
    triggerX: 1120,
    arenaWidth: 1280,
    introBanter: '「注意！大批高盾运维精英正在机房围堵你，Ctrl+Z + 404 缩骨反杀！！」',
    dropChair: true,
    dropGolf: true,
    printers: 2,
    pcs: 2,
    shredders: 1,
    spawns: [
      { kind: 'shield_guard', count: 3, side: 'both' },
      { kind: 'blame_elite', count: 1, side: 'right' }
    ],
    subWaves: [
      [
        { kind: 'coffee_rush', count: 4, side: 'left' },
        { kind: 'blame_elite', count: 1, side: 'right' }
      ],
      [
        { kind: 'ppt_slinger', count: 3, side: 'both' },
        { kind: 'shield_guard', count: 2, side: 'left' }
      ]
    ]
  },
  {
    id: 6,
    biome: 'night',
    label: '老张线 2-3 · 架构狂魔 CTO 中期决战！',
    triggerX: 1500,
    arenaWidth: 1280,
    isBossWave: true,
    skit: {
      kind: 'boast_boss',
      bullyName: '架构狂魔 CTO',
      bullyLine: '「老张写的业务全用 AI 自动生成替换算了，还省一份 35 岁程序员高薪！」',
      rewardText: '⌨️ 背后一记机械键盘拍爆 CTO 秃头！'
    },
    cutscene: [
      {
        speaker: 'leader',
        name: 'BOSS·架构狂魔 CTO',
        text: '「老张？！你居然敢砸机房！看我不把你优化进降本增效名单里！」'
      },
      {
        speaker: 'player',
        name: '格子衫老张',
        text: '「今天谁优化谁还不一定！Ctrl+C Ctrl+V 把你这堆屎山重构个稀巴烂！！」'
      }
    ],
    dropCoffee: true,
    dropExtinguisher: true,
    dropStapler: true,
    pcs: 2,
    printers: 1,
    spawns: [
      { kind: 'boss_cto', count: 1, side: 'right' },
      { kind: 'ppt_slinger', count: 2, side: 'left' }
    ],
    routeChoices: [
      {
        id: 'elite_double',
        tag: '高危赏金 +50%',
        title: '🚨 强闯高管保密监控区',
        desc: '下层多来一名猛男主管，但全额 N+1 赏金暴涨 +50%！',
        effect: 'elite_double'
      },
      {
        id: 'printer_bomb',
        tag: '炸翻机房',
        title: '🖨️ 拆掉楼道裁员名单打印机',
        desc: '下战开场白给 3 台爆裂墨粉打印机炸个爽！',
        effect: 'printer_boom'
      }
    ]
  },
  {
    id: 7,
    biome: 'office',
    label: '老张线 3-1 · 反攻白日大厅·销毁裁员名单！',
    triggerX: 700,
    arenaWidth: 1280,
    wechatRain: true,
    introBanter: '「杀回白天大厅撕碎裁员名单！连微波炉和碎纸机一起超度他们！」',
    dropChair: true,
    dropGolf: true,
    crates: 2,
    shredders: 1,
    microwaves: 1,
    spawns: [
      { kind: 'shield_guard', count: 3, side: 'right' },
      { kind: 'blame_elite', count: 2, side: 'left' }
    ],
    subWaves: [
      [
        { kind: 'ppt_slinger', count: 3, side: 'both' },
        { kind: 'coffee_rush', count: 3, side: 'right' }
      ]
    ]
  },
  {
    id: 8,
    biome: 'rooftop',
    label: '老张线 终章 · 天台“AI 裁员”董事长大决战！',
    triggerX: 700,
    arenaWidth: 1360,
    isBossWave: true,
    wechatRain: true,
    skit: {
      kind: 'boast_boss',
      bullyName: '画饼董事长',
      bullyLine: '「老张这群程序员用完就全优化掉，省下来的钱正好买第 8 套海景房！」',
      rewardText: '⌨️ 机械键盘顺手敲在老董事长后脑勺！'
    },
    cutscene: [
      {
        speaker: 'ceo',
        name: '终极魔王·画饼董事长',
        text: '「老张！我是为你好才锻炼你 996 的抗压能力！看我满场撒优化降本大饼砸晕你！」'
      },
      {
        speaker: 'player',
        name: '格子衫老张',
        text: '「别画饼了老登！404_WORK_NOT_FOUND —— 今晚你服务器彻底物理下班！！」'
      }
    ],
    victoryCutscene: [
      {
        speaker: 'player',
        name: '格子衫老张',
        text: '「代码全删完！天台三个目标摆在眼前——老板椅、金库还是总电闸？砸碎一个宣告下班！！」'
      }
    ],
    dropCoffee: true,
    dropStapler: true,
    dropExtinguisher: true,
    dropGolf: true,
    pcs: 2,
    shredders: 1,
    spawns: [
      { kind: 'boss_pie', count: 1, side: 'right' },
      { kind: 'shield_guard', count: 1, side: 'left' },
      { kind: 'ppt_slinger', count: 1, side: 'right' }
    ]
  }
];

export const STORY_WAVES: WaveDef[] = WANG_STORY_WAVES;

export function getCampaignWaves(characterId: string): WaveDef[] {
  return characterId === 'laozhang' ? ZHANG_STORY_WAVES : WANG_STORY_WAVES;
}

export function buildEndlessWave(waveNum: number): WaveDef {
  const biomes: WaveDef['biome'][] = ['office', 'conference', 'night', 'rooftop'];
  const biome = biomes[(waveNum - 1) % biomes.length];
  const isBoss = waveNum % 4 === 0;
  const countScale = Math.min(4, Math.floor(waveNum / 2));

  return {
    id: waveNum,
    biome,
    label: `无尽突围 第 ${waveNum} 波${isBoss ? ' ⚠️ 上司空降!' : ''}`,
    triggerX: 300,
    arenaWidth: 1400,
    introBanter: isBoss ? '「全公司领导齐上阵！砸碎他们夺回双休日！！」' : '「又来一波加塞需求！一个都别放过！」',
    wechatRain: waveNum % 3 === 0,
    dropCoffee: waveNum % 2 === 1,
    dropWaterJug: waveNum % 3 === 0,
    dropChair: true,
    dropExtinguisher: waveNum % 2 === 0,
    dropGolf: waveNum % 3 === 1,
    dropStapler: waveNum % 2 === 0,
    crates: 2,
    printers: waveNum % 2 === 1 ? 1 : 0,
    pcs: 1,
    shredders: waveNum % 2 === 0 ? 1 : 0,
    microwaves: waveNum % 3 === 0 ? 1 : 0,
    isBossWave: isBoss,
    spawns: [
      { kind: 'intern', count: 3 + countScale, side: 'both' },
      { kind: 'coffee_rush', count: 1 + Math.floor(waveNum / 3), side: 'right' },
      { kind: 'shield_guard', count: Math.max(1, Math.floor(waveNum / 2)), side: 'left' },
      ...(waveNum >= 2 ? [{ kind: 'ppt_slinger' as const, count: 1 + Math.floor(waveNum / 4), side: 'right' as const }] : []),
      ...(waveNum >= 3 ? [{ kind: 'blame_elite' as const, count: 1 + Math.floor(waveNum / 5), side: 'left' as const }] : []),
      ...(isBoss
        ? [{ kind: (waveNum % 8 === 0 ? 'boss_pie' : waveNum % 6 === 0 ? 'boss_cto' : 'boss_hr') as WaveDef['spawns'][0]['kind'], count: 1, side: 'right' as const }]
        : [])
    ]
  };
}
