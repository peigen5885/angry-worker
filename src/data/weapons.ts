import { WeaponDef, WeaponId } from '../types';

export const WEAPONS: WeaponDef[] = [
  {
    id: 'native',
    slot: 1,
    icon: '👊',
    name: '本命职业技',
    profession: '职场打工人本色',
    archetype: '平衡核心',
    desc: '角色专属绝学（小王贴脸抓投摔打 / 老张键盘横扫 Ctrl+Z），高热切回本命时引爆散热蒸汽爆破！',
    synergyHint: '激光过热(≥60%)切回本命引爆蒸汽！',
    unlockCost: 0,
    upgradeBaseCost: 0,
    maxLevel: 1,
    color: '#ffcc33'
  },
  {
    id: 'mop',
    slot: 2,
    icon: '🧹',
    name: '保洁湿水大拖把',
    profession: '写字楼扫地阿姨神器',
    archetype: '地形控场 · 润湿',
    desc: '横扫留下大滩肥皂水渍让冲锋怪/Boss劈叉滑倒，并挂上「湿滑」状态！',
    synergyHint: '挂「湿滑」后切电击棒触发 2 倍高压连锁！',
    unlockCost: 140,
    upgradeBaseCost: 120,
    maxLevel: 3,
    color: '#38bdf8'
  },
  {
    id: 'tapegun',
    slot: 3,
    icon: '📦',
    name: '驿站封箱胶带枪',
    profession: '快递站站长神器',
    archetype: '中距强定身',
    desc: '高速发射强力透明胶带，将乱跑精英怪缠成木乃伊硬控 2.6 秒无法还手！',
    synergyHint: '捆住目标后切大铁勺或武士刀必出暴击！',
    unlockCost: 180,
    upgradeBaseCost: 140,
    maxLevel: 3,
    color: '#fbbf24'
  },
  {
    id: 'baton',
    slot: 4,
    icon: '⚡',
    name: '保安高压电击棒',
    profession: '大厦防暴保安神器',
    archetype: '极速感电连锁',
    desc: '超高攻速近战捅刺！第3击或K触发高压电弧自动弹射 3 名敌人，抽搐麻痹！',
    synergyHint: '挂「感电」后切武士刀触发 ⚡⚔️ 超导一闪！',
    unlockCost: 240,
    upgradeBaseCost: 170,
    maxLevel: 3,
    color: '#60a5fa'
  },
  {
    id: 'wok',
    slot: 5,
    icon: '🍳',
    name: '夜市爆炒黑铁勺',
    profession: '街头炒饭大爷神器',
    archetype: '爆燃颠飞重击',
    desc: '“当！”一声把人当炒饭颠上半空；按K化身喷火器连吐烈焰火球持久灼烧！',
    synergyHint: '点燃胶带捆住的目标引爆红温炸裂！',
    unlockCost: 280,
    upgradeBaseCost: 190,
    maxLevel: 3,
    color: '#f97316'
  },
  {
    id: 'katana',
    slot: 6,
    icon: '⚔️',
    name: '黑曜居合武士刀',
    profession: '剑道社加班狂人神器',
    archetype: '居合贯穿暴击',
    desc: '宽幅雪亮月牙刀光斩裂前排；按K化作白光瞬间穿梭敌阵，留延迟十字血花斩痕！',
    synergyHint: '斩「感电 / 胶带」目标直接打出 2 倍暴击一闪！',
    unlockCost: 380,
    upgradeBaseCost: 240,
    maxLevel: 3,
    color: '#e879f9'
  },
  {
    id: 'laser',
    slot: 7,
    icon: '🔫',
    name: '聚能等离子激光枪',
    profession: '科研所熬夜博士神器',
    archetype: '全屏穿甲重炮',
    desc: '按J连射穿透红光激光脉冲；按K蓄能轰出横贯全屏高能激光大炮！连续射击会涨热量，过热切其他武器冷却！',
    synergyHint: '过热(≥60%)瞬间切近战触发 🔥 散热全屏震波！',
    unlockCost: 500,
    upgradeBaseCost: 300,
    maxLevel: 3,
    color: '#fb7185'
  }
];

export function getWeaponDef(id: WeaponId): WeaponDef {
  return WEAPONS.find((w) => w.id === id) ?? WEAPONS[0];
}
