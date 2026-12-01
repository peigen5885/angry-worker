import { WaveDef } from '../types';

export const STORY_WAVES: WaveDef[] = [
  // ================= STAGE 1: 09:00 落日早高峰办公区（3波，含实时救实习生剧场） =================
  {
    id: 1,
    biome: 'office',
    label: '1-1 09:00 · 打卡机生死线',
    triggerX: 220,
    arenaWidth: 1280,
    introBanter: '「滴！09:00:01 全勤扣光！把拦路狗腿子全部扁飞！！」',
    careerCutscene: {
      xiaowang: [
        {
          speaker: 'leader',
          name: '扣全勤班主任主管',
          text: '「小王！09:00:01！迟到1秒扣光500全勤！还有甲方刚发语音说把第18版方案改回第1版！」'
        },
        {
          speaker: 'player',
          name: '暴走小王',
          text: '「改十八遍还扣老子全勤？今天这班谁爱上谁上，先拿你们几个狗腿子祭我的好折凳！」'
        }
      ],
      laozhang: [
        {
          speaker: 'leader',
          name: '加需求产品经理',
          text: '「老张！刚才客户拍脑袋加了个小功能——根据手机壳颜色自动换主题，就改一行代码，今晚上线哈！」'
        },
        {
          speaker: 'player',
          name: '格子衫老张',
          text: '「改你大爷的一行代码！老子手里这把机械键盘今天就教你什么叫【物理层代码重构】！！」'
        }
      ]
    },
    dropCoffee: true,
    crates: 2,
    pcs: 1,
    spawns: [
      { kind: 'intern', count: 4, side: 'right' },
      { kind: 'coffee_rush', count: 1, side: 'right' }
    ]
  },
  {
    id: 2,
    biome: 'office',
    label: '1-2 10:30 · 偷听训斥救小弟',
    triggerX: 720,
    arenaWidth: 1280,
    introBanter: '「😈 前面主管正在训斥哭唧唧实习生！走过去一拳揍飞主管触发叛变！」',
    skit: {
      kind: 'bully_intern',
      bullyName: '秃头绩效主管',
      bullyLine: '「周报字体居然不是微软雅黑？！今晚全组通宵重做不许回家！」',
      victimLine: '「呜呜呜大哥救命，我三天没合眼了……」',
      rewardText: '🤝 实习生热泪盈眶：谢谢大哥！鸡腿盒饭给你，我跟你反了！！'
    },
    dropChair: true,
    crates: 2,
    pcs: 1,
    spawns: [
      { kind: 'intern', count: 3, side: 'right' },
      { kind: 'coffee_rush', count: 2, side: 'right' },
      { kind: 'ppt_slinger', count: 1, side: 'right' }
    ]
  },
  {
    id: 3,
    biome: 'office',
    label: '1-3 12:00 · 抢外卖 & 碎纸处刑区',
    triggerX: 1120,
    arenaWidth: 1280,
    introBanter: '「砸碎发通知电脑 + 碎纸机处刑！把甩锅主管推进碎纸机！」',
    dropWaterJug: true,
    dropStapler: true,
    crates: 2,
    printers: 1,
    pcs: 2,
    shredders: 1,
    spawns: [
      { kind: 'intern', count: 3, side: 'both' },
      { kind: 'ppt_slinger', count: 2, side: 'right' },
      { kind: 'blame_elite', count: 1, side: 'right' }
    ],
    routeChoices: [
      {
        id: 'hr_interview',
        tag: '高危赏金 +50%',
        title: '💪 硬闯 HR 绩效约谈室',
        desc: '双倍精英主管镇守！打碎金色护盾按 K 处决，本局后续 N+1 赔偿金直接暴涨 50%！',
        effect: 'elite_double'
      },
      {
        id: 'tea_pantry',
        tag: '暴走补给站',
        title: '🧋 突袭行政茶水间',
        desc: '进门回复 40% 血量！满地冰美式、鸡腿盒饭箱与冰冻灭火器随便霍霍！',
        effect: 'pantry_heal'
      }
    ]
  },

  // ================= STAGE 2: 14:30 冷光玻璃大会议室 & 茶水间（3波，含高尔夫球杆） =================
  {
    id: 4,
    biome: 'conference',
    label: '2-1 14:30 · 降本增效闭环会',
    triggerX: 220,
    arenaWidth: 1280,
    introBanter: '「只占5分钟的会已开两小时！抄起红灭火器与订书机干翻全场！」',
    careerCutscene: {
      xiaowang: [
        {
          speaker: 'leader',
          name: '大饼运营总监',
          text: '「响应公司降本增效，以后一个人干四个人的活！多从自己身上找原因，别老问为什么不涨薪！」'
        },
        {
          speaker: 'player',
          name: '暴走小王',
          text: '「讲两小时屁话全让我背锅？看我抄起茶水间灭火器跟碎纸机，今天亲自帮你“颗粒度闭环”！！」'
        }
      ],
      laozhang: [
        {
          speaker: 'leader',
          name: '画饼技术总监 CTO',
          text: '「我不管架构怎么搭，明天必须扛住一亿并发！加班费没有，期权股票分完大家一起买迈巴赫！」'
        },
        {
          speaker: 'player',
          name: '格子衫老张',
          text: '「一亿并发预算三千块？你买迈巴赫我先用机械键盘把你头打进服务器机箱里！」'
        }
      ]
    },
    dropExtinguisher: true,
    dropChair: true,
    crates: 2,
    pcs: 1,
    spawns: [
      { kind: 'intern', count: 3, side: 'left' },
      { kind: 'ppt_slinger', count: 2, side: 'right' },
      { kind: 'blame_elite', count: 1, side: 'right' }
    ]
  },
  {
    id: 5,
    biome: 'conference',
    label: '2-2 16:00 · 碎纸机大乱斗',
    triggerX: 680,
    arenaWidth: 1280,
    introBanter: '「把晕眩或浮空同事砸向红色碎纸机直接粉碎秒杀！」',
    dropCoffee: true,
    dropGolf: true,
    crates: 3,
    printers: 1,
    shredders: 1,
    spawns: [
      { kind: 'coffee_rush', count: 4, side: 'both' },
      { kind: 'ppt_slinger', count: 2, side: 'right' },
      { kind: 'blame_elite', count: 1, side: 'left' }
    ]
  },
  {
    id: 6,
    biome: 'conference',
    label: '2-3 17:59 · 偷袭总管夺门而出',
    triggerX: 1120,
    arenaWidth: 1280,
    introBanter: '「😈 部长正背对你打电话吹牛，走上去照后脑勺给一拳触发决战！」',
    skit: {
      kind: 'boast_boss',
      bullyName: '嚣张甩锅大主管',
      bullyLine: '「喂老刘啊，今年团队奖金全扣下来给你换高尔夫会员卡，底下一帮傻子随便PUA……」',
      rewardText: '💥 一拳砸歪门牙！嚣张大主管捂着后脑勺暴怒！！'
    },
    dropChair: true,
    dropWaterJug: true,
    crates: 2,
    pcs: 2,
    spawns: [
      { kind: 'blame_elite', count: 2, side: 'right' },
      { kind: 'coffee_rush', count: 3, side: 'both' }
    ],
    routeChoices: [
      {
        id: 'printer_hall',
        tag: '连环轰炸爽图',
        title: '🖨️ 炸穿深夜外包打印走廊',
        desc: '整条走廊放满冒烟过载打印机 + 大订书机！一拳打爆连锁墨粉轰炸全场！',
        effect: 'printer_boom'
      },
      {
        id: 'server_room',
        tag: '满怒进场',
        title: '⚡ 直捣空调机房服务器区',
        desc: '进门血压直接补满 100% 满怒进场！抄起冰爽灭火器一顿狂喷！',
        effect: 'server_rage'
      }
    ]
  },

  // ================= STAGE 3: 21:00 深夜赛博霓虹写字楼（3波 + 3管血冷面考勤专员Boss） =================
  {
    id: 7,
    biome: 'night',
    label: '3-1 21:00 · 深夜借贷式调休廊',
    triggerX: 220,
    arenaWidth: 1280,
    introBanter: '「晚上九点不让走还要借贷式调休？砸穿这些发加班通知的破电脑！」',
    cutscene: [
      {
        speaker: 'hr',
        name: '冷面考勤专员',
        text: '「21:00 就想提包跑？本月放一天前连上六天！先去把《自愿无偿加班承诺书》签了！」'
      },
      {
        speaker: 'player',
        name: '暴走打工人',
        text: '「坐牢还有减刑，上班凭啥倒欠班？今天把你考勤卡全扯烂！」'
      }
    ],
    dropExtinguisher: true,
    dropCoffee: true,
    crates: 2,
    pcs: 2,
    spawns: [
      { kind: 'intern', count: 3, side: 'both' },
      { kind: 'coffee_rush', count: 3, side: 'right' },
      { kind: 'ppt_slinger', count: 2, side: 'left' }
    ]
  },
  {
    id: 8,
    biome: 'night',
    label: '3-2 22:30 · 凌晨两点的催命群',
    triggerX: 680,
    arenaWidth: 1280,
    introBanter: '「连击刷起来！善用 L 闪避躲开红色「⚠️」预警反击！」',
    dropStapler: true,
    crates: 2,
    printers: 2,
    shredders: 1,
    spawns: [
      { kind: 'coffee_rush', count: 3, side: 'both' },
      { kind: 'ppt_slinger', count: 3, side: 'right' },
      { kind: 'blame_elite', count: 1, side: 'both' }
    ]
  },
  {
    id: 9,
    biome: 'night',
    label: '3-3 魔王 · 冷面考勤专员 (3管血)',
    triggerX: 1120,
    arenaWidth: 1280,
    introBanter: '「考勤专员Boss亲临（×3血槽）！打破护盾按 K 处决才能打出爆炸伤害！」',
    isBossWave: true,
    dropChair: true,
    dropCoffee: true,
    crates: 2,
    spawns: [
      { kind: 'boss_hr', count: 1, side: 'right' },
      { kind: 'intern', count: 2, side: 'both' }
    ]
  },

  // ================= STAGE 4: 23:59 董事长顶楼奢华天台停机坪（3波 + 偷袭终极董事长） =================
  {
    id: 10,
    biome: 'rooftop',
    label: '4-1 23:40 · 天台停机坪前哨战',
    triggerX: 220,
    arenaWidth: 1280,
    introBanter: '「冲上顶楼天台！先把董事长的亲卫队和高管清光！」',
    dropExtinguisher: true,
    dropChair: true,
    crates: 3,
    printers: 1,
    spawns: [
      { kind: 'blame_elite', count: 2, side: 'right' },
      { kind: 'coffee_rush', count: 3, side: 'both' },
      { kind: 'ppt_slinger', count: 2, side: 'right' }
    ]
  },
  {
    id: 11,
    biome: 'rooftop',
    label: '4-2 23:55 · 最后的电梯封锁线',
    triggerX: 680,
    arenaWidth: 1280,
    introBanter: '「拿上高尔夫球杆和订书机，全员击飞准备面见董事长！」',
    dropGolf: true,
    dropCoffee: true,
    crates: 2,
    shredders: 1,
    spawns: [
      { kind: 'blame_elite', count: 2, side: 'both' },
      { kind: 'ppt_slinger', count: 3, side: 'right' },
      { kind: 'intern', count: 3, side: 'left' }
    ]
  },
  {
    id: 12,
    biome: 'rooftop',
    label: '4-3 终极 Boss · 画饼董事长 (×3血槽)',
    triggerX: 1100,
    arenaWidth: 1280,
    introBanter: '「😈 画饼董事长正在天台炫耀新游艇！走上去照他后脑勺给一拳开战！！」',
    skit: {
      kind: 'boast_boss',
      bullyName: '画饼董事长（背对炫富中）',
      bullyLine: '「哈哈哈张总，今年底下员工那点窝囊费砍一半正好买我第三架直升机——哎哟谁打我后脑勺？！」',
      rewardText: '💥 偷袭爆头！董事长怒火冲天正式进入三管血决战！！'
    },
    cutscene: [
      {
        speaker: 'ceo',
        name: '画饼董事长（暴怒三阶段）',
        text: '「反了天了敢偷袭董事长？！看我的十年上市期权大饼暴雨——打死一个不给 N+1！」'
      },
      {
        speaker: 'player',
        name: '暴走打工人',
        text: '「胃不好吃不下！今天砸碎你的大饼护盾，连人带直升机全归我们打工人！！」'
      }
    ],
    victoryCutscene: [
      {
        speaker: 'ceo',
        name: '鼻青脸肿假发掉一地的董事长',
        text: '「别打别打……门牙全飞了！500块全勤奖、双倍 N+1 赔偿金全额微信秒到账！直升机钥匙也给你！！」'
      },
      {
        speaker: 'player',
        name: '暴走打工人',
        text: '「全写字楼兄弟姐妹们听着——打卡机已被砸烂，全员拿好赔偿金，准 点 下 班 !」'
      }
    ],
    isBossWave: true,
    dropCoffee: true,
    dropWaterJug: true,
    dropChair: true,
    dropExtinguisher: true,
    dropGolf: true,
    crates: 2,
    printers: 2,
    spawns: [
      { kind: 'boss_pie', count: 1, side: 'right' },
      { kind: 'coffee_rush', count: 2, side: 'both' }
    ]
  }
];

export function buildEndlessWave(waveNum: number): WaveDef {
  const isBoss = waveNum % 3 === 0;
  const biomes: WaveDef['biome'][] = ['office', 'conference', 'night', 'rooftop'];
  const biome = biomes[Math.floor((waveNum - 1) / 2) % biomes.length];
  const baseCount = Math.min(9, 4 + Math.floor(waveNum * 0.9));
  const spawns: WaveDef['spawns'] = [
    { kind: 'intern', count: Math.max(2, Math.floor(baseCount * 0.5)), side: 'both' },
    { kind: 'coffee_rush', count: Math.max(1, Math.floor(waveNum / 2)), side: 'right' }
  ];

  if (waveNum >= 2) {
    spawns.push({ kind: 'ppt_slinger', count: Math.min(3, Math.floor(waveNum / 2)), side: 'right' });
  }
  if (waveNum >= 3) {
    spawns.push({ kind: 'blame_elite', count: Math.min(2, Math.floor((waveNum - 1) / 2)), side: 'both' });
  }
  if (isBoss) {
    spawns.push({
      kind: waveNum % 6 === 0 ? 'boss_pie' : 'boss_hr',
      count: 1,
      side: 'right'
    });
  }

  return {
    id: waveNum,
    biome,
    label: isBoss ? `无尽第 ${waveNum} 层 · 魔王镇守` : `无尽第 ${waveNum} 层 · 18:00 爬塔`,
    triggerX: 300,
    arenaWidth: 1280,
    introBanter: isBoss ? '「想坐电梯上去？先接我一招！」' : '「拦路同事正在赶来，清光他们冲向下一层！」',
    isBossWave: isBoss,
    dropCoffee: waveNum % 2 === 1,
    dropWaterJug: true,
    dropChair: true,
    dropExtinguisher: waveNum % 2 === 0,
    dropGolf: waveNum % 4 === 0,
    dropStapler: waveNum % 3 === 1,
    crates: 2,
    printers: 1,
    shredders: waveNum % 2 === 0 ? 1 : 0,
    spawns
  };
}
