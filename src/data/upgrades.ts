import { UpgradeDef } from '../types';

export const UPGRADES: UpgradeDef[] = [
  {
    id: 'bowling_master',
    icon: '🎳',
    title: '甩锅保龄球',
    desc: '扔出去的敌人或水桶撞到其他同事时，产生爆炸冲击波，传递伤害 +80%！',
    maxStacks: 3
  },
  {
    id: 'air_juggle',
    icon: '🚀',
    title: 'KPI 升天连击',
    desc: '命中浮空中的敌人伤害提升 35%，且稍微延长敌人的滞空时间。',
    maxStacks: 3
  },
  {
    id: 'read_no_reply',
    icon: '👻',
    title: '已读不回步法',
    desc: '摸鱼闪避无敌时间更长，完美闪避后立刻回复 18 点血压并短暂提升 40% 攻击力。',
    maxStacks: 2
  },
  {
    id: 'iced_americano',
    icon: '☕',
    title: '浓缩冰美式续命',
    desc: '移动速度与出拳速度永久提升 15%，开局与过波自动回血 25 点。',
    maxStacks: 3
  },
  {
    id: 'high_pressure',
    icon: '💢',
    title: '早八高压锅',
    desc: '攻击和挨打获得的血压值 +40%，狂暴状态持续时间延长 3 秒。',
    maxStacks: 2
  },
  {
    id: 'heavy_shockwave',
    icon: '💥',
    title: '拍桌震荡波',
    desc: '重击与连招第4段落地砸地时，额外放出范围震荡波击倒周围敌人。',
    maxStacks: 2
  },
  {
    id: 'paid_bathroom',
    icon: '🚽',
    title: '带薪如厕艺术',
    desc: '每波清场瞬间回复 35 点生命，最大生命值上限永久 +25。',
    maxStacks: 3
  },
  {
    id: 'keyboard_fury',
    icon: '⚡',
    title: '键盘侠连打',
    desc: '基础攻击力 +22%，暴击时额外蹦出一串机械键帽炸伤近身敌人。',
    maxStacks: 3
  },
  {
    id: 'shadow_clone',
    icon: '👥',
    title: '分身摸鱼术',
    desc: '连击第4拳与 J-J-K 派生终结技召唤社畜分身协同暴击（范围伤害 +65%）！',
    maxStacks: 2
  },
  {
    id: 'ctrl_a_vacuum',
    icon: '🧲',
    title: '吸星大法 Ctrl+A',
    desc: '每次重击自动把周围 240px 内的同事吸附到身前聚成一团暴打！',
    maxStacks: 2
  },
  {
    id: 'bento_loot',
    icon: '🍗',
    title: '猪脚饭外卖补贴',
    desc: '击倒同事大概率爆出热腾腾大鸡腿便当（拾取回血 +40 并狂涨 20% 血压）！',
    maxStacks: 2
  },
  {
    id: 'keycap_storm',
    icon: '⌨️',
    title: '键帽弹幕加特林',
    desc: '每拳第3/4段前飞出 3 枚追踪机械键帽，边打边远程轰飞周围同事！',
    maxStacks: 2
  },
  {
    id: 'black_pot_dodge',
    icon: '🍳',
    title: '甩锅留雷步法',
    desc: '按 L 闪避原地甩出一口高温黑锅，1秒后爆轰弹飞周围所有追兵！',
    maxStacks: 2
  },
  {
    id: 'boss_slayer',
    icon: '🔨',
    title: '以下犯上破盾专精',
    desc: '对精英与 Boss 金色霸体护盾破坏速度翻倍，破防期间暴击伤害 +45%！',
    maxStacks: 2
  }
];
