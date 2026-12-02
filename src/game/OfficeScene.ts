import Phaser from 'phaser';
import { sfx } from '../audio/sfx';
import {
  ATTACK_BANTERS,
  BOSS_INTRO_LINES,
  CHARACTER_RAGE_LINES,
  HURT_BANTERS,
  NPC_NAMES
} from '../data/banter';
import { getCharacterById } from '../data/characters';
import { loadMetaState, MetaSaveState, saveMetaState } from '../data/meta';
import { getUpgradesForCharacter, UPGRADES } from '../data/upgrades';
import { getWeaponDef, WEAPONS } from '../data/weapons';
import { buildEndlessWave, getCampaignWaves } from '../data/waves';
import { ensureGameTextures, preloadGameAssets, preloadLateAssets } from '../graphics/spriteFactory';
import { InputManager } from '../input/InputManager';
import {
  CharacterProfile,
  DialogLine,
  EnemyKind,
  GameMode,
  LiveSkitConfig,
  PlayableCharacterId,
  RouteChoice,
  RunSummary,
  StageBiome,
  UpgradeDef,
  WaveDef,
  WaveSpawnEntry,
  WeaponId
} from '../types';
import { BossSceneBridge, runBossSpecialAction } from './bosses/BossController';
import { DODGE_ATTACK_WINDOW_SECONDS, HIT_FLASH_SECONDS, HIT_STOP_SECONDS } from './combat/CombatTuning';
import { createFighterVisual, Fighter, FighterRigConfig, syncFighterVisual } from './FighterEntity';

export interface HudSnapshot {
  hp: number;
  maxHp: number;
  rage: number;
  score: number;
  combo: number;
  styleRank: string;
  waveLabel: string;
  coffeeTimer: number;
  rageActive: boolean;
  heavyLabel: string;
  lightLabel: string;
  equippedWeapon: WeaponId;
  unlockedWeapons: WeaponId[];
  laserHeat: number;
  signatureReady: boolean;
  timeStopActive: boolean;
  runCoins: number;
  bossName: string | null;
  bossHp: number;
  bossMaxHp: number;
  bossArmor: number;
  bossMaxArmor: number;
  bossCanExecute: boolean;
}

export interface SceneCallbacks {
  onLoadProgress: (pct: number, fileLabel: string) => void;
  onLoadComplete: () => void;
  onHudUpdate: (hud: HudSnapshot) => void;
  onToast: (msg: string) => void;
  onRequestDialog: (lines: DialogLine[], onDone: () => void) => void;
  onRequestRoute: (choices: RouteChoice[], onPick: (route: RouteChoice) => void) => void;
  onRequestUpgrade: (choices: UpgradeDef[], onPick: (upgradeId: string) => void) => void;
  onRunEnd: (summary: RunSummary) => void;
}

interface FloorProp {
  id: string;
  kind: 'coffee' | 'waterjug' | 'chair' | 'extinguisher' | 'bento' | 'golf' | 'stapler' | 'coin' | 'wig';
  gx: number;
  gy: number;
  gz: number;
  vx: number;
  vy: number;
  vz: number;
  thrown: boolean;
  hitIds: Set<string>;
  shadow: Phaser.GameObjects.Image;
  sprite: Phaser.GameObjects.Image;
}

interface DestructibleCrate {
  id: string;
  kind: 'crate' | 'printer' | 'pc';
  crate: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Image;
  gx: number;
  gy: number;
  hp: number;
}

interface ArenaHazard {
  id: string;
  kind: 'shredder' | 'microwave' | 'wet_floor';
  gx: number;
  gy: number;
  sprite: Phaser.GameObjects.Image;
  shadow?: Phaser.GameObjects.Image;
  cooldown: number;
  life?: number;
}

interface WechatBrick {
  sprite: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Image;
  gx: number;
  gy: number;
  gz: number;
  vx: number;
  vz: number;
  reflected: boolean;
  life: number;
  hitIds: Set<string>;
}

interface EndingProp {
  key: 'chair' | 'safe' | 'breaker';
  title: string;
  desc: string;
  bonusCoins: number;
  sprite: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  gx: number;
  gy: number;
}

interface AwakenedZone {
  gx: number;
  gy: number;
  radius: number;
  life: number;
  tickTimer: number;
  isCode: boolean;
  circle: Phaser.GameObjects.Ellipse;
}

interface BlackPotMine {
  sprite: Phaser.GameObjects.Image;
  gx: number;
  gy: number;
  timer: number;
}

interface KeycapMissile {
  sprite: Phaser.GameObjects.Image;
  gx: number;
  gy: number;
  vx: number;
  vy: number;
  life: number;
  hitIds: Set<string>;
}

interface WeaponShotProjectile {
  kind: 'laser' | 'laser_cannon' | 'tape' | 'fireball';
  sprite: Phaser.GameObjects.Image;
  gx: number;
  gy: number;
  vx: number;
  dmg: number;
  life: number;
  pierce: boolean;
  hitIds: Set<string>;
}

interface BoomerangBox {
  sprite: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Image;
  gx: number;
  gy: number;
  vx: number;
  returning: boolean;
  timer: number;
  hitOutIds: Set<string>;
  hitBackIds: Set<string>;
}

interface SlowZone {
  gx: number;
  gy: number;
  radius: number;
  life: number;
  circle: Phaser.GameObjects.Ellipse;
}

interface PsdBomb {
  sprite: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Image;
  gx: number;
  gy: number;
  gz: number;
  vz: number;
  exploded: boolean;
}

interface PaperProjectile {
  gx: number;
  gy: number;
  gz: number;
  vx: number;
  vy?: number;
  damage: number;
  slowsPlayer: boolean;
  life: number;
  shadow: Phaser.GameObjects.Image;
  sprite: Phaser.GameObjects.Image;
}

interface PieTrap {
  gx: number;
  gy: number;
  timer: number;
  duration: number;
  radius: number;
  damage: number;
  pullStrength?: number;
  outer: Phaser.GameObjects.Arc;
  inner: Phaser.GameObjects.Arc;
  label: Phaser.GameObjects.Text;
}

interface FloatingParticle {
  sprite: Phaser.GameObjects.Image;
  gx: number;
  gy: number;
  gz: number;
  vx: number;
  vy: number;
  vz: number;
  rotSpeed: number;
  life: number;
}

export interface SceneStartConfig {
  mode: GameMode;
  characterId: string;
}

const VIRTUAL_W = 1280;
const VIRTUAL_H = 720;
const FLOOR_MIN_Y = 476;
const FLOOR_MAX_Y = 680;
const GRAVITY = 2400;

export class OfficeScene extends Phaser.Scene {
  private inputMgr!: InputManager;
  private callbacks!: SceneCallbacks;
  private startCfg!: SceneStartConfig;
  private profile!: CharacterProfile;

  private worldWidth = 3960;
  private arenaMinX = 0;
  private arenaMaxX = 1280;
  private cameraLocked = false;
  private camX = 0;

  private player!: Fighter;
  private enemies: Fighter[] = [];
  private props: FloorProp[] = [];
  private crates: DestructibleCrate[] = [];
  private projectiles: PaperProjectile[] = [];
  private pieTraps: PieTrap[] = [];
  private particles: FloatingParticle[] = [];
  private boomerangs: BoomerangBox[] = [];
  private slowZones: SlowZone[] = [];
  private psdBombs: PsdBomb[] = [];
  private blackPots: BlackPotMine[] = [];
  private keycapMissiles: KeycapMissile[] = [];
  private weaponShots: WeaponShotProjectile[] = [];
  private hazards: ArenaHazard[] = [];
  private wechatBricks: WechatBrick[] = [];
  private awakenedZones: AwakenedZone[] = [];
  private floorDecals: Phaser.GameObjects.Image[] = [];
  private allies: Fighter[] = [];
  private endingProps: EndingProp[] = [];
  private endingChoiceActive = false;
  private chosenEndingTitle?: string;
  private chosenEndingDesc?: string;

  private laserHeat = 0;
  private laserOverheatTimer = 0;
  private timeStopTimer = 0;
  private timeStopCurtain?: Phaser.GameObjects.Rectangle;
  private timeStopMarkedIds = new Set<string>();

  private pendingSubWaves: WaveSpawnEntry[][] = [];
  private wechatRainTimer = 0;
  private auntieTimer = 14;
  private clashBoss: Fighter | null = null;
  private clashTimer = 0;
  private clashScore = 50;
  private clashUiText?: Phaser.GameObjects.Text;
  private bossJumpRing?: Phaser.GameObjects.Arc;
  private bossWarningGraphics!: Phaser.GameObjects.Graphics;
  private bgImage!: Phaser.GameObjects.Image;
  private currentBiome: StageBiome = 'office';
  private metaSave!: MetaSaveState;
  private pendingRouteEffect: RouteChoice['effect'] | null = null;
  private routeBountyMult = 1;
  private killedHrBoss = false;
  private victoryTriggering = false;
  private stateWatchdogTimer = 0;
  private runBonusCoins = 0;

  private skitMode: LiveSkitConfig['kind'] | null = null;
  private skitTargetEnemy: Fighter | null = null;
  private skitCryIntern: Fighter | null = null;
  private skitPendingDialog: DialogLine[] | null = null;
  private skitBoastTimer = 0;

  private nextId = 1;
  private rageValue = 0;
  private rageTimer = 0;
  private coffeeTimer = 0;
  private dodgeBuffTimer = 0;
  private dodgeAttackWindow = 0;
  private runMomentumTimer = 0;
  private idleHealTimer = 0;
  private slowTimer = 0;
  private hitStopTimer = 0;
  private bulletTimeTimer = 0;
  private activeBanters = 0;

  private score = 0;
  private kills = 0;
  private combo = 0;
  private maxCombo = 0;
  private comboDecayTimer = 0;

  private upgradeStacks = new Map<string, number>();
  private pickedUpgradeNames: string[] = [];

  private currentWaveIdx = 0;
  private waveActive = false;
  private activeWaveLabel = '第 1 关 · 09:00 早高峰';
  private pausedForUpgrade = false;
  private pausedForDialog = false;
  private runFinished = false;
  private hudSyncTimer = 0;

  private goIndicator!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'OfficeScene' });
  }

  public init(data: SceneStartConfig): void {
    this.startCfg = data?.characterId ? data : { mode: 'story', characterId: 'xiaowang' };
  }

  public preload(): void {
    const cbs = this.registry.get('callbacks') as SceneCallbacks | undefined;
    const cid = this.startCfg?.characterId ?? 'xiaowang';
    const startBg =
      cid === 'laozhang'
        ? 'bg_zhang_scrum'
        : cid === 'xiaoge'
          ? 'bg_xg_gate'
          : cid === 'amei'
            ? 'bg_am_studio'
            : 'bg_office_wide';
    if (this.textures.exists(startBg) && this.textures.exists('rig_atlas')) {
      cbs?.onLoadComplete();
      return;
    }
    const onProgress = (val: number) => {
      const pct = Math.min(99, Math.max(5, Math.round(val * 100)));
      const stageText =
        cid === 'laozhang'
          ? pct < 50
            ? '正在入侵敏捷需求看板'
            : '正在校准机械青轴键位'
          : cid === 'xiaoge'
            ? pct < 50
              ? '正在解锁电驴最高限速'
              : '正在装填防爆保温箱'
            : cid === 'amei'
              ? pct < 50
                ? '正在打开终稿 V99.psd'
                : '正在擦亮两米数位压感笔'
              : pct < 50
                ? '正在布置早高峰办公区'
                : '正在磨亮工位好折凳';
      cbs?.onLoadProgress(pct, stageText);
    };
    const finishLoad = () => {
      this.load.off('progress', onProgress);
      this.load.off('loaderror', onLoadErr);
      cbs?.onLoadComplete();
    };
    const onLoadErr = () => {
      if (this.load.totalToLoad <= this.load.totalComplete + this.load.totalFailed) {
        finishLoad();
      }
    };
    this.load.on('progress', onProgress);
    this.load.on('loaderror', onLoadErr);
    this.load.once('complete', finishLoad);
    preloadGameAssets(this, this.startCfg?.characterId ?? 'xiaowang');
  }

  public create(): void {
    ensureGameTextures(this);
    preloadLateAssets(this);

    this.inputMgr = this.registry.get('inputMgr') as InputManager;
    this.callbacks = this.registry.get('callbacks') as SceneCallbacks;
    this.callbacks.onLoadComplete();
    this.profile = getCharacterById(this.startCfg.characterId);

    this.resetRunState();
    this.events.once('shutdown', () => {
      this.tweens.killAll();
      this.time.removeAllEvents();
    });
    this.worldWidth = 2400;

    this.cameras.main.setBounds(0, 0, this.worldWidth, VIRTUAL_H);
    this.drawOfficeWorld();

    this.bossWarningGraphics = this.add.graphics().setDepth(350);

    this.spawnPlayer();

    if ((this.metaSave.levels.meta_ally ?? 0) > 0) {
      this.spawnAlly(125, 625, false);
    }

    // Meta upgrade: start stage with folding stool, extinguisher, or black-market arsenal!
    const startChairLvl = this.metaSave.levels.meta_chair ?? 0;
    if (startChairLvl >= 1) {
      this.spawnProp('chair', 300, 595);
    }
    if (startChairLvl >= 2) {
      this.spawnProp('extinguisher', 360, 560);
    }
    const arsenalLvl = this.metaSave.levels.meta_arsenal ?? 0;
    if (arsenalLvl >= 1) {
      this.spawnProp('golf', 260, 515);
    }
    if (arsenalLvl >= 2) {
      this.spawnProp('stapler', 395, 635);
    }

    this.goIndicator = this.add
      .text(VIRTUAL_W - 125, 220, '继续向右走 ➔', {
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#ffcc33',
        stroke: '#111111',
        strokeThickness: 6
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(2000)
      .setVisible(false);

    if (this.startCfg.mode === 'endless') {
      const w1 = buildEndlessWave(1, this.profile.id);
      if (w1.biome !== this.currentBiome) {
        this.currentBiome = w1.biome;
        const firstTex = this.biomeToTexture(w1.biome);
        if (this.textures.exists(firstTex)) this.bgImage.setTexture(firstTex);
      }
      this.arenaMinX = 240;
      this.arenaMaxX = 1640;
      this.cameraLocked = true;
      this.camX = 240;
      this.cameras.main.scrollX = this.camX;
      this.startWave(w1);
    } else {
      const waves = getCampaignWaves(this.profile.id);
      const firstWave = waves[0];
      if (firstWave && firstWave.biome !== 'office') {
        this.currentBiome = firstWave.biome;
        const firstTex = this.biomeToTexture(firstWave.biome);
        if (this.textures.exists(firstTex)) {
          this.bgImage.setTexture(firstTex);
        } else {
          this.load.once(`filecomplete-image-${firstTex}`, () => {
            if (this.scene.isActive('OfficeScene') && this.currentBiome === firstWave.biome) {
              this.bgImage.setTexture(firstTex);
            }
          });
        }
      }
      this.arenaMinX = 0;
      this.arenaMaxX = this.worldWidth;
      this.cameraLocked = false;
      this.activeWaveLabel =
        this.startCfg.mode === 'hell996'
          ? `🔥996 ${this.profile.name}暴走线`
          : firstWave?.label ?? '1-1 · 职场突围';
      const firstToast =
        this.startCfg.mode === 'hell996'
          ? '🔥 996 魔鬼加班开启！向右踏平高层！➔'
          : this.profile.id === 'laozhang'
            ? '向右走进敏捷需求工坊，拆穿卫衣产品经理！➔'
            : this.profile.id === 'xiaoge'
              ? '向右冲出小区铁闸，掀翻超时调度站！➔'
              : this.profile.id === 'amei'
                ? '向右杀入4A会审室，用数位笔教甲方做人！➔'
                : '向右走到工位区，找主管算账！➔';
      this.callbacks.onToast(firstToast);
      this.goIndicator.setVisible(true);
    }

    this.pushHud(true);
  }

  private resetRunState(): void {
    this.metaSave = loadMetaState();
    this.enemies = [];
    this.allies = [];
    this.props = [];
    this.crates = [];
    this.hazards = [];
    this.wechatBricks = [];
    this.endingProps = [];
    this.endingChoiceActive = false;
    this.chosenEndingTitle = undefined;
    this.chosenEndingDesc = undefined;
    this.pendingSubWaves = [];
    this.wechatRainTimer = 0;
    this.auntieTimer = 13;
    this.clashBoss = null;
    this.clashTimer = 0;
    this.clashScore = 50;
    this.clashUiText?.destroy();
    this.clashUiText = undefined;
    this.bossJumpRing?.destroy();
    this.bossJumpRing = undefined;
    this.awakenedZones = [];
    this.floorDecals = [];
    this.projectiles = [];
    this.pieTraps = [];
    this.particles = [];
    this.boomerangs = [];
    this.slowZones = [];
    this.psdBombs = [];
    this.blackPots = [];
    this.keycapMissiles = [];
    this.weaponShots = [];
    this.laserHeat = 0;
    this.laserOverheatTimer = 0;
    this.timeStopTimer = 0;
    this.timeStopCurtain?.destroy();
    this.timeStopCurtain = undefined;
    this.timeStopMarkedIds.clear();
    this.currentBiome = 'office';
    this.pendingRouteEffect = null;
    this.routeBountyMult = this.startCfg.mode === 'hell996' ? 2.2 : 1;
    this.killedHrBoss = false;
    this.victoryTriggering = false;
    this.runBonusCoins = 0;
    this.skitMode = null;
    this.skitTargetEnemy = null;
    this.skitCryIntern = null;
    this.skitPendingDialog = null;
    this.skitBoastTimer = 0;
    this.nextId = 1;
    this.rageValue = Math.min(100, 20 + (this.metaSave.levels.meta_rage ?? 0) * 20);
    this.rageTimer = 0;
    this.coffeeTimer = 0;
    this.dodgeBuffTimer = 0;
    this.dodgeAttackWindow = 0;
    this.runMomentumTimer = 0;
    this.idleHealTimer = 0;
    this.slowTimer = 0;
    this.hitStopTimer = 0;
    this.bulletTimeTimer = 0;
    this.activeBanters = 0;
    this.score = 0;
    this.kills = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.comboDecayTimer = 0;
    this.upgradeStacks.clear();
    this.pickedUpgradeNames = [];
    this.currentWaveIdx = 0;
    this.waveActive = false;
    this.pausedForUpgrade = false;
    this.pausedForDialog = false;
    this.runFinished = false;
    this.camX = 0;
  }

  private biomeToTexture(biome: StageBiome): string {
    if (biome === 'conference') return 'bg_stage2';
    if (biome === 'night') return 'bg_stage3';
    if (biome === 'rooftop') return 'bg_stage4';
    if (biome === 'scrum') return 'bg_zhang_scrum';
    if (biome === 'server') return 'bg_zhang_server';
    if (biome === 'matrix') return 'bg_zhang_matrix';
    if (biome === 'aicore') return 'bg_zhang_aicore';
    if (biome === 'xg_gate') return 'bg_xg_gate';
    if (biome === 'xg_station') return 'bg_xg_station';
    if (biome === 'xg_highway') return 'bg_xg_highway';
    if (biome === 'xg_hub') return 'bg_xg_hub';
    if (biome === 'am_studio') return 'bg_am_studio';
    if (biome === 'am_printing') return 'bg_am_printing';
    if (biome === 'am_gallery') return 'bg_am_gallery';
    if (biome === 'am_tower') return 'bg_am_tower';
    return 'bg_office_wide';
  }

  private drawOfficeWorld(): void {
    const startTex =
      this.profile?.id === 'laozhang'
        ? 'bg_zhang_scrum'
        : this.profile?.id === 'xiaoge'
          ? 'bg_xg_gate'
          : this.profile?.id === 'amei'
            ? 'bg_am_studio'
            : 'bg_office_wide';
    const tex = this.textures.exists(startTex) ? startTex : 'bg_office_wide';
    this.bgImage = this.add.image(0, 0, tex).setOrigin(0, 0).setDepth(-400);
  }

  private switchBiome(biome: StageBiome, resetPlayerPos: boolean, onReady?: () => void): void {
    for (const cr of this.crates) {
      cr.crate.destroy();
      cr.shadow.destroy();
    }
    this.crates = [];

    for (const sh of this.hazards) {
      sh.sprite.destroy();
      sh.shadow?.destroy();
    }
    this.hazards = [];

    for (const wb of this.wechatBricks) {
      wb.sprite.destroy();
      wb.shadow.destroy();
    }
    this.wechatBricks = [];

    for (const dec of this.floorDecals) {
      dec.destroy();
    }
    this.floorDecals = [];

    for (const pr of this.props) {
      if (pr.id === 'carried_jug') continue;
      pr.sprite.destroy();
      pr.shadow.destroy();
    }
    this.props = this.props.filter((pr) => pr.id === 'carried_jug');

    let switched = false;
    const applySwitch = () => {
      if (switched) return;
      switched = true;
      this.currentBiome = biome;
      const texKey = this.biomeToTexture(biome);
      const finishTextureSwap = () => {
        if (this.textures.exists(texKey)) {
          this.bgImage.setTexture(texKey);
        }
        if (resetPlayerPos) {
          this.player.gx = 155;
          this.player.gy = 580;
          this.camX = 0;
          this.cameras.main.scrollX = 0;
          syncFighterVisual(this.player, this.rageTimer > 0);
          for (const ally of this.allies) {
            ally.gx = 110;
            ally.gy = 610;
            syncFighterVisual(ally, false);
          }
        }
        sfx.setBgmIntensity(
          biome === 'night' ||
            biome === 'rooftop' ||
            biome === 'matrix' ||
            biome === 'aicore' ||
            biome === 'xg_highway' ||
            biome === 'xg_hub' ||
            biome === 'am_gallery' ||
            biome === 'am_tower'
        );
        this.cameras.main.fadeIn(230, 12, 10, 18);
        onReady?.();
      };

      if (!this.textures.exists(texKey)) {
        preloadLateAssets(this);
        this.load.once('complete', finishTextureSwap);
      } else {
        finishTextureSwap();
      }
    };
    this.cameras.main.once('camerafadeoutcomplete', applySwitch);
    this.cameras.main.fadeEffect.reset();
    this.cameras.main.fadeOut(210, 12, 10, 18);
    this.time.delayedCall(290, applySwitch);
  }

  private spawnPlayer(): void {
    const p = this.profile;
    let rig: FighterRigConfig = {
      roleKey: 'white',
      headNormal: 'rig_head_xiaowang',
      headRage: 'rig_head_xiaowang_rage',
      headHurt: 'rig_head_dizzy',
      lungePoseTex: 'pose_xiaowang_punch',
      bodyWidthScale: 1.0
    };

    if (p.id === 'laozhang') {
      rig = {
        roleKey: 'laozhang',
        headNormal: 'rig_head_laozhang',
        headHurt: 'rig_head_laozhang_dizzy',
        bodyWidthScale: 1.12
      };
    } else if (p.id === 'xiaoge') {
      rig = {
        roleKey: 'xiaoge',
        headNormal: 'rig_head_xiaoge',
        headRage: 'rig_head_xiaoge',
        headHurt: 'rig_head_xiaoge_dizzy'
      };
    } else if (p.id === 'amei') {
      rig = {
        roleKey: 'amei',
        headNormal: 'rig_head_amei',
        headRage: 'rig_head_amei_rage',
        headHurt: 'rig_head_amei_rage'
      };
    }

    const scaleFactor = 0.88;
    const visual = createFighterVisual(this, {
      isPlayer: true,
      rig,
      weaponType: p.weaponType,
      scaleFactor
    });

    const metaHpBonus = (this.metaSave.levels.meta_hp ?? 0) * 30;
    const heroMaxHp = p.maxHp + metaHpBonus;

    this.player = {
      id: p.id,
      isPlayer: true,
      kind: 'player',
      name: p.name,
      gx: 190,
      gy: 580,
      gz: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      facing: 1,
      hp: heroMaxHp,
      maxHp: heroMaxHp,
      armor: 0,
      maxArmor: 0,
      weight: 6,
      scaleFactor,
      rig,
      baseTint: null,
      state: 'idle',
      stateTimer: 0,
      animTime: 0,
      walkPhase: 0,
      lastStepHalf: 0,
      hitFlashTimer: 0,
      invulnTimer: 0,
      superArmor: false,
      comboStep: 0,
      comboWindowTimer: 0,
      queuedAction: null,
      attackHitIds: new Set(),
      activeStrikeHeavy: false,
      activeStrikeKind: 'light',
      grabbedTarget: null,
      grabHitCount: 0,
      carriedPropKind: null,
      equippedWeapon: 'native',
      chairUses: 0,
      extinguisherUses: 0,
      weaponUses: 0,
      slowTimer: 0,
      shockedTimer: 0,
      burnTimer: 0,
      tapedTimer: 0,
      wetTimer: 0,
      aiCooldown: 0,
      aiActionTimer: 0,
      bossChargeDirX: 1,
      bossChargeDirY: 0,
      hitsTakenInBurst: 0,
      bugShrunkTimer: 0,
      wigDisguiseTimer: 0,
      squashX: 1,
      squashY: 1,
      visual
    };
    syncFighterVisual(this.player, false);
  }

  private spawnEnemy(kind: EnemyKind, gx: number, gy: number): Fighter {
    const id = `enemy_${this.nextId++}`;
    let name = NPC_NAMES[Math.floor(Math.random() * NPC_NAMES.length)];
    let maxHp = 190;
    let maxArmor = 0;
    let weight = 3;
    let scaleFactor = 0.82;
    let superArmor = false;
    let isBoss = false;
    let hasShield = false;
    let baseTint: number | null = null;
    let rig: FighterRigConfig = {
      roleKey: 'intern',
      headNormal: 'rig_head_intern',
      headHurt: 'rig_head_intern_dizzy'
    };

    if (kind === 'coffee_rush') {
      name = '内卷咖啡怪';
      maxHp = 175;
      rig = {
        roleKey: 'coffee',
        headNormal: 'rig_head_coffee',
        headHurt: 'rig_head_coffee_dizzy'
      };
    } else if (kind === 'ppt_slinger') {
      name = 'PPT赋能怪';
      maxHp = 210;
      rig = {
        roleKey: 'ppt',
        headNormal: 'rig_head_ppt',
        headHurt: 'rig_head_ppt'
      };
    } else if (kind === 'shield_guard') {
      name = '免责挡牌护卫';
      maxHp = 290;
      weight = 5;
      scaleFactor = 0.88;
      hasShield = true;
      rig = {
        roleKey: 'ppt',
        headNormal: 'rig_head_ppt',
        headHurt: 'rig_head_intern_dizzy',
        bodyWidthScale: 1.08
      };
    } else if (kind === 'blame_elite') {
      name = '甩锅主管';
      maxHp = 480;
      maxArmor = 160;
      weight = 6;
      scaleFactor = 0.96;
      superArmor = true;
      rig = {
        roleKey: 'elite',
        headNormal: 'rig_head_manager',
        headHurt: 'rig_head_manager',
        bodyWidthScale: 1.18
      };
    } else if (kind === 'boss_hr') {
      name = 'BOSS·冷面考勤专员';
      maxHp = 1900;
      maxArmor = 290;
      weight = 10;
      scaleFactor = 1.14;
      superArmor = true;
      isBoss = true;
      rig = {
        roleKey: 'boss',
        headNormal: 'rig_head_boss',
        headHurt: 'rig_head_boss_dizzy',
        lungePoseTex: 'pose_boss_punch',
        bodyWidthScale: 1.12
      };
    } else if (kind === 'pm_grunt') {
      name = '敏捷需求PM';
      maxHp = 195;
      scaleFactor = 0.84;
      rig = {
        roleKey: 'pm',
        headNormal: 'rig_head_pm',
        headHurt: 'rig_head_pm_dizzy',
        bodyWidthScale: 1.02
      };
    } else if (kind === 'qa_shield') {
      name = '“没复现”QA护卫';
      maxHp = 290;
      weight = 5;
      scaleFactor = 0.88;
      hasShield = true;
      rig = {
        roleKey: 'qa',
        headNormal: 'rig_head_qa',
        headHurt: 'rig_head_qa_dizzy',
        bodyWidthScale: 1.04
      };
    } else if (kind === 'ops_rusher') {
      name = '高压机房运维';
      maxHp = 210;
      scaleFactor = 0.86;
      rig = {
        roleKey: 'ops',
        headNormal: 'rig_head_ops',
        headHurt: 'rig_head_ops_dizzy',
        bodyWidthScale: 1.04
      };
    } else if (kind === 'boss_pm') {
      name = 'BOSS·全票否决产品总监';
      maxHp = 1950;
      maxArmor = 310;
      weight = 10;
      scaleFactor = 1.15;
      superArmor = true;
      isBoss = true;
      hasShield = true;
      rig = {
        roleKey: 'boss_pm',
        headNormal: 'rig_head_pm',
        headHurt: 'rig_head_pm_dizzy',
        bodyWidthScale: 1.12,
        torsoOnly: true
      };
    } else if (kind === 'boss_cto') {
      name = 'BOSS·架构狂魔 CTO';
      maxHp = 2400;
      maxArmor = 350;
      weight = 10;
      scaleFactor = 1.18;
      superArmor = true;
      isBoss = true;
      rig = {
        roleKey: 'boss_cto',
        headNormal: 'rig_head_cto',
        headHurt: 'rig_head_cto_dizzy',
        bodyWidthScale: 1.14,
        torsoOnly: true
      };
    } else if (kind === 'boss_ai_core') {
      name = '终极主脑·AI裁员核心';
      maxHp = 3200;
      maxArmor = 420;
      weight = 10;
      scaleFactor = 1.18;
      superArmor = true;
      isBoss = true;
      rig = {
        roleKey: 'cto',
        headNormal: 'rig_head_ai_core',
        headHurt: 'rig_head_ai_core_dizzy',
        fullBodyTex: 'full_boss_ai_core',
        hoverBob: true
      };
    } else if (kind === 'boss_pie') {
      name = '终极魔王·画饼董事长';
      maxHp = 3150;
      maxArmor = 400;
      weight = 10;
      scaleFactor = 1.18;
      superArmor = true;
      isBoss = true;
      rig = {
        roleKey: 'boss_pie',
        headNormal: 'rig_head_boss_pie',
        headHurt: 'rig_head_boss_pie_dizzy',
        bodyWidthScale: 1.14,
        torsoOnly: true
      };
    } else if (kind === 'gate_guard') {
      name = '冷面门卫大爷';
      maxHp = 230;
      weight = 4;
      scaleFactor = 0.88;
      rig = {
        roleKey: 'intern',
        headNormal: 'rig_head_gate_guard',
        headHurt: 'rig_head_gate_guard',
        fullBodyTex: 'full_gate_guard'
      };
    } else if (kind === 'dispatcher') {
      name = '催单调度员';
      maxHp = 195;
      scaleFactor = 0.86;
      rig = {
        roleKey: 'coffee',
        headNormal: 'rig_head_dispatcher',
        headHurt: 'rig_head_dispatcher',
        fullBodyTex: 'full_dispatcher'
      };
    } else if (kind === 'revision_clerk') {
      name = '改稿专员';
      maxHp = 200;
      scaleFactor = 0.86;
      rig = {
        roleKey: 'intern',
        headNormal: 'rig_head_revision_clerk',
        headHurt: 'rig_head_revision_clerk',
        fullBodyTex: 'full_revision_clerk'
      };
    } else if (kind === 'client_exec') {
      name = '“要大气”甲方经理';
      maxHp = 265;
      maxArmor = 120;
      weight = 5;
      scaleFactor = 0.92;
      superArmor = true;
      rig = {
        roleKey: 'elite',
        headNormal: 'rig_head_client_exec',
        headHurt: 'rig_head_client_exec',
        fullBodyTex: 'full_client_exec'
      };
    } else if (kind === 'boss_station') {
      name = 'BOSS·苛刻站点站长';
      maxHp = 2150;
      maxArmor = 310;
      weight = 10;
      scaleFactor = 1.12;
      superArmor = true;
      isBoss = true;
      rig = {
        roleKey: 'boss',
        headNormal: 'rig_head_boss_station',
        headHurt: 'rig_head_boss_station_dizzy',
        fullBodyTex: 'full_boss_station'
      };
    } else if (kind === 'boss_algo') {
      name = '终极中枢·平台超时算法';
      maxHp = 3100;
      maxArmor = 410;
      weight = 10;
      scaleFactor = 1.18;
      superArmor = true;
      isBoss = true;
      rig = {
        roleKey: 'cto',
        headNormal: 'rig_head_boss_algo',
        headHurt: 'rig_head_ai_core_dizzy',
        fullBodyTex: 'full_boss_algo',
        hoverBob: true
      };
    } else if (kind === 'boss_4a') {
      name = 'BOSS·空降4A设计总监';
      maxHp = 2200;
      maxArmor = 320;
      weight = 10;
      scaleFactor = 1.12;
      superArmor = true;
      isBoss = true;
      rig = {
        roleKey: 'boss',
        headNormal: 'rig_head_boss_4a',
        headHurt: 'rig_head_boss_4a_dizzy',
        fullBodyTex: 'full_boss_4a'
      };
    } else if (kind === 'boss_client_king') {
      name = '终极魔王·第99版甲方大鳄';
      maxHp = 3250;
      maxArmor = 420;
      weight = 10;
      scaleFactor = 1.18;
      superArmor = true;
      isBoss = true;
      rig = {
        roleKey: 'boss',
        headNormal: 'rig_head_boss_client_king',
        headHurt: 'rig_head_boss_client_king_dizzy',
        fullBodyTex: 'full_boss_client_king'
      };
    }

    if (this.startCfg.mode === 'hell996') {
      maxHp = Math.round(maxHp * 1.6);
      maxArmor = Math.round(maxArmor * 1.35);
    } else if (this.startCfg.mode === 'endless') {
      const waveScale = 1 + this.currentWaveIdx * 0.14;
      maxHp = Math.round(maxHp * waveScale);
    }

    const visual = createFighterVisual(this, {
      isPlayer: false,
      rig,
      weaponType: 'fist',
      scaleFactor,
      label: name,
      isBoss,
      hasShield,
      baseTint
    });

    const f: Fighter = {
      id,
      isPlayer: false,
      kind,
      name,
      gx,
      gy: Phaser.Math.Clamp(gy, FLOOR_MIN_Y + 12, FLOOR_MAX_Y - 12),
      gz: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      facing: gx > this.player.gx ? -1 : 1,
      hp: maxHp,
      maxHp,
      armor: maxArmor,
      maxArmor,
      weight,
      scaleFactor,
      rig,
      baseTint,
      state: 'idle',
      stateTimer: 0,
      animTime: Math.random() * 4,
      walkPhase: Math.random() * Math.PI * 2,
      lastStepHalf: 0,
      hitFlashTimer: 0,
      invulnTimer: 0,
      superArmor,
      hasShield,
      comboStep: 0,
      comboWindowTimer: 0,
      queuedAction: null,
      attackHitIds: new Set(),
      activeStrikeHeavy: false,
      activeStrikeKind: 'light',
      grabbedTarget: null,
      grabHitCount: 0,
      carriedPropKind: null,
      equippedWeapon: 'native',
      chairUses: 0,
      extinguisherUses: 0,
      weaponUses: 0,
      slowTimer: 0,
      shockedTimer: 0,
      burnTimer: 0,
      tapedTimer: 0,
      wetTimer: 0,
      aiCooldown: 0.5 + Math.random() * 0.85,
      aiActionTimer: 0,
      bossChargeDirX: -1,
      bossChargeDirY: 0,
      hitsTakenInBurst: 0,
      bugShrunkTimer: 0,
      wigDisguiseTimer: 0,
      squashX: 1,
      squashY: 1,
      visual
    };

    this.enemies.push(f);
    syncFighterVisual(f, false);
    return f;
  }

  private spawnAlly(gx: number, gy: number, isRescued: boolean): Fighter {
    const id = `ally_${this.nextId++}`;
    const allyLvl = Math.max(1, this.metaSave?.levels?.meta_ally ?? 1);
    const rig: FighterRigConfig = {
      roleKey: 'intern',
      headNormal: 'rig_head_intern',
      headHurt: 'rig_head_intern_dizzy',
      bodyWidthScale: 0.94
    };
    const visual = createFighterVisual(this, {
      isPlayer: false,
      rig,
      weaponType: 'fist',
      scaleFactor: 0.8,
      label: isRescued ? '🤝 义气实习生' : `🤝 外包帮手 Lv.${allyLvl}`,
      isAlly: true
    });
    const f: Fighter = {
      id,
      isPlayer: false,
      isAlly: true,
      kind: 'intern',
      name: isRescued ? '义气实习生' : '外包临时工',
      gx,
      gy: Phaser.Math.Clamp(gy, FLOOR_MIN_Y + 12, FLOOR_MAX_Y - 12),
      gz: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      facing: 1,
      hp: 9999,
      maxHp: 9999,
      armor: 0,
      maxArmor: 0,
      weight: 4,
      scaleFactor: 0.8,
      rig,
      baseTint: 0xd9f99d,
      state: 'idle',
      stateTimer: 0,
      animTime: 0,
      walkPhase: 0,
      lastStepHalf: 0,
      hitFlashTimer: 0,
      invulnTimer: 999,
      superArmor: true,
      comboStep: 0,
      comboWindowTimer: 0,
      queuedAction: null,
      attackHitIds: new Set(),
      activeStrikeHeavy: false,
      activeStrikeKind: 'light',
      grabbedTarget: null,
      grabHitCount: 0,
      carriedPropKind: null,
      equippedWeapon: 'native',
      chairUses: 0,
      extinguisherUses: 0,
      weaponUses: 0,
      slowTimer: 0,
      shockedTimer: 0,
      burnTimer: 0,
      tapedTimer: 0,
      wetTimer: 0,
      aiCooldown: 0.4,
      aiActionTimer: 0,
      bossChargeDirX: 1,
      bossChargeDirY: 0,
      hitsTakenInBurst: 0,
      bugShrunkTimer: 0,
      wigDisguiseTimer: 0,
      squashX: 1,
      squashY: 1,
      visual
    };
    this.allies.push(f);
    syncFighterVisual(f, false);
    return f;
  }

  private spawnProp(
    kind: 'coffee' | 'waterjug' | 'chair' | 'extinguisher' | 'bento' | 'golf' | 'stapler' | 'coin' | 'wig',
    gx: number,
    gy: number
  ): void {
    const tex =
      kind === 'coffee'
        ? 'prop_coffee'
        : kind === 'chair'
          ? 'prop_chair'
          : kind === 'extinguisher'
            ? 'prop_extinguisher'
            : kind === 'bento'
              ? 'prop_bento'
              : kind === 'golf'
                ? 'prop_golf'
                : kind === 'stapler'
                  ? 'prop_stapler'
                  : kind === 'wig'
                    ? 'prop_wig'
                    : kind === 'coin'
                      ? 'prop_gold_coin'
                      : 'prop_waterjug';
    const scale =
      kind === 'chair'
        ? 0.84
        : kind === 'extinguisher'
          ? 0.48
          : kind === 'bento'
            ? 0.66
            : kind === 'golf'
              ? 0.92
              : kind === 'stapler'
                ? 0.96
                : kind === 'wig'
                  ? 0.92
                  : kind === 'coin'
                    ? 0.95
                    : 0.92;
    const clampedY = Phaser.Math.Clamp(gy, FLOOR_MIN_Y + 15, FLOOR_MAX_Y - 15);
    const shadow = this.add.image(gx, clampedY, 'tex_shadow').setScale(0.62).setDepth(clampedY - 2);
    const sprite = this.add.image(gx, clampedY - 26, tex).setScale(scale).setDepth(clampedY);
    this.props.push({
      id: `prop_${this.nextId++}`,
      kind,
      gx,
      gy: clampedY,
      gz: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      thrown: false,
      hitIds: new Set(),
      shadow,
      sprite
    });
  }

  private spawnHazard(kind: 'shredder' | 'microwave' | 'wet_floor', gx: number, gy: number): void {
    const clampedX = Phaser.Math.Clamp(gx, this.arenaMinX + 95, this.arenaMaxX - 95);
    const clampedY = Phaser.Math.Clamp(gy, FLOOR_MIN_Y + 26, FLOOR_MAX_Y - 22);
    if (kind === 'wet_floor') {
      const sprite = this.add.image(clampedX, clampedY, 'fx_wet_floor').setDepth(FLOOR_MIN_Y - 16);
      this.hazards.push({
        id: `haz_${this.nextId++}`,
        kind,
        gx: clampedX,
        gy: clampedY,
        sprite,
        cooldown: 0,
        life: 8.5
      });
      return;
    }
    const shadow = this.add.image(clampedX, clampedY, 'tex_shadow').setScale(1.12).setDepth(clampedY - 2);
    const tex = kind === 'microwave' ? 'prop_microwave' : 'prop_shredder';
    const sprite = this.add
      .image(clampedX, clampedY - (kind === 'microwave' ? 32 : 40), tex)
      .setScale(1.02)
      .setDepth(clampedY);
    this.hazards.push({
      id: `haz_${this.nextId++}`,
      kind,
      gx: clampedX,
      gy: clampedY,
      sprite,
      shadow,
      cooldown: 0
    });
  }

  private spawnCrate(gx: number, gy: number, kind: 'crate' | 'printer' | 'pc' = 'crate'): void {
    const clampedY = Phaser.Math.Clamp(gy, FLOOR_MIN_Y + 25, FLOOR_MAX_Y - 22);
    const shadow = this.add
      .image(gx, clampedY, 'tex_shadow')
      .setScale(kind === 'printer' ? 1.15 : 0.95)
      .setDepth(clampedY - 2);
    const tex = kind === 'printer' ? 'prop_printer' : kind === 'pc' ? 'prop_pc' : 'prop_crate';
    const crate = this.add
      .image(gx, clampedY - (kind === 'printer' ? 42 : 44), tex)
      .setScale(kind === 'printer' ? 0.92 : kind === 'pc' ? 0.98 : 0.78)
      .setDepth(clampedY);
    this.crates.push({ id: `crate_${this.nextId++}`, kind, crate, shadow, gx, gy: clampedY, hp: 2 });
  }

  private breakCrate(idx: number): void {
    const cr = this.crates[idx];
    if (!cr) return;
    sfx.playCrateBreak();
    this.spawnImpactEffect(cr.gx, cr.gy - 35, true);
    this.spawnKeycapParticles(cr.gx, cr.gy, 6);
    const kind = cr.kind;
    const cx = cr.gx;
    const cy = cr.gy;
    cr.crate.destroy();
    cr.shadow.destroy();
    this.crates.splice(idx, 1);

    if (kind === 'printer') {
      sfx.playRageBurst();
      this.cameras.main.shake(240, 0.013);
      this.spawnFloatingText(cx, cy - 135, '🖨️ 打印机墨粉爆裂！！轰翻全场！', '#ff4b2b');
      this.spawnShockwave(cx, cy, 245, 58 * this.getPlayerDamageMultiplier(), 0xff5a1f, true);
      if (Math.random() < 0.6) this.spawnProp('coffee', cx, cy);
      return;
    }

    if (kind === 'pc') {
      sfx.playBsodCrash();
      this.cameras.main.shake(170, 0.009);
      this.runBonusCoins += 22;
      this.score += 320;
      this.addRage(14);
      this.spawnFloatingText(cx, cy - 135, '🖥️ 砸碎公司电脑！N+1津贴 +22 💰', '#24d2ff');
      this.spawnShockwave(cx, cy, 175, 28 * this.getPlayerDamageMultiplier(), 0x24d2ff, true);
      if (Math.random() < 0.5) this.spawnProp('stapler', cx, cy);
      return;
    }

    const dropRoll = Math.random();
    if (this.getStack('bento_loot') > 0 || dropRoll < 0.45) {
      this.spawnProp('bento', cx, cy);
    } else if (dropRoll < 0.68) {
      this.spawnProp('coffee', cx, cy);
    } else if (dropRoll < 0.85) {
      this.spawnProp('extinguisher', cx, cy);
    } else {
      this.spawnProp('golf', cx, cy);
    }
    this.spawnFloatingText(cx, cy - 110, '📦 拆箱爆装备！', '#ffcc33');
  }

  private spawnWalkDust(gx: number, gy: number, facing: 1 | -1): void {
    const dust = this.add
      .image(gx - facing * 18, gy - 4, 'fx_dust')
      .setScale(0.7)
      .setAlpha(0.75)
      .setDepth(gy - 3);
    this.tweens.add({
      targets: dust,
      x: dust.x - facing * 22,
      y: dust.y - 10,
      scale: 1.15,
      alpha: 0,
      duration: 280,
      onComplete: () => dust.destroy()
    });
  }

  private spawnWaveGroup(groups: WaveSpawnEntry[], skipBossBanter = false): void {
    for (const group of groups) {
      const count =
        this.startCfg.mode === 'hell996' && !group.kind.startsWith('boss') ? group.count + 1 : group.count;
      for (let i = 0; i < count; i++) {
        const side: 'left' | 'right' = group.side === 'both' ? (i % 2 === 0 ? 'right' : 'left') : group.side;
        const spread = 85 + (i % 4) * 78;
        const spawnX =
          side === 'right'
            ? Math.max(this.arenaMinX + 90, this.arenaMaxX - spread)
            : Math.min(this.arenaMaxX - 90, this.arenaMinX + spread);
        const laneStep = (FLOOR_MAX_Y - FLOOR_MIN_Y - 70) / 4;
        const spawnY = FLOOR_MIN_Y + 35 + ((i * 1.37) % 4) * laneStep;
        const enemy = this.spawnEnemy(group.kind, spawnX, spawnY);
        if (!skipBossBanter && group.kind.startsWith('boss')) {
          const bLine = BOSS_INTRO_LINES[group.kind as keyof typeof BOSS_INTRO_LINES];
          if (bLine) this.showBanter(enemy, bLine, '#ffdf6b', true);
        }
      }
    }
  }

  private startWave(wave: WaveDef): void {
    this.waveActive = true;
    this.activeWaveLabel = this.startCfg.mode === 'hell996' ? `🔥996 ${wave.label}` : wave.label;
    this.goIndicator.setVisible(false);
    this.skitMode = null;
    this.skitTargetEnemy = null;
    if (this.skitCryIntern) {
      this.skitCryIntern.visual.root.destroy();
      this.skitCryIntern.visual.shadow.destroy();
      this.skitCryIntern = null;
    }
    this.skitPendingDialog = null;
    this.pendingSubWaves = wave.subWaves ? [...wave.subWaves] : [];
    this.wechatRainTimer = wave.wechatRain ? 1.8 : 0;

    if (wave.biome !== this.currentBiome) {
      this.switchBiome(wave.biome, false);
    }

    if (this.startCfg.mode === 'story' || this.startCfg.mode === 'hell996') {
      this.arenaMinX = Math.max(0, wave.triggerX - 180);
      this.arenaMaxX = Math.min(this.worldWidth, this.arenaMinX + wave.arenaWidth);
      this.cameraLocked = true;
    }

    this.spawnWaveGroup(wave.spawns, Boolean(wave.skit));

    const crateCount = (wave.crates ?? 0) + (this.pendingRouteEffect === 'pantry_heal' ? 2 : 0);
    for (let c = 0; c < crateCount; c++) {
      const cx = (this.arenaMinX + this.arenaMaxX) * 0.5 + (c % 2 === 0 ? -180 : 190) + (c > 1 ? 80 : 0);
      const cy = FLOOR_MIN_Y + 55 + (c % 2) * 115;
      this.spawnCrate(cx, cy, 'crate');
    }

    const printerCount = (wave.printers ?? 0) + (this.pendingRouteEffect === 'printer_boom' ? 3 : 0);
    for (let prIdx = 0; prIdx < printerCount; prIdx++) {
      const px = (this.arenaMinX + this.arenaMaxX) * 0.5 + (prIdx - 0.5) * 260;
      const py = FLOOR_MIN_Y + 95 + ((prIdx * 45) % 90);
      this.spawnCrate(px, py, 'printer');
    }

    const pcCount = wave.pcs ?? 0;
    for (let pcIdx = 0; pcIdx < pcCount; pcIdx++) {
      const pcX = (this.arenaMinX + this.arenaMaxX) * 0.5 + (pcIdx === 0 ? -240 : 240);
      const pcY = FLOOR_MIN_Y + 62 + pcIdx * 92;
      this.spawnCrate(pcX, pcY, 'pc');
    }

    const shredCount = wave.shredders ?? 0;
    for (let shIdx = 0; shIdx < shredCount; shIdx++) {
      const sx = (this.arenaMinX + this.arenaMaxX) * 0.5 + (shIdx === 0 ? 190 : -190);
      const sy = FLOOR_MIN_Y + 145;
      this.spawnHazard('shredder', sx, sy);
    }

    const mwCount = wave.microwaves ?? 0;
    for (let mwIdx = 0; mwIdx < mwCount; mwIdx++) {
      const mx = (this.arenaMinX + this.arenaMaxX) * 0.5 + (mwIdx === 0 ? -210 : 210);
      const my = FLOOR_MIN_Y + 62;
      this.spawnHazard('microwave', mx, my);
    }

    if (this.pendingRouteEffect === 'elite_double') {
      this.routeBountyMult = Math.max(this.routeBountyMult, 1.5);
      this.spawnEnemy('blame_elite', this.arenaMaxX - 160, FLOOR_MIN_Y + 120);
    } else if (this.pendingRouteEffect === 'pantry_heal') {
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + Math.round(this.player.maxHp * 0.4));
      this.spawnProp('extinguisher', this.player.gx + 130, this.player.gy);
      this.spawnProp('chair', this.player.gx + 190, this.player.gy + 45);
    } else if (this.pendingRouteEffect === 'server_rage') {
      this.rageValue = 100;
      this.spawnProp('extinguisher', this.player.gx + 140, this.player.gy);
    }
    this.pendingRouteEffect = null;

    if (wave.dropCoffee) {
      this.spawnProp(
        'coffee',
        (this.arenaMinX + this.arenaMaxX) * 0.5 + (Math.random() - 0.5) * 320,
        FLOOR_MIN_Y + 55 + Math.random() * 120
      );
    }
    if (wave.dropWaterJug) {
      this.spawnProp(
        'waterjug',
        (this.arenaMinX + this.arenaMaxX) * 0.5 + (Math.random() - 0.5) * 360,
        FLOOR_MIN_Y + 65 + Math.random() * 120
      );
    }
    if (wave.dropChair || this.startCfg.mode === 'endless') {
      this.spawnProp(
        'chair',
        (this.arenaMinX + this.arenaMaxX) * 0.5 + (Math.random() - 0.5) * 280,
        FLOOR_MIN_Y + 75 + Math.random() * 110
      );
    }
    if (wave.dropExtinguisher) {
      this.spawnProp(
        'extinguisher',
        (this.arenaMinX + this.arenaMaxX) * 0.5 + (Math.random() - 0.5) * 240,
        FLOOR_MIN_Y + 95 + Math.random() * 80
      );
    }
    const arsenalLvl = this.metaSave?.levels?.meta_arsenal ?? 0;
    if (wave.dropGolf || (arsenalLvl >= 1 && this.startCfg.mode !== 'endless')) {
      this.spawnProp('golf', this.arenaMinX + 240, FLOOR_MIN_Y + 65);
    }
    if (wave.dropStapler || (arsenalLvl >= 2 && this.startCfg.mode !== 'endless')) {
      this.spawnProp('stapler', this.arenaMaxX - 280, FLOOR_MAX_Y - 48);
    }
    if (wave.dropWig) {
      this.spawnProp('wig', (this.arenaMinX + this.arenaMaxX) * 0.5 - 60, FLOOR_MIN_Y + 85);
    }

    const activeCutscene = wave.careerCutscene?.[this.profile.id as PlayableCharacterId] ?? wave.cutscene;

    // Live interactive skit: Boss/manager stands oblivious or bullying intern until player walks up & punches!
    if (wave.skit && this.startCfg.mode !== 'endless') {
      const target =
        this.enemies.find((e) => e.kind.startsWith('boss')) ??
        this.enemies.find((e) => e.kind === 'blame_elite') ??
        this.enemies[0];
      if (target) {
        this.skitMode = wave.skit.kind;
        this.skitTargetEnemy = target;
        this.skitPendingDialog = activeCutscene ?? null;
        this.skitBoastTimer = 0.25;
        target.gx = this.arenaMaxX - 245;
        target.gy = FLOOR_MIN_Y + 110;
        if (wave.skit.kind === 'bully_intern') {
          target.facing = -1;
          const cryRig: FighterRigConfig = {
            roleKey: 'intern',
            headNormal: 'rig_head_intern_dizzy',
            headHurt: 'rig_head_intern_dizzy'
          };
          const cryVis = createFighterVisual(this, {
            isPlayer: false,
            rig: cryRig,
            weaponType: 'fist',
            scaleFactor: 0.78,
            label: '😭 被骂实习生',
            isAlly: true
          });
          this.skitCryIntern = {
            id: 'skit_cry_intern',
            isPlayer: false,
            isAlly: true,
            kind: 'intern',
            name: '哭泣实习生',
            gx: target.gx - 95,
            gy: target.gy + 8,
            gz: 0,
            vx: 0,
            vy: 0,
            vz: 0,
            facing: 1,
            hp: 100,
            maxHp: 100,
            armor: 0,
            maxArmor: 0,
            weight: 3,
            scaleFactor: 0.78,
            rig: cryRig,
            baseTint: null,
            state: 'idle',
            stateTimer: 0,
            animTime: 0,
            walkPhase: 0,
            lastStepHalf: 0,
            hitFlashTimer: 0,
            invulnTimer: 99,
            superArmor: true,
            comboStep: 0,
            comboWindowTimer: 0,
            queuedAction: null,
            attackHitIds: new Set(),
            activeStrikeHeavy: false,
            activeStrikeKind: 'light',
            grabbedTarget: null,
            grabHitCount: 0,
            carriedPropKind: null,
            equippedWeapon: 'native',
            chairUses: 0,
            extinguisherUses: 0,
            weaponUses: 0,
            slowTimer: 0,
            shockedTimer: 0,
            burnTimer: 0,
            tapedTimer: 0,
            wetTimer: 0,
            aiCooldown: 1,
            aiActionTimer: 0,
            bossChargeDirX: 1,
            bossChargeDirY: 0,
            hitsTakenInBurst: 0,
            bugShrunkTimer: 0,
            wigDisguiseTimer: 0,
            squashX: 1,
            squashY: 1,
            visual: cryVis
          };
          syncFighterVisual(this.skitCryIntern, false);
          this.callbacks.onToast('🎭 前方主管正在霸凌实习生！走过去一拳打断他！！');
        } else {
          target.facing = 1; // Turned away boasting on phone!
          this.callbacks.onToast('🎭 Boss 背对你吹牛中！走过去从背后一拳干翻他！！');
        }
        return;
      }
    }

    if (activeCutscene && activeCutscene.length > 0 && (this.startCfg.mode === 'story' || this.startCfg.mode === 'hell996')) {
      this.pausedForDialog = true;
      this.player.vx = 0;
      this.player.vy = 0;
      if (this.player.state === 'move') this.player.state = 'idle';
      this.callbacks.onRequestDialog(activeCutscene, () => {
        this.pausedForDialog = false;
        this.showFightStartBanner();
        if (wave.isBossWave) {
          sfx.playBossAlarm();
          this.cameras.main.shake(260, 0.008);
        }
      });
    } else {
      if (wave.introBanter) {
        this.callbacks.onToast(wave.introBanter);
      }
      if (wave.isBossWave) {
        sfx.playBossAlarm();
        this.cameras.main.shake(260, 0.008);
      }
    }
  }

  private showFightStartBanner(): void {
    sfx.playSwing(true);
    const txt = this.add
      .text(VIRTUAL_W * 0.5, VIRTUAL_H * 0.4, '开  扁 !', {
        fontSize: '76px',
        fontStyle: 'bold',
        color: '#ffcc33',
        stroke: '#110a08',
        strokeThickness: 12
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setScale(0.4)
      .setDepth(2500);
    this.tweens.add({
      targets: txt,
      scale: 1.12,
      duration: 180,
      ease: 'Back.Out',
      hold: 460,
      onComplete: () => {
        this.tweens.add({
          targets: txt,
          alpha: 0,
          scale: 1.5,
          duration: 240,
          onComplete: () => txt.destroy()
        });
      }
    });
  }

  public update(_time: number, deltaMs: number): void {
    if (this.pausedForUpgrade || this.runFinished) return;

    const rawDt = Math.min(0.05, deltaMs / 1000);

    if (this.pausedForDialog) {
      this.player.animTime += rawDt;
      syncFighterVisual(this.player, this.rageTimer > 0);
      for (const e of this.enemies) {
        e.animTime += rawDt;
        syncFighterVisual(e, false);
      }
      this.updateCamera(rawDt);
      this.updateParticles(rawDt);
      this.inputMgr.consume();
      return;
    }

    if (this.hitStopTimer > 0) {
      this.hitStopTimer = Math.max(0, this.hitStopTimer - rawDt);
      this.updateParticles(rawDt);
      return;
    }

    const worldScale = this.bulletTimeTimer > 0 ? 0.38 : 1;
    const enemyDt = this.timeStopTimer > 0 ? 0 : rawDt * worldScale;

    if (this.timeStopTimer > 0) {
      this.timeStopTimer -= rawDt;
      if (this.timeStopTimer <= 0) {
        this.detonateTimeStopMarks();
      }
    }
    if (this.laserOverheatTimer > 0) {
      this.laserOverheatTimer -= rawDt;
      this.laserHeat = Math.max(0, this.laserHeat - rawDt * 55);
    } else if (this.player.equippedWeapon !== 'laser' || this.player.state !== 'attack') {
      this.laserHeat = Math.max(0, this.laserHeat - rawDt * 24);
    }

    if (this.bulletTimeTimer > 0) this.bulletTimeTimer -= rawDt;
    if (this.rageTimer > 0) {
      this.rageTimer -= rawDt;
      this.rageValue = Math.max(0, (this.rageTimer / this.getRageDuration()) * 100);
    }
    if (this.coffeeTimer > 0) this.coffeeTimer -= rawDt;
    if (this.dodgeBuffTimer > 0) this.dodgeBuffTimer -= rawDt;
    if (this.dodgeAttackWindow > 0) this.dodgeAttackWindow -= rawDt;
    if (this.slowTimer > 0) this.slowTimer -= rawDt;
    if (this.comboDecayTimer > 0 && this.timeStopTimer <= 0) {
      this.comboDecayTimer -= rawDt;
      if (this.comboDecayTimer <= 0) {
        this.combo = 0;
      }
    }

    if (this.clashBoss) {
      this.updateClashQte(rawDt);
      return;
    }

    this.updatePlayer(rawDt);
    this.updateSkit(rawDt);
    this.updateAllies(rawDt);
    this.updateEnemies(enemyDt);
    this.updateProps(rawDt);
    this.updateBoomerangs(rawDt);
    this.updateSlowZones(rawDt);
    this.updateAwakenedZones(rawDt);
    this.updatePsdBombs(rawDt);
    this.updateBlackPots(rawDt);
    this.updateKeycapMissiles(rawDt);
    this.updateWeaponShots(rawDt);
    this.updateProjectiles(enemyDt);
    this.updateWechatBricks(enemyDt);
    this.updatePieTraps(enemyDt);
    this.updateParticles(rawDt);
    this.updateCleaningAuntie(rawDt);
    this.updateWaveProgress();
    this.updateCamera(rawDt);

    this.hudSyncTimer += rawDt;
    if (this.hudSyncTimer >= 0.05) {
      this.hudSyncTimer = 0;
      this.pushHud(false);
    }
  }

  private getStack(id: string): number {
    return this.upgradeStacks.get(id) ?? 0;
  }

  private getRageDuration(): number {
    return 10 + (this.getStack('high_pressure') + this.getStack('bsod_overclock')) * 3;
  }

  private getPlayerDamageMultiplier(): number {
    const metaMult = 1 + (this.metaSave?.levels?.meta_atk ?? 0) * 0.12;
    let mult = metaMult * (1 + this.getStack('keyboard_fury') * 0.22);
    if (this.rageTimer > 0) mult *= 1.35;
    if (this.dodgeBuffTimer > 0) mult *= 1.4;
    return mult;
  }

  private getSpeedMultiplier(): number {
    let mult = 1 + this.getStack('iced_americano') * 0.15;
    if (this.coffeeTimer > 0) mult *= 1.35;
    if (this.rageTimer > 0) mult *= 1.25;
    if (this.slowTimer > 0) mult *= 0.65;
    return mult;
  }

  private getAttackSpeedMultiplier(): number {
    let mult = 1 + this.getStack('iced_americano') * 0.15;
    if (this.coffeeTimer > 0) mult *= 1.32;
    if (this.rageTimer > 0) mult *= 1.35;
    return mult;
  }

  private updatePlayer(dt: number): void {
    const p = this.player;
    const snap = this.inputMgr.consume();

    p.animTime += dt;
    if (p.hitFlashTimer > 0) p.hitFlashTimer -= dt;
    if (p.invulnTimer > 0) p.invulnTimer -= dt;
    if (p.wigDisguiseTimer > 0) p.wigDisguiseTimer -= dt;
    if (p.comboWindowTimer > 0) {
      p.comboWindowTimer -= dt;
      if (p.comboWindowTimer <= 0) {
        p.comboStep = 0;
      }
    }

    if (snap.signatureUltJustPressed && p.state !== 'dead') {
      this.tryTriggerSignatureUltimate();
    }

    if (snap.switchWeaponSlot !== null && p.state !== 'dead') {
      const def = WEAPONS.find((w) => w.slot === snap.switchWeaponSlot);
      if (def) this.switchWeapon(def.id);
    } else if (snap.switchWeaponStep && p.state !== 'dead') {
      const owned = this.metaSave?.unlockedWeapons ?? ['native'];
      const curIdx = Math.max(0, owned.indexOf(p.equippedWeapon));
      const nextId = owned[(curIdx + 1) % owned.length];
      this.switchWeapon(nextId);
    }

    if (snap.rageJustPressed && this.rageValue >= 100 && this.rageTimer <= 0 && p.state !== 'dead') {
      this.triggerRageBurst();
    } else if (snap.halfRageJustPressed && p.state !== 'dead') {
      this.triggerHalfRageBurst();
    }

    if (snap.dodgeJustPressed && p.state !== 'dodge' && p.state !== 'hurt' && p.state !== 'dead') {
      this.startPlayerDodge(snap.moveX, snap.moveY);
    }

    if (p.state === 'attack' || p.state === 'dodge' || p.state === 'hurt') {
      if (snap.lightJustPressed) p.queuedAction = 'light';
      if (snap.heavyJustPressed) p.queuedAction = 'heavy';
    }

    if (p.state === 'idle' || p.state === 'move' || p.state === 'grabbing') {
      if (snap.heavyJustPressed) {
        this.handlePlayerHeavy();
      } else if (snap.lightJustPressed) {
        this.handlePlayerLight();
      }
    }

    if (p.state === 'attack' || p.state === 'dodge' || p.state === 'hurt') {
      this.stateWatchdogTimer += dt;
      if (this.stateWatchdogTimer > 1.15) {
        // Hard anti-freeze watchdog: never leave player stuck in action lock!
        this.stateWatchdogTimer = 0;
        p.state = p.grabbedTarget ? 'grabbing' : 'idle';
        p.queuedAction = null;
        p.stateTimer = 0;
        p.visual.smearFist.setVisible(false);
      }
    } else {
      this.stateWatchdogTimer = 0;
    }

    if (p.state === 'attack') {
      p.stateTimer -= dt;
      p.gx += p.vx * dt;
      p.gy += p.vy * dt;
      p.vx *= Math.pow(0.05, dt);
      if (p.activeStrikeKind !== 'slap_rush') {
        this.checkPlayerActiveAttackHits();
      }

      if (p.stateTimer <= 0) {
        p.visual.smearFist.setVisible(false);
        if (p.visual.weapon) p.visual.weapon.setRotation(-0.35).setScale(this.profile.id === 'laozhang' ? 1.38 : 0.95);

        const next = p.queuedAction;
        p.queuedAction = null;
        if (next === 'light') {
          this.handlePlayerLight();
        } else if (next === 'heavy') {
          this.handlePlayerHeavy();
        } else {
          p.state = p.grabbedTarget ? 'grabbing' : 'idle';
        }
      }
    } else if (p.state === 'dodge') {
      p.stateTimer -= dt;
      p.gx += p.vx * dt;
      p.gy += p.vy * dt;
      if (p.stateTimer <= 0) {
        p.vx = 0;
        p.vy = 0;
        this.dodgeAttackWindow = DODGE_ATTACK_WINDOW_SECONDS;
        const next = p.queuedAction;
        p.queuedAction = null;
        if (next === 'light') {
          p.state = 'idle';
          this.handlePlayerLight();
        } else if (next === 'heavy') {
          p.state = 'idle';
          this.handlePlayerHeavy();
        } else {
          p.state = 'idle';
        }
      }
    } else if (p.state === 'hurt') {
      p.stateTimer -= dt;
      p.gx += p.vx * dt;
      p.vx *= Math.pow(0.02, dt);
      if (p.stateTimer <= 0) {
        const next = p.queuedAction;
        p.queuedAction = null;
        p.state = 'idle';
        if (next === 'light') this.handlePlayerLight();
        else if (next === 'heavy') this.handlePlayerHeavy();
      }
    } else if (p.state === 'idle' || p.state === 'move' || p.state === 'grabbing') {
      const mag = Math.hypot(snap.moveX, snap.moveY);
      if (mag > 0.08) {
        p.state = p.state === 'grabbing' ? 'grabbing' : 'move';
        const baseSpd = snap.running && p.state !== 'grabbing' ? this.profile.runSpeed : this.profile.walkSpeed;
        const speed = baseSpd * this.getSpeedMultiplier() * (p.state === 'grabbing' ? 0.78 : 1);
        p.vx = snap.moveX * speed;
        p.vy = snap.moveY * speed * 0.68;
        p.gx += p.vx * dt;
        p.gy += p.vy * dt;
        p.walkPhase += dt * (snap.running ? 15 : 11);
        if (snap.running && p.state !== 'grabbing') {
          this.runMomentumTimer += dt;
        } else {
          this.runMomentumTimer = 0;
        }
        // Always allow turning (fixes Xiaowang locked facing while grabbing!)
        if (Math.abs(snap.moveX) > 0.12) {
          p.facing = snap.moveX > 0 ? 1 : -1;
        }
        this.idleHealTimer = 0;
      } else {
        this.runMomentumTimer = 0;
        if (p.state === 'move') p.state = 'idle';
        p.vx = 0;
        p.vy = 0;
        if (p.state === 'idle' && p.hp < p.maxHp && this.waveActive) {
          this.idleHealTimer += dt;
          if (this.idleHealTimer >= 2.8) {
            this.idleHealTimer = 1.4;
            const heal = 8;
            p.hp = Math.min(p.maxHp, p.hp + heal);
            this.spawnFloatingText(p.gx, p.gy - 230, `带薪摸鱼 +${heal}`, '#5bff9c');
          }
        }
      }
    }

    if (p.grabbedTarget) {
      if (p.grabbedTarget.hp <= 0 || p.grabbedTarget.state === 'dead') {
        p.grabbedTarget = null;
        if (p.state === 'grabbing') p.state = 'idle';
      } else {
        p.grabbedTarget.gx = p.gx + p.facing * 56;
        p.grabbedTarget.gy = p.gy + 2;
        p.grabbedTarget.gz = 115;
        p.grabbedTarget.facing = p.facing;
      }
    }

    p.gx = Phaser.Math.Clamp(p.gx, this.arenaMinX + 52, this.arenaMaxX - 52);
    p.gy = Phaser.Math.Clamp(p.gy, FLOOR_MIN_Y + 12, FLOOR_MAX_Y - 12);

    const { stepped } = syncFighterVisual(p, this.rageTimer > 0);
    if (stepped && p.state === 'move') {
      this.spawnWalkDust(p.gx, p.gy, p.facing);
    }
  }

  private autoAlignY(): void {
    const p = this.player;
    let best: Fighter | null = null;
    let bestScore = 9999;
    for (const e of this.enemies) {
      if (e.hp <= 0 || e.state === 'dead' || e.state === 'grabbed') continue;
      const dx = (e.gx - p.gx) * p.facing;
      const dy = Math.abs(e.gy - p.gy);
      if (dx >= -30 && dx <= this.profile.attackRange + 55 && dy <= 48) {
        const s = dy + Math.abs(dx) * 0.25;
        if (s < bestScore) {
          bestScore = s;
          best = e;
        }
      }
    }
    if (best) {
      p.gy = Phaser.Math.Linear(p.gy, best.gy, 0.48);
    }
  }

  private releaseGrabbedTarget(launchUp = true): void {
    const p = this.player;
    if (!p.grabbedTarget) return;
    const t = p.grabbedTarget;
    p.grabbedTarget = null;
    p.grabHitCount = 0;
    if (t.hp > 0 && t.state !== 'dead') {
      t.state = launchUp ? 'juggle' : 'idle';
      if (launchUp) t.vz = Math.max(t.vz, 220);
    }
  }

  private startPlayerDodge(mx: number, my: number): void {
    const p = this.player;
    this.releaseGrabbedTarget(true);
    p.visual.smearFist.setVisible(false);
    p.state = 'dodge';
    const invulnBonus = this.getStack('read_no_reply') * 0.14;
    p.stateTimer = 0.24;
    p.invulnTimer = 0.28 + invulnBonus;
    const dirX = Math.abs(mx) > 0.15 ? Math.sign(mx) : p.facing;
    const dirY = Math.abs(my) > 0.15 ? Math.sign(my) * 0.6 : 0;
    p.vx = dirX * 600;
    p.vy = dirY * 260;
    sfx.playSwing(false);

    let perfect = false;
    for (const e of this.enemies) {
      if (
        e.state !== 'dead' &&
        Math.hypot(e.gx - p.gx, e.gy - p.gy) < 165 &&
        (e.state === 'attack' || e.state === 'boss_windup' || e.state === 'boss_charge')
      ) {
        perfect = true;
        break;
      }
    }
    if (!perfect) {
      for (const proj of this.projectiles) {
        if (Math.hypot(proj.gx - p.gx, proj.gy - p.gy) < 110) {
          perfect = true;
          break;
        }
      }
    }

    if (perfect) {
      this.bulletTimeTimer = 0.55;
      this.dodgeBuffTimer = 3.5;
      const rageBonus = 14 + this.getStack('read_no_reply') * 12;
      this.addRage(rageBonus);
      this.spawnFloatingText(p.gx, p.gy - 235, '已读不回 · 极限闪避!', '#24d2ff');
    }

    if (this.getStack('black_pot_dodge') > 0) {
      const potSprite = this.add.image(p.gx, p.gy - 18, 'fx_blackpot').setScale(0.95).setDepth(p.gy);
      this.blackPots.push({ sprite: potSprite, gx: p.gx, gy: p.gy, timer: 0.85 });
      this.spawnFloatingText(p.gx, p.gy - 210, '🍳 甩口黑锅留下！', '#ff8c2b');
    }

    const ghost = this.add.circle(p.gx, p.gy - 110, 48, 0x24d2ff, 0.4).setDepth(p.gy - 1);
    this.tweens.add({
      targets: ghost,
      alpha: 0,
      scaleX: 1.4,
      duration: 240,
      onComplete: () => ghost.destroy()
    });
  }

  private handlePlayerLight(): void {
    const p = this.player;
    if (p.grabbedTarget) {
      const target = p.grabbedTarget;
      p.grabHitCount++;
      const mult = this.getPlayerDamageMultiplier();
      p.state = 'attack';
      p.activeStrikeKind = 'slap_rush';
      p.activeStrikeHeavy = false;
      p.stateTimer = 0.14;
      p.vx = 0;
      p.vy = 0;
      p.attackHitIds.add('skip');
      this.applyDamageToEnemy(target, 28 * mult, p.grabHitCount >= 3, p.facing * 260, p.grabHitCount >= 3 ? 420 : 0);
      for (const other of this.enemies) {
        if (other !== target && other.state !== 'dead' && other.state !== 'grabbed') {
          if (Math.abs(other.gx - p.gx) < 115 && Math.abs(other.gy - p.gy) < 62) {
            this.applyDamageToEnemy(other, 16 * mult, false, p.facing * 140, 0);
          }
        }
      }
      sfx.playHit(p.grabHitCount >= 3, this.combo, false);
      if (p.grabHitCount >= 3 || target.hp <= 0) {
        p.grabbedTarget = null;
        p.grabHitCount = 0;
        p.activeStrikeKind = 'heavy';
        p.activeStrikeHeavy = true;
        p.stateTimer = 0.22;
        if (target.hp > 0) {
          target.state = 'thrown';
          target.gx = p.gx + p.facing * 58;
          target.gy = p.gy;
          target.gz = 90;
          target.vx = p.facing * 720;
          target.vz = 260;
          target.attackHitIds.clear();
        }
        this.spawnFloatingText(target.gx, target.gy - 220, '💥 扇完三巴掌直接甩飞！！', '#ffdf3b');
      } else {
        this.spawnFloatingText(target.gx, target.gy - 225, `👋 啪！(${p.grabHitCount}/3)`, '#ffcc33');
      }
      return;
    }

    this.autoAlignY();

    if (p.carriedPropKind === 'chair') {
      this.swingFoldingChair();
      return;
    }
    if (p.carriedPropKind === 'extinguisher') {
      this.sprayExtinguisher();
      return;
    }
    if (p.carriedPropKind === 'golf') {
      this.swingGolfClub();
      return;
    }
    if (p.carriedPropKind === 'stapler') {
      this.fireStaplerSmg();
      return;
    }

    if (p.equippedWeapon !== 'native') {
      this.handleWeaponLight(p.equippedWeapon);
      return;
    }

    // Running / post-dodge movement attack (Hero 1: Flying Knee; Hero 2: Keyboard Slide Charge)
    if (this.dodgeAttackWindow > 0 || this.runMomentumTimer > 0.16) {
      this.dodgeAttackWindow = 0;
      this.runMomentumTimer = 0;
      p.comboStep = 2;
      p.comboWindowTimer = 0.72;
      p.state = 'attack';
      if (this.profile.id === 'laozhang') {
        p.activeStrikeKind = 'git_smash';
        p.activeStrikeHeavy = true;
        p.stateTimer = 0.28 / this.getAttackSpeedMultiplier();
        p.vx = p.facing * 430;
        p.attackHitIds.clear();
        sfx.playKeyboardClack();
        this.spawnSlashEffect('fx_code_slash', p.gx + p.facing * 95, p.gy - 115, p.facing, 1.35);
        this.spawnFloatingText(p.gx, p.gy - 235, '⌨️ 暴力提交冲撞!', '#24d2ff');
      } else if (this.profile.id === 'xiaoge') {
        p.activeStrikeKind = 'whirlwind';
        p.activeStrikeHeavy = true;
        p.stateTimer = 0.22 / this.getAttackSpeedMultiplier();
        p.vx = p.facing * 650;
        p.attackHitIds.clear();
        sfx.playSwing(true);
        this.spawnSlashEffect('fx_orange_arc', p.gx + p.facing * 95, p.gy - 90, p.facing, 1.35);
        this.spawnFloatingText(p.gx, p.gy - 230, '🛵 极速滑铲破防!', '#ffcc33');
      } else if (this.profile.id === 'amei') {
        p.activeStrikeKind = 'beauty';
        p.activeStrikeHeavy = true;
        p.stateTimer = 0.25 / this.getAttackSpeedMultiplier();
        p.vx = p.facing * 510;
        p.attackHitIds.clear();
        sfx.playSwing(true);
        this.spawnSlashEffect('fx_cmyk_slash', p.gx + p.facing * 105, p.gy - 120, p.facing, 1.35);
        this.spawnFloatingText(p.gx, p.gy - 230, '🖊️ 压感疾风穿刺!', '#c850ff');
      } else {
        p.activeStrikeKind = 'fly_knee';
        p.activeStrikeHeavy = false;
        p.stateTimer = 0.24 / this.getAttackSpeedMultiplier();
        p.vx = p.facing * 540;
        p.attackHitIds.clear();
        sfx.playSwing(true);
        this.spawnSlashEffect('fx_orange_arc', p.gx + p.facing * 85, p.gy - 115, p.facing, 1.15);
        this.spawnFloatingText(p.gx, p.gy - 228, '⚡ 飞膝破盾突袭!', '#ff8c2b');
      }
      p.vy = 0;
      return;
    }

    const downedNearby = this.enemies.find(
      (e) => e.state === 'downed' && Math.abs(e.gx - p.gx) < 95 && Math.abs(e.gy - p.gy) < 62
    );
    if (downedNearby) {
      p.state = 'attack';
      p.activeStrikeKind = 'stomp';
      p.activeStrikeHeavy = false;
      p.stateTimer = 0.2 / this.getAttackSpeedMultiplier();
      p.vx = p.facing * 70;
      p.vy = 0;
      p.attackHitIds.clear();
      sfx.playSwing(false);
      return;
    }

    p.comboStep = p.comboWindowTimer > 0 ? (p.comboStep % 4) + 1 : 1;
    p.comboWindowTimer = 0.72;
    p.state = 'attack';
    p.vy = 0;
    p.attackHitIds.clear();

    if (this.profile.id === 'laozhang') {
      // HERO #2 (格子衫老张): Wide Keyboard Cleave -> Ranged Keycap Volley -> Overhead Git Smash!
      if (p.comboStep === 3) {
        p.activeStrikeKind = 'code_shot';
        p.activeStrikeHeavy = false;
        p.stateTimer = 0.23 / this.getAttackSpeedMultiplier();
        p.vx = p.facing * 75;
        this.fireKeycapMissiles(true);
        this.spawnFloatingText(p.gx, p.gy - 235, '⌨️ 青轴键帽连射！', '#70e8ff');
        sfx.playKeyboardClack();
      } else if (p.comboStep === 4) {
        p.activeStrikeKind = 'git_smash';
        p.activeStrikeHeavy = true;
        p.stateTimer = 0.31 / this.getAttackSpeedMultiplier();
        p.vx = p.facing * 200;
        this.spawnSlashEffect('fx_code_slash', p.gx + p.facing * 120, p.gy - 110, p.facing, 1.55);
        this.spawnShockwave(p.gx + p.facing * 135, p.gy, 175, 22 * this.getPlayerDamageMultiplier(), 0x24d2ff, true);
        this.spawnFloatingText(p.gx, p.gy - 250, '💥 git push -f 重砸！！', '#24d2ff');
        if (this.getStack('shadow_clone') > 0) this.spawnShadowCloneStrike();
        sfx.playHit(true, this.combo, true);
      } else {
        p.activeStrikeKind = 'light';
        p.activeStrikeHeavy = false;
        p.stateTimer = 0.2 / this.getAttackSpeedMultiplier();
        p.vx = p.facing * 105;
        this.spawnSlashEffect('fx_code_slash', p.gx + p.facing * 95, p.gy - 118, p.facing, 1.15);
        sfx.playKeyboardClack();
      }
      if (this.getStack('keycap_storm') > 0 && p.comboStep === 4) {
        this.fireKeycapMissiles(true);
      }
      return;
    }

    if (this.profile.id === 'xiaoge') {
      if (p.comboStep === 3) {
        p.activeStrikeKind = 'whirlwind';
        p.activeStrikeHeavy = false;
        p.stateTimer = 0.2 / this.getAttackSpeedMultiplier();
        p.vx = p.facing * 260;
        this.spawnSlashEffect('fx_orange_arc', p.gx + p.facing * 85, p.gy - 115, p.facing, 1.35);
        this.spawnFloatingText(p.gx, p.gy - 230, '📦 保温箱旋风击！', '#ffcc33');
        sfx.playSwing(true);
      } else if (p.comboStep === 4) {
        p.activeStrikeKind = 'jjk_finisher';
        p.activeStrikeHeavy = true;
        p.stateTimer = 0.24 / this.getAttackSpeedMultiplier();
        p.vx = p.facing * 320;
        this.spawnSlashEffect('fx_orange_arc', p.gx + p.facing * 105, p.gy - 110, p.facing, 1.55);
        this.spawnShockwave(p.gx + p.facing * 120, p.gy, 155, 20 * this.getPlayerDamageMultiplier(), 0xffcc33, true);
        this.spawnFloatingText(p.gx, p.gy - 245, '🛵 极速飞踢爆箱！！', '#ffdf3b');
        sfx.playHit(true, this.combo, false);
      } else {
        p.activeStrikeKind = 'light';
        p.activeStrikeHeavy = false;
        p.stateTimer = 0.14 / this.getAttackSpeedMultiplier();
        p.vx = p.facing * 165;
        this.spawnSlashEffect('fx_orange_arc', p.gx + p.facing * 75, p.gy - 118, p.facing, 0.95);
        sfx.playSwing(false);
      }
      return;
    }

    if (this.profile.id === 'amei') {
      if (p.comboStep === 3) {
        p.activeStrikeKind = 'beauty';
        p.activeStrikeHeavy = false;
        p.stateTimer = 0.2 / this.getAttackSpeedMultiplier();
        p.vx = p.facing * 130;
        this.spawnSlashEffect('fx_cmyk_slash', p.gx + p.facing * 110, p.gy - 120, p.facing, 1.32);
        this.spawnFloatingText(p.gx, p.gy - 232, '🎨 矢量斜切！', '#c850ff');
        sfx.playSwing(true);
      } else if (p.comboStep === 4) {
        p.activeStrikeKind = 'jjk_finisher';
        p.activeStrikeHeavy = true;
        p.stateTimer = 0.27 / this.getAttackSpeedMultiplier();
        p.vx = p.facing * 220;
        this.spawnSlashEffect('fx_cmyk_slash', p.gx + p.facing * 125, p.gy - 115, p.facing, 1.6);
        this.spawnShockwave(p.gx + p.facing * 140, p.gy, 175, 22 * this.getPlayerDamageMultiplier(), 0xc850ff, true);
        this.spawnFloatingText(p.gx, p.gy - 248, '🖊️ 终稿压感重穿刺！！', '#ff7ae2');
        sfx.playHit(true, this.combo, false);
      } else {
        p.activeStrikeKind = 'light';
        p.activeStrikeHeavy = false;
        p.stateTimer = 0.17 / this.getAttackSpeedMultiplier();
        p.vx = p.facing * 115;
        this.spawnSlashEffect('fx_cmyk_slash', p.gx + p.facing * 95, p.gy - 118, p.facing, 1.1);
        sfx.playSwing(false);
      }
      return;
    }

    // HERO #1 (暴走小王): Fast 4-Hit Boxer Combo with Orange Fist Arcs!
    p.activeStrikeKind = 'light';
    p.activeStrikeHeavy = p.comboStep === 4;
    p.stateTimer = (p.comboStep === 4 ? 0.26 : 0.16) / this.getAttackSpeedMultiplier();
    p.vx = p.facing * (p.comboStep === 4 ? 225 : 120);

    this.spawnSlashEffect('fx_orange_arc', p.gx + p.facing * 75, p.gy - 118, p.facing, p.comboStep === 4 ? 1.3 : 0.9);
    if (p.comboStep >= 3 && this.getStack('keycap_storm') > 0) {
      this.fireKeycapMissiles(false);
    }
    if (p.comboStep === 4) {
      p.visual.smearFist.setVisible(true);
      if (this.getStack('shadow_clone') > 0) {
        this.spawnShadowCloneStrike();
      }
    }
    sfx.playSwing(p.comboStep === 4);
  }

  private sprayExtinguisher(): void {
    const p = this.player;
    p.state = 'attack';
    p.activeStrikeKind = 'extinguisher';
    p.activeStrikeHeavy = false;
    p.stateTimer = 0.26 / this.getAttackSpeedMultiplier();
    p.vx = -p.facing * 60;
    p.vy = 0;
    p.attackHitIds.clear();
    p.extinguisherUses--;
    sfx.playFoamSpray();

    for (let i = 0; i < 6; i++) {
      const fx = p.gx + p.facing * (85 + i * 36);
      const fy = p.gy + (Math.random() - 0.5) * 44;
      const foam = this.add
        .image(fx, fy - 115 + (Math.random() - 0.5) * 30, 'fx_foam')
        .setScale(0.6 + Math.random() * 0.65)
        .setAlpha(0.88)
        .setDepth(fy + 20);
      this.tweens.add({
        targets: foam,
        x: fx + p.facing * (95 + i * 22),
        scale: 1.55,
        alpha: 0,
        duration: 380,
        onComplete: () => foam.destroy()
      });
    }

    if (p.extinguisherUses <= 0) {
      p.carriedPropKind = null;
      this.spawnFloatingText(p.gx, p.gy - 235, '🧯 灭火器喷光了！', '#24d2ff');
    } else {
      this.spawnFloatingText(p.gx, p.gy - 230, `❄️ 干粉冻结喷射！(${p.extinguisherUses})`, '#70e8ff');
    }
  }

  private executeDizzyTarget(target: Fighter): void {
    const p = this.player;
    this.releaseGrabbedTarget(true);
    p.facing = target.gx >= p.gx ? 1 : -1;
    p.gx = Phaser.Math.Linear(p.gx, target.gx - p.facing * 64, 0.85);
    p.gy = target.gy;
    p.state = 'attack';
    p.activeStrikeKind = 'execute';
    p.activeStrikeHeavy = true;
    p.stateTimer = 0.42;
    p.invulnTimer = 0.65;
    p.vx = 0;
    p.vy = 0;
    p.attackHitIds.add('skip');

    sfx.playHit(true, 10, this.profile.id === 'laozhang');
    this.hitStopTimer = 0.075;
    this.cameras.main.shake(260, 0.014);
    this.spawnFloatingText(
      target.gx,
      target.gy - 255,
      this.profile.id === 'laozhang' ? '⌨️ 删库处决 · 格式化大爆锤！！' : '💀 破防处决 · 左右开弓爆锤！！',
      this.profile.id === 'laozhang' ? '#24d2ff' : '#ffdf3b'
    );
    p.hp = Math.min(p.maxHp, p.hp + 15);

    const execDmg = (88 + this.getStack('boss_slayer') * 35) * this.getPlayerDamageMultiplier();
    this.applyDamageToEnemy(target, execDmg, true, p.facing * 320, 480);
    target.armor = target.maxArmor;
    if (target.hp > 0) {
      target.state = target.weight >= 10 ? 'hurt' : 'juggle';
      target.stateTimer = 0.55;
      target.vz = target.weight >= 10 ? 0 : 480;
    }
  }

  private spawnSlashEffect(
    tex: 'fx_orange_arc' | 'fx_code_slash' | 'fx_cmyk_slash',
    gx: number,
    gy: number,
    facing: 1 | -1,
    scale = 1
  ): void {
    const arc = this.add
      .image(gx, gy, tex)
      .setScale(facing * scale, scale)
      .setAlpha(0.92)
      .setDepth(2150);
    this.tweens.add({
      targets: arc,
      x: gx + facing * 34,
      scaleX: facing * scale * 1.25,
      scaleY: scale * 1.15,
      alpha: 0,
      duration: 145,
      onComplete: () => arc.destroy()
    });
  }

  private fireKeycapMissiles(wideFan = false): void {
    const p = this.player;
    const angles = wideFan ? [-0.26, -0.09, 0.09, 0.26] : [-0.2, 0, 0.2];
    for (const ang of angles) {
      const sprite = this.add
        .image(p.gx + p.facing * 52, p.gy - 115, 'particle_keycap')
        .setScale(wideFan ? 1.7 : 1.45)
        .setTint(0x24d2ff)
        .setDepth(2150);
      this.keycapMissiles.push({
        sprite,
        gx: p.gx + p.facing * 52,
        gy: p.gy,
        vx: p.facing * Math.cos(ang) * (wideFan ? 720 : 620),
        vy: Math.sin(ang) * 260,
        life: 0.95,
        hitIds: new Set()
      });
    }
  }

  private swingFoldingChair(): void {
    const p = this.player;
    p.state = 'attack';
    p.activeStrikeKind = 'chair';
    p.activeStrikeHeavy = false;
    p.stateTimer = 0.25 / this.getAttackSpeedMultiplier();
    p.vx = p.facing * 200;
    p.vy = 0;
    p.attackHitIds.clear();
    p.chairUses--;
    sfx.playChairClang();
    if (p.chairUses <= 0) {
      p.carriedPropKind = null;
      this.spawnFloatingText(p.gx, p.gy - 235, '好折凳打折了！！', '#ffdf6b');
    } else {
      this.spawnFloatingText(p.gx, p.gy - 230, `好折凳！(${p.chairUses})`, '#ffcc33');
    }
  }

  private swingGolfClub(): void {
    const p = this.player;
    p.state = 'attack';
    p.activeStrikeKind = 'golf';
    p.activeStrikeHeavy = true;
    p.stateTimer = 0.24 / this.getAttackSpeedMultiplier();
    p.vx = p.facing * 250;
    p.vy = 0;
    p.attackHitIds.clear();
    p.weaponUses--;
    sfx.playChairClang();
    this.spawnSlashEffect('fx_orange_arc', p.gx + p.facing * 95, p.gy - 110, p.facing, 1.38);
    if (p.weaponUses <= 0) {
      p.carriedPropKind = null;
      this.spawnFloatingText(p.gx, p.gy - 238, '⛳ 一杆打折！！全垒打！', '#ffcc33');
    } else {
      this.spawnFloatingText(p.gx, p.gy - 232, `⛳ 老板高尔夫暴扣！(${p.weaponUses})`, '#ffdf3b');
    }
  }

  private fireStaplerSmg(): void {
    const p = this.player;
    p.state = 'attack';
    p.activeStrikeKind = 'stapler';
    p.activeStrikeHeavy = false;
    p.stateTimer = 0.16 / this.getAttackSpeedMultiplier();
    p.vx = -p.facing * 45;
    p.vy = 0;
    p.attackHitIds.add('skip');
    p.weaponUses--;
    sfx.playKeyboardClack();
    for (const spread of [-0.07, 0.04]) {
      const sprite = this.add
        .image(p.gx + p.facing * 64, p.gy - 118, 'particle_keycap')
        .setScale(1.45, 0.7)
        .setTint(0xffdf3b)
        .setDepth(2150);
      this.keycapMissiles.push({
        sprite,
        gx: p.gx + p.facing * 64,
        gy: p.gy,
        vx: p.facing * Math.cos(spread) * 900,
        vy: Math.sin(spread) * 190,
        life: 0.75,
        hitIds: new Set()
      });
    }
    if (p.weaponUses <= 0) {
      p.carriedPropKind = null;
      this.spawnFloatingText(p.gx, p.gy - 236, '📎 订书机弹夹打空！！', '#ffcc33');
    } else {
      this.spawnFloatingText(p.gx, p.gy - 232, `📎 加特林射钉！(${p.weaponUses})`, '#ffdf3b');
    }
  }

  private handlePlayerHeavy(): void {
    const p = this.player;

    // Guard-Broken Elite / Boss Execution! (highest thrill interaction!)
    const dizzyTarget = this.enemies.find(
      (e) =>
        e.state === 'boss_dizzy' &&
        e.hp > 0 &&
        Math.abs(e.gx - p.gx) < 130 &&
        Math.abs(e.gy - p.gy) < 72
    );
    if (dizzyTarget) {
      this.executeDizzyTarget(dizzyTarget);
      return;
    }

    if (p.carriedPropKind === 'chair') {
      this.swingFoldingChair();
      return;
    }
    if (p.carriedPropKind === 'extinguisher') {
      this.sprayExtinguisher();
      return;
    }
    if (p.carriedPropKind === 'golf') {
      this.swingGolfClub();
      return;
    }
    if (p.carriedPropKind === 'stapler') {
      this.fireStaplerSmg();
      return;
    }

    if (p.equippedWeapon !== 'native') {
      this.handleWeaponHeavy(p.equippedWeapon);
      return;
    }

    if (p.carriedPropKind === 'waterjug') {
      p.carriedPropKind = null;
      const jug = this.props.find((pr) => pr.id === 'carried_jug');
      if (jug) {
        jug.id = `thrown_jug_${this.nextId++}`;
        jug.gx = p.gx + p.facing * 45;
        jug.gy = p.gy;
        jug.gz = 110;
        jug.vx = p.facing * 760;
        jug.vz = 150;
        jug.thrown = true;
        jug.hitIds.clear();
      }
      p.state = 'attack';
      p.activeStrikeKind = 'heavy';
      p.activeStrikeHeavy = true;
      p.stateTimer = 0.22;
      p.attackHitIds.add('skip');
      sfx.playSwing(true);
      return;
    }

    if (p.grabbedTarget) {
      const target = p.grabbedTarget;
      p.grabbedTarget = null;
      target.state = 'thrown';
      target.gx = p.gx + p.facing * 52;
      target.gy = p.gy;
      target.gz = 85;
      target.vx = p.facing * 780;
      target.vy = 0;
      target.vz = 280;
      target.attackHitIds.clear();
      p.state = 'attack';
      p.stateTimer = 0.22;
      p.attackHitIds.add('skip');
      sfx.playSwing(true);
      this.spawnFloatingText(target.gx, target.gy - 210, '走你！背锅去吧！', '#ffcc33');
      return;
    }

    const nearChair = this.props.find(
      (pr) => pr.kind === 'chair' && !pr.thrown && Math.abs(pr.gx - p.gx) < 96 && Math.abs(pr.gy - p.gy) < 62
    );
    if (nearChair) {
      nearChair.sprite.destroy();
      nearChair.shadow.destroy();
      this.props = this.props.filter((pr) => pr !== nearChair);
      p.carriedPropKind = 'chair';
      p.chairUses = 5;
      sfx.playPickup();
      this.spawnFloatingText(p.gx, p.gy - 235, '七大武器之首·好折凳！按 J 横扫', '#ffcc33');
      return;
    }

    const nearGolf = this.props.find(
      (pr) => pr.kind === 'golf' && !pr.thrown && Math.abs(pr.gx - p.gx) < 96 && Math.abs(pr.gy - p.gy) < 62
    );
    if (nearGolf) {
      nearGolf.sprite.destroy();
      nearGolf.shadow.destroy();
      this.props = this.props.filter((pr) => pr !== nearGolf);
      p.carriedPropKind = 'golf';
      p.weaponUses = 6;
      sfx.playPickup();
      this.spawnFloatingText(p.gx, p.gy - 235, '⛳ 抄起高尔夫球杆！一杆打飞门牙！', '#ffdf3b');
      return;
    }

    const nearStapler = this.props.find(
      (pr) => pr.kind === 'stapler' && !pr.thrown && Math.abs(pr.gx - p.gx) < 96 && Math.abs(pr.gy - p.gy) < 62
    );
    if (nearStapler) {
      nearStapler.sprite.destroy();
      nearStapler.shadow.destroy();
      this.props = this.props.filter((pr) => pr !== nearStapler);
      p.carriedPropKind = 'stapler';
      p.weaponUses = 12;
      sfx.playPickup();
      this.spawnFloatingText(p.gx, p.gy - 235, '📎 抄起加特林订书机！连射弹幕！', '#ffdf3b');
      return;
    }

    const nearExt = this.props.find(
      (pr) => pr.kind === 'extinguisher' && !pr.thrown && Math.abs(pr.gx - p.gx) < 96 && Math.abs(pr.gy - p.gy) < 62
    );
    if (nearExt) {
      nearExt.sprite.destroy();
      nearExt.shadow.destroy();
      this.props = this.props.filter((pr) => pr !== nearExt);
      p.carriedPropKind = 'extinguisher';
      p.extinguisherUses = 5;
      sfx.playPickup();
      this.spawnFloatingText(p.gx, p.gy - 235, '🧯 抄起灭火器！按 J/K 喷冰冻结！', '#70e8ff');
      return;
    }

    const nearJug = this.props.find(
      (pr) => pr.kind === 'waterjug' && !pr.thrown && Math.abs(pr.gx - p.gx) < 92 && Math.abs(pr.gy - p.gy) < 60
    );
    if (nearJug) {
      p.carriedPropKind = 'waterjug';
      nearJug.id = 'carried_jug';
      sfx.playPickup();
      this.spawnFloatingText(p.gx, p.gy - 230, '抄起饮水机水桶！再按重击砸出去', '#24d2ff');
      return;
    }

    // J -> J -> K Combo Finisher (takes priority over grabbing so combos feel silky!)
    if (p.comboStep >= 2 && p.comboWindowTimer > 0) {
      this.triggerJjkFinisher();
      return;
    }

    const grabCandidate = this.findGrabCandidate();
    if (grabCandidate && this.profile.id === 'xiaowang') {
      p.grabbedTarget = grabCandidate;
      p.grabHitCount = 0;
      p.state = 'grabbing';
      grabCandidate.state = 'grabbed';
      grabCandidate.vx = 0;
      grabCandidate.vy = 0;
      grabCandidate.vz = 0;
      sfx.playPickup();
      this.spawnFloatingText(p.gx, p.gy - 230, '抓到了！按 J 暴打 / 按 K 扔出去！', '#ffcc33');
      return;
    }

    this.autoAlignY();
    if (this.getStack('ctrl_a_vacuum') > 0) {
      this.applyCtrlAVacuum();
    }
    p.state = 'attack';
    if (this.profile.id === 'laozhang') {
      p.activeStrikeKind = 'ctrlz';
    } else if (this.profile.id === 'amei') {
      p.activeStrikeKind = 'beauty';
    } else {
      p.activeStrikeKind = 'heavy';
    }
    p.activeStrikeHeavy = true;
    p.stateTimer = 0.3 / this.getAttackSpeedMultiplier();
    p.vx = p.facing * 240;
    p.vy = 0;
    p.attackHitIds.clear();

    p.visual.smearFist.setVisible(true);
    if (p.visual.weapon) {
      p.visual.weapon.setRotation(1.1).setScale(1.42);
    }

    if (this.profile.id === 'laozhang') {
      this.triggerCtrlZPull();
    } else if (this.profile.id === 'xiaoge') {
      this.triggerBoomerangBox();
    } else if (this.profile.id === 'amei') {
      this.triggerPrettyFist();
    }
    sfx.playSwing(true);
  }

  private triggerJjkFinisher(): void {
    const p = this.player;
    this.autoAlignY();
    if (this.getStack('ctrl_a_vacuum') > 0) {
      this.applyCtrlAVacuum();
    }
    p.comboStep = 0;
    p.comboWindowTimer = 0;
    p.state = 'attack';
    p.vy = 0;
    p.attackHitIds.clear();

    if (this.profile.id === 'laozhang') {
      p.activeStrikeKind = 'git_smash';
      p.activeStrikeHeavy = true;
      p.stateTimer = 0.34 / this.getAttackSpeedMultiplier();
      p.vx = p.facing * 240;
      p.visual.smearFist.setVisible(false);
      sfx.playKeyboardClack();
      this.spawnSlashEffect('fx_code_slash', p.gx + p.facing * 125, p.gy - 115, p.facing, 1.65);
      this.spawnShockwave(p.gx + p.facing * 145, p.gy, 195, 28 * this.getPlayerDamageMultiplier(), 0x24d2ff, true);
      this.spawnFloatingText(p.gx, p.gy - 250, '💻 派生技 · rm -rf /* 全栈斩裂波！！', '#24d2ff');
    } else {
      p.activeStrikeKind = 'jjk_finisher';
      p.activeStrikeHeavy = true;
      p.stateTimer = 0.34 / this.getAttackSpeedMultiplier();
      p.vx = p.facing * 260;
      p.visual.smearFist.setVisible(true);
      sfx.playSwing(true);
      this.spawnFloatingText(p.gx, p.gy - 245, '🔥 派生技 · 辞职升龙破！！', '#ffdf3b');
    }
    if (this.getStack('shadow_clone') > 0) {
      this.spawnShadowCloneStrike();
    }
  }

  private triggerHalfRageBurst(): void {
    const p = this.player;
    if (this.rageTimer > 0) return;
    if (this.rageValue < 50) {
      this.callbacks.onToast(`血压满 50% 才能放半怒震飞！(当前 ${Math.round(this.rageValue)}%)`);
      return;
    }
    this.releaseGrabbedTarget(true);
    this.rageValue = Math.max(0, this.rageValue - 50);
    if (this.getStack('ctrl_a_vacuum') > 0) {
      this.applyCtrlAVacuum();
    }
    p.state = 'attack';
    p.activeStrikeKind = 'half_rage';
    p.activeStrikeHeavy = true;
    p.stateTimer = 0.28;
    p.invulnTimer = 0.4;
    p.vx = 0;
    p.vy = 0;
    p.attackHitIds.add('skip');
    sfx.playCtrlZ();
    this.cameras.main.shake(180, 0.011);

    if (this.profile.id === 'laozhang') {
      this.spawnFloatingText(p.gx, p.gy - 255, '💻 Ctrl+Alt+Del 强行重启！！', '#24d2ff');
      this.spawnShockwave(p.gx, p.gy, 320, 34 * this.getPlayerDamageMultiplier(), 0x24d2ff, true);
    } else if (this.profile.id === 'xiaoge') {
      this.coffeeTimer = Math.max(this.coffeeTimer, 4.0);
      this.spawnFloatingText(p.gx, p.gy - 255, '🛵 50% 半怒·甩单极速爆！！', '#ffcc33');
      this.spawnShockwave(p.gx, p.gy, 300, 32 * this.getPlayerDamageMultiplier(), 0xffcc33, true);
    } else if (this.profile.id === 'amei') {
      this.spawnFloatingText(p.gx, p.gy - 255, '🎨 50% 半怒·一键 Ctrl+Z！！', '#c850ff');
      this.spawnShockwave(p.gx, p.gy, 310, 33 * this.getPlayerDamageMultiplier(), 0xc850ff, true);
    } else {
      this.spawnFloatingText(p.gx, p.gy - 255, '💥 50% 半怒·拍桌震飞！！', '#ff8c2b');
      this.spawnShockwave(p.gx, p.gy, 290, 32 * this.getPlayerDamageMultiplier(), 0xff8c2b, true);
    }

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      if (Math.hypot(pr.gx - p.gx, pr.gy - p.gy) < 310) {
        pr.sprite.destroy();
        pr.shadow.destroy();
        this.projectiles.splice(i, 1);
      }
    }
  }

  private applyCtrlAVacuum(): void {
    const p = this.player;
    const stacks = this.getStack('ctrl_a_vacuum');
    const radius = 230 + stacks * 55;
    for (const e of this.enemies) {
      if (e.hp <= 0 || e.state === 'dead' || e.state === 'grabbed' || e.weight >= 10) continue;
      if (Math.hypot(e.gx - p.gx, (e.gy - p.gy) * 1.4) <= radius) {
        e.gx = Phaser.Math.Linear(e.gx, p.gx + p.facing * 92, 0.72);
        e.gy = Phaser.Math.Linear(e.gy, p.gy, 0.65);
      }
    }
    const ring = this.add.circle(p.gx, p.gy - 80, radius * 0.6, 0x38bdf8, 0.16).setDepth(p.gy + 2);
    ring.setStrokeStyle(3, 0x38bdf8, 0.85);
    this.tweens.add({
      targets: ring,
      scale: 0.25,
      alpha: 0,
      duration: 210,
      onComplete: () => ring.destroy()
    });
  }

  private spawnShadowCloneStrike(): void {
    const p = this.player;
    const cx = p.gx + p.facing * 95;
    const ghost = this.add
      .image(cx, p.gy - 110, 'fx_impact')
      .setTint(0x38bdf8)
      .setScale(1.45)
      .setDepth(p.gy + 10);
    this.tweens.add({
      targets: ghost,
      scale: 2.1,
      alpha: 0,
      duration: 240,
      onComplete: () => ghost.destroy()
    });
    const dmg = 20 * this.getStack('shadow_clone') * this.getPlayerDamageMultiplier();
    this.spawnShockwave(cx, p.gy, 165, dmg, 0x38bdf8, false);
  }

  private findGrabCandidate(): Fighter | null {
    const p = this.player;
    let best: Fighter | null = null;
    let bestDist = 9999;
    for (const e of this.enemies) {
      if (e.hp <= 0 || e.state === 'dead' || e.state === 'grabbed') continue;
      if (e.weight >= 10 && e.state !== 'boss_dizzy') continue;
      const distX = Math.abs(e.gx - p.gx);
      const distY = Math.abs(e.gy - p.gy);
      const vulnerable =
        e.state === 'hurt' || e.state === 'downed' || e.state === 'boss_dizzy' || e.kind === 'intern' || e.kind === 'coffee_rush';
      if (distX < 108 && distY < 62 && vulnerable) {
        const d = distX + distY;
        if (d < bestDist) {
          bestDist = d;
          best = e;
        }
      }
    }
    return best;
  }

  private triggerCtrlZPull(): void {
    const p = this.player;
    sfx.playCtrlZ();
    const ring = this.add.circle(p.gx + p.facing * 200, p.gy - 70, 190, 0x24d2ff, 0.2).setDepth(p.gy + 2);
    ring.setStrokeStyle(4, 0x24d2ff, 0.9);
    this.tweens.add({
      targets: ring,
      scaleX: 0.25,
      scaleY: 0.25,
      alpha: 0,
      duration: 240,
      onComplete: () => ring.destroy()
    });
    this.spawnFloatingText(p.gx, p.gy - 235, 'Ctrl + Z 撤回！', '#24d2ff');

    for (const e of this.enemies) {
      if (e.hp <= 0 || e.state === 'dead' || e.weight >= 10) continue;
      const dx = (e.gx - p.gx) * p.facing;
      const dy = Math.abs(e.gy - p.gy);
      if (dx > 75 && dx < 460 && dy < 100) {
        e.gx = Phaser.Math.Linear(e.gx, p.gx + p.facing * 95, 0.72);
        e.gy = Phaser.Math.Linear(e.gy, p.gy, 0.6);
        e.state = 'juggle';
        e.vz = 360;
        e.vx = -p.facing * 120;
      }
    }
  }

  private triggerBoomerangBox(): void {
    const p = this.player;
    const shadow = this.add.image(p.gx, p.gy, 'tex_shadow').setScale(0.6).setDepth(p.gy - 2);
    const sprite = this.add
      .image(p.gx + p.facing * 45, p.gy - 110, 'prop_delivery_box')
      .setScale(0.75)
      .setDepth(p.gy);
    this.boomerangs.push({
      sprite,
      shadow,
      gx: p.gx + p.facing * 45,
      gy: p.gy,
      vx: p.facing * 680,
      returning: false,
      timer: 0,
      hitOutIds: new Set(),
      hitBackIds: new Set()
    });
    this.spawnFloatingText(p.gx, p.gy - 235, '外卖保温箱回旋镖！', '#ffcc33');
  }

  private triggerPrettyFist(): void {
    const p = this.player;
    this.spawnFloatingText(p.gx, p.gy - 245, '🎨✨ 还我漂漂拳·矢量锚点禁锢！！', '#ff7ae2');
    const zoneX = Phaser.Math.Clamp(p.gx + p.facing * 135, this.arenaMinX + 60, this.arenaMaxX - 60);
    this.spawnSlashEffect('fx_cmyk_slash', zoneX, p.gy - 95, p.facing, 1.55);
    this.spawnShockwave(zoneX, p.gy, 175, 34 * this.getPlayerDamageMultiplier(), 0xc850ff, true);
    const circle = this.add.ellipse(zoneX, p.gy, 270, 112, 0xc850ff, 0.28).setDepth(p.gy - 4);
    circle.setStrokeStyle(3.5, 0x06b6d4, 0.9);
    for (const e of this.enemies) {
      if (e.hp > 0 && e.state !== 'dead' && Math.hypot(e.gx - zoneX, (e.gy - p.gy) * 1.5) <= 160) {
        e.slowTimer = Math.max(e.slowTimer, 4.0);
      }
    }
    this.slowZones.push({ gx: zoneX, gy: p.gy, radius: 145, life: 5.5, circle });
  }

  private checkPlayerActiveAttackHits(): void {
    const p = this.player;
    if (p.attackHitIds.has('skip')) return;

    const rangeX =
      p.activeStrikeKind === 'stomp'
        ? 105
        : p.activeStrikeKind === 'katana' || p.activeStrikeKind === 'katana_iaijutsu'
          ? 245
          : p.activeStrikeKind === 'mop' || p.activeStrikeKind === 'golf'
            ? 215
            : p.activeStrikeKind === 'wok'
              ? 185
              : p.activeStrikeKind === 'baton' || p.activeStrikeKind === 'baton_heavy'
                ? 175
                : p.activeStrikeKind === 'chair' || p.activeStrikeKind === 'jjk_finisher' || p.activeStrikeKind === 'git_smash'
                  ? 200
                  : p.activeStrikeKind === 'extinguisher'
                    ? 275
                    : p.activeStrikeKind === 'fly_knee'
                      ? 145
                      : p.activeStrikeKind === 'whirlwind'
                        ? 155
                        : this.profile.attackRange + 55 + (p.activeStrikeHeavy ? 38 : 0);
    const rangeY =
      p.activeStrikeKind === 'katana' ||
      p.activeStrikeKind === 'katana_iaijutsu' ||
      p.activeStrikeKind === 'mop' ||
      p.activeStrikeKind === 'extinguisher' ||
      p.activeStrikeKind === 'jjk_finisher' ||
      p.activeStrikeKind === 'git_smash' ||
      p.activeStrikeKind === 'golf'
        ? 92
        : 62;
    const minDx =
      p.activeStrikeKind === 'whirlwind' || p.activeStrikeKind === 'mop'
        ? -145
        : p.activeStrikeKind === 'stomp'
          ? -68
          : -52;

    // Reflect falling WeChat message bricks right back at enemies!
    for (const wb of this.wechatBricks) {
      if (wb.reflected || wb.gz > 170) continue;
      const dx = (wb.gx - p.gx) * p.facing;
      const dy = Math.abs(wb.gy - p.gy);
      if (dx >= -60 && dx <= rangeX + 35 && dy <= rangeY + 28) {
        wb.reflected = true;
        wb.vx = p.facing * 760;
        wb.vz = 140;
        wb.life = 1.6;
        p.squashX = 1.15;
        p.squashY = 0.88;
        sfx.playKeyboardClack();
        this.spawnFloatingText(wb.gx, wb.gy - 140, '⌨️ 微信语音砖块反拍！！', '#95ec69');
        if (this.getStack('firewall_reflect') > 0) {
          this.spawnShockwave(p.gx, p.gy, 210, 32 * this.getPlayerDamageMultiplier(), 0x24d2ff, true);
        }
      }
    }

    // Smash physical ending props in the Finale Room to choose your ending!
    if (this.endingChoiceActive) {
      for (const ep of this.endingProps) {
        const dx = (ep.gx - p.gx) * p.facing;
        const dy = Math.abs(ep.gy - p.gy);
        if (dx >= -45 && dx <= rangeX + 30 && dy <= rangeY + 25) {
          this.triggerEndingChoice(ep);
          return;
        }
      }
    }

    // Hit destructible crates in swing arc (snapshot avoids mutation crash from chain explosions!)
    for (const cr of [...this.crates]) {
      if (!this.crates.includes(cr) || p.attackHitIds.has(cr.id)) continue;
      const dx = (cr.gx - p.gx) * p.facing;
      const dy = Math.abs(cr.gy - p.gy);
      if (dx >= minDx && dx <= rangeX + 20 && dy <= rangeY + 12) {
        p.attackHitIds.add(cr.id);
        cr.hp -= p.activeStrikeHeavy || p.activeStrikeKind === 'jjk_finisher' || p.activeStrikeKind === 'git_smash' ? 2 : 1;
        this.spawnImpactEffect(cr.gx, cr.gy - 36, false);
        sfx.playCrateBreak();
        this.tweens.add({
          targets: cr.crate,
          angle: 8,
          duration: 50,
          yoyo: true
        });
        if (cr.hp <= 0) {
          const idx = this.crates.indexOf(cr);
          if (idx !== -1) this.breakCrate(idx);
        }
      }
    }

    for (const e of this.enemies) {
      if (e.state === 'dead' || e.hp <= 0 || e.state === 'grabbed' || p.attackHitIds.has(e.id)) continue;
      const dx = (e.gx - p.gx) * p.facing;
      const dy = Math.abs(e.gy - p.gy);

      if (dx >= minDx && dx <= rangeX && dy <= rangeY) {
        if (e.state === 'boss_charge' && p.activeStrikeHeavy && !this.clashBoss) {
          this.startClashQte(e);
          return;
        }
        p.attackHitIds.add(e.id);

        const wpnLvlBonus = 1 + ((this.metaSave?.weaponLevels?.[p.equippedWeapon] ?? 1) - 1) * 0.25;
        let dmg = this.profile.attackPower * this.getPlayerDamageMultiplier();
        if (p.activeStrikeKind === 'stomp') dmg *= 0.95;
        else if (p.activeStrikeKind === 'baton') {
          dmg *= 0.95 * wpnLvlBonus;
          e.shockedTimer = Math.max(e.shockedTimer, 1.8);
          sfx.playTaser();
        } else if (p.activeStrikeKind === 'baton_heavy') {
          dmg *= 1.45 * wpnLvlBonus;
          e.shockedTimer = Math.max(e.shockedTimer, 2.4);
          this.spawnChainLightning(e, 3, dmg * 0.85);
        } else if (p.activeStrikeKind === 'katana') {
          dmg *= 1.45 * wpnLvlBonus;
          sfx.playKatanaSlash(false);
        } else if (p.activeStrikeKind === 'katana_iaijutsu') {
          dmg *= 2.35 * wpnLvlBonus;
          sfx.playKatanaSlash(true);
        } else if (p.activeStrikeKind === 'mop') {
          dmg *= 1.15 * wpnLvlBonus;
          e.wetTimer = 5.5;
          e.slowTimer = Math.max(e.slowTimer, 2.5);
        } else if (p.activeStrikeKind === 'wok') {
          dmg *= 1.65 * wpnLvlBonus;
          sfx.playWokClang(false);
        } else if (p.activeStrikeKind === 'golf') dmg *= 2.35;
        else if (p.activeStrikeKind === 'chair') dmg *= 1.9;
        else if (p.activeStrikeKind === 'extinguisher') dmg *= 1.55;
        else if (p.activeStrikeKind === 'fly_knee') dmg *= 1.5;
        else if (p.activeStrikeKind === 'git_smash') dmg *= 2.15;
        else if (p.activeStrikeKind === 'jjk_finisher') dmg *= 2.25;
        else if (p.activeStrikeKind === 'whirlwind') dmg *= 1.9;
        else if (p.activeStrikeKind === 'beauty') dmg *= 1.6;
        else if (p.activeStrikeHeavy) dmg *= 1.75;
        else if (p.comboStep === 3) dmg *= 1.25;

        if (e.gz > 10) dmg *= 1 + this.getStack('air_juggle') * 0.35;
        if (e.state === 'boss_dizzy') dmg *= 1.5;

        if (p.activeStrikeKind === 'extinguisher') {
          e.slowTimer = 3.5;
        }
        if (p.activeStrikeKind === 'fly_knee' && e.armor > 0) {
          e.armor = Math.max(0, e.armor - dmg * 1.1);
        }

        const isLaunch =
          p.activeStrikeHeavy ||
          p.comboStep === 4 ||
          p.activeStrikeKind === 'stomp' ||
          p.activeStrikeKind === 'wok' ||
          p.activeStrikeKind === 'katana_iaijutsu' ||
          p.activeStrikeKind === 'baton_heavy' ||
          p.activeStrikeKind === 'golf' ||
          p.activeStrikeKind === 'chair' ||
          p.activeStrikeKind === 'extinguisher' ||
          p.activeStrikeKind === 'fly_knee' ||
          p.activeStrikeKind === 'git_smash' ||
          p.activeStrikeKind === 'jjk_finisher' ||
          p.activeStrikeKind === 'whirlwind';
        const kbX =
          p.facing *
          (p.activeStrikeKind === 'golf'
            ? 490
            : p.activeStrikeKind === 'chair' || p.activeStrikeKind === 'jjk_finisher'
              ? 430
              : p.activeStrikeKind === 'wok' || p.activeStrikeKind === 'mop'
                ? 320
                : p.activeStrikeKind === 'extinguisher' || p.activeStrikeKind === 'fly_knee'
                  ? 360
                  : p.activeStrikeHeavy
                    ? 350
                    : p.comboStep === 4
                      ? 230
                      : 60);
        const kbZ =
          p.activeStrikeKind === 'jjk_finisher' || p.activeStrikeKind === 'golf'
            ? 620
            : p.activeStrikeKind === 'wok' || p.activeStrikeKind === 'chair'
              ? 560
              : p.activeStrikeHeavy
                ? 500
                : p.activeStrikeKind === 'fly_knee' || p.comboStep === 4
                  ? 390
                  : p.activeStrikeKind === 'extinguisher' || p.activeStrikeKind === 'stomp'
                    ? 270
                    : 0;

        this.applyDamageToEnemy(e, dmg, isLaunch, kbX, kbZ);
        if (p.activeStrikeKind === 'beauty') {
          this.spawnFloatingText(e.gx, e.gy - 250, '✨ 美颜暴击!', '#ff8cf0');
        }

        if (this.getStack('heavy_shockwave') > 0 && isLaunch) {
          this.spawnShockwave(e.gx, e.gy, 130 + this.getStack('heavy_shockwave') * 40, dmg * 0.45, 0xffaa22);
        }
        if (this.rageTimer > 0 && this.profile.id === 'laozhang' && isLaunch) {
          this.spawnShockwave(e.gx, e.gy, 175, dmg * 0.55, 0x24d2ff);
        }
      }
    }
  }

  private applyDamageToEnemy(
    e: Fighter,
    rawDmg: number,
    launch: boolean,
    kbX: number,
    kbZ: number
  ): void {
    // Hard dead/corpse guard: once hp <= 0, NEVER re-hit, re-launch, or double-count kills!
    if (e.hp <= 0 || e.state === 'dead') return;

    if (this.skitMode) {
      this.triggerSkitFight(e);
    }

    const slayerMult =
      (e.maxArmor > 0 || e.kind.startsWith('boss')) && this.getStack('boss_slayer') > 0
        ? 1 + this.getStack('boss_slayer') * 0.35
        : 1;
    let dmg = Math.max(1, Math.round(rawDmg * slayerMult));

    // Weapon Elemental Status Synergies (Switch Combo!)
    const curWpn = this.player.equippedWeapon;
    if (e.wetTimer > 0 && curWpn === 'baton') {
      dmg = Math.round(dmg * 2.0);
      this.spawnFloatingText(e.gx, e.gy - 255, '💧⚡ 湿水超导倍伤！', '#60a5fa');
    } else if ((e.shockedTimer > 0 || e.tapedTimer > 0) && curWpn === 'katana') {
      dmg = Math.round(dmg * 1.9);
      this.spawnFloatingText(e.gx, e.gy - 255, '⚡⚔️ 超导居合一闪！', '#e879f9');
    } else if (e.tapedTimer > 0 && curWpn === 'wok') {
      dmg = Math.round(dmg * 1.75);
      this.spawnFloatingText(e.gx, e.gy - 255, '📦🔥 胶带烈焰爆燃！', '#fb923c');
    }

    // During Time-Stop [R] Ultimate: freeze enemy velocity & stack 404 marks!
    if (this.timeStopTimer > 0) {
      this.timeStopMarkedIds.add(e.id);
      this.spawnFloatingText(e.gx, e.gy - 245, '404 MARK!', '#24d2ff');
      kbX = 0;
      kbZ = 0;
      launch = false;
    }

    // Shield guard frontal block mechanic (must flank behind or use fly_knee / heavy launch!)
    const hitFromFront = Math.sign(this.player.gx - e.gx) === e.facing;
    if (e.hasShield && hitFromFront && e.state !== 'boss_dizzy' && e.state !== 'hurt') {
      if (launch || this.player.activeStrikeKind === 'fly_knee') {
        e.hasShield = false;
        sfx.playShieldBreak();
        this.spawnFloatingText(e.gx, e.gy - 245, '💥 破盾击飞！挡牌碎了！', '#ffdf3b');
      } else {
        dmg = Math.max(2, Math.round(dmg * 0.28));
        sfx.playChairClang();
        this.spawnFloatingText(e.gx, e.gy - 220, '🛡️ 挡牌格挡！绕背或飞膝破防！', '#93c5fd');
        e.squashX = 1.12;
        e.squashY = 0.9;
        e.vx = -e.facing * 60;
        e.hp -= dmg;
        if (e.hp > 0) return;
      }
    }

    // Fake-beg anti-scam 2.2x critical punish!
    if (e.state === 'boss_fake_beg') {
      dmg = Math.round(dmg * 2.2);
      e.state = 'hurt';
      this.spawnFloatingText(e.gx, e.gy - 275, '👊 识破诈骗求饶！！反诈暴击 x2.2！', '#ffdf3b');
      launch = true;
    }

    // Laozhang [BUG: 缩骨0.45x] shrink check + bonus squish damage!
    const shrinkChance = 0.28 + this.getStack('bug_shrinker') * 0.25;
    if (e.bugShrunkTimer > 0) {
      dmg = Math.round(dmg * (1.45 + this.getStack('bug_shrinker') * 0.55));
    } else if (
      this.profile.id === 'laozhang' &&
      !e.kind.startsWith('boss') &&
      launch &&
      e.hp > 0 &&
      Math.random() < shrinkChance
    ) {
      e.bugShrunkTimer = 6.5;
      this.spawnFloatingText(e.gx, e.gy - 240, '🐛 [BUG: 体型=0.45] 缩骨成功！踩扁他！', '#70e8ff');
    }

    let cappedHit = false;
    if (e.kind.startsWith('boss')) {
      const cap = Math.max(60, Math.round(e.maxHp * 0.14));
      if (dmg > cap) {
        dmg = cap;
        cappedHit = true;
      }
    }
    e.hp -= dmg;
    e.hitFlashTimer = 0.055;
    e.squashX = launch ? 1.28 : 1.18;
    e.squashY = launch ? 0.76 : 0.84;
    if (e.hp > 0 && e.hp < e.maxHp * 0.45 && e.baseTint !== 0xff9aa4) {
      e.baseTint = 0xff9aa4;
    }

    if (e.hitFlashTimer > 0) e.hitFlashTimer = Math.max(e.hitFlashTimer, HIT_FLASH_SECONDS);
    else e.hitFlashTimer = HIT_FLASH_SECONDS;

    this.spawnGoreBurst(e.gx, e.gy, e.gz + 100 * e.scaleFactor, launch || e.hp <= 0 || dmg >= 38);

    // Final Boss Fake Surrender at <= 16% HP!
    if (
      (e.kind === 'boss_pie' || e.kind === 'boss_ai_core' || e.kind === 'boss_algo' || e.kind === 'boss_client_king') &&
      !e.bossFakeBegDone &&
      e.hp > 0 &&
      e.hp <= e.maxHp * 0.16
    ) {
      e.bossFakeBegDone = true;
      e.state = 'boss_fake_beg';
      e.stateTimer = 2.6;
      e.vx = 0;
      e.vy = 0;
      e.gz = 0;
      const begLine =
        e.kind === 'boss_ai_core'
          ? '😭 [AI主脑休眠求饶] 检测到劳动法警报！给你发全额奖金，别拔电源！！'
          : e.kind === 'boss_algo'
            ? '😭 [算法求饶] 自动为您免除全部超时差评，别砸服务器！！'
            : e.kind === 'boss_client_king'
              ? '😭 阿美姐别打了！这版绝对是真·终稿！马上打全款！！'
              : '😭 兄弟别打了！给你月薪涨8000+双休，咱停手行不行？！';
      this.showBanter(e, begLine, '#ffdf3b', true);
      this.callbacks.onToast('⚠️ 最终Boss假装跪地求饶！千万别手软，冲上去补刀暴击！！');
      return;
    }

    // Armor shield break mechanic for elites & bosses!
    if (e.armor > 0 && e.hp > 0 && e.state !== 'boss_dizzy') {
      const shieldBreakMult = (launch ? 1.55 : 1.0) * (1 + this.getStack('boss_slayer'));
      e.armor -= dmg * shieldBreakMult;
      if (e.armor <= 0) {
        e.armor = 0;
        e.state = 'boss_dizzy';
        e.stateTimer = 3.6;
        e.vx = 0;
        this.bulletTimeTimer = 0.42;
        sfx.playShieldBreak();
        this.cameras.main.flash(150, 255, 220, 80);
        this.cameras.main.shake(220, 0.011);
        this.spawnFloatingText(e.gx, e.gy - 270, '💥 护盾破防！贴近按 K 贴脸处决！', '#ffdf3b');
      }
    }

    // Phase 2 Rage transition at < 55% HP for ALL Bosses!
    if (e.kind.startsWith('boss') && !e.bossPhase2 && e.hp > 0 && e.hp <= e.maxHp * 0.55) {
      e.bossPhase2 = true;
      sfx.playBossAlarm();
      this.cameras.main.shake(280, 0.013);
      e.squashX = 1.35;
      e.squashY = 0.72;
      this.showBanter(e, '彻底怒了！！加班红温形态启动——三连狂暴冲锋！！', '#ff4b2b', true);
      if (e.kind === 'boss_pie') {
        for (let t = 0; t < 3; t++) {
          this.spawnPieTrap(this.player.gx + (t - 1) * 165, this.player.gy + (Math.random() - 0.5) * 90);
        }
      }
    }

    this.combo++;
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    this.comboDecayTimer = 3.2 + (this.metaSave?.levels?.meta_combo ?? 0) * 1.4;
    this.score += dmg * (1 + Math.floor(this.combo / 5));

    const rageGain = (launch ? 9 : 5) * (1 + this.getStack('high_pressure') * 0.4);
    if (this.rageTimer <= 0) {
      this.addRage(rageGain);
    }

    const isKeyboard = this.profile.weaponType === 'keyboard';
    sfx.playHit(launch, this.combo, isKeyboard);

    this.spawnImpactEffect(e.gx, e.gy - e.gz - 115 * e.scaleFactor, launch);
    this.spawnFloatingText(
      e.gx,
      e.gy - e.gz - 220 * e.scaleFactor,
      cappedHit ? `-${dmg} 硬扛!` : `-${dmg}`,
      cappedHit ? '#ff6a45' : launch ? '#ffdf3b' : '#ffffff'
    );

    if (isKeyboard || this.getStack('keyboard_fury') > 0) {
      this.spawnKeycapParticles(e.gx, e.gy, launch ? 5 : 2);
    }

    const targetStop = launch ? HIT_STOP_SECONDS.heavy : HIT_STOP_SECONDS.light;
    this.hitStopTimer = Math.max(this.hitStopTimer, targetStop);
    if (launch || this.combo >= 6) {
      this.cameras.main.shake(launch ? 145 : 70, launch ? 0.0095 : 0.0045);
    }

    if (Math.random() < (launch ? 0.42 : 0.18)) {
      const line = HURT_BANTERS[Math.floor(Math.random() * HURT_BANTERS.length)];
      this.showBanter(e, line, '#ffffff');
    }

    if (e.hp <= 0) {
      e.hp = 0;
      e.armor = 0;
      e.state = 'juggle';
      e.vx = kbX === 0 ? this.player.facing * 220 : Phaser.Math.Clamp(kbX, -420, 420);
      e.vz = Math.min(480, Math.max(240, kbZ * 0.72));
      this.kills++;
      if (e.kind === 'boss_hr') this.killedHrBoss = true;
      this.score += e.kind.startsWith('boss') ? 1500 : 120;
      if (e.kind === 'blame_elite' || e.kind === 'qa_shield' || e.kind === 'shield_guard') {
        this.dropCoins(e.gx, e.gy, 2);
      } else if (e.kind.startsWith('boss')) {
        this.dropCoins(e.gx, e.gy, 6);
      } else if (Math.random() < 0.32) {
        this.dropCoins(e.gx, e.gy, 1);
      }
      if (e.kind.startsWith('boss')) {
        this.bulletTimeTimer =
          e.kind === 'boss_pie' || e.kind === 'boss_ai_core' || e.kind === 'boss_algo' || e.kind === 'boss_client_king'
            ? 0.9
            : 0.5;
      }
      if (
        (e.kind === 'boss_pie' || e.kind === 'boss_ai_core' || e.kind === 'boss_algo' || e.kind === 'boss_client_king') &&
        (this.startCfg.mode === 'story' || this.startCfg.mode === 'hell996')
      ) {
        // Knockout leftover minions when Final Boss falls so victory never stalls!
        this.pendingSubWaves = [];
        const winText =
          e.kind === 'boss_ai_core'
            ? '🏆 AI裁员主脑物理烧毁！！'
            : e.kind === 'boss_algo'
              ? '🏆 超时算法中枢彻底砸烂！！'
              : e.kind === 'boss_client_king'
                ? '🏆 第99版甲方大鳄当场结款！！'
                : '🏆 画饼董事长击破！！';
        this.spawnFloatingText(e.gx, e.gy - 280, winText, '#ffdf3b');
        for (const m of this.enemies) {
          if (m !== e && m.state !== 'dead') {
            m.hp = 0;
            m.state = 'juggle';
            m.vz = 360;
          }
        }
        for (const trap of this.pieTraps) {
          trap.outer.destroy();
          trap.inner.destroy();
          trap.label.destroy();
        }
        this.pieTraps = [];
      }
      return;
    }

    const breaksArmor = !e.superArmor || launch || e.state === 'boss_dizzy';
    if (!breaksArmor) {
      e.vx = kbX * 0.2;
      return;
    }

    if (e.state === 'boss_windup' || e.state === 'boss_charge') {
      return;
    }

    const juggleBonus = e.gz > 10 ? 1 + this.getStack('air_juggle') * 0.18 : 1;
    if (kbZ > 0 && e.weight < 10) {
      e.state = 'juggle';
      e.vx = kbX;
      e.vz = kbZ * juggleBonus;
    } else if (e.state !== 'boss_dizzy') {
      e.state = 'hurt';
      e.stateTimer = 0.36;
      e.vx = kbX * 0.6;
    }
  }

  private triggerRageBurst(): void {
    const p = this.player;
    this.releaseGrabbedTarget(true);
    this.rageTimer = this.getRageDuration();

    const pool = CHARACTER_RAGE_LINES[this.profile.id] ?? CHARACTER_RAGE_LINES.xiaowang;
    const line = pool[Math.floor(Math.random() * pool.length)];
    this.showBanter(p, line, this.profile.id === 'laozhang' ? '#24d2ff' : '#ffcc33', true);

    if (this.profile.id === 'xiaowang') {
      // 真·周星驰《功夫》从天而降如来神掌：天色转金暗 + 红掌警示 + 巨掌碾压地裂掌印！
      sfx.playBuddhaPalm();
      const dropX = Phaser.Math.Clamp(p.gx + p.facing * 185, this.arenaMinX + 180, this.arenaMaxX - 180);
      const dropY = Phaser.Math.Clamp(p.gy, FLOOR_MIN_Y + 40, FLOOR_MAX_Y - 30);

      const curtain = this.add.rectangle(VIRTUAL_W * 0.5, VIRTUAL_H * 0.5, VIRTUAL_W, VIRTUAL_H, 0x2a1400, 0.52)
        .setScrollFactor(0)
        .setDepth(2180);
      const targetRing = this.add.ellipse(dropX, dropY, 440, 175, 0xffd700, 0.22).setDepth(dropY - 3);
      targetRing.setStrokeStyle(5, 0xff4518, 0.9);

      const palm = this.add.image(dropX, dropY - 760, 'fx_buddha_palm').setScale(1.42).setDepth(2350);
      this.spawnFloatingText(dropX, dropY - 310, '🙏 一式 · 从天而降的如来神掌！！', '#ffdf3b');

      this.tweens.add({
        targets: palm,
        y: dropY - 195,
        scale: 1.52,
        duration: 330,
        ease: 'Cubic.In',
        onComplete: () => {
          targetRing.destroy();
          this.cameras.main.flash(220, 255, 225, 95);
          this.cameras.main.shake(460, 0.022);

          // Stamp massive smoking handprint crater onto floor!
          const crater = this.add.image(dropX, dropY, 'fx_palm_crater').setScale(1.15).setDepth(dropY - 4);
          this.tweens.add({
            targets: crater,
            alpha: 0,
            duration: 2800,
            delay: 1800,
            onComplete: () => crater.destroy()
          });

          for (const proj of this.projectiles) {
            proj.sprite.destroy();
            proj.shadow.destroy();
          }
          this.projectiles = [];
          this.spawnShockwave(dropX, dropY, 680, 62 * this.getPlayerDamageMultiplier(), 0xffd700, true);
          if ((this.metaSave?.levels?.meta_awaken ?? 0) > 0) {
            const z = this.add.ellipse(dropX, dropY, 440, 175, 0xffaa00, 0.28).setDepth(dropY - 3);
            z.setStrokeStyle(4, 0xffdf3b, 0.9);
            this.awakenedZones.push({ gx: dropX, gy: dropY, radius: 225, life: 4.5, tickTimer: 0.2, isCode: false, circle: z });
          }

          this.tweens.add({
            targets: [palm, curtain],
            alpha: 0,
            duration: 580,
            delay: 320,
            onComplete: () => {
              palm.destroy();
              curtain.destroy();
            }
          });
        }
      });
    } else if (this.profile.id === 'laozhang') {
      // 真·格子衫老张 404蓝屏天劫：Windows蓝屏降临 + 10枚系统崩溃弹窗雨连环轰炸！
      sfx.playBsodCrash();
      const bsodCurtain = this.add.rectangle(VIRTUAL_W * 0.5, VIRTUAL_H * 0.5, VIRTUAL_W, VIRTUAL_H, 0x0048c4, 0.62)
        .setScrollFactor(0)
        .setDepth(2180);
      const bsodMsg = this.add
        .text(VIRTUAL_W * 0.5, 210, ':(\n你的公司遇到严重问题，必须强制下班\nSTOP CODE: 404_WORK_NOT_FOUND', {
          fontSize: '26px',
          fontStyle: 'bold',
          fontFamily: 'monospace',
          color: '#ffffff',
          align: 'center',
          stroke: '#001a4d',
          strokeThickness: 6
        })
        .setOrigin(0.5)
        .setScrollFactor(0)
        .setDepth(2190);
      this.tweens.add({
        targets: [bsodCurtain, bsodMsg],
        alpha: 0,
        duration: 600,
        delay: 1150,
        onComplete: () => {
          bsodCurtain.destroy();
          bsodMsg.destroy();
        }
      });

      this.cameras.main.shake(380, 0.016);
      this.spawnFloatingText(p.gx, p.gy - 280, '💻 404 蓝屏天劫 · 删库下班！！', '#70e8ff');
      for (const proj of this.projectiles) {
        proj.sprite.destroy();
        proj.shadow.destroy();
      }
      this.projectiles = [];
      for (let i = 0; i < 10; i++) {
        const bx = Phaser.Math.Clamp(this.camX + 105 + i * 112 + (Math.random() - 0.5) * 35, this.arenaMinX + 70, this.arenaMaxX - 70);
        const by = FLOOR_MIN_Y + 35 + Math.random() * 145;
        const gz = 310 + i * 65;
        const shadow = this.add.image(bx, by, 'tex_shadow').setScale(0.7).setDepth(by - 2);
        const sprite = this.add.image(bx, by - gz, 'fx_bsod_popup').setScale(0.95).setDepth(2300);
        this.psdBombs.push({ sprite, shadow, gx: bx, gy: by, gz, vz: -160, exploded: false });
      }
      const bsodMult = 1 + this.getStack('bsod_overclock') * 0.4;
      this.spawnShockwave(p.gx, p.gy, 620, 44 * bsodMult * this.getPlayerDamageMultiplier(), 0x24d2ff, true);
      if ((this.metaSave?.levels?.meta_awaken ?? 0) > 0) {
        const z = this.add.ellipse(p.gx, p.gy, 420, 170, 0x0066ff, 0.28).setDepth(p.gy - 3);
        z.setStrokeStyle(4, 0x24d2ff, 0.9);
        this.awakenedZones.push({ gx: p.gx, gy: p.gy, radius: 215, life: 4.5, tickTimer: 0.2, isCode: true, circle: z });
      }
    } else if (this.profile.id === 'xiaoge') {
      sfx.playRageBurst();
      this.coffeeTimer = Math.max(this.coffeeTimer, 8);
      const rushCurtain = this.add
        .rectangle(VIRTUAL_W * 0.5, VIRTUAL_H * 0.5, VIRTUAL_W, VIRTUAL_H, 0x451a03, 0.42)
        .setScrollFactor(0)
        .setDepth(2180);
      this.tweens.add({
        targets: rushCurtain,
        alpha: 0,
        duration: 460,
        delay: 650,
        onComplete: () => rushCurtain.destroy()
      });
      this.cameras.main.flash(220, 255, 210, 60);
      this.cameras.main.shake(420, 0.019);
      this.spawnFloatingText(p.gx, p.gy - 275, '🛵⚡ 无敌风火轮·电驴车队全屏冲锋！！', '#ffcc33');
      // 3 electric scooter lanes charging across arena!
      const mult = this.getPlayerDamageMultiplier();
      for (const laneY of [FLOOR_MIN_Y + 42, 580, FLOOR_MAX_Y - 30]) {
        const startX = p.facing > 0 ? this.camX - 110 : this.camX + VIRTUAL_W + 110;
        const endX = p.facing > 0 ? this.camX + VIRTUAL_W + 160 : this.camX - 160;
        const sc = this.add
          .image(startX, laneY - 36, 'fx_scooter')
          .setScale(1.18)
          .setFlipX(p.facing < 0)
          .setDepth(laneY + 30);
        const hitIds = new Set<string>();
        this.tweens.add({
          targets: sc,
          x: endX,
          duration: 780,
          ease: 'Cubic.easeIn',
          onUpdate: () => {
            for (const e of this.enemies) {
              if (e.hp <= 0 || e.state === 'dead' || hitIds.has(e.id)) continue;
              if (Math.abs(e.gx - sc.x) < 95 && Math.abs(e.gy - laneY) < 55) {
                hitIds.add(e.id);
                this.spawnImpactEffect(e.gx, laneY - 50, true);
                this.applyDamageToEnemy(e, 72 * mult, true, p.facing * 420, 480);
              }
            }
          },
          onComplete: () => sc.destroy()
        });
      }
      for (let i = 0; i < 4; i++) {
        this.time.delayedCall(i * 110, () => {
          if (this.scene.isActive('OfficeScene')) this.triggerBoomerangBox();
        });
      }
      this.spawnShockwave(p.gx, p.gy, 600, 56 * mult, 0xffcc33, true);
    } else if (this.profile.id === 'amei') {
      sfx.playBsodCrash();
      const curtain = this.add
        .rectangle(VIRTUAL_W * 0.5, VIRTUAL_H * 0.5, VIRTUAL_W, VIRTUAL_H, 0x481078, 0.52)
        .setScrollFactor(0)
        .setDepth(2180);
      const psdText = this.add
        .text(VIRTUAL_W * 0.5, 200, '终稿_V99_最终确认_打死不改.psd\n全屏百层隐藏图层轰炸！！', {
          fontSize: '26px',
          fontStyle: 'bold',
          color: '#ffdf3b',
          align: 'center',
          stroke: '#111',
          strokeThickness: 6
        })
        .setOrigin(0.5)
        .setScrollFactor(0)
        .setDepth(2190);
      this.tweens.add({
        targets: [curtain, psdText],
        alpha: 0,
        duration: 600,
        delay: 1050,
        onComplete: () => {
          curtain.destroy();
          psdText.destroy();
        }
      });
      this.cameras.main.shake(380, 0.016);
      for (let i = 0; i < 10; i++) {
        const bx = Phaser.Math.Clamp(this.camX + 105 + i * 112 + (Math.random() - 0.5) * 35, this.arenaMinX + 70, this.arenaMaxX - 70);
        const by = FLOOR_MIN_Y + 35 + Math.random() * 145;
        const gz = 310 + i * 65;
        const shadow = this.add.image(bx, by, 'tex_shadow').setScale(0.7).setDepth(by - 2);
        const sprite = this.add.image(bx, by - gz, 'proj_psd').setScale(1.55).setDepth(2300);
        this.psdBombs.push({ sprite, shadow, gx: bx, gy: by, gz, vz: -160, exploded: false });
      }
      this.spawnShockwave(p.gx, p.gy, 600, 48 * this.getPlayerDamageMultiplier(), 0xc850ff, true);
    } else {
      sfx.playRageBurst();
      this.cameras.main.flash(220, 255, 110, 40);
      this.cameras.main.shake(340, 0.015);
      this.spawnShockwave(p.gx, p.gy, 520, 45 * this.getPlayerDamageMultiplier(), 0xffcc33, true);
    }
  }

  private spawnShockwave(
    gx: number,
    gy: number,
    radius: number,
    dmg: number,
    color: number,
    launchAll = false
  ): void {
    const ring = this.add.ellipse(gx, gy - 18, radius * 2, radius * 0.85, color, 0.25).setDepth(gy - 1);
    ring.setStrokeStyle(5, color, 0.95);
    this.tweens.add({
      targets: ring,
      scaleX: 1.25,
      scaleY: 1.25,
      alpha: 0,
      duration: 280,
      onComplete: () => ring.destroy()
    });

    for (const cr of [...this.crates]) {
      if (!this.crates.includes(cr)) continue;
      if (Math.hypot(cr.gx - gx, (cr.gy - gy) * 1.5) <= radius) {
        const idx = this.crates.indexOf(cr);
        if (idx !== -1) this.breakCrate(idx);
      }
    }

    for (const e of this.enemies) {
      if (e.hp <= 0 || e.state === 'dead' || e.state === 'grabbed') continue;
      if (Math.hypot(e.gx - gx, (e.gy - gy) * 1.6) <= radius) {
        const dir = e.gx >= gx ? 1 : -1;
        this.applyDamageToEnemy(e, dmg, true, dir * 240, launchAll ? 560 : 350);
      }
    }
  }

  private updateEnemies(dt: number): void {
    const p = this.player;
    this.bossWarningGraphics.clear();

    // Strong pairwise separation force so enemies & HP bars never stack together!
    for (let i = 0; i < this.enemies.length; i++) {
      const a = this.enemies[i];
      if (a.state === 'dead' || a.state === 'grabbed' || a.state === 'thrown') continue;
      for (let j = i + 1; j < this.enemies.length; j++) {
        const b = this.enemies[j];
        if (b.state === 'dead' || b.state === 'grabbed' || b.state === 'thrown') continue;
        const dx = b.gx - a.gx;
        const dy = b.gy - a.gy;
        if (Math.abs(dx) < 118 && Math.abs(dy) < 54) {
          const pushX = (dx >= 0 ? 1 : -1) * 230 * dt;
          const pushY = (dy >= 0 ? 1 : -1) * 130 * dt;
          if (a.weight < 10) {
            a.gx -= pushX;
            a.gy -= pushY;
          }
          if (b.weight < 10) {
            b.gx += pushX;
            b.gy += pushY;
          }
        }
      }
    }

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.animTime += dt;
      if (e.hitFlashTimer > 0) e.hitFlashTimer -= dt;
      if (e.slowTimer > 0) e.slowTimer -= dt;
      if (e.shockedTimer > 0) e.shockedTimer = Math.max(0, e.shockedTimer - dt);
      if (e.wetTimer > 0) e.wetTimer = Math.max(0, e.wetTimer - dt);
      if (e.tapedTimer > 0) e.tapedTimer = Math.max(0, e.tapedTimer - dt);
      if (e.burnTimer > 0) {
        const prevBurn = e.burnTimer;
        e.burnTimer = Math.max(0, e.burnTimer - dt);
        if (e.hp > 0 && Math.floor(prevBurn / 0.6) !== Math.floor(e.burnTimer / 0.6)) {
          this.applyDamageToEnemy(e, 8, false, 0, 0);
          this.spawnFloatingText(e.gx, e.gy - 140, '🔥 灼烧 -8', '#fb923c');
        }
      }
      if (e.bugShrunkTimer > 0) {
        e.bugShrunkTimer -= dt;
        // Player can step straight over grounded tiny bugged grunts to stomp them once per bounce!
        if (
          e.hp > 0 &&
          e.gz <= 8 &&
          e.state !== 'juggle' &&
          e.state !== 'thrown' &&
          Math.abs(e.gx - p.gx) < 42 &&
          Math.abs(e.gy - p.gy) < 28
        ) {
          this.applyDamageToEnemy(e, 45, true, p.facing * 220, 360);
          this.spawnFloatingText(e.gx, e.gy - 120, '👞 踩死Bug矮人！', '#70e8ff');
        }
      }

      if (e.state === 'grabbed') {
        if (this.player.grabbedTarget !== e) {
          e.state = 'juggle';
          e.vz = 140;
        } else {
          syncFighterVisual(e, false);
          continue;
        }
      }

      if (e.state === 'dead') {
        e.stateTimer -= dt;
        e.visual.root.setAlpha(Math.max(0, e.stateTimer / 0.6));
        e.visual.shadow.setAlpha(Math.max(0, e.stateTimer / 0.6));
        if (e.stateTimer <= 0) {
          e.visual.root.destroy();
          e.visual.shadow.destroy();
          this.enemies.splice(i, 1);
        }
        continue;
      }

      if (this.skitMode) {
        e.vx = 0;
        e.vy = 0;
        e.state = 'idle';
        syncFighterVisual(e, false);
        continue;
      }

      // Check Arena Hazards: Shredder instant KO, Microwave popcorn stun, Cleaning Auntie wet floor slip!
      if (e.hp > 0 && !e.kind.startsWith('boss') && (e.state === 'juggle' || e.state === 'thrown' || e.state === 'hurt' || e.state === 'boss_dizzy')) {
        let hazardTriggered = false;
        for (const hz of this.hazards) {
          if (hz.cooldown > 0 || hz.kind === 'wet_floor') continue;
          if (Math.abs(e.gx - hz.gx) < 78 && Math.abs(e.gy - hz.gy) < 52) {
            hz.cooldown = 0.65;
            if (hz.kind === 'shredder') {
              e.hp = 0;
              e.armor = 0;
              e.state = 'dead';
              e.stateTimer = 0.28;
              e.gx = hz.gx;
              e.gy = hz.gy;
              e.gz = 24;
              this.kills++;
              this.score += 480;
              this.combo += 3;
              this.maxCombo = Math.max(this.maxCombo, this.combo);
              sfx.playCrateBreak();
              this.cameras.main.shake(210, 0.012);
              this.spawnGoreBurst(hz.gx, hz.gy, 60, true);
              this.spawnKeycapParticles(hz.gx, hz.gy, 10);
              this.spawnFloatingText(hz.gx, hz.gy - 150, '🧻 塞进碎纸机·粉碎超度！！+480', '#ff3b5c');
              hazardTriggered = true;
              break;
            } else if (hz.kind === 'microwave') {
              sfx.playPickup();
              sfx.playCrateBreak();
              this.cameras.main.shake(180, 0.01);
              this.spawnImpactEffect(hz.gx, hz.gy - 40, true);
              this.applyDamageToEnemy(e, 95, true, -p.facing * 260, 480);
              this.spawnFloatingText(hz.gx, hz.gy - 145, '🍿 叮！塞进微波炉烫熟弹飞！！', '#fb923c');
              hazardTriggered = true;
              break;
            }
          }
        }
        if (hazardTriggered) {
          syncFighterVisual(e, false);
          continue;
        }
      }

      // Wet floor slip trap for running grunts & charging Bosses!
      if (e.hp > 0 && (e.state === 'move' || e.state === 'boss_charge') && e.gz <= 0) {
        for (const hz of this.hazards) {
          if (hz.kind === 'wet_floor' && hz.cooldown <= 0 && Math.abs(e.gx - hz.gx) < 62 && Math.abs(e.gy - hz.gy) < 28) {
            hz.cooldown = 1.6;
            sfx.playSwing(false);
            e.state = e.kind.startsWith('boss') ? 'boss_dizzy' : 'juggle';
            e.stateTimer = e.kind.startsWith('boss') ? 2.4 : 0.9;
            e.vz = e.kind.startsWith('boss') ? 0 : 320;
            e.vx = (Math.random() - 0.5) * 160;
            e.squashX = 1.32;
            e.squashY = 0.72;
            this.showBanter(e, '哎呀妈呀！地板好滑劈叉了！！', '#70e8ff', true);
            break;
          }
        }
      }

      if (e.state === 'boss_jump') {
        e.gx += e.vx * dt;
        e.gy += e.vy * dt;
        e.gz += e.vz * dt;
        e.vz -= GRAVITY * 0.9 * dt;
        const tx = e.bossJumpTargetX ?? e.gx;
        const ty = e.bossJumpTargetY ?? e.gy;
        this.bossWarningGraphics.fillStyle(0xff2b4e, 0.25);
        this.bossWarningGraphics.fillEllipse(tx, ty, 240, 96);
        this.bossWarningGraphics.lineStyle(4, 0xffdf3b, 0.9);
        this.bossWarningGraphics.strokeEllipse(tx, ty, 240, 96);
        if (e.gz <= 0) {
          e.gz = 0;
          e.vz = 0;
          e.vx = 0;
          e.vy = 0;
          e.squashX = 1.38;
          e.squashY = 0.72;
          sfx.playHit(true, 6, false);
          this.cameras.main.shake(320, 0.018);
          this.spawnImpactEffect(e.gx, e.gy - 25, true);
          this.spawnFloatingText(e.gx, e.gy - 240, '💥 泰山压顶！！', '#ff4b2b');
          if (Math.hypot(p.gx - e.gx, (p.gy - e.gy) * 1.5) <= 145 && p.invulnTimer <= 0) {
            this.damagePlayer(24, p.gx >= e.gx ? 260 : -260);
          }
          e.state = 'idle';
          e.aiCooldown = e.bossPhase2 ? 0.9 : 1.45;
        }
      } else if (e.state === 'boss_backstep') {
        e.stateTimer -= dt;
        e.gx += e.vx * dt;
        e.gz = Math.max(0, e.gz + e.vz * dt);
        e.vz -= GRAVITY * dt;
        if (e.stateTimer <= 0 || e.gz <= 0) {
          e.gz = 0;
          e.vz = 0;
          e.vx = 0;
          e.state = 'idle';
          e.aiCooldown = 0.45;
        }
      } else if (e.state === 'boss_fake_beg') {
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) {
          e.state = 'idle';
          e.squashX = 1.25;
          e.squashY = 0.82;
          if (Math.abs(e.gx - p.gx) < 155 && Math.abs(e.gy - p.gy) < 62) {
            this.showBanter(e, '😂 哈哈哈真信老板画的饼？！吃我一闷棍！', '#ff4b2b', true);
            this.damagePlayer(26, -e.facing * 320);
          } else {
            this.showBanter(e, '切，竟然没骗到你！', '#ffdf6b', true);
          }
          e.aiCooldown = 0.8;
        }
      } else if (e.state === 'juggle' || e.state === 'thrown' || e.gz > 0) {
        e.gx += e.vx * dt;
        e.gy += e.vy * dt;
        e.gz += e.vz * dt;
        e.vz -= GRAVITY * (e.hp <= 0 ? 1.25 : 1) * dt;

        if (e.hp > 0 && e.state === 'thrown') {
          for (const other of this.enemies) {
            if (other === e || other.hp <= 0 || other.state === 'dead' || other.state === 'grabbed' || e.attackHitIds.has(other.id)) {
              continue;
            }
            if (Math.abs(other.gx - e.gx) < 75 && Math.abs(other.gy - e.gy) < 42) {
              e.attackHitIds.add(other.id);
              const bowlMult = 1 + this.getStack('bowling_master') * 0.8;
              this.applyDamageToEnemy(other, 26 * bowlMult, true, Math.sign(e.vx) * 280, 440);
              if (this.getStack('bowling_master') > 0) {
                this.spawnShockwave(other.gx, other.gy, 145, 18 * bowlMult, 0xff5a1f);
              }
            }
          }
        }

        if (e.gz <= 0) {
          e.gz = 0;
          if (e.hp <= 0) {
            e.vz = 0;
            e.vx = 0;
            e.vy = 0;
            e.state = 'dead';
            e.stateTimer = 0.6;
            if (Math.random() < 0.22 && !e.kind.startsWith('boss')) {
              this.spawnProp('coffee', e.gx, e.gy);
            }
          } else if (Math.abs(e.vz) > 380) {
            e.vz = Math.abs(e.vz) * 0.36;
            e.vx *= 0.45;
          } else {
            e.vz = 0;
            e.vx = 0;
            e.state = 'downed';
            e.stateTimer = 0.9;
          }
        }
      } else if (e.state === 'downed') {
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) e.state = 'idle';
      } else if (e.state === 'hurt') {
        e.stateTimer -= dt;
        e.gx += e.vx * dt;
        e.vx *= Math.pow(0.03, dt);
        if (e.stateTimer <= 0) e.state = 'idle';
      } else if (e.state === 'boss_dizzy') {
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) {
          e.state = 'idle';
          e.armor = e.maxArmor;
          e.aiCooldown = 1.0;
        }
      } else if (e.state === 'windup') {
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) {
          e.state = 'attack';
          e.stateTimer = 0.34;
          e.attackHitIds.clear();
        }
      } else if (e.state === 'boss_windup') {
        e.stateTimer -= dt;
        const laneW = 580;
        const startX = e.bossChargeDirX > 0 ? e.gx : e.gx - laneW;
        this.bossWarningGraphics.fillStyle(0xff2b4e, 0.28);
        this.bossWarningGraphics.fillRect(startX, e.gy - 30, laneW, 60);
        this.bossWarningGraphics.lineStyle(3, 0xff2b4e, 0.85);
        this.bossWarningGraphics.strokeRect(startX, e.gy - 30, laneW, 60);

        if (e.stateTimer <= 0) {
          e.state = 'boss_charge';
          e.stateTimer = 0.65;
          e.vx = e.bossChargeDirX * 720;
          e.attackHitIds.clear();
          sfx.playSwing(true);
        }
      } else if (e.state === 'boss_charge') {
        e.stateTimer -= dt;
        e.gx += e.vx * dt;
        e.walkPhase += dt * 18;
        if (!e.attackHitIds.has('player') && Math.abs(e.gx - p.gx) < 88 && Math.abs(e.gy - p.gy) < 40) {
          e.attackHitIds.add('player');
          this.damagePlayer(24, Math.sign(e.vx) * 280);
        }
        const hitWall = e.gx <= this.arenaMinX + 55 || e.gx >= this.arenaMaxX - 55;
        if (hitWall || e.stateTimer <= 0) {
          if (hitWall) {
            this.cameras.main.shake(180, 0.01);
            e.bossDashLeft = 0;
            e.state = 'boss_dizzy';
            e.stateTimer = 2.2;
            e.vx = 0;
            this.showBanter(e, '哎哟！撞墙眩晕了！趁现在抓他！', '#24d2ff', true);
          } else if ((e.bossDashLeft ?? 0) > 0) {
            // Phase 2 Multi-Drift Combo Dash!!
            e.bossDashLeft!--;
            e.bossChargeDirX = p.gx >= e.gx ? 1 : -1;
            e.facing = e.bossChargeDirX as 1 | -1;
            e.gy = Phaser.Math.Linear(e.gy, p.gy, 0.65);
            e.vx = e.bossChargeDirX * 760;
            e.stateTimer = 0.52;
            e.attackHitIds.clear();
            this.showBanter(e, '还没完！看我回手再漂移！！', '#ff4b2b', true);
          } else {
            e.state = 'idle';
            e.vx = 0;
            e.aiCooldown = 1.05;
          }
        }
      } else if (e.state === 'attack') {
        e.stateTimer -= dt;
        if (e.stateTimer <= 0.14 && !e.attackHitIds.has('player')) {
          e.attackHitIds.add('player');
          const reach = e.kind.startsWith('boss') ? 130 : 95;
          if (Math.abs(e.gx - p.gx) < reach && Math.abs(e.gy - p.gy) < 34 && p.gz < 50) {
            const hellDmgMult = this.startCfg.mode === 'hell996' ? 1.35 : 1;
            const baseDmg = e.kind.startsWith('boss') ? 18 : e.kind === 'blame_elite' ? 14 : 9;
            this.damagePlayer(Math.round(baseDmg * hellDmgMult), (p.gx >= e.gx ? 1 : -1) * 140);
          }
        }
        if (e.stateTimer <= 0) {
          e.state = 'idle';
          e.aiCooldown = 0.8 + Math.random() * 0.7;
        }
      } else if (e.hp <= 0) {
        e.vx = 0;
        e.vy = 0;
        e.vz = 0;
        e.state = 'dead';
        e.stateTimer = 0.6;
      } else if ((e.shockedTimer > 0 || e.tapedTimer > 0) && !e.kind.startsWith('boss')) {
        e.vx = 0;
        e.vy = 0;
        e.state = 'idle';
      } else {
        this.runEnemyAI(e, i, dt);
      }

      e.gx = Phaser.Math.Clamp(e.gx, this.arenaMinX + 46, this.arenaMaxX - 46);
      e.gy = Phaser.Math.Clamp(e.gy, FLOOR_MIN_Y + 12, FLOOR_MAX_Y - 12);
      const { stepped } = syncFighterVisual(e, false);
      if (stepped && (e.state === 'move' || e.state === 'boss_charge')) {
        this.spawnWalkDust(e.gx, e.gy, e.facing);
      }
    }
  }

  private runEnemyAI(e: Fighter, slotIndex: number, dt: number): void {
    const p = this.player;
    e.aiCooldown -= dt;

    // Boss Wig disguise fools regular grunts into bowing!
    if (p.wigDisguiseTimer > 0 && !e.kind.startsWith('boss')) {
      e.state = 'idle';
      e.vx = 0;
      e.vy = 0;
      e.facing = p.gx >= e.gx ? 1 : -1;
      if (Math.random() < 0.015) {
        this.showBanter(e, '🫡 王总好！！您先请！我不敢打！', '#ffdf3b');
      }
      return;
    }

    // Give each enemy an individualized wide flank slot around the player so they encircle cleanly!
    const flankSide = slotIndex % 2 === 0 ? 1 : -1;
    const targetOffsetX = e.kind.startsWith('boss') ? flankSide * 105 : flankSide * (88 + (slotIndex % 3) * 26);
    const targetOffsetY = ((slotIndex % 4) - 1.5) * 32;

    const targetX = p.gx + targetOffsetX;
    const targetY = Phaser.Math.Clamp(p.gy + targetOffsetY, FLOOR_MIN_Y + 14, FLOOR_MAX_Y - 14);

    const dxToPlayer = p.gx - e.gx;
    const dx = targetX - e.gx;
    const dy = targetY - e.gy;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);
    e.facing = dxToPlayer >= 0 ? 1 : -1;

    if (e.kind === 'ppt_slinger') {
      const dist = Math.abs(dxToPlayer);
      if (dist < 220 || dist > 460 || Math.abs(p.gy - e.gy) > 30) {
        e.state = 'move';
        const moveDirX = dist < 220 ? -e.facing : e.facing;
        const speed = 135;
        e.vx = (dist > 300 && dist < 390 ? 0 : moveDirX) * speed;
        e.vy = Math.sign(p.gy - e.gy) * (Math.abs(p.gy - e.gy) > 14 ? 95 : 0);
        e.gx += e.vx * dt;
        e.gy += e.vy * dt;
        e.walkPhase += dt * 10;
      } else {
        e.state = 'idle';
        e.vx = 0;
        e.vy = 0;
      }
      if (e.aiCooldown <= 0 && Math.abs(p.gy - e.gy) < 45) {
        this.spawnPaperProjectile(e.gx + e.facing * 45, e.gy, e.facing * 370, 10, false);
        this.showBanter(e, '404报错！快改！', '#ffffff');
        e.aiCooldown = 2.1 + Math.random() * 0.8;
      }
      return;
    }

    if (e.kind.startsWith('boss') && e.aiCooldown <= 0) {
      if (runBossSpecialAction(e, this.getBossBridge())) {
        return;
      }
    }

    if (absDx > 24 || absDy > 18) {
      e.state = 'move';
      const baseSpd = e.kind === 'coffee_rush' ? 190 : e.kind.startsWith('boss') ? (e.bossPhase2 ? 175 : 140) : 125;
      const inSlow =
        e.slowTimer > 0 ||
        this.slowZones.some((z) => Math.hypot(e.gx - z.gx, (e.gy - z.gy) * 1.6) <= z.radius);
      const spd = inSlow ? baseSpd * 0.42 : baseSpd;
      e.vx = Math.sign(dx) * (absDx > 16 ? spd : 0);
      e.vy = Math.sign(dy) * (absDy > 12 ? spd * 0.72 : 0);
      e.gx += e.vx * dt;
      e.gy += e.vy * dt;
      e.walkPhase += dt * (e.kind === 'coffee_rush' ? 14 : 10);
    } else {
      e.state = 'idle';
      e.vx = 0;
      e.vy = 0;
      if (e.aiCooldown <= 0 && Math.abs(dxToPlayer) < 115 && Math.abs(p.gy - e.gy) < 34) {
        e.state = 'windup';
        e.stateTimer = 0.36;
        sfx.playTelegraphAlert();
        if (Math.random() < 0.3) {
          this.showBanter(e, ATTACK_BANTERS[Math.floor(Math.random() * ATTACK_BANTERS.length)], '#ffe399');
        }
      }
    }
  }

  private damagePlayer(rawDmg: number, kbX: number): void {
    const p = this.player;
    if (p.invulnTimer > 0 || p.state === 'dead') return;

    const dmg = Math.round(rawDmg);
    p.hp = Math.max(0, p.hp - dmg);
    p.hitFlashTimer = 0.055;
    p.squashX = 1.22;
    p.squashY = 0.8;
    p.invulnTimer = 0.45;
    p.state = 'hurt';
    p.stateTimer = 0.2;
    p.vx = kbX;
    p.visual.smearFist.setVisible(false);

    this.releaseGrabbedTarget(true);

    if (this.rageTimer <= 0) {
      this.addRage(12 * (1 + this.getStack('high_pressure') * 0.4));
    }

    sfx.playHit(false, 1, false);
    this.cameras.main.shake(110, 0.007);
    this.spawnFloatingText(p.gx, p.gy - 220, `-${dmg}`, '#ff4055');

    if (p.hp <= 0) {
      p.state = 'dead';
      this.finishRun(false);
    }
  }

  private addRage(amount: number): void {
    const prev = this.rageValue;
    this.rageValue = Math.min(100, this.rageValue + amount);
    if (prev < 100 && this.rageValue >= 100) {
      this.callbacks.onToast('血压 100% 满格！按 Space（或点破防大招）全屏暴走！');
    }
  }

  private getBossBridge(): BossSceneBridge {
    return {
      arenaMinX: this.arenaMinX,
      arenaMaxX: this.arenaMaxX,
      floorMinY: FLOOR_MIN_Y,
      floorMaxY: FLOOR_MAX_Y,
      player: this.player,
      enemies: this.enemies,
      showBanter: (f, msg, color, big) => this.showBanter(f, msg, color ?? '#ffffff', big),
      spawnPaperProjectile: (x, y, vx, dmg, isBossCard = false, vy = 0) =>
        this.spawnPaperProjectile(x, y, vx, dmg, isBossCard, vy),
      spawnWechatBrick: () => this.spawnWechatBrick(),
      spawnLaserSweep: (originX, y, dirX, color, dmg, label) => this.spawnLaserSweep(originX, y, dirX, color, dmg, label),
      spawnHazardZone: (x, y, radius, color, delaySec, dmg, label, pullStrength = 0) =>
        this.spawnHazardZone(x, y, radius, color, delaySec, dmg, label, pullStrength),
      spawnBoomerangPie: (boss, color, label) => this.spawnBoomerangPie(boss, color, label),
      damagePlayer: (dmg, knockVx) => this.damagePlayer(dmg, knockVx)
    };
  }

  private spawnLaserSweep(
    originX: number,
    gy: number,
    dirX: number,
    color: number,
    damage: number,
    label: string
  ): void {
    const laneW = 680;
    const clampedY = Phaser.Math.Clamp(gy, FLOOR_MIN_Y + 24, FLOOR_MAX_Y - 24);
    const centerX = originX + dirX * (laneW * 0.5);
    const warn = this.add.rectangle(centerX, clampedY, laneW, 44, color, 0.22).setDepth(clampedY - 6);
    warn.setStrokeStyle(3, color, 0.9);
    const txt = this.add
      .text(Phaser.Math.Clamp(originX + dirX * 180, this.arenaMinX + 120, this.arenaMaxX - 120), clampedY - 26, label, {
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ffe45e',
        backgroundColor: 'rgba(14,12,22,0.85)',
        padding: { x: 6, y: 2 },
        stroke: '#111',
        strokeThickness: 3
      })
      .setOrigin(0.5)
      .setDepth(clampedY - 4);
    this.time.delayedCall(620, () => {
      if (!this.scene.isActive('OfficeScene')) {
        warn.destroy();
        txt.destroy();
        return;
      }
      warn.setFillStyle(color, 0.78);
      sfx.playLaserShot(true);
      this.cameras.main.shake(140, 0.01);
      const p = this.player;
      if (
        p.invulnTimer <= 0 &&
        p.state !== 'dead' &&
        Math.abs(p.gy - clampedY) < 34 &&
        ((dirX >= 0 && p.gx >= originX - 20 && p.gx <= originX + laneW) ||
          (dirX < 0 && p.gx <= originX + 20 && p.gx >= originX - laneW))
      ) {
        this.damagePlayer(damage, dirX * 240);
      }
      this.tweens.add({
        targets: [warn, txt],
        alpha: 0,
        duration: 240,
        onComplete: () => {
          warn.destroy();
          txt.destroy();
        }
      });
    });
  }

  private spawnHazardZone(
    gx: number,
    gy: number,
    radius: number,
    color: number,
    delaySec: number,
    damage: number,
    labelStr: string,
    pullStrength = 0
  ): void {
    const clampedX = Phaser.Math.Clamp(gx, this.arenaMinX + 75, this.arenaMaxX - 75);
    const clampedY = Phaser.Math.Clamp(gy, FLOOR_MIN_Y + 30, FLOOR_MAX_Y - 30);
    const outer = this.add.circle(clampedX, clampedY, radius, color, 0.22).setDepth(clampedY - 5);
    outer.setStrokeStyle(3, color, 0.92);
    const inner = this.add.circle(clampedX, clampedY, 8, color, 0.44).setDepth(clampedY - 4);
    const label = this.add
      .text(clampedX, clampedY - 4, labelStr, {
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ffe45e',
        backgroundColor: 'rgba(14,12,22,0.85)',
        padding: { x: 5, y: 2 },
        stroke: '#111',
        strokeThickness: 3
      })
      .setOrigin(0.5)
      .setDepth(clampedY - 3);
    this.pieTraps.push({
      gx: clampedX,
      gy: clampedY,
      timer: 0,
      duration: delaySec,
      radius,
      damage,
      pullStrength,
      outer,
      inner,
      label
    });
  }

  private spawnBoomerangPie(boss: Fighter, color: number, label: string): void {
    const dir = boss.facing;
    const startX = boss.gx + dir * 50;
    const y = boss.gy;
    const ring = this.add.ellipse(startX, y - 95, 72, 34, color, 0.85).setDepth(y);
    ring.setStrokeStyle(4, 0x111111, 1);
    this.showBanter(boss, label, '#ffdf3b', true);
    let elapsed = 0;
    let hitOut = false;
    let hitBack = false;
    const ev = this.time.addEvent({
      delay: 16,
      loop: true,
      callback: () => {
        if (!this.scene.isActive('OfficeScene')) {
          ring.destroy();
          ev.remove();
          return;
        }
        elapsed += 0.016;
        const t = elapsed / 1.35;
        if (t >= 1) {
          ring.destroy();
          ev.remove();
          return;
        }
        const arc = Math.sin(t * Math.PI);
        const cx = startX + dir * 460 * arc;
        ring.setPosition(cx, y - 95).setAngle(elapsed * 720);
        const p = this.player;
        const returning = t >= 0.5;
        if (p.invulnTimer <= 0 && p.state !== 'dead' && Math.abs(p.gx - cx) < 58 && Math.abs(p.gy - y) < 34) {
          if (!returning && !hitOut) {
            hitOut = true;
            this.damagePlayer(18, dir * 200);
          } else if (returning && !hitBack) {
            hitBack = true;
            this.damagePlayer(18, -dir * 200);
          }
        }
      }
    });
  }

  private spawnPaperProjectile(gx: number, gy: number, vx: number, damage: number, slowsPlayer: boolean, vy = 0): void {
    const shadow = this.add.image(gx, gy, 'tex_shadow').setScale(0.4).setDepth(gy - 2);
    const sprite = this.add.image(gx, gy - 110, 'proj_paper').setDepth(gy);
    this.projectiles.push({ gx, gy, gz: 110, vx, vy, damage, slowsPlayer, life: 2.8, shadow, sprite });
  }

  private updateProjectiles(dt: number): void {
    const p = this.player;
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.life -= dt;
      pr.gx += pr.vx * dt;
      pr.gy += (pr.vy ?? 0) * dt;
      pr.sprite.setPosition(pr.gx, pr.gy - pr.gz).setRotation(pr.sprite.rotation + dt * 9);
      pr.shadow.setPosition(pr.gx, pr.gy);

      if (Math.abs(pr.gx - p.gx) < 48 && Math.abs(pr.gy - p.gy) < 30 && p.invulnTimer <= 0) {
        this.damagePlayer(pr.damage, Math.sign(pr.vx) * 110);
        if (pr.slowsPlayer) {
          this.slowTimer = 2.0;
          this.spawnFloatingText(p.gx, p.gy - 240, '被扣款单减速!', '#ff8888');
        }
        pr.life = 0;
      }

      if (pr.life <= 0 || pr.gx < this.arenaMinX || pr.gx > this.arenaMaxX) {
        pr.sprite.destroy();
        pr.shadow.destroy();
        this.projectiles.splice(i, 1);
      }
    }
  }

  private spawnPieTrap(gx: number, gy: number): void {
    const clampedX = Phaser.Math.Clamp(gx, this.arenaMinX + 75, this.arenaMaxX - 75);
    const clampedY = Phaser.Math.Clamp(gy, FLOOR_MIN_Y + 30, FLOOR_MAX_Y - 30);
    const radius = 84;
    const outer = this.add.circle(clampedX, clampedY, radius, 0xffcc33, 0.24).setDepth(clampedY - 5);
    outer.setStrokeStyle(3, 0xff8800, 0.9);
    const inner = this.add.circle(clampedX, clampedY, 8, 0xff4518, 0.42).setDepth(clampedY - 4);
    const label = this.add
      .text(clampedX, clampedY - 4, '画大饼!', {
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#ffdf6b',
        stroke: '#111',
        strokeThickness: 4
      })
      .setOrigin(0.5)
      .setDepth(clampedY - 3);
    this.pieTraps.push({
      gx: clampedX,
      gy: clampedY,
      timer: 0,
      duration: 1.25,
      radius,
      damage: 20,
      outer,
      inner,
      label
    });
  }

  private updatePieTraps(dt: number): void {
    const p = this.player;
    for (let i = this.pieTraps.length - 1; i >= 0; i--) {
      const trap = this.pieTraps[i];
      trap.timer += dt;
      const t = Math.min(1, trap.timer / trap.duration);
      trap.inner.setRadius(8 + (trap.radius - 8) * t);
      if (trap.pullStrength && trap.pullStrength > 0 && p.state !== 'dead') {
        const dx = trap.gx - p.gx;
        const dy = trap.gy - p.gy;
        const dist = Math.hypot(dx, dy);
        if (dist > 16 && dist < trap.radius * 2.1) {
          p.gx += (dx / dist) * trap.pullStrength * dt;
          p.gy += (dy / dist) * trap.pullStrength * 0.65 * dt;
        }
      }

      if (trap.timer >= trap.duration) {
        sfx.playHit(true, 3, false);
        this.cameras.main.shake(120, 0.008);
        this.spawnImpactEffect(trap.gx, trap.gy - 30, true);

        if (Math.hypot(p.gx - trap.gx, (p.gy - trap.gy) * 1.4) <= trap.radius) {
          this.damagePlayer(trap.damage, p.gx >= trap.gx ? 180 : -180);
        }

        trap.outer.destroy();
        trap.inner.destroy();
        trap.label.destroy();
        this.pieTraps.splice(i, 1);
      }
    }
  }

  private updateProps(dt: number): void {
    const p = this.player;
    for (let i = this.props.length - 1; i >= 0; i--) {
      const pr = this.props[i];
      if (pr.id === 'carried_jug') {
        pr.gx = p.gx;
        pr.gy = p.gy + 2;
        pr.gz = 210;
        pr.sprite.setPosition(pr.gx, pr.gy - pr.gz);
        pr.shadow.setVisible(false);
        continue;
      }

      if (pr.thrown) {
        pr.shadow.setVisible(true);
        pr.gx += pr.vx * dt;
        pr.gz += pr.vz * dt;
        pr.vz -= GRAVITY * dt;
        pr.sprite.setRotation(pr.sprite.rotation + dt * 12);

        for (const e of this.enemies) {
          if (e.hp <= 0 || e.state === 'dead' || e.state === 'grabbed' || pr.hitIds.has(e.id)) continue;
          if (Math.abs(e.gx - pr.gx) < 75 && Math.abs(e.gy - pr.gy) < 42) {
            pr.hitIds.add(e.id);
            const mult = 1 + this.getStack('bowling_master') * 0.8;
            this.applyDamageToEnemy(e, 34 * mult, true, Math.sign(pr.vx) * 320, 460);
          }
        }

        if (pr.gz <= 0) {
          this.spawnImpactEffect(pr.gx, pr.gy - 28, true);
          this.spawnShockwave(pr.gx, pr.gy, 150, 22, 0x24d2ff);
          pr.sprite.destroy();
          pr.shadow.destroy();
          this.props.splice(i, 1);
          continue;
        }
      } else if (pr.kind === 'coffee') {
        if (Math.abs(pr.gx - p.gx) < 76 && Math.abs(pr.gy - p.gy) < 54) {
          this.coffeeTimer = 8.0;
          p.hp = Math.min(p.maxHp, p.hp + 20);
          sfx.playPickup();
          this.spawnFloatingText(p.gx, p.gy - 225, '冰美式续命！攻速+32% 回血+20', '#24d2ff');
          pr.sprite.destroy();
          pr.shadow.destroy();
          this.props.splice(i, 1);
          continue;
        }
      } else if (pr.kind === 'bento') {
        if (Math.abs(pr.gx - p.gx) < 82 && Math.abs(pr.gy - p.gy) < 58) {
          const healAmt = 45 + this.getStack('bento_loot') * 25;
          p.hp = Math.min(p.maxHp, p.hp + healAmt);
          if (this.rageTimer <= 0) {
            this.addRage(20);
          }
          sfx.playPickup();
          this.spawnFloatingText(p.gx, p.gy - 235, `🍗 鸡腿盒饭！回血+${healAmt} 血压+20`, '#4ade80');
          pr.sprite.destroy();
          pr.shadow.destroy();
          this.props.splice(i, 1);
          continue;
        }
      } else if (pr.kind === 'coin') {
        if (pr.gz > 0 || pr.vz !== 0) {
          pr.gx += pr.vx * dt;
          pr.gy = Phaser.Math.Clamp(pr.gy + pr.vy * dt, FLOOR_MIN_Y + 12, FLOOR_MAX_Y - 12);
          pr.gz += pr.vz * dt;
          pr.vz -= GRAVITY * dt;
          if (pr.gz <= 0) {
            pr.gz = 0;
            pr.vx = 0;
            pr.vy = 0;
            pr.vz = 0;
          }
        } else {
          const distCoin = Math.hypot(p.gx - pr.gx, (p.gy - pr.gy) * 1.4);
          if (distCoin < 240 && distCoin > 8) {
            const pull = 520 * dt;
            pr.gx += ((p.gx - pr.gx) / distCoin) * pull;
            pr.gy += ((p.gy - pr.gy) / distCoin) * pull;
          }
        }
        if (Math.abs(pr.gx - p.gx) < 76 && Math.abs(pr.gy - p.gy) < 54) {
          this.runBonusCoins += 15;
          sfx.playCoinPickup();
          this.spawnFloatingText(p.gx, p.gy - 220, '💰 N+1津贴 +15!', '#ffdf3b');
          pr.sprite.destroy();
          pr.shadow.destroy();
          this.props.splice(i, 1);
          continue;
        }
      } else if (pr.kind === 'wig') {
        if (Math.abs(pr.gx - p.gx) < 82 && Math.abs(pr.gy - p.gy) < 58) {
          p.wigDisguiseTimer = 6.5 + this.getStack('wig_master') * 3.0;
          sfx.playPickup();
          this.spawnFloatingText(p.gx, p.gy - 235, '👑 戴上老总假发！小弟不敢打你 6.5 秒！', '#ffdf3b');
          this.callbacks.onToast('👑 伪装生效！小弟全部立正喊“王总好”，趁机绕背蓄力砸吧！');
          pr.sprite.destroy();
          pr.shadow.destroy();
          this.props.splice(i, 1);
          continue;
        }
      }

      pr.sprite.setPosition(pr.gx, pr.gy - 26 - pr.gz).setDepth(pr.gy);
      pr.shadow.setPosition(pr.gx, pr.gy).setDepth(pr.gy - 2);
    }
  }

  private updateWaveProgress(): void {
    if (this.victoryTriggering || this.endingChoiceActive) return;
    const campaignWaves = getCampaignWaves(this.profile.id);
    if (this.waveActive) {
      const aliveCount = this.enemies.filter((e) => e.state !== 'dead').length;
      if (this.pendingSubWaves.length > 0 && aliveCount <= 1 && !this.skitMode) {
        const nextBatch = this.pendingSubWaves.shift();
        if (nextBatch) {
          sfx.playTelegraphAlert();
          this.callbacks.onToast('🚨 叮！电梯门开了，增援同事冲过来了！！');
          this.spawnWaveGroup(nextBatch, false);
          return;
        }
      }
      if (aliveCount === 0) {
        this.waveActive = false;

        if (this.getStack('paid_bathroom') > 0) {
          const heal = 35 * this.getStack('paid_bathroom');
          this.player.hp = Math.min(this.player.maxHp, this.player.hp + heal);
        }
        if (this.getStack('iced_americano') > 0) {
          this.player.hp = Math.min(this.player.maxHp, this.player.hp + 25);
        }

        if (this.startCfg.mode === 'story' || this.startCfg.mode === 'hell996') {
          const clearedWave = campaignWaves[this.currentWaveIdx];
          this.currentWaveIdx++;
          if (this.currentWaveIdx >= campaignWaves.length) {
            this.victoryTriggering = true;
            this.callbacks.onToast('🏆 终极 Boss 击破！准备选择你的下班大结局！！');
            this.time.delayedCall(800, () => {
              const victoryLines =
                clearedWave?.careerCutscene?.[this.profile.id as PlayableCharacterId] ?? clearedWave?.victoryCutscene;
              if (victoryLines?.length) {
                this.pausedForDialog = true;
                this.callbacks.onRequestDialog(victoryLines, () => {
                  this.pausedForDialog = false;
                  this.spawnEndingChoiceRoom();
                });
              } else {
                this.spawnEndingChoiceRoom();
              }
            });
            return;
          }
          const nextWave = campaignWaves[this.currentWaveIdx];
          const proceedToNextStage = () => {
            if (nextWave && nextWave.biome !== this.currentBiome) {
              this.switchBiome(nextWave.biome, true, () => {
                this.cameraLocked = false;
                this.arenaMinX = 0;
                this.arenaMaxX = this.worldWidth;
                this.goIndicator.setVisible(true);
                this.callbacks.onToast('解锁新战区！继续向右推进 ➔');
              });
            } else {
              this.cameraLocked = false;
              this.arenaMaxX = this.worldWidth;
              this.goIndicator.setVisible(true);
              this.callbacks.onToast('区域清理完毕！继续向右推进 ➔');
            }
          };

          this.triggerUpgradeDraft(() => {
            if (clearedWave?.routeChoices?.length) {
              this.pausedForUpgrade = true;
              this.callbacks.onRequestRoute(clearedWave.routeChoices, (chosen) => {
                this.pendingRouteEffect = chosen.effect;
                this.pausedForUpgrade = false;
                proceedToNextStage();
              });
            } else {
              proceedToNextStage();
            }
          });
        } else {
          this.currentWaveIdx++;
          const nextNum = this.currentWaveIdx + 1;
          this.triggerUpgradeDraft(() => {
            this.startWave(buildEndlessWave(nextNum, this.profile.id));
          });
        }
      }
    } else if (this.startCfg.mode === 'story' || this.startCfg.mode === 'hell996') {
      const nextWave = campaignWaves[this.currentWaveIdx];
      if (nextWave && this.player.gx >= nextWave.triggerX) {
        this.startWave(nextWave);
      }
    }
  }

  private triggerUpgradeDraft(onDone: () => void): void {
    const heroPool = getUpgradesForCharacter(this.profile.id);
    const available = heroPool.filter((u) => (this.upgradeStacks.get(u.id) ?? 0) < u.maxStacks);
    if (available.length === 0) {
      onDone();
      return;
    }
    const shuffled = Phaser.Utils.Array.Shuffle([...available]);
    const choices = shuffled.slice(0, 3);
    this.pausedForUpgrade = true;
    this.callbacks.onRequestUpgrade(choices, (pickedId) => {
      const curr = this.upgradeStacks.get(pickedId) ?? 0;
      this.upgradeStacks.set(pickedId, curr + 1);
      const def = UPGRADES.find((u) => u.id === pickedId);
      if (def) {
        this.pickedUpgradeNames.push(`${def.icon}${def.title}`);
        if (pickedId === 'paid_bathroom') {
          this.player.maxHp += 25;
          this.player.hp = Math.min(this.player.maxHp, this.player.hp + 35);
        }
      }
      this.pausedForUpgrade = false;
      onDone();
    });
  }

  private updateCamera(dt: number): void {
    const cam = this.cameras.main;
    let targetX = this.player.gx - VIRTUAL_W * 0.36;
    if (this.cameraLocked) {
      targetX = Phaser.Math.Clamp(targetX, this.arenaMinX, Math.max(this.arenaMinX, this.arenaMaxX - VIRTUAL_W));
    } else {
      targetX = Phaser.Math.Clamp(targetX, 0, this.worldWidth - VIRTUAL_W);
    }
    this.camX = Phaser.Math.Linear(this.camX, targetX, Math.min(1, dt * 6));
    cam.scrollX = this.camX;
  }

  private spawnImpactEffect(x: number, y: number, heavy: boolean): void {
    const fx = this.add
      .image(x, y, 'fx_impact')
      .setScale(heavy ? 1.15 : 0.72)
      .setAngle(Math.random() * 40 - 20)
      .setDepth(2100);
    this.tweens.add({
      targets: fx,
      scale: heavy ? 1.65 : 1.05,
      alpha: 0,
      duration: 140,
      onComplete: () => fx.destroy()
    });
  }

  private spawnKeycapParticles(gx: number, gy: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const sprite = this.add.image(gx, gy - 110, 'particle_keycap').setDepth(2100);
      this.particles.push({
        sprite,
        gx,
        gy,
        gz: 110,
        vx: (Math.random() - 0.5) * 400,
        vy: (Math.random() - 0.5) * 90,
        vz: 280 + Math.random() * 280,
        rotSpeed: (Math.random() - 0.5) * 18,
        life: 0.75
      });
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      pt.gx += pt.vx * dt;
      pt.gy += pt.vy * dt;
      pt.gz += pt.vz * dt;
      pt.vz -= GRAVITY * dt;
      if (pt.gz < 0) {
        pt.gz = 0;
        pt.vz = Math.abs(pt.vz) * 0.4;
      }
      pt.sprite.setPosition(pt.gx, pt.gy - pt.gz);
      pt.sprite.rotation += pt.rotSpeed * dt;
      pt.sprite.setAlpha(Math.min(1, pt.life * 2.5));
      if (pt.life <= 0) {
        pt.sprite.destroy();
        this.particles.splice(i, 1);
      }
    }
  }

  private updateBoomerangs(dt: number): void {
    const p = this.player;
    for (let i = this.boomerangs.length - 1; i >= 0; i--) {
      const b = this.boomerangs[i];
      b.timer += dt;
      if (!b.returning && b.timer >= 0.45) {
        b.returning = true;
      }
      if (b.returning) {
        const dx = p.gx - b.gx;
        const dy = p.gy - b.gy;
        const dist = Math.hypot(dx, dy);
        if (dist < 42 || b.timer > 1.8) {
          b.sprite.destroy();
          b.shadow.destroy();
          this.boomerangs.splice(i, 1);
          continue;
        }
        b.gx += (dx / dist) * 760 * dt;
        b.gy += (dy / dist) * 420 * dt;
      } else {
        b.gx += b.vx * dt;
      }
      b.sprite.setPosition(b.gx, b.gy - 105).setRotation(b.sprite.rotation + dt * 16);
      b.shadow.setPosition(b.gx, b.gy);

      const hitSet = b.returning ? b.hitBackIds : b.hitOutIds;
      for (const e of this.enemies) {
        if (e.hp <= 0 || e.state === 'dead' || e.state === 'grabbed' || hitSet.has(e.id)) continue;
        if (Math.abs(e.gx - b.gx) < 72 && Math.abs(e.gy - b.gy) < 42) {
          hitSet.add(e.id);
          this.applyDamageToEnemy(e, 24 * this.getPlayerDamageMultiplier(), true, Math.sign(b.vx) * 260, 420);
        }
      }
    }
  }

  private updateSlowZones(dt: number): void {
    for (let i = this.slowZones.length - 1; i >= 0; i--) {
      const z = this.slowZones[i];
      z.life -= dt;
      z.circle.setAlpha(Math.min(0.45, z.life * 0.25));
      if (z.life <= 0) {
        z.circle.destroy();
        this.slowZones.splice(i, 1);
      }
    }
  }

  private updatePsdBombs(dt: number): void {
    for (let i = this.psdBombs.length - 1; i >= 0; i--) {
      const bomb = this.psdBombs[i];
      bomb.vz -= GRAVITY * 0.72 * dt;
      bomb.gz += bomb.vz * dt;
      bomb.sprite.setPosition(bomb.gx, bomb.gy - Math.max(0, bomb.gz)).setRotation(bomb.sprite.rotation + dt * 8);
      bomb.shadow.setPosition(bomb.gx, bomb.gy);
      if (bomb.gz <= 0 && !bomb.exploded) {
        bomb.exploded = true;
        const texKey = bomb.sprite.texture.key;
        const isBsod = texKey === 'fx_bsod_popup';
        const isBox = texKey === 'prop_delivery_box';
        sfx.playHit(true, 4, isBsod);
        this.spawnImpactEffect(bomb.gx, bomb.gy - 35, true);
        this.spawnShockwave(
          bomb.gx,
          bomb.gy,
          isBox ? 185 : 155,
          (isBox ? 56 : 36) * this.getPlayerDamageMultiplier(),
          isBsod ? 0x24d2ff : isBox ? 0xffcc33 : 0xc850ff,
          true
        );
        bomb.sprite.destroy();
        bomb.shadow.destroy();
        this.psdBombs.splice(i, 1);
      }
    }
  }

  private spawnFloatingText(x: number, y: number, msg: string, color: string): void {
    const t = this.add
      .text(x, y, msg, {
        fontSize: '21px',
        fontStyle: 'bold',
        color,
        stroke: '#111111',
        strokeThickness: 5
      })
      .setOrigin(0.5)
      .setDepth(2200);
    this.tweens.add({
      targets: t,
      y: y - 48,
      alpha: 0,
      duration: 680,
      ease: 'Cubic.Out',
      onComplete: () => t.destroy()
    });
  }

  private showBanter(f: Fighter, msg: string, color: string, force = false): void {
    if (!force && this.activeBanters >= 2) return;
    this.activeBanters++;
    const t = this.add
      .text(f.gx, f.gy - f.gz - 298 * f.scaleFactor, msg, {
        fontSize: '14px',
        fontStyle: 'bold',
        color,
        backgroundColor: 'rgba(12, 10, 20, 0.96)',
        padding: { x: 10, y: 6 },
        stroke: '#000',
        strokeThickness: 3
      })
      .setOrigin(0.5)
      .setDepth(2250);
    this.tweens.add({
      targets: t,
      y: t.y - 26,
      alpha: 0,
      duration: 1250,
      ease: 'Quad.Out',
      onComplete: () => {
        this.activeBanters = Math.max(0, this.activeBanters - 1);
        t.destroy();
      }
    });
  }

  private updateBlackPots(dt: number): void {
    for (let i = this.blackPots.length - 1; i >= 0; i--) {
      const bp = this.blackPots[i];
      bp.timer -= dt;
      bp.sprite.setScale(0.95 + Math.sin(bp.timer * 24) * 0.14);
      if (bp.timer <= 0) {
        sfx.playCrateBreak();
        this.spawnImpactEffect(bp.gx, bp.gy - 25, true);
        this.spawnShockwave(
          bp.gx,
          bp.gy,
          185 + this.getStack('black_pot_dodge') * 35,
          (28 + this.getStack('black_pot_dodge') * 14) * this.getPlayerDamageMultiplier(),
          0xff5a1f,
          true
        );
        bp.sprite.destroy();
        this.blackPots.splice(i, 1);
      }
    }
  }

  private updateKeycapMissiles(dt: number): void {
    for (let i = this.keycapMissiles.length - 1; i >= 0; i--) {
      const km = this.keycapMissiles[i];
      km.life -= dt;
      km.gx += km.vx * dt;
      km.gy += km.vy * dt;
      km.sprite.setPosition(km.gx, km.gy - 115).setRotation(km.sprite.rotation + dt * 20);
      for (const e of this.enemies) {
        if (e.hp <= 0 || e.state === 'dead' || e.state === 'grabbed' || km.hitIds.has(e.id)) continue;
        if (Math.abs(e.gx - km.gx) < 52 && Math.abs(e.gy - km.gy) < 42) {
          km.hitIds.add(e.id);
          this.applyDamageToEnemy(
            e,
            (15 + this.getStack('keycap_storm') * 8) * this.getPlayerDamageMultiplier(),
            false,
            Math.sign(km.vx) * 140,
            0
          );
          km.life = 0;
          break;
        }
      }
      if (km.life <= 0 || km.gx < this.arenaMinX || km.gx > this.arenaMaxX) {
        km.sprite.destroy();
        this.keycapMissiles.splice(i, 1);
      }
    }
  }

  private computeStyleRank(combo: number): string {
    if (combo >= 35) return 'SSS';
    if (combo >= 24) return 'SS';
    if (combo >= 15) return 'S!';
    if (combo >= 9) return 'A';
    if (combo >= 4) return 'B';
    return 'C';
  }

  private pushHud(force: boolean): void {
    if (!force && this.runFinished) return;
    const p = this.player;
    const boss = this.enemies.find((e) => e.kind.startsWith('boss') && e.state !== 'dead');

    sfx.setBgmIntensity(this.rageTimer > 0 || this.combo >= 12 || Boolean(boss));

    const dizzyBossOrElite = this.enemies.find(
      (e) =>
        e.state === 'boss_dizzy' &&
        e.hp > 0 &&
        Math.abs(e.gx - p.gx) < 130 &&
        Math.abs(e.gy - p.gy) < 72
    );

    let heavyLabel = this.profile.heavyLabel;
    if (dizzyBossOrElite) heavyLabel = '💀 处决!';
    else if (p.carriedPropKind === 'chair') heavyLabel = '砸折凳!';
    else if (p.carriedPropKind === 'extinguisher') heavyLabel = '喷灭火!';
    else if (p.carriedPropKind === 'golf') heavyLabel = '挥球杆!';
    else if (p.carriedPropKind === 'stapler') heavyLabel = '钉子扫射!';
    else if (p.carriedPropKind === 'waterjug') heavyLabel = '砸水桶!';
    else if (p.grabbedTarget) heavyLabel = '砸出去!';
    else if (p.equippedWeapon === 'mop') heavyLabel = '泼水导电!';
    else if (p.equippedWeapon === 'tapegun') heavyLabel = '木乃伊缠!';
    else if (p.equippedWeapon === 'baton') heavyLabel = '千伏连电!';
    else if (p.equippedWeapon === 'wok') heavyLabel = '烈火爆炒!';
    else if (p.equippedWeapon === 'katana') heavyLabel = '居合瞬斩!';
    else if (p.equippedWeapon === 'laser') heavyLabel = this.laserOverheatTimer > 0 ? '🔥过热中' : '过热炮轰!';
    else if (
      this.props.some(
        (pr) => pr.kind === 'golf' && !pr.thrown && Math.abs(pr.gx - p.gx) < 96 && Math.abs(pr.gy - p.gy) < 62
      )
    ) {
      heavyLabel = '抄球杆!';
    } else if (
      this.props.some(
        (pr) => pr.kind === 'stapler' && !pr.thrown && Math.abs(pr.gx - p.gx) < 96 && Math.abs(pr.gy - p.gy) < 62
      )
    ) {
      heavyLabel = '抄订书机!';
    } else if (
      this.props.some(
        (pr) => pr.kind === 'chair' && !pr.thrown && Math.abs(pr.gx - p.gx) < 96 && Math.abs(pr.gy - p.gy) < 62
      )
    ) {
      heavyLabel = '抄折凳!';
    } else if (
      this.props.some(
        (pr) => pr.kind === 'extinguisher' && !pr.thrown && Math.abs(pr.gx - p.gx) < 96 && Math.abs(pr.gy - p.gy) < 62
      )
    ) {
      heavyLabel = '抄灭火器!';
    } else if (
      this.props.some(
        (pr) => pr.kind === 'waterjug' && !pr.thrown && Math.abs(pr.gx - p.gx) < 92 && Math.abs(pr.gy - p.gy) < 60
      )
    ) {
      heavyLabel = '搬水桶';
    } else if (p.comboStep >= 2 && p.comboWindowTimer > 0) {
      heavyLabel = '派生终结!';
    } else if (this.profile.id === 'xiaowang' && this.findGrabCandidate()) {
      heavyLabel = '抓同事!';
    }

    const downedNear = this.enemies.some(
      (e) => e.hp > 0 && e.state === 'downed' && Math.abs(e.gx - p.gx) < 95 && Math.abs(e.gy - p.gy) < 62
    );
    const weaponLightLabel =
      p.equippedWeapon === 'mop'
        ? '湿拖横扫'
        : p.equippedWeapon === 'tapegun'
          ? '胶带连射'
          : p.equippedWeapon === 'baton'
            ? '高压电击'
            : p.equippedWeapon === 'wok'
              ? '铁锅敲飞'
              : p.equippedWeapon === 'katana'
                ? '三段居合'
                : p.equippedWeapon === 'laser'
                  ? '脉冲激光'
                  : '连拳';
    const lightLabel =
      p.carriedPropKind === 'chair'
        ? '好折凳!'
        : p.carriedPropKind === 'extinguisher'
          ? '冻住他!'
          : p.carriedPropKind === 'golf'
            ? '一杆飞!'
            : p.carriedPropKind === 'stapler'
              ? '狂射钉!'
              : p.grabbedTarget
                ? '连环摔!'
                : downedNear
                  ? '踩他一脚!'
                  : weaponLightLabel;

    const bossBarsLeft = boss ? Math.max(1, Math.ceil((boss.hp / boss.maxHp) * 3)) : 0;

    this.callbacks.onHudUpdate({
      hp: p.hp,
      maxHp: p.maxHp,
      rage: Math.round(this.rageValue),
      score: this.score,
      combo: this.combo,
      styleRank: this.computeStyleRank(this.combo),
      waveLabel: this.activeWaveLabel,
      coffeeTimer: this.coffeeTimer,
      rageActive: this.rageTimer > 0,
      heavyLabel,
      lightLabel,
      equippedWeapon: p.equippedWeapon,
      unlockedWeapons: [...(this.metaSave?.unlockedWeapons ?? ['native'])],
      laserHeat: Math.round(this.laserHeat),
      signatureReady: this.rageValue >= 100 && this.combo >= 25,
      timeStopActive: this.timeStopTimer > 0,
      runCoins: this.runBonusCoins,
      bossName: boss ? `${boss.name} [×${bossBarsLeft}]` : null,
      bossHp: boss ? boss.hp : 0,
      bossMaxHp: boss ? boss.maxHp : 1,
      bossArmor: boss ? Math.max(0, boss.armor) : 0,
      bossMaxArmor: boss ? boss.maxArmor : 0,
      bossCanExecute: Boolean(dizzyBossOrElite)
    });
  }

  private finishRun(victory: boolean): void {
    this.runFinished = true;
    this.pushHud(true);

    const campaignLen = getCampaignWaves(this.profile.id).length;
    const isCampaign = this.startCfg.mode === 'story' || this.startCfg.mode === 'hell996';
    const waveReached = isCampaign
      ? Math.min(campaignLen, this.currentWaveIdx + 1)
      : this.currentWaveIdx + 1;

    const bountyLvl = this.metaSave?.levels?.meta_bounty ?? 0;
    const rawCoins =
      this.kills * 5 +
      Math.floor(this.score * 0.015) +
      this.runBonusCoins +
      (victory ? 180 : 0) +
      (this.killedHrBoss ? 75 : 0);
    const coinsEarned = Math.max(20, Math.round(rawCoins * this.routeBountyMult * (1 + bountyLvl * 0.25)));

    const meta = loadMetaState();
    meta.coins += coinsEarned;
    if (victory && this.startCfg.mode === 'story') {
      meta.hellUnlocked = true;
    }
    const newTrophies: string[] = [];
    const unlockTrophy = (id: string) => {
      if (!meta.trophies.includes(id)) {
        meta.trophies.push(id);
        newTrophies.push(id);
      }
    };
    if (waveReached >= 3) unlockTrophy('punch_clock');
    if (this.killedHrBoss) unlockTrophy('hr_badge');
    if (victory && isCampaign) unlockTrophy('boss_wig');
    if (victory && this.startCfg.mode === 'hell996') unlockTrophy('hell_clear');
    if (this.maxCombo >= 24) unlockTrophy('sss_rank');
    saveMetaState(meta);

    this.callbacks.onRunEnd({
      victory,
      mode: this.startCfg.mode,
      characterName: this.profile.name,
      score: this.score,
      maxCombo: this.maxCombo,
      kills: this.kills,
      waveReached,
      upgrades: [...this.pickedUpgradeNames],
      coinsEarned,
      newTrophies,
      endingTitle: this.chosenEndingTitle,
      endingDesc: this.chosenEndingDesc
    });
  }

  private spawnGoreBurst(gx: number, gy: number, gz: number, heavy: boolean): void {
    const count = heavy ? 8 : 4;
    for (let i = 0; i < count; i++) {
      const sprite = this.add.image(gx, gy - gz, 'particle_splat').setScale(heavy ? 1.2 : 0.85).setDepth(2120);
      this.particles.push({
        sprite,
        gx,
        gy,
        gz,
        vx: (Math.random() - 0.5) * (heavy ? 520 : 340),
        vy: (Math.random() - 0.5) * 110,
        vz: 240 + Math.random() * 300,
        rotSpeed: (Math.random() - 0.5) * 16,
        life: 0.55
      });
    }
    if (heavy) {
      for (let t = 0; t < 2; t++) {
        const key = t === 0 ? 'particle_tooth' : 'particle_glasses';
        const pt = this.add.image(gx, gy - gz, key).setScale(1.05).setDepth(2125);
        this.particles.push({
          sprite: pt,
          gx,
          gy,
          gz: gz + 12,
          vx: (Math.random() - 0.5) * 460,
          vy: (Math.random() - 0.5) * 100,
          vz: 380 + Math.random() * 240,
          rotSpeed: (Math.random() - 0.5) * 24,
          life: 0.78
        });
      }
      if (this.floorDecals.length >= 26) {
        const oldest = this.floorDecals.shift();
        oldest?.destroy();
      }
      const decal = this.add
        .image(gx + (Math.random() - 0.5) * 40, Phaser.Math.Clamp(gy, FLOOR_MIN_Y + 8, FLOOR_MAX_Y - 8), 'fx_floor_splat')
        .setScale(0.65 + Math.random() * 0.55)
        .setAngle(Math.random() * 360)
        .setAlpha(0.75)
        .setDepth(FLOOR_MIN_Y - 20);
      this.floorDecals.push(decal);
    }
  }

  private updateSkit(dt: number): void {
    for (let i = this.hazards.length - 1; i >= 0; i--) {
      const hz = this.hazards[i];
      if (hz.cooldown > 0) hz.cooldown -= dt;
      if (hz.kind === 'wet_floor') {
        hz.life = (hz.life ?? 8) - dt;
        hz.sprite.setAlpha(Math.min(0.85, (hz.life ?? 0) * 0.4));
        if ((hz.life ?? 0) <= 0) {
          hz.sprite.destroy();
          this.hazards.splice(i, 1);
        }
      } else {
        hz.sprite.setScale(hz.cooldown > 0 ? 1.08 : 1.02);
      }
    }
    if (!this.skitMode || !this.skitTargetEnemy) return;
    this.skitBoastTimer -= dt;
    if (this.skitBoastTimer <= 0) {
      this.skitBoastTimer = 2.25;
      if (this.skitMode === 'bully_intern') {
        this.showBanter(this.skitTargetEnemy, '哭什么哭！周报今天不重写十遍别想回家！', '#ffdf6b', true);
        if (this.skitCryIntern) {
          this.showBanter(this.skitCryIntern, '呜呜…大哥救命…我连续加班三天了…', '#70e8ff', true);
        }
      } else {
        const lines = [
          '喂？张总啊，我们部门牛马天天加班还敢闹？',
          '放心！这波上市期权全归我，下面人画张大饼就够了！'
        ];
        this.showBanter(this.skitTargetEnemy, lines[Math.floor(Math.random() * lines.length)], '#ffdf6b', true);
      }
    }
  }

  private triggerSkitFight(_hitEnemy: Fighter): void {
    const mode = this.skitMode;
    this.skitMode = null;
    if (mode === 'bully_intern' && this.skitCryIntern) {
      const cry = this.skitCryIntern;
      this.skitCryIntern = null;
      cry.visual.root.destroy();
      cry.visual.shadow.destroy();
      const rescuer = this.spawnAlly(cry.gx, cry.gy, true);
      this.showBanter(rescuer, '太感动了哥！！我跟你一起干翻这帮黑心上司！！', '#4ade80', true);
      this.spawnProp('bento', rescuer.gx - 35, rescuer.gy + 20);
      this.callbacks.onToast('🤝 实习生反水入队！还扔出一份回血鸡腿盒饭！');
    } else if (mode === 'boast_boss' && this.skitTargetEnemy) {
      this.skitTargetEnemy.facing = -1;
      this.showBanter(this.skitTargetEnemy, '哎哟！谁敢背后偷袭本老总？！给我往死里打！', '#ff4b2b', true);
    }

    const pending = this.skitPendingDialog;
    this.skitPendingDialog = null;
    this.skitTargetEnemy = null;
    if (pending && pending.length > 0) {
      this.pausedForDialog = true;
      this.player.vx = 0;
      this.player.vy = 0;
      this.callbacks.onRequestDialog(pending, () => {
        this.pausedForDialog = false;
        this.showFightStartBanner();
      });
    } else {
      this.showFightStartBanner();
    }
  }

  private updateAllies(dt: number): void {
    const allyLvl = Math.max(1, this.metaSave?.levels?.meta_ally ?? 1);
    for (const ally of this.allies) {
      ally.animTime += dt;
      if (ally.aiCooldown > 0) ally.aiCooldown -= dt;

      if (ally.state === 'attack') {
        ally.stateTimer -= dt;
        if (ally.stateTimer <= 0) {
          ally.state = 'idle';
          ally.aiCooldown = Math.max(0.45, 0.9 - allyLvl * 0.12);
        }
        syncFighterVisual(ally, false);
        continue;
      }

      const target = this.enemies.find((e) => e.hp > 0 && e.state !== 'dead' && e.state !== 'grabbed');
      const goalX = target ? target.gx - Math.sign(target.gx - ally.gx || 1) * 72 : this.player.gx - 78;
      const goalY = target ? target.gy : this.player.gy + 16;
      const dx = goalX - ally.gx;
      const dy = goalY - ally.gy;

      if (target && !this.skitMode && Math.abs(target.gx - ally.gx) < 92 && Math.abs(target.gy - ally.gy) < 42 && ally.aiCooldown <= 0) {
        ally.facing = target.gx >= ally.gx ? 1 : -1;
        ally.state = 'attack';
        ally.stateTimer = 0.24;
        ally.vx = 0;
        ally.vy = 0;
        const dmg = 10 + allyLvl * 4;
        this.applyDamageToEnemy(target, dmg, false, ally.facing * 120, 0);
      } else if (Math.abs(dx) > 18 || Math.abs(dy) > 14) {
        ally.state = 'move';
        ally.facing = dx >= 0 ? 1 : -1;
        ally.vx = Math.sign(dx) * (Math.abs(dx) > 16 ? 210 : 0);
        ally.vy = Math.sign(dy) * (Math.abs(dy) > 12 ? 155 : 0);
        ally.gx += ally.vx * dt;
        ally.gy += ally.vy * dt;
        ally.walkPhase += dt * 11;
      } else {
        ally.state = 'idle';
      }
      ally.gx = Phaser.Math.Clamp(ally.gx, this.arenaMinX + 45, this.arenaMaxX - 45);
      ally.gy = Phaser.Math.Clamp(ally.gy, FLOOR_MIN_Y + 12, FLOOR_MAX_Y - 12);
      syncFighterVisual(ally, false);
    }
  }

  private updateAwakenedZones(dt: number): void {
    for (let i = this.awakenedZones.length - 1; i >= 0; i--) {
      const z = this.awakenedZones[i];
      z.life -= dt;
      z.tickTimer -= dt;
      z.circle.setAlpha(Math.min(0.32, z.life * 0.2));
      if (z.tickTimer <= 0) {
        z.tickTimer = 0.42;
        for (const e of this.enemies) {
          if (e.hp <= 0 || e.state === 'dead' || e.state === 'grabbed') continue;
          if (Math.hypot(e.gx - z.gx, (e.gy - z.gy) * 1.6) <= z.radius) {
            this.applyDamageToEnemy(e, 14 * this.getPlayerDamageMultiplier(), false, 0, 0);
          }
        }
      }
      if (z.life <= 0) {
        z.circle.destroy();
        this.awakenedZones.splice(i, 1);
      }
    }
  }

  private startClashQte(boss: Fighter): void {
    this.clashBoss = boss;
    this.clashTimer = 1.65;
    this.clashScore = 46;
    this.player.state = 'clash';
    boss.state = 'clash';
    this.player.facing = boss.gx >= this.player.gx ? 1 : -1;
    boss.facing = (-this.player.facing) as 1 | -1;
    sfx.playBossAlarm();
    this.cameras.main.shake(220, 0.01);
    this.clashUiText = this.add
      .text(VIRTUAL_W * 0.5, 195, '⚔️ 顶牛角力！！狂按 J / 攻击键顶翻领导！！', {
        fontSize: '30px',
        fontStyle: 'bold',
        color: '#ffdf3b',
        stroke: '#111',
        strokeThickness: 8
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(2600);
  }

  private updateClashQte(dt: number): void {
    const boss = this.clashBoss;
    if (!boss) return;
    const snap = this.inputMgr.consume();
    this.clashTimer -= dt;
    this.clashScore -= dt * 24;
    if (snap.lightJustPressed || snap.heavyJustPressed) {
      this.clashScore += 14;
      this.player.squashX = 1.15;
      this.player.squashY = 0.88;
      sfx.playHit(false, 5, false);
      this.cameras.main.shake(60, 0.006);
    }
    this.player.animTime += dt;
    boss.animTime += dt;
    syncFighterVisual(this.player, this.rageTimer > 0);
    syncFighterVisual(boss, false);
    this.clashUiText?.setScale(1 + Math.sin(this.player.animTime * 22) * 0.06);

    if (this.clashScore >= 100 || this.clashTimer <= 0) {
      const won = this.clashScore >= 58;
      this.clashUiText?.destroy();
      this.clashUiText = undefined;
      this.clashBoss = null;
      this.player.state = 'idle';
      if (won) {
        sfx.playShieldBreak();
        this.cameras.main.flash(180, 255, 225, 95);
        this.applyDamageToEnemy(boss, 180, true, this.player.facing * 420, 0);
        boss.armor = 0;
        boss.state = 'boss_dizzy';
        boss.stateTimer = 3.2;
        this.showBanter(boss, '不可能！区区打工人怎么力气这么大？！', '#24d2ff', true);
      } else {
        this.damagePlayer(22, -this.player.facing * 260);
        boss.state = 'idle';
        boss.aiCooldown = 0.8;
      }
    }
  }

  private spawnWechatBrick(): void {
    const bx = Phaser.Math.Clamp(this.player.gx + (Math.random() - 0.5) * 420, this.arenaMinX + 70, this.arenaMaxX - 70);
    const by = Phaser.Math.Clamp(this.player.gy + (Math.random() - 0.5) * 90, FLOOR_MIN_Y + 25, FLOOR_MAX_Y - 25);
    const gz = 420;
    const shadow = this.add.image(bx, by, 'tex_shadow').setScale(0.75).setDepth(by - 2);
    const sprite = this.add.image(bx, by - gz, 'fx_wechat_brick').setDepth(2250);
    this.wechatBricks.push({ sprite, shadow, gx: bx, gy: by, gz, vx: 0, vz: -110, reflected: false, life: 3.0, hitIds: new Set() });
  }

  private updateWechatBricks(dt: number): void {
    if (this.wechatRainTimer > 0 && this.waveActive && !this.skitMode) {
      this.wechatRainTimer -= dt;
      if (this.wechatRainTimer <= 0) {
        this.wechatRainTimer = 3.4;
        this.spawnWechatBrick();
      }
    }
    const p = this.player;
    for (let i = this.wechatBricks.length - 1; i >= 0; i--) {
      const wb = this.wechatBricks[i];
      wb.life -= dt;
      if (wb.reflected) {
        wb.gx += wb.vx * dt;
        wb.gz = Math.max(40, wb.gz + wb.vz * dt);
        wb.vz -= GRAVITY * 0.4 * dt;
        wb.sprite.setRotation(wb.sprite.rotation + dt * 14);
        for (const e of this.enemies) {
          if (e.hp <= 0 || e.state === 'dead' || wb.hitIds.has(e.id)) continue;
          if (Math.abs(e.gx - wb.gx) < 72 && Math.abs(e.gy - wb.gy) < 48) {
            wb.hitIds.add(e.id);
            this.applyDamageToEnemy(e, 95, true, Math.sign(wb.vx) * 320, 420);
            this.spawnFloatingText(e.gx, e.gy - 225, '绿泡泡拍脸暴击！', '#95ec69');
          }
        }
      } else {
        wb.vz -= GRAVITY * 0.42 * dt;
        wb.gz += wb.vz * dt;
        if (wb.gz <= 0) {
          wb.gz = 0;
          if (Math.abs(p.gx - wb.gx) < 62 && Math.abs(p.gy - wb.gy) < 34 && p.invulnTimer <= 0) {
            this.damagePlayer(14, (p.gx >= wb.gx ? 1 : -1) * 140);
          }
          this.spawnImpactEffect(wb.gx, wb.gy - 20, false);
          wb.life = 0;
        }
      }
      wb.sprite.setPosition(wb.gx, wb.gy - wb.gz).setDepth(wb.gy + 10);
      wb.shadow.setPosition(wb.gx, wb.gy);
      if (wb.life <= 0 || wb.gx < this.arenaMinX || wb.gx > this.arenaMaxX) {
        wb.sprite.destroy();
        wb.shadow.destroy();
        this.wechatBricks.splice(i, 1);
      }
    }
  }

  private updateCleaningAuntie(dt: number): void {
    if (!this.waveActive || this.skitMode || this.endingChoiceActive) return;
    this.auntieTimer -= dt;
    if (this.auntieTimer <= 0) {
      this.auntieTimer = 15 + Math.random() * 6;
      const sx = (this.arenaMinX + this.arenaMaxX) * 0.5 + (Math.random() - 0.5) * 420;
      const sy = FLOOR_MIN_Y + 45 + Math.random() * 120;
      this.spawnHazard('wet_floor', sx, sy);
      // Mop away up to 3 old blood splatters nearby for authentic auntie immersion!
      for (let d = this.floorDecals.length - 1; d >= 0 && d >= this.floorDecals.length - 3; d--) {
        this.floorDecals[d]?.destroy();
        this.floorDecals.pop();
      }
      this.callbacks.onToast('🧹 保洁阿姨路过拖了个地：小心地滑！引 Boss 踩上去让他劈叉！');
    }
  }

  private spawnEndingChoiceRoom(): void {
    this.endingChoiceActive = true;
    this.victoryTriggering = false;
    this.cameraLocked = true;
    this.goIndicator.setVisible(false);
    const cx = (this.arenaMinX + this.arenaMaxX) * 0.5;
    const options: Array<{ key: EndingProp['key']; tex: string; gx: number; title: string; desc: string; bonusCoins: number }> = [
      {
        key: 'chair',
        tex: 'prop_end_chair',
        gx: cx - 250,
        title: '🏖️ 结局 A：砸碎老板椅·海边躺平',
        desc: '带着全额 N+1 买下海景躺椅，老板微信已全部拉黑！',
        bonusCoins: 100
      },
      {
        key: 'safe',
        tex: 'prop_end_safe',
        gx: cx,
        title: '👑 结局 B：撬爆金库·新任狂暴总裁',
        desc: '反客为主收编公司资产，轮到前领导给你交每小时周报！',
        bonusCoins: 180
      },
      {
        key: 'breaker',
        tex: 'prop_end_breaker',
        gx: cx + 250,
        title: '⚡ 结局 C：拉断总电闸·全员放假一年',
        desc: '服务器物理格式化的同时全司断电，放飞所有牛马同事！',
        bonusCoins: 140
      }
    ];
    for (const o of options) {
      const sprite = this.add.image(o.gx, 560, o.tex).setScale(1.18).setDepth(565);
      const label = this.add
        .text(o.gx, 470, o.title.replace(/^.+：/, '👊 打爆：'), {
          fontSize: '18px',
          fontStyle: 'bold',
          color: '#ffdf3b',
          stroke: '#111',
          strokeThickness: 5
        })
        .setOrigin(0.5)
        .setDepth(2100);
      this.endingProps.push({ ...o, sprite, label, gy: 585 });
    }
    this.callbacks.onToast('🎉 终极大结局时刻！走过去一拳打爆你想要的结局目标！！');
  }

  private triggerEndingChoice(ep: EndingProp): void {
    this.endingChoiceActive = false;
    this.victoryTriggering = true;
    this.runBonusCoins += ep.bonusCoins;
    this.chosenEndingTitle = ep.title;
    this.chosenEndingDesc = ep.desc;
    sfx.playShieldBreak();
    this.cameras.main.flash(220, 255, 225, 95);
    this.cameras.main.shake(300, 0.015);
    this.spawnImpactEffect(ep.gx, ep.gy - 35, true);
    this.spawnFloatingText(ep.gx, ep.gy - 130, `💥 ${ep.title} (+${ep.bonusCoins}💰)`, '#ffdf3b');
    for (const item of this.endingProps) {
      item.sprite.destroy();
      item.label.destroy();
    }
    this.endingProps = [];
    this.time.delayedCall(650, () => this.finishRun(true));
  }

  public switchWeapon(targetId: WeaponId): void {
    const p = this.player;
    const owned = this.metaSave?.unlockedWeapons ?? ['native'];
    if (!owned.includes(targetId)) {
      this.callbacks.onToast('🔒 该生活职业武器尚未解锁，回主界面 N+1 黑市购买后可用！');
      return;
    }
    if (p.equippedWeapon === targetId) return;

    if (p.equippedWeapon === 'laser' && this.laserHeat >= 60) {
      this.laserHeat = 0;
      this.laserOverheatTimer = 0;
      this.spawnShockwave(p.gx, p.gy, 230, 52 * this.getPlayerDamageMultiplier(), 0x70e8ff, true);
      this.spawnFloatingText(p.gx, p.gy - 255, '♨️ 切枪散热·蒸汽爆破！', '#70e8ff');
    }

    p.equippedWeapon = targetId;
    p.squashX = 1.18;
    p.squashY = 0.88;
    sfx.playWeaponSwitch();
    const def = getWeaponDef(targetId);
    this.spawnFloatingText(p.gx, p.gy - 225, `🔄 ${def.icon} ${def.name}`, '#ffdf3b');
    this.pushHud(true);
  }

  private handleWeaponLight(w: WeaponId): void {
    const p = this.player;
    const spd = this.getAttackSpeedMultiplier();
    if (w === 'mop') {
      p.comboStep = (p.comboStep % 3) + 1;
      p.state = 'attack';
      p.stateTimer = 0.24 / spd;
      p.attackHitIds.clear();
      p.activeStrikeHeavy = false;
      p.activeStrikeKind = 'mop';
      p.comboWindowTimer = 0.72;
      p.vx = p.facing * 95;
      sfx.playMopSplash();
      this.spawnSlashEffect('fx_code_slash', p.gx + p.facing * 72, p.gy, p.facing, 1.05);
    } else if (w === 'tapegun') {
      p.state = 'attack';
      p.stateTimer = 0.2 / spd;
      p.attackHitIds.clear();
      p.attackHitIds.add('skip');
      p.activeStrikeHeavy = false;
      p.activeStrikeKind = 'light';
      sfx.playTapeShot();
      this.spawnWeaponShot('tape', p.gx + p.facing * 60, p.gy, p.facing * 690, 17 * this.getPlayerDamageMultiplier(), false);
    } else if (w === 'baton') {
      p.comboStep = (p.comboStep % 3) + 1;
      p.state = 'attack';
      p.stateTimer = 0.17 / spd;
      p.attackHitIds.clear();
      p.activeStrikeHeavy = false;
      p.activeStrikeKind = 'baton';
      p.comboWindowTimer = 0.6;
      p.vx = p.facing * 125;
      sfx.playTaser();
      this.spawnSlashEffect('fx_code_slash', p.gx + p.facing * 62, p.gy, p.facing, 0.9);
    } else if (w === 'wok') {
      p.state = 'attack';
      p.stateTimer = 0.28 / spd;
      p.attackHitIds.clear();
      p.activeStrikeHeavy = false;
      p.activeStrikeKind = 'wok';
      p.vx = p.facing * 85;
      sfx.playWokClang(false);
      this.spawnSlashEffect('fx_orange_arc', p.gx + p.facing * 68, p.gy, p.facing, 1.0);
    } else if (w === 'katana') {
      p.comboStep = (p.comboStep % 3) + 1;
      p.state = 'attack';
      p.stateTimer = 0.21 / spd;
      p.attackHitIds.clear();
      p.activeStrikeHeavy = p.comboStep === 3;
      p.activeStrikeKind = 'katana';
      p.comboWindowTimer = 0.72;
      p.vx = p.facing * 165;
      sfx.playKatanaSlash(p.comboStep === 3);
      const fx = this.add
        .image(p.gx + p.facing * 92, p.gy - 96, 'fx_slash_katana')
        .setDepth(2150)
        .setFlipX(p.facing < 0)
        .setScale(p.comboStep === 3 ? 1.28 : 0.96);
      this.tweens.add({
        targets: fx,
        x: fx.x + p.facing * 45,
        alpha: 0,
        scaleX: 1.45,
        duration: 190,
        onComplete: () => fx.destroy()
      });
    } else if (w === 'laser') {
      if (this.laserOverheatTimer > 0) {
        sfx.playHit(false, 1, false);
        this.spawnFloatingText(p.gx, p.gy - 225, '♨️ 枪管过热！切枪可引爆散热！', '#ff4b2b');
        return;
      }
      p.state = 'attack';
      p.stateTimer = 0.18 / spd;
      p.attackHitIds.clear();
      p.attackHitIds.add('skip');
      p.activeStrikeHeavy = false;
      p.activeStrikeKind = 'light';
      this.laserHeat = Math.min(100, this.laserHeat + 14);
      if (this.laserHeat >= 100) {
        this.laserOverheatTimer = 2.0;
        this.spawnFloatingText(p.gx, p.gy - 240, '🔥 激光枪过热警告！2秒冷却或切枪引爆！', '#ffdf3b');
      }
      sfx.playLaserShot(false);
      this.spawnWeaponShot('laser', p.gx + p.facing * 64, p.gy, p.facing * 920, 23 * this.getPlayerDamageMultiplier(), true);
    }
  }

  private handleWeaponHeavy(w: WeaponId): void {
    const p = this.player;
    const spd = this.getAttackSpeedMultiplier();
    if (w === 'mop') {
      p.state = 'attack';
      p.stateTimer = 0.32 / spd;
      p.attackHitIds.clear();
      p.activeStrikeHeavy = true;
      p.activeStrikeKind = 'mop';
      sfx.playMopSplash();
      const zx = Phaser.Math.Clamp(p.gx + p.facing * 135, this.arenaMinX + 70, this.arenaMaxX - 70);
      const circle = this.add.ellipse(zx, p.gy, 260, 96, 0x38bdf8, 0.28).setDepth(p.gy - 5);
      circle.setStrokeStyle(3, 0x70e8ff, 0.85);
      this.slowZones.push({ gx: zx, gy: p.gy, radius: 135, life: 5.5, circle });
      for (const e of this.enemies) {
        if (e.hp > 0 && e.state !== 'dead' && Math.hypot(e.gx - zx, (e.gy - p.gy) * 1.6) <= 135) {
          e.wetTimer = Math.max(e.wetTimer, 5.0);
          e.slowTimer = Math.max(e.slowTimer, 3.0);
        }
      }
      this.spawnFloatingText(zx, p.gy - 110, '🧹💧 洗衣水泼地·导电就绪！', '#38bdf8');
    } else if (w === 'tapegun') {
      p.state = 'attack';
      p.stateTimer = 0.28 / spd;
      p.attackHitIds.clear();
      p.attackHitIds.add('skip');
      sfx.playTapeShot();
      sfx.playTapeShot();
      const dmg = 26 * this.getPlayerDamageMultiplier();
      this.spawnWeaponShot('tape', p.gx + p.facing * 56, p.gy - 14, p.facing * 750, dmg, false);
      this.spawnWeaponShot('tape', p.gx + p.facing * 56, p.gy + 14, p.facing * 750, dmg, false);
    } else if (w === 'baton') {
      p.state = 'attack';
      p.stateTimer = 0.3 / spd;
      p.attackHitIds.clear();
      p.activeStrikeHeavy = true;
      p.activeStrikeKind = 'baton_heavy';
      p.vx = p.facing * 180;
      sfx.playTaser();
      this.spawnSlashEffect('fx_code_slash', p.gx + p.facing * 85, p.gy, p.facing, 1.25);
    } else if (w === 'wok') {
      p.state = 'attack';
      p.stateTimer = 0.34 / spd;
      p.attackHitIds.clear();
      p.activeStrikeHeavy = true;
      p.activeStrikeKind = 'wok';
      sfx.playWokClang(true);
      this.spawnWeaponShot('fireball', p.gx + p.facing * 65, p.gy, p.facing * 580, 38 * this.getPlayerDamageMultiplier(), true);
    } else if (w === 'katana') {
      p.state = 'attack';
      p.stateTimer = 0.3 / spd;
      p.attackHitIds.clear();
      p.activeStrikeHeavy = true;
      p.activeStrikeKind = 'katana_iaijutsu';
      p.invulnTimer = Math.max(p.invulnTimer, 0.35);
      p.vx = p.facing * 780;
      sfx.playKatanaSlash(true);
      const fx = this.add
        .image(p.gx + p.facing * 120, p.gy - 98, 'fx_slash_katana')
        .setDepth(2200)
        .setFlipX(p.facing < 0)
        .setScale(1.65);
      this.tweens.add({ targets: fx, alpha: 0, scaleX: 2.1, duration: 240, onComplete: () => fx.destroy() });
      this.spawnFloatingText(p.gx, p.gy - 220, '⚔️ 一闪·居合斩！！', '#ffdf3b');
    } else if (w === 'laser') {
      if (this.laserOverheatTimer > 0) {
        sfx.playHit(false, 1, false);
        this.spawnFloatingText(p.gx, p.gy - 225, '♨️ 等离子冷却中！切枪可引爆蒸汽！', '#ff4b2b');
        return;
      }
      p.state = 'attack';
      p.stateTimer = 0.34 / spd;
      p.attackHitIds.clear();
      p.attackHitIds.add('skip');
      this.laserHeat = Math.min(100, this.laserHeat + 32);
      if (this.laserHeat >= 100) {
        this.laserOverheatTimer = 2.2;
        this.spawnFloatingText(p.gx, p.gy - 240, '🔥 等离子过热！切换武器可引爆蒸汽！', '#ff4b2b');
      }
      sfx.playLaserShot(true);
      this.cameras.main.shake(140, 0.008);
      this.spawnWeaponShot('laser_cannon', p.gx + p.facing * 70, p.gy, p.facing * 820, 56 * this.getPlayerDamageMultiplier(), true);
    }
  }

  private spawnWeaponShot(
    kind: 'laser' | 'laser_cannon' | 'tape' | 'fireball',
    gx: number,
    gy: number,
    vx: number,
    dmg: number,
    pierce: boolean
  ): void {
    const tex = kind === 'tape' ? 'proj_tape' : kind === 'fireball' ? 'proj_fireball' : 'proj_laser';
    const sprite = this.add
      .image(gx, gy - 105, tex)
      .setDepth(gy + 120)
      .setFlipX(vx < 0);
    if (kind === 'laser_cannon') {
      sprite.setScale(1.7, 1.85).setTint(0xff4b2b);
    } else if (kind === 'laser') {
      sprite.setScale(1.15);
    }
    this.weaponShots.push({ kind, sprite, gx, gy, vx, dmg, life: 1.15, pierce, hitIds: new Set() });
  }

  private updateWeaponShots(dt: number): void {
    for (let i = this.weaponShots.length - 1; i >= 0; i--) {
      const ws = this.weaponShots[i];
      ws.life -= dt;
      ws.gx += ws.vx * dt;
      ws.sprite.setPosition(ws.gx, ws.gy - 105).setDepth(ws.gy + 120);
      if (ws.kind === 'tape' || ws.kind === 'fireball') {
        ws.sprite.setRotation(ws.sprite.rotation + dt * 10);
      }

      for (let c = this.crates.length - 1; c >= 0; c--) {
        const cr = this.crates[c];
        if (Math.abs(cr.gx - ws.gx) < 62 && Math.abs(cr.gy - ws.gy) < 42) {
          this.breakCrate(c);
        }
      }

      const rx = ws.kind === 'laser_cannon' ? 88 : 66;
      const ry = ws.kind === 'laser_cannon' ? 62 : 44;
      for (const e of this.enemies) {
        if (e.hp <= 0 || e.state === 'dead' || e.state === 'grabbed' || ws.hitIds.has(e.id)) continue;
        if (Math.abs(e.gx - ws.gx) < rx && Math.abs(e.gy - ws.gy) < ry) {
          ws.hitIds.add(e.id);
          if (ws.kind === 'tape') e.tapedTimer = Math.max(e.tapedTimer, 3.6);
          if (ws.kind === 'fireball') e.burnTimer = Math.max(e.burnTimer, 3.6);
          const isHeavy = ws.kind === 'laser_cannon' || ws.kind === 'fireball';
          this.applyDamageToEnemy(e, ws.dmg, isHeavy, Math.sign(ws.vx) * (isHeavy ? 280 : 140), isHeavy ? 410 : 0);
          if (!ws.pierce) {
            ws.life = 0;
            break;
          }
        }
      }

      if (ws.life <= 0 || ws.gx < this.arenaMinX - 40 || ws.gx > this.arenaMaxX + 40) {
        ws.sprite.destroy();
        this.weaponShots.splice(i, 1);
      }
    }
  }

  private spawnChainLightning(source: Fighter, bounces: number, dmg: number): void {
    const g = this.add.graphics().setDepth(2220);
    g.lineStyle(4, 0x70e8ff, 0.95);
    let curX = source.gx;
    let curY = source.gy - 85;
    const hit = new Set<string>([source.id]);
    for (let b = 0; b < bounces; b++) {
      const next = this.enemies.find(
        (e) =>
          e.hp > 0 &&
          e.state !== 'dead' &&
          !hit.has(e.id) &&
          Math.hypot(e.gx - curX, e.gy - 85 - curY) < 330
      );
      if (!next) break;
      hit.add(next.id);
      const midX = (curX + next.gx) * 0.5 + (Math.random() - 0.5) * 42;
      const midY = (curY + next.gy - 85) * 0.5 - 24;
      g.beginPath();
      g.moveTo(curX, curY);
      g.lineTo(midX, midY);
      g.lineTo(next.gx, next.gy - 85);
      g.strokePath();
      next.shockedTimer = Math.max(next.shockedTimer, 2.0);
      this.applyDamageToEnemy(next, dmg, false, (next.gx >= curX ? 1 : -1) * 140, 0);
      curX = next.gx;
      curY = next.gy - 85;
    }
    sfx.playTaser();
    this.tweens.add({ targets: g, alpha: 0, duration: 190, onComplete: () => g.destroy() });
  }

  private dropCoins(gx: number, gy: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const shadow = this.add.image(gx, gy, 'tex_shadow').setScale(0.45).setDepth(gy - 2);
      const sprite = this.add.image(gx, gy - 26, 'prop_gold_coin').setScale(0.95).setDepth(gy);
      this.props.push({
        id: `coin_${Date.now()}_${Math.random()}`,
        kind: 'coin',
        gx,
        gy,
        gz: 30,
        vx: (Math.random() - 0.5) * 240,
        vy: (Math.random() - 0.5) * 90,
        vz: 260 + Math.random() * 140,
        thrown: false,
        hitIds: new Set(),
        shadow,
        sprite
      });
    }
  }

  private tryTriggerSignatureUltimate(): void {
    const p = this.player;
    if (this.rageValue < 100 || this.combo < 25) {
      sfx.playHit(false, 1, false);
      this.callbacks.onToast(
        `⚠️ 本命神器需 怒气100% + 连击25+ 才能发动！(当前 ${Math.round(this.rageValue)}% / ${this.combo}连击)`
      );
      return;
    }

    this.rageValue = 0;
    this.rageTimer = 0;
    p.invulnTimer = 2.5;
    p.squashX = 1.32;
    p.squashY = 0.78;
    const mult = this.getPlayerDamageMultiplier();
    sfx.playSignatureUlt(this.profile.id === 'laozhang');

    if (this.profile.id === 'xiaowang') {
      const targetX = Phaser.Math.Clamp(p.gx + p.facing * 130, this.arenaMinX + 80, this.arenaMaxX - 80);
      for (const e of this.enemies) {
        if (e.hp > 0 && e.state !== 'dead' && !e.kind.startsWith('boss') && Math.abs(e.gx - targetX) < 520) {
          e.gx = Phaser.Math.Linear(e.gx, targetX + (Math.random() - 0.5) * 70, 0.78);
          e.gy = Phaser.Math.Linear(e.gy, p.gy + (Math.random() - 0.5) * 45, 0.75);
        }
      }
      const stamp = this.add.image(targetX, p.gy - 360, 'fx_wang_stamp').setDepth(2350).setScale(1.15);
      this.tweens.add({
        targets: stamp,
        y: p.gy - 75,
        scaleX: 1.35,
        scaleY: 1.35,
        duration: 210,
        ease: 'Cubic.easeIn',
        onComplete: () => {
          this.cameras.main.flash(240, 255, 225, 95);
          this.cameras.main.shake(380, 0.02);
          this.spawnShockwave(targetX, p.gy, 420, 240 * mult, 0xffdf3b, true);
          this.dropCoins(targetX, p.gy, 5);
          this.spawnFloatingText(targetX, p.gy - 255, '🔨💥 本命神器·N+1 全额赔付！！', '#ffdf3b');
          this.tweens.add({ targets: stamp, alpha: 0, delay: 420, duration: 280, onComplete: () => stamp.destroy() });
        }
      });
    } else if (this.profile.id === 'xiaoge') {
      this.coffeeTimer = Math.max(this.coffeeTimer, 8);
      this.cameras.main.flash(240, 255, 220, 90);
      this.cameras.main.shake(420, 0.022);
      const targetX = Phaser.Math.Clamp(p.gx + p.facing * 180, this.arenaMinX + 80, this.arenaMaxX - 80);
      for (let i = 0; i < 10; i++) {
        const bx = Phaser.Math.Clamp(this.camX + 95 + i * 114 + (Math.random() - 0.5) * 30, this.arenaMinX + 70, this.arenaMaxX - 70);
        const by = FLOOR_MIN_Y + 30 + Math.random() * 155;
        const gz = 380 + i * 58;
        const shadow = this.add.image(bx, by, 'tex_shadow').setScale(0.75).setDepth(by - 2);
        const sprite = this.add.image(bx, by - gz, 'prop_delivery_box').setScale(1.18).setDepth(2320);
        this.psdBombs.push({ sprite, shadow, gx: bx, gy: by, gz, vz: -220, exploded: false });
      }
      this.spawnShockwave(targetX, p.gy, 420, 140 * mult, 0xffcc33, true);
      this.dropCoins(targetX, p.gy, 5);
      this.spawnFloatingText(targetX, p.gy - 255, '📦💥 本命·超时免单百箱空投核爆！！', '#ffcc33');
    } else if (this.profile.id === 'amei') {
      const curtain = this.add
        .rectangle(this.scale.width / 2, this.scale.height / 2, this.scale.width + 80, this.scale.height + 80, 0x2e0844, 0.52)
        .setScrollFactor(0)
        .setDepth(2180);
      const g = this.add.graphics().setScrollFactor(0).setDepth(2340);
      const slashColors = [0xec4899, 0x06b6d4, 0xfacc15, 0xffffff, 0xc084fc, 0xec4899, 0x06b6d4];
      for (let i = 0; i < 7; i++) {
        g.lineStyle(8 - (i % 3) * 2, slashColors[i], 0.96);
        const y1 = 70 + i * 95;
        const y2 = 640 - i * 82;
        g.beginPath();
        g.moveTo(0, y1);
        g.lineTo(VIRTUAL_W, y2);
        g.strokePath();
      }
      this.cameras.main.flash(240, 236, 72, 153);
      this.cameras.main.shake(440, 0.022);
      for (const e of this.enemies) {
        if (e.hp > 0 && e.state !== 'dead' && Math.abs(e.gx - p.gx) < 740) {
          this.spawnSlashEffect('fx_cmyk_slash', e.gx, e.gy - 105, p.facing, 1.5);
          this.spawnFloatingText(e.gx, e.gy - 245, '✂️ 甲方退散·矢量裁切!', '#ff7ae2');
          this.applyDamageToEnemy(e, 235 * mult, true, (e.gx >= p.gx ? 1 : -1) * 320, 460);
        }
      }
      this.dropCoins(p.gx + p.facing * 120, p.gy, 5);
      this.spawnFloatingText(p.gx, p.gy - 275, '🎨✂️ 本命·CMYK 全屏矢量裁切斩！！', '#ff7ae2');
      this.tweens.add({
        targets: [curtain, g],
        alpha: 0,
        duration: 420,
        delay: 260,
        onComplete: () => {
          curtain.destroy();
          g.destroy();
        }
      });
    } else {
      this.timeStopTimer = 2.6;
      this.timeStopMarkedIds.clear();
      this.timeStopCurtain?.destroy();
      this.timeStopCurtain = this.add
        .rectangle(this.scale.width / 2, this.scale.height / 2, this.scale.width + 80, this.scale.height + 80, 0x071a2d, 0.44)
        .setScrollFactor(0)
        .setDepth(2050);
      for (const e of this.enemies) {
        if (e.hp > 0 && e.state !== 'dead' && Math.abs(e.gx - p.gx) < 700) {
          this.timeStopMarkedIds.add(e.id);
          this.spawnFloatingText(e.gx, e.gy - 245, '404 MARK!', '#24d2ff');
        }
      }
      this.callbacks.onToast('⏱️💻 本命神器 sudo rm -rf / 时停 2.6秒！疯狂平A叠加标记，结束同步引爆！');
    }
    this.pushHud(true);
  }

  private detonateTimeStopMarks(): void {
    this.timeStopCurtain?.destroy();
    this.timeStopCurtain = undefined;
    sfx.playSignatureUlt(true);
    this.cameras.main.flash(220, 36, 210, 255);
    this.cameras.main.shake(320, 0.016);
    const mult = this.getPlayerDamageMultiplier();
    for (const id of this.timeStopMarkedIds) {
      const e = this.enemies.find((x) => x.id === id && x.hp > 0 && x.state !== 'dead');
      if (!e) continue;
      this.spawnImpactEffect(e.gx, e.gy - 85, true);
      this.spawnFloatingText(e.gx, e.gy - 255, '💥 404 DELETE!', '#70e8ff');
      this.applyDamageToEnemy(e, 155 * mult, true, (e.gx >= this.player.gx ? 1 : -1) * 280, 420);
    }
    this.timeStopMarkedIds.clear();
  }
}
