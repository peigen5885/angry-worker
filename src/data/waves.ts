import { WaveDef } from '../types';

export const STORY_WAVES: WaveDef[] = [
  // STAGE 1: 09:00 落日早高峰办公区
  {
    id: 1,
    biome: 'office',
    label: '第1关 09:00 · 打卡机生死线',
    triggerX: 220,
    arenaWidth: 1280,
    introBanter: '「滴！09:00:01 全勤扣光！看拳吧！！」',
    cutscene: [
      {
        speaker: 'leader',
        name: '弹性甩锅主管',
        text: '「滴——09:00:01！迟到一秒也是旷工，本月 500 块全勤奖没了！顺便把昨晚第 18 版方案改回第 1 版！」'
      },
      {
        speaker: 'player',
        name: '暴走打工人',
        text: '「改十八遍还扣我全勤？这牛马一班谁爱上谁上，今天先把门口这帮堵路的全部扁飞！！」'
      }
    ],
    dropCoffee: true,
    crates: 2,
    spawns: [
      { kind: 'intern', count: 3, side: 'right' },
      { kind: 'coffee_rush', count: 1, side: 'right' }
    ]
  },
  {
    id: 2,
    biome: 'office',
    label: '第1关 · 工位抢夺大混战',
    triggerX: 980,
    arenaWidth: 1280,
    introBanter: '「好折凳 + 急件文件箱就在路边！按 K 抄起来砸！」',
    dropChair: true,
    dropWaterJug: true,
    crates: 2,
    spawns: [
      { kind: 'intern', count: 2, side: 'both' },
      { kind: 'coffee_rush', count: 2, side: 'right' },
      { kind: 'ppt_slinger', count: 1, side: 'right' }
    ]
  },

  // STAGE 2: 14:30 冷光玻璃大会议室 & 茶水间
  {
    id: 3,
    biome: 'conference',
    label: '第2关 14:30 · 降本增效会议室',
    triggerX: 220,
    arenaWidth: 1280,
    introBanter: '「只占 5 分钟的会议已开两小时！抄起红灭火器冰喷全场！」',
    cutscene: [
      {
        speaker: 'leader',
        name: '甩锅主管（端咖啡踱步）',
        text: '「下午这个会只占大家 5 分钟！响应公司降本增效，以后一个人干三个人的活，多从自己身上找原因！」'
      },
      {
        speaker: 'player',
        name: '暴走打工人',
        text: '「五分钟讲了两小时还画大饼？看我抄起茶水间灭火器和折凳，今天亲自帮你颗粒度闭环！！」'
      }
    ],
    dropExtinguisher: true,
    dropChair: true,
    crates: 2,
    spawns: [
      { kind: 'intern', count: 2, side: 'left' },
      { kind: 'ppt_slinger', count: 2, side: 'right' },
      { kind: 'blame_elite', count: 1, side: 'right' }
    ]
  },
  {
    id: 4,
    biome: 'conference',
    label: '第2关 · 茶水间安全出口突围',
    triggerX: 980,
    arenaWidth: 1280,
    introBanter: '「打碎箱子爆猪脚饭！连招 J→J→K 派生奥义砸穿他们！」',
    dropCoffee: true,
    dropWaterJug: true,
    crates: 3,
    spawns: [
      { kind: 'coffee_rush', count: 3, side: 'both' },
      { kind: 'ppt_slinger', count: 2, side: 'right' },
      { kind: 'blame_elite', count: 1, side: 'left' }
    ]
  },

  // STAGE 3: 21:00 深夜赛博霓虹写字楼
  {
    id: 5,
    biome: 'night',
    label: '第3关 21:00 · 深夜借贷式调休廊',
    triggerX: 220,
    arenaWidth: 1280,
    introBanter: '「九点半还不让走？！踢爆贩卖机冲向电梯！」',
    cutscene: [
      {
        speaker: 'hr',
        name: '冷面考勤专员',
        text: '「都 21:00 了谁准你收拾包的？本月借贷式调休放一天连上六天！先去把自愿加班协议签了！」'
      },
      {
        speaker: 'player',
        name: '暴走打工人',
        text: '「坐牢还有减刑呢，上班凭啥只有加班？！闪开，老子要坐电梯回家！！」'
      }
    ],
    dropExtinguisher: true,
    dropCoffee: true,
    crates: 2,
    spawns: [
      { kind: 'intern', count: 2, side: 'both' },
      { kind: 'coffee_rush', count: 2, side: 'right' },
      { kind: 'ppt_slinger', count: 2, side: 'left' }
    ]
  },
  {
    id: 6,
    biome: 'night',
    label: '第3关 Boss · 冷面考勤专员',
    triggerX: 980,
    arenaWidth: 1280,
    introBanter: '「考勤专员堵死电梯口！躲开红区冲锋反杀她！」',
    isBossWave: true,
    dropChair: true,
    dropCoffee: true,
    crates: 2,
    spawns: [
      { kind: 'boss_hr', count: 1, side: 'right' },
      { kind: 'intern', count: 2, side: 'both' }
    ]
  },

  // STAGE 4: 23:59 董事长顶楼奢华天台停机坪
  {
    id: 7,
    biome: 'rooftop',
    label: '终极决战 23:59 · 天台停机坪',
    triggerX: 220,
    arenaWidth: 1280,
    introBanter: '「终极魔王亲临！先把护卫清光，准备硬刚画饼董事长！」',
    cutscene: [
      {
        speaker: 'ceo',
        name: '画饼董事长',
        text: '「年轻人不要老盯着那三瓜两枣窝囊费！看我十年上市期权大饼——再苦干十年大家一起买别墅！」'
      },
      {
        speaker: 'player',
        name: '暴走打工人',
        text: '「胃不好，吃不下你的饼！把 500 块全勤奖和 N+1 交出来，今晚我开你的直升机下班！！」'
      }
    ],
    dropExtinguisher: true,
    dropChair: true,
    crates: 2,
    spawns: [
      { kind: 'blame_elite', count: 1, side: 'right' },
      { kind: 'coffee_rush', count: 2, side: 'both' },
      { kind: 'ppt_slinger', count: 2, side: 'right' }
    ]
  },
  {
    id: 8,
    biome: 'rooftop',
    label: '终极 Boss · 画饼董事长',
    triggerX: 980,
    arenaWidth: 1280,
    introBanter: '「最终战！把年终大饼拍回董事长脸上，拿 N+1 起飞！」',
    isBossWave: true,
    dropCoffee: true,
    dropWaterJug: true,
    dropChair: true,
    crates: 2,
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
  const baseCount = Math.min(8, 3 + Math.floor(waveNum * 0.8));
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
    label: isBoss ? `无尽第 ${waveNum} 波 · 魔王加班突袭` : `无尽第 ${waveNum} 波 · 18:00 突围战`,
    triggerX: 300,
    arenaWidth: 1280,
    introBanter: isBoss ? '「想准点下班？先过我这一关！」' : '「拦路同事正在赶来，清光他们冲向电梯！」',
    isBossWave: isBoss,
    dropCoffee: waveNum % 2 === 1,
    dropWaterJug: true,
    dropChair: true,
    dropExtinguisher: waveNum % 2 === 0,
    crates: 2,
    spawns
  };
}
