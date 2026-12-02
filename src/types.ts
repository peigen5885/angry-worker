export type GameMode = 'story' | 'hell996' | 'endless';

export type PlayableCharacterId = 'xiaowang' | 'laozhang' | 'xiaoge' | 'amei';

export type WeaponId = 'native' | 'mop' | 'tapegun' | 'baton' | 'wok' | 'katana' | 'laser';

export interface WeaponDef {
  id: WeaponId;
  slot: number;
  icon: string;
  name: string;
  profession: string;
  archetype: string;
  desc: string;
  synergyHint: string;
  unlockCost: number;
  upgradeBaseCost: number;
  maxLevel: number;
  color: string;
}

export interface CharacterProfile {
  id: string;
  name: string;
  title: string;
  emoji: string;
  badgeColor: string;
  unlocked: boolean;
  description: string;
  ultimateName: string;
  heavyLabel: string;
  maxHp: number;
  walkSpeed: number;
  runSpeed: number;
  attackPower: number;
  attackRange: number;
  shirtColor: number;
  tieColor: number;
  hairColor: number;
  hasGlasses: boolean;
  weaponType: 'fist' | 'keyboard' | 'stylus' | 'box';
}

export interface UpgradeDef {
  id: string;
  icon: string;
  title: string;
  desc: string;
  maxStacks: number;
}

export type EnemyKind =
  | 'intern'
  | 'coffee_rush'
  | 'ppt_slinger'
  | 'shield_guard'
  | 'blame_elite'
  | 'pm_grunt'
  | 'qa_shield'
  | 'ops_rusher'
  | 'gate_guard'
  | 'dispatcher'
  | 'revision_clerk'
  | 'client_exec'
  | 'boss_hr'
  | 'boss_pm'
  | 'boss_cto'
  | 'boss_ai_core'
  | 'boss_pie'
  | 'boss_station'
  | 'boss_algo'
  | 'boss_4a'
  | 'boss_client_king';
export type StageBiome =
  | 'office'
  | 'conference'
  | 'night'
  | 'rooftop'
  | 'scrum'
  | 'server'
  | 'matrix'
  | 'aicore'
  | 'xg_gate'
  | 'xg_station'
  | 'xg_highway'
  | 'xg_hub'
  | 'am_studio'
  | 'am_printing'
  | 'am_gallery'
  | 'am_tower';

export interface DialogLine {
  speaker: 'player' | 'leader' | 'hr' | 'ceo';
  name: string;
  text: string;
}

export interface RouteChoice {
  id: string;
  tag: string;
  title: string;
  desc: string;
  effect: 'elite_double' | 'pantry_heal' | 'printer_boom' | 'server_rage';
}

export interface WaveSpawnEntry {
  kind: EnemyKind;
  count: number;
  side: 'left' | 'right' | 'both';
}

export interface LiveSkitConfig {
  kind: 'bully_intern' | 'boast_boss';
  bullyName: string;
  bullyLine: string;
  victimLine?: string;
  rewardText?: string;
}

export interface WaveDef {
  id: number;
  biome: StageBiome;
  label: string;
  triggerX: number;
  arenaWidth: number;
  introBanter?: string;
  cutscene?: DialogLine[];
  careerCutscene?: Partial<Record<PlayableCharacterId, DialogLine[]>>;
  skit?: LiveSkitConfig;
  victoryCutscene?: DialogLine[];
  routeChoices?: RouteChoice[];
  spawns: WaveSpawnEntry[];
  subWaves?: WaveSpawnEntry[][];
  dropCoffee?: boolean;
  dropWaterJug?: boolean;
  dropChair?: boolean;
  dropExtinguisher?: boolean;
  dropGolf?: boolean;
  dropStapler?: boolean;
  dropWig?: boolean;
  crates?: number;
  printers?: number;
  pcs?: number;
  shredders?: number;
  microwaves?: number;
  wechatRain?: boolean;
  isBossWave?: boolean;
}

export interface StorySlide {
  badge: string;
  speaker: string;
  text: string;
}

export interface RunSummary {
  victory: boolean;
  mode: GameMode;
  characterName: string;
  score: number;
  maxCombo: number;
  kills: number;
  waveReached: number;
  upgrades: string[];
  coinsEarned: number;
  newTrophies: string[];
  endingTitle?: string;
  endingDesc?: string;
}
