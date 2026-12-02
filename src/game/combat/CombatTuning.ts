import { PlayableCharacterId } from '../../types';

export interface HitStopConfig {
  light: number;
  heavy: number;
  finisher: number;
  execution: number;
}

export const HIT_STOP_SECONDS: HitStopConfig = {
  light: 0.04,
  heavy: 0.085,
  finisher: 0.12,
  execution: 0.15
};

export const HIT_FLASH_SECONDS = 0.075;
export const INPUT_BUFFER_SECONDS = 0.16;
export const DODGE_ATTACK_WINDOW_SECONDS = 0.36;

export interface HeroCombatSpec {
  id: PlayableCharacterId;
  accentColor: number;
  accentHex: string;
  weaponLabel: string;
  sigName: string;
  sigReadyToast: string;
  bossLineupLabel: string;
}

export const HERO_COMBAT_SPECS: Record<PlayableCharacterId, HeroCombatSpec> = {
  xiaowang: {
    id: 'xiaowang',
    accentColor: 0xff4b2b,
    accentHex: '#ff4b2b',
    weaponLabel: '👊 铁拳 + 十米折凳',
    sigName: 'N+1 全额赔付巨印',
    sigReadyToast: '本命十米折凳',
    bossLineupLabel: '考勤专员 ➔ 画饼董事长'
  },
  laozhang: {
    id: 'laozhang',
    accentColor: 0x24d2ff,
    accentHex: '#24d2ff',
    weaponLabel: '⌨️ 青轴机械键盘巨剑',
    sigName: 'sudo rm -rf / 时停引爆',
    sigReadyToast: '本命时停',
    bossLineupLabel: '否决总监 ➔ CTO ➔ AI主脑'
  },
  xiaoge: {
    id: 'xiaoge',
    accentColor: 0xffcc33,
    accentHex: '#ffcc33',
    weaponLabel: '📦 防爆保温箱 + 疾风滑铲',
    sigName: '极速免单·全屏风火轮风暴',
    sigReadyToast: '本命极速风暴',
    bossLineupLabel: '苛刻站长 ➔ 超时算法中枢'
  },
  amei: {
    id: 'amei',
    accentColor: 0xc850ff,
    accentHex: '#c850ff',
    weaponLabel: '🖊️ 两米数位压感笔长矛',
    sigName: '终稿V99·全屏图层裁切',
    sigReadyToast: '本命图层裁切',
    bossLineupLabel: '4A空降总监 ➔ 甲方大鳄'
  }
};
