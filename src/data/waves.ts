import { WaveDef } from '../types';

export const STORY_WAVES: WaveDef[] = [
  {
    id: 1,
    label: '第 1 幕 · 09:05 打卡机前大拥堵',
    triggerX: 240,
    arenaWidth: 1280,
    introBanter: '「滴！迟到1秒扣500全勤！早八基础，全勤没了就不基础！」',
    storyBeat: {
      timeLabel: '第一幕 · 09:05 · 门口打卡机',
      title: '全勤奖保卫战：迟到一秒算旷工？',
      line: '电梯限流+门口挤满打卡同事，眼睁睁看着 09:00:01 跳表！今天先把堵门的全部掀翻！'
    },
    dropCoffee: true,
    spawns: [
      { kind: 'intern', count: 3, side: 'right' },
      { kind: 'coffee_rush', count: 1, side: 'right' }
    ]
  },
  {
    id: 2,
    label: '第 2 幕 · 11:30 工位信息黑洞',
    triggerX: 880,
    arenaWidth: 1280,
    introBanter: '「好折凳！藏在工位底下随手抄起！最后一杯冰美式归我了！」',
    storyBeat: {
      timeLabel: '第二幕 · 11:30 · 工位咖啡区',
      title: '七大武器之首：工位好折凳！',
      line: '微信群 99+ 条「在吗」「把第18版改回第1版」，连冰美式都被插队抢光！靠近绿色折凳按 K 抄起来砸！'
    },
    dropWaterJug: true,
    dropChair: true,
    spawns: [
      { kind: 'intern', count: 2, side: 'both' },
      { kind: 'coffee_rush', count: 2, side: 'right' },
      { kind: 'ppt_slinger', count: 1, side: 'right' }
    ]
  },
  {
    id: 3,
    label: '第 3 幕 · 15:00 会议室颗粒度对齐',
    triggerX: 1520,
    arenaWidth: 1280,
    introBanter: '「今天这个会只占大家 5 分钟（已经连开了两小时）」',
    storyBeat: {
      timeLabel: '第三幕 · 15:00 · 玻璃大会议室',
      title: '降本增效：一头驴拉三头驴的磨',
      line: '甩锅主管端着 PPT 喊着“上下同欲”“底层逻辑”扑过来了——用功夫让他亲自闭环！'
    },
    dropCoffee: true,
    dropChair: true,
    spawns: [
      { kind: 'intern', count: 2, side: 'left' },
      { kind: 'ppt_slinger', count: 2, side: 'right' },
      { kind: 'blame_elite', count: 1, side: 'right' }
    ]
  },
  {
    id: 4,
    label: '第 4 幕 · 18:01 借贷式调休走廊',
    triggerX: 2160,
    arenaWidth: 1280,
    introBanter: '「放一天调休前后各连上六天！谁把茶水间折凳和水桶都拎出来了？！」',
    storyBeat: {
      timeLabel: '第四幕 · 18:01 · 走廊突围',
      title: '借贷式休假？今天准点打卡下班！',
      line: '18:00 刚过就被喊住“自愿共建一小时”！抄起折凳和水桶杀穿走廊，直奔电梯口！'
    },
    dropWaterJug: true,
    dropCoffee: true,
    dropChair: true,
    spawns: [
      { kind: 'coffee_rush', count: 3, side: 'both' },
      { kind: 'ppt_slinger', count: 2, side: 'right' },
      { kind: 'blame_elite', count: 1, side: 'left' }
    ]
  },
  {
    id: 5,
    label: '第 5 幕 · 20:30 考勤冷面专员截杀',
    triggerX: 2800,
    arenaWidth: 1280,
    introBanter: '「想拿 N+1 还是想保全勤奖？先把上个月调休补班单签了！」',
    storyBeat: {
      timeLabel: '第五幕 · 20:30 · 考勤审核闸机口',
      title: 'Boss 战：冷面考勤专员现身！',
      line: '拿着扣款单与请假条审核权的小 Boss 堵死了闸机口，躲开她的红区冲锋直接重击反杀！'
    },
    isBossWave: true,
    dropCoffee: true,
    dropChair: true,
    spawns: [
      { kind: 'boss_hr', count: 1, side: 'right' },
      { kind: 'intern', count: 2, side: 'both' }
    ]
  },
  {
    id: 6,
    label: '终极决战 · 23:59 画饼董事长天台战',
    triggerX: 3440,
    arenaWidth: 1280,
    introBanter: '「最终战！把董事长的十年上市大饼拍回他脸上，抢回 N+1 荣归故里！」',
    storyBeat: {
      timeLabel: '终极一战 · 23:59 · 董事长办公室',
      title: '终极魔王：画饼董事长亲临！',
      line: '“大家要看长远不要计较窝囊费！”——别消化他的饼了，用全屏如来神掌给他来一场 N+1 毕业典礼！'
    },
    isBossWave: true,
    dropCoffee: true,
    dropWaterJug: true,
    dropChair: true,
    spawns: [
      { kind: 'boss_pie', count: 1, side: 'right' },
      { kind: 'blame_elite', count: 1, side: 'left' },
      { kind: 'coffee_rush', count: 2, side: 'both' }
    ]
  }
];

export function buildEndlessWave(waveNum: number): WaveDef {
  const isBoss = waveNum % 3 === 0;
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
    label: isBoss ? `无尽第 ${waveNum} 波 · 魔王加班突袭` : `无尽第 ${waveNum} 波 · 18:00 突围战`,
    triggerX: 400,
    arenaWidth: 1280,
    introBanter: isBoss ? '「想准点下班？先过我这一关！」' : '「拦路同事正在赶来，清光他们冲向电梯！」',
    isBossWave: isBoss,
    dropCoffee: waveNum % 2 === 1,
    dropWaterJug: true,
    spawns
  };
}
