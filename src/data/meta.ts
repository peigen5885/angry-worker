import { WeaponId } from '../types';
import { getWeaponDef } from './weapons';

export interface MetaItemDef {
  id:
    | 'meta_hp'
    | 'meta_atk'
    | 'meta_rage'
    | 'meta_chair'
    | 'meta_combo'
    | 'meta_bounty'
    | 'meta_ally'
    | 'meta_arsenal'
    | 'meta_awaken';
  icon: string;
  name: string;
  desc: string;
  maxLevel: number;
  baseCost: number;
  stepCost: number;
}

export interface TrophyDef {
  id: 'punch_clock' | 'hr_badge' | 'boss_wig' | 'sss_rank' | 'hell_clear';
  icon: string;
  name: string;
  desc: string;
}

export interface MetaSaveState {
  coins: number;
  hellUnlocked: boolean;
  levels: Record<MetaItemDef['id'], number>;
  unlockedWeapons: WeaponId[];
  weaponLevels: Partial<Record<WeaponId, number>>;
  trophies: string[];
}

export const META_ITEMS: MetaItemDef[] = [
  {
    id: 'meta_ally',
    icon: '🤝',
    name: '雇佣外包临时工',
    desc: '开局与每层召唤背锅小弟 AI 帮你冲锋群殴、分担Boss火力！（2级攻击翻倍）',
    maxLevel: 2,
    baseCost: 90,
    stepCost: 130
  },
  {
    id: 'meta_arsenal',
    icon: '🏌️',
    name: '违禁兵器空投库',
    desc: '1级解锁「黄金高尔夫球杆」全垒打穿屏；2级额外解锁「加特林红订书机」！',
    maxLevel: 2,
    baseCost: 85,
    stepCost: 120
  },
  {
    id: 'meta_awaken',
    icon: '🔱',
    name: '奥义 · 终极觉醒',
    desc: '如来神掌落地留持续灼烧佛光法阵；老张 404 蓝屏后留漏电代码雷区！',
    maxLevel: 1,
    baseCost: 150,
    stepCost: 150
  },
  {
    id: 'meta_hp',
    icon: '❤️',
    name: '防猝死护心丹',
    desc: '开局生命上限永久 +35/级，硬扛 996 魔鬼加班连环轰炸！',
    maxLevel: 5,
    baseCost: 50,
    stepCost: 45
  },
  {
    id: 'meta_atk',
    icon: '🥊',
    name: '黑化重拳特训',
    desc: '全角色基础伤害永久 +14%/级，更快敲碎高难 Boss 多管护盾！',
    maxLevel: 5,
    baseCost: 60,
    stepCost: 55
  },
  {
    id: 'meta_rage',
    icon: '💢',
    name: '一点就着体质',
    desc: '开局初始血压值 +25%/级，进场立刻拍桌大招糊脸！',
    maxLevel: 3,
    baseCost: 70,
    stepCost: 65
  },
  {
    id: 'meta_chair',
    icon: '🪑',
    name: '工位藏好折凳',
    desc: '第1级开局自带折凳，第2级额外空投干粉灭火器！',
    maxLevel: 2,
    baseCost: 75,
    stepCost: 95
  },
  {
    id: 'meta_combo',
    icon: '🔥',
    name: '社畜肌肉记忆',
    desc: '连击不断档时间 +1.5秒/级，稳冲 SSS 暴走战神！',
    maxLevel: 3,
    baseCost: 65,
    stepCost: 60
  },
  {
    id: 'meta_bounty',
    icon: '💰',
    name: '劳动仲裁专家',
    desc: '每局结算 N+1 赔偿金永久 +30%/级，越打越富！',
    maxLevel: 4,
    baseCost: 75,
    stepCost: 70
  }
];

export const TROPHIES: TrophyDef[] = [
  { id: 'punch_clock', icon: '⏰', name: '打卡机残骸', desc: '打穿第1关早高峰打卡区' },
  { id: 'hr_badge', icon: '🪪', name: '考勤专员工牌', desc: '击败第3关三管血考勤专员 Boss' },
  { id: 'boss_wig', icon: '👑', name: '董事长假发 & N+1', desc: '天台击败终极画饼董事长通关' },
  { id: 'sss_rank', icon: '⚡', name: '疯批战神证书', desc: '单局最高连击达到 24 以上 (SS)' },
  { id: 'hell_clear', icon: '💀', name: '996地狱幸存者', desc: '在「996魔鬼加班」高难下打穿写字楼' }
];

const META_STORAGE_KEY = 'angry_worker_meta_v5';

function defaultSave(): MetaSaveState {
  return {
    coins: 80,
    hellUnlocked: false,
    levels: {
      meta_ally: 0,
      meta_arsenal: 0,
      meta_awaken: 0,
      meta_hp: 0,
      meta_atk: 0,
      meta_rage: 0,
      meta_chair: 0,
      meta_combo: 0,
      meta_bounty: 0
    },
    unlockedWeapons: ['native'],
    weaponLevels: { native: 1 },
    trophies: []
  };
}

export function loadMetaState(): MetaSaveState {
  const base = defaultSave();
  try {
    const raw = localStorage.getItem(META_STORAGE_KEY) || localStorage.getItem('angry_worker_meta_v3');
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<MetaSaveState>;
    const unlocked = Array.isArray(parsed.unlockedWeapons) && parsed.unlockedWeapons.length > 0
      ? parsed.unlockedWeapons
      : ['native'];
    if (!unlocked.includes('native')) unlocked.unshift('native');
    return {
      coins: typeof parsed.coins === 'number' ? Math.max(0, parsed.coins) : base.coins,
      hellUnlocked: Boolean(parsed.hellUnlocked),
      levels: { ...base.levels, ...(parsed.levels ?? {}) },
      unlockedWeapons: unlocked as WeaponId[],
      weaponLevels: { ...base.weaponLevels, ...(parsed.weaponLevels ?? {}) },
      trophies: Array.isArray(parsed.trophies) ? parsed.trophies : []
    };
  } catch {
    return base;
  }
}

export function saveMetaState(state: MetaSaveState): void {
  try {
    localStorage.setItem(META_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function getMetaUpgradeCost(item: MetaItemDef, currentLevel: number): number {
  return item.baseCost + currentLevel * item.stepCost;
}

export function buyMetaUpgrade(id: MetaItemDef['id']): { ok: boolean; state: MetaSaveState } {
  const state = loadMetaState();
  const item = META_ITEMS.find((m) => m.id === id);
  if (!item) return { ok: false, state };
  const lvl = state.levels[id] ?? 0;
  if (lvl >= item.maxLevel) return { ok: false, state };
  const cost = getMetaUpgradeCost(item, lvl);
  if (state.coins < cost) return { ok: false, state };

  state.coins -= cost;
  state.levels[id] = lvl + 1;
  saveMetaState(state);
  return { ok: true, state };
}

export function getWeaponNextCost(id: WeaponId, state: MetaSaveState): number | null {
  const def = getWeaponDef(id);
  const owned = state.unlockedWeapons.includes(id);
  if (!owned) return def.unlockCost;
  const lvl = state.weaponLevels[id] ?? 1;
  if (lvl >= def.maxLevel) return null;
  return def.upgradeBaseCost + (lvl - 1) * 140;
}

export function buyOrUpgradeWeapon(id: WeaponId): { ok: boolean; state: MetaSaveState } {
  const state = loadMetaState();
  const def = getWeaponDef(id);
  const cost = getWeaponNextCost(id, state);
  if (cost === null || state.coins < cost) return { ok: false, state };

  state.coins -= cost;
  if (!state.unlockedWeapons.includes(id)) {
    state.unlockedWeapons.push(id);
    state.weaponLevels[id] = 1;
  } else {
    state.weaponLevels[id] = Math.min(def.maxLevel, (state.weaponLevels[id] ?? 1) + 1);
  }
  saveMetaState(state);
  return { ok: true, state };
}
