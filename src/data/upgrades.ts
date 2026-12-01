import { UpgradeDef } from '../types';

export const WANG_UPGRADES: UpgradeDef[] = [
  {
    id: 'bowling_master',
    icon: '🎳',
    title: '甩锅保龄球',
    desc: '小王抓人或水桶砸飞撞到同事时引发爆裂连锁冲击，碰撞传递伤害 +80%！',
    maxStacks: 3
  },
  {
    id: 'air_juggle',
    icon: '🚀',
    title: '升职火箭连浮空',
    desc: '打中半空中被砸飞的同事伤害 +35%，并延长滞空浮空时间继续狂扁！',
    maxStacks: 3
  },
  {
    id: 'heavy_shockwave',
    icon: '💥',
    title: '铁拳震地余波',
    desc: '小王第4段重拳或 J-J-K 辞职升龙落地时轰出金红霸气震荡波击飞四周！',
    maxStacks: 2
  },
  {
    id: 'bento_loot',
    icon: '🍗',
    title: '加鸡腿外卖狂补',
    desc: '击倒同事高概率爆出热腾腾鸡腿盒饭（回血 +45 且暴涨 20% 血压）！',
    maxStacks: 2
  },
  {
    id: 'wig_master',
    icon: '👑',
    title: '总裁假发神级演技',
    desc: '每隔 2 拳提升对倒地小弟踩踏伤害 +40%，假发伪装震慑效果翻倍！',
    maxStacks: 2
  },
  {
    id: 'iced_americano',
    icon: '☕',
    title: '大杯浓缩续命',
    desc: '出拳与跑动速度 +15%，每次过波清场自动喝美式回血 25 点。',
    maxStacks: 3
  },
  {
    id: 'read_no_reply',
    icon: '👻',
    title: '已读不回鬼影步',
    desc: '按 L 闪避无敌帧更长，极限闪避立刻回复 18 血压并短暂增伤 40%！',
    maxStacks: 2
  },
  {
    id: 'high_pressure',
    icon: '💢',
    title: '血压高压沸腾',
    desc: '挨打或暴揍获得的怒气 +40%，如来暴走持续时间延长 3 秒！',
    maxStacks: 2
  },
  {
    id: 'paid_bathroom',
    icon: '🚽',
    title: '带薪摸鱼回血',
    desc: '每波清场瞬间回复 35 血，最大生命上限永久 +25。',
    maxStacks: 3
  },
  {
    id: 'boss_slayer',
    icon: '🔨',
    title: '以下犯上破盾手',
    desc: '对主管与董事长金色霸体护盾破坏效率翻倍，处决暴击伤害 +45%！',
    maxStacks: 2
  }
];

export const ZHANG_UPGRADES: UpgradeDef[] = [
  {
    id: 'keycap_storm',
    icon: '⌨️',
    title: '青轴键帽加特林',
    desc: '老张每次连击第3/4段前飞出追踪青轴机械键帽弹幕，远程横扫需求怪！',
    maxStacks: 2
  },
  {
    id: 'ctrl_a_vacuum',
    icon: '🧲',
    title: 'Ctrl+A 黑洞吸怪',
    desc: '按下重击 / Ctrl+Z 时瞬间把全屏 260px 内所有敌人吸到身前聚成一团！',
    maxStacks: 2
  },
  {
    id: 'keyboard_fury',
    icon: '⚡',
    title: '机械键盘超频重击',
    desc: '老张基础代码攻击力 +24%，重砸同时迸发一串带电机械键帽炸翻周围！',
    maxStacks: 3
  },
  {
    id: 'bug_shrinker',
    icon: '🐛',
    title: 'Bug 缩骨降维',
    desc: '老张触发「体型=0.45」缩骨 Bug 的概率大幅提升，且直接一脚踩碎 2 倍伤害！',
    maxStacks: 2
  },
  {
    id: 'black_pot_dodge',
    icon: '🍳',
    title: '甩锅进程爆炸雷',
    desc: '按 L 闪烁位移原地留下高爆甩锅线程雷，0.8秒后炸飞周围所有追兵！',
    maxStacks: 2
  },
  {
    id: 'shadow_clone',
    icon: '🧑‍💻',
    title: 'Ctrl+C 镜像协程分身',
    desc: '连击末段与 rm-rf 斩裂波额外召唤蓝光全栈分身协同砍击（伤害 +65%）！',
    maxStacks: 2
  },
  {
    id: 'firewall_reflect',
    icon: '🛡️',
    title: '防火墙反伤协议',
    desc: '每次完美闪避或挥拍弹回微信砖块，立刻引爆一圈电击矩阵晕住周围敌军！',
    maxStacks: 2
  },
  {
    id: 'bsod_overclock',
    icon: '💾',
    title: '404 内存泄漏电区',
    desc: '老张狂暴状态持续 +3 秒、蓝屏冲击波扩增 +40% 伤并大幅延长电压蓄能！',
    maxStacks: 2
  },
  {
    id: 'iced_americano',
    icon: '☕',
    title: '红牛熬夜提神包',
    desc: '老张挥键盘攻速 +15%、跑速 +15%，过关回血 25 点。',
    maxStacks: 3
  },
  {
    id: 'boss_slayer',
    icon: '🔨',
    title: 'Root 最高权限破盾',
    desc: '强行撕裂产品总监与 AI 主脑的金色系统护盾，破防期代码斩击 +45% 伤！',
    maxStacks: 2
  }
];

export const UPGRADES: UpgradeDef[] = [...WANG_UPGRADES, ...ZHANG_UPGRADES];

export function getUpgradesForCharacter(charId: string): UpgradeDef[] {
  return charId === 'laozhang' ? ZHANG_UPGRADES : WANG_UPGRADES;
}
