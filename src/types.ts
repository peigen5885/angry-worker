export type GameMode = 'story' | 'endless';

export type PlayableCharacterId = 'xiaowang' | 'laozhang' | 'xiaoge' | 'amei';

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

export type EnemyKind = 'intern' | 'coffee_rush' | 'ppt_slinger' | 'blame_elite' | 'boss_hr' | 'boss_pie';

export interface WaveSpawnEntry {
  kind: EnemyKind;
  count: number;
  side: 'left' | 'right' | 'both';
}

export interface WaveDef {
  id: number;
  label: string;
  triggerX: number;
  arenaWidth: number;
  introBanter?: string;
  storyBeat?: {
    timeLabel: string;
    title: string;
    line: string;
  };
  spawns: WaveSpawnEntry[];
  dropCoffee?: boolean;
  dropWaterJug?: boolean;
  dropChair?: boolean;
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
}
