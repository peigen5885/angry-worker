export interface MetaItemDef {
  id: 'meta_hp' | 'meta_atk' | 'meta_rage' | 'meta_chair' | 'meta_combo' | 'meta_bounty';
  icon: string;
  name: string;
  desc: string;
  maxLevel: number;
  baseCost: number;
  stepCost: number;
}

export interface TrophyDef {
  id: 'punch_clock' | 'hr_badge' | 'boss_wig' | 'sss_rank';
  icon: string;
  name: string;
  desc: string;
}

export interface MetaSaveState {
  coins: number;
  levels: Record<MetaItemDef['id'], number>;
  trophies: string[];
}

export const META_ITEMS: MetaItemDef[] = [
  {
    id: 'meta_hp',
    icon: '❤️',
    name: '防猝死护心丹',
    desc: '开局生命上限永久 +30/级，扛住董事长画大饼轰炸！',
    maxLevel: 5,
    baseCost: 50,
    stepCost: 45
  },
  {
    id: 'meta_atk',
    icon: '🥊',
    name: '黑化重拳特训',
    desc: '全角色基础伤害永久 +12%/级，拳拳到肉加速清场！',
    maxLevel: 5,
    baseCost: 60,
    stepCost: 55
  },
  {
    id: 'meta_rage',
    icon: '💢',
    name: '一点就着体质',
    desc: '开局初始血压值 +20%/级，进门没多久就能开大或E震飞！',
    maxLevel: 3,
    baseCost: 70,
    stepCost: 65
  },
  {
    id: 'meta_chair',
    icon: '🪑',
    name: '工位藏好折凳',
    desc: '第1级开局脚边放好折凳，第2级额外空投干粉灭火器！',
    maxLevel: 2,
    baseCost: 85,
    stepCost: 110
  },
  {
    id: 'meta_combo',
    icon: '🔥',
    name: '社畜肌肉记忆',
    desc: '连击不断档时间 +1.4秒/级，轻松冲上 SS / SSS 评阶！',
    maxLevel: 3,
    baseCost: 65,
    stepCost: 60
  },
  {
    id: 'meta_bounty',
    icon: '💰',
    name: '劳动仲裁专家',
    desc: '每局结算 N+1 赔偿金永久 +25%/级，滚雪球暴富！',
    maxLevel: 4,
    baseCost: 75,
    stepCost: 70
  }
];

export const TROPHIES: TrophyDef[] = [
  { id: 'punch_clock', icon: '⏰', name: '打卡机残骸', desc: '砸穿早高峰打卡防线（打过第2波）' },
  { id: 'hr_badge', icon: '🪪', name: '考勤专员工牌', desc: '暴打冷面考勤专员 Boss' },
  { id: 'boss_wig', icon: '👑', name: '董事长假发 & N+1', desc: '天台击败终极画饼董事长通关' },
  { id: 'sss_rank', icon: '⚡', name: '疯批战神证书', desc: '单局最高连击达到 24 以上 (SS)' }
];

const META_STORAGE_KEY = 'angry_worker_meta_v3';

function defaultSave(): MetaSaveState {
  return {
    coins: 60,
    levels: {
      meta_hp: 0,
      meta_atk: 0,
      meta_rage: 0,
      meta_chair: 0,
      meta_combo: 0,
      meta_bounty: 0
    },
    trophies: []
  };
}

export function loadMetaState(): MetaSaveState {
  const base = defaultSave();
  try {
    const raw = localStorage.getItem(META_STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<MetaSaveState>;
    return {
      coins: typeof parsed.coins === 'number' ? Math.max(0, parsed.coins) : base.coins,
      levels: { ...base.levels, ...(parsed.levels ?? {}) },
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
    // ignore storage quota errors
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
