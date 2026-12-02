import Phaser from 'phaser';
import { EnemyKind, WeaponId } from '../types';

export type FighterState =
  | 'idle'
  | 'move'
  | 'attack'
  | 'windup'
  | 'dodge'
  | 'hurt'
  | 'juggle'
  | 'downed'
  | 'grabbing'
  | 'grabbed'
  | 'thrown'
  | 'boss_windup'
  | 'boss_charge'
  | 'boss_jump'
  | 'boss_backstep'
  | 'boss_fake_beg'
  | 'boss_dizzy'
  | 'clash'
  | 'dead';

export interface FighterRigConfig {
  roleKey: string;
  headNormal: string;
  headRage?: string;
  headHurt: string;
  lungePoseTex?: string;
  bodyWidthScale?: number;
  torsoOnly?: boolean;
  fullBodyTex?: string;
  hoverBob?: boolean;
}

export interface FighterVisual {
  shadow: Phaser.GameObjects.Image;
  root: Phaser.GameObjects.Container;
  body: Phaser.GameObjects.Container;
  aura: Phaser.GameObjects.Ellipse;
  rigContainer: Phaser.GameObjects.Container;
  armBack: Phaser.GameObjects.Image;
  legBack: Phaser.GameObjects.Image;
  legFront: Phaser.GameObjects.Image;
  torso: Phaser.GameObjects.Image;
  head: Phaser.GameObjects.Image;
  armFront: Phaser.GameObjects.Image;
  fullBodySprite?: Phaser.GameObjects.Image;
  dizzyHeadOverlay?: Phaser.GameObjects.Image;
  weapon?: Phaser.GameObjects.Image;
  chairSprite: Phaser.GameObjects.Image;
  extinguisherSprite: Phaser.GameObjects.Image;
  golfSprite: Phaser.GameObjects.Image;
  staplerSprite: Phaser.GameObjects.Image;
  shieldSprite?: Phaser.GameObjects.Image;
  wigSprite: Phaser.GameObjects.Image;
  customWeaponSprite: Phaser.GameObjects.Image;
  statusBadge: Phaser.GameObjects.Text;
  dizzyBadge: Phaser.GameObjects.Text;
  telegraphBadge: Phaser.GameObjects.Text;
  lungeSprite?: Phaser.GameObjects.Image;
  smearFist: Phaser.GameObjects.Image;
  labelText?: Phaser.GameObjects.Text;
  hpBg?: Phaser.GameObjects.Rectangle;
  hpBar?: Phaser.GameObjects.Rectangle;
  armorBg?: Phaser.GameObjects.Rectangle;
  armorBar?: Phaser.GameObjects.Rectangle;
}

export interface Fighter {
  id: string;
  isPlayer: boolean;
  isAlly?: boolean;
  kind: 'player' | EnemyKind;
  name: string;
  gx: number;
  gy: number;
  gz: number;
  vx: number;
  vy: number;
  vz: number;
  facing: 1 | -1;
  hp: number;
  maxHp: number;
  armor: number;
  maxArmor: number;
  bossPhase2?: boolean;
  weight: number;
  scaleFactor: number;
  rig: FighterRigConfig;
  baseTint: number | null;
  state: FighterState;
  stateTimer: number;
  animTime: number;
  walkPhase: number;
  lastStepHalf: number;
  hitFlashTimer: number;
  invulnTimer: number;
  superArmor: boolean;

  comboStep: number;
  comboWindowTimer: number;
  queuedAction: 'light' | 'heavy' | null;
  attackHitIds: Set<string>;
  activeStrikeHeavy: boolean;
  activeStrikeKind:
    | 'light'
    | 'heavy'
    | 'stomp'
    | 'dash'
    | 'ctrlz'
    | 'chair'
    | 'extinguisher'
    | 'whirlwind'
    | 'beauty'
    | 'fly_knee'
    | 'jjk_finisher'
    | 'half_rage'
    | 'execute'
    | 'git_smash'
    | 'code_shot'
    | 'slap_rush'
    | 'golf'
    | 'stapler'
    | 'baton'
    | 'baton_heavy'
    | 'katana'
    | 'katana_iaijutsu'
    | 'laser'
    | 'laser_cannon'
    | 'mop'
    | 'wok'
    | 'wok_fire'
    | 'tapegun'
    | 'signature_ult';

  grabbedTarget: Fighter | null;
  grabHitCount: number;
  carriedPropKind: 'coffee' | 'waterjug' | 'chair' | 'extinguisher' | 'golf' | 'stapler' | null;
  equippedWeapon: WeaponId;
  chairUses: number;
  extinguisherUses: number;
  weaponUses: number;
  slowTimer: number;
  shockedTimer: number;
  burnTimer: number;
  tapedTimer: number;
  wetTimer: number;

  aiCooldown: number;
  aiActionTimer: number;
  bossChargeDirX: number;
  bossChargeDirY: number;
  hitsTakenInBurst: number;
  bossFakeBegDone?: boolean;
  bossDashLeft?: number;
  bossJumpTargetX?: number;
  bossJumpTargetY?: number;
  hasShield?: boolean;
  bugShrunkTimer: number;
  wigDisguiseTimer: number;
  squashX: number;
  squashY: number;

  visual: FighterVisual;
}

export function createFighterVisual(
  scene: Phaser.Scene,
  opts: {
    isPlayer: boolean;
    rig: FighterRigConfig;
    weaponType: 'fist' | 'keyboard' | 'stylus' | 'box';
    scaleFactor: number;
    label?: string;
    isBoss?: boolean;
    isAlly?: boolean;
    hasShield?: boolean;
    baseTint?: number | null;
  }
): FighterVisual {
  const shadow = scene.add.image(0, 0, 'tex_shadow').setScale(1.0 * opts.scaleFactor);
  const root = scene.add.container(0, 0);
  const body = scene.add.container(0, 0).setScale(opts.scaleFactor);

  const aura = scene.add.ellipse(0, -125, 175, 250, 0xff5a1f, 0).setBlendMode(Phaser.BlendModes.ADD);

  const rigContainer = scene.add.container(0, 0);
  const bw = opts.rig.bodyWidthScale ?? 1.0;

  const legKey = opts.rig.roleKey === 'white' ? 'dark' : opts.rig.roleKey;

  const safeAtlasKey = (key: string, fallback: string) => {
    const tex = scene.textures.get('rig_atlas');
    return tex && tex.has(key) ? key : fallback;
  };

  // Lead/back boxing arm sits forward-up around chest shoulder so BOTH arms/fists are clearly visible!
  const armBack = scene.add
    .image(30 * bw, -146, 'rig_atlas', safeAtlasKey(`arm_back_${opts.rig.roleKey}`, 'arm_back_white'))
    .setOrigin(0.28, 0.25)
    .setScale(0.90);

  // Both legs sit cleanly underneath the torso waist/belt!
  const legBack = scene.add
    .image(-10, -96, 'rig_atlas', safeAtlasKey(`leg_back_${legKey}`, 'leg_back_dark'))
    .setOrigin(0.5, 0.08)
    .setScale(bw, 1);

  const legFront = scene.add
    .image(12, -96, 'rig_atlas', safeAtlasKey(`leg_front_${legKey}`, 'leg_front_dark'))
    .setOrigin(0.5, 0.08)
    .setScale(bw, 1);

  // Torso overlaps hip pivots cleanly so swinging legs never leave gaps
  const torso = scene.add
    .image(0, -82, 'rig_atlas', safeAtlasKey(`torso_${opts.rig.roleKey}`, 'torso_white'))
    .setOrigin(0.5, 0.92)
    .setScale(bw, 1);

  // Head sits squarely on shirt collar (zero back-neck gap)
  const head = scene.add
    .image(5, -155, 'rig_atlas', safeAtlasKey(opts.rig.headNormal.replace(/^rig_/, ''), 'head_xiaowang'))
    .setOrigin(0.46, 0.88);

  // Front arm guards slightly lower near ribcage so both fists frame the chest cleanly
  const armFront = scene.add
    .image(14 * bw, -135, 'rig_atlas', safeAtlasKey(`arm_${opts.rig.roleKey}`, 'arm_white'))
    .setOrigin(0.28, 0.25);

  let fullBodySprite: Phaser.GameObjects.Image | undefined;
  let dizzyHeadOverlay: Phaser.GameObjects.Image | undefined;
  if (opts.rig.fullBodyTex && scene.textures.exists(opts.rig.fullBodyTex)) {
    fullBodySprite = scene.add
      .image(0, 0, opts.rig.fullBodyTex)
      .setOrigin(0.5, 0.96);
    armBack.setVisible(false);
    legBack.setVisible(false);
    legFront.setVisible(false);
    torso.setVisible(false);
    head.setVisible(false);
    armFront.setVisible(false);

    const hurtKey = opts.rig.headHurt.replace(/^rig_/, '');
    const atlasTex = scene.textures.get('rig_atlas');
    if (atlasTex && atlasTex.has(hurtKey)) {
      dizzyHeadOverlay = scene.add
        .image(0, -210, 'rig_atlas', hurtKey)
        .setOrigin(0.5, 0.5)
        .setScale(0.92)
        .setVisible(false);
    }
  } else if (opts.rig.torsoOnly) {
    armBack.setVisible(false);
    armFront.setVisible(false);
    torso.setOrigin(0.5, 0.86).setScale(bw * 1.08, 1.08);
    head.setPosition(0, -168);
  }

  const dizzyBadge = scene.add
    .text(8, -252, '💫', { fontSize: '26px' })
    .setOrigin(0.5)
    .setVisible(false);

  const telegraphBadge = scene.add
    .text(4, -278, '⚠️', {
      fontSize: '28px',
      stroke: '#111111',
      strokeThickness: 5
    })
    .setOrigin(0.5)
    .setVisible(false);

  let weapon: Phaser.GameObjects.Image | undefined;
  if (opts.weaponType === 'keyboard') {
    weapon = scene.add.image(42, -132, 'prop_keyboard').setScale(1.38).setRotation(-0.48);
  } else if (opts.weaponType === 'stylus') {
    weapon = scene.add.image(44, -144, 'prop_stylus').setScale(0.95).setRotation(-0.55);
  } else if (opts.weaponType === 'box') {
    weapon = scene.add.image(-30, -138, 'prop_delivery_box').setScale(0.46).setRotation(-0.18);
  }

  const chairSprite = scene.add
    .image(52, -148, 'prop_chair')
    .setOrigin(0.3, 0.85)
    .setScale(0.92)
    .setVisible(false);

  const extinguisherSprite = scene.add
    .image(44, -122, 'prop_extinguisher')
    .setOrigin(0.35, 0.72)
    .setScale(0.36)
    .setVisible(false);

  const golfSprite = scene.add
    .image(52, -138, 'prop_golf')
    .setOrigin(0.15, 0.5)
    .setScale(1.1)
    .setVisible(false);

  const staplerSprite = scene.add
    .image(54, -128, 'prop_stapler')
    .setOrigin(0.2, 0.5)
    .setScale(0.92)
    .setVisible(false);

  let shieldSprite: Phaser.GameObjects.Image | undefined;
  if (opts.hasShield && !opts.rig.torsoOnly && !opts.rig.fullBodyTex) {
    shieldSprite = scene.add
      .image(42, -124, 'prop_shield')
      .setOrigin(0.5, 0.5)
      .setScale(1.0);
  }

  const wigSprite = scene.add
    .image(6, -198, 'prop_wig')
    .setOrigin(0.5, 0.7)
    .setScale(0.95)
    .setVisible(false);

  const customWeaponSprite = scene.add
    .image(56, -132, 'wpn_katana')
    .setOrigin(0.22, 0.5)
    .setScale(1.0)
    .setVisible(false);

  const statusBadge = scene.add
    .text(-20, -252, '', { fontSize: '20px', stroke: '#111', strokeThickness: 4 })
    .setOrigin(0.5)
    .setVisible(false);

  let lungeSprite: Phaser.GameObjects.Image | undefined;
  if (opts.rig.lungePoseTex) {
    const tex = scene.textures.exists(opts.rig.lungePoseTex) ? opts.rig.lungePoseTex : 'fx_giant_fist';
    lungeSprite = scene.add
      .image(12, 0, tex)
      .setOrigin(0.5, 0.94)
      .setVisible(false);
  }

  const smearFist = scene.add.image(122, -126, 'fx_giant_fist').setScale(0.95).setVisible(false);

  rigContainer.add([
    armBack,
    legBack,
    legFront,
    torso,
    head,
    wigSprite,
    armFront,
    ...(fullBodySprite ? [fullBodySprite] : []),
    ...(dizzyHeadOverlay ? [dizzyHeadOverlay] : []),
    chairSprite,
    extinguisherSprite,
    golfSprite,
    staplerSprite,
    customWeaponSprite,
    statusBadge,
    dizzyBadge,
    telegraphBadge
  ]);
  if (shieldSprite) rigContainer.add(shieldSprite);
  if (weapon) rigContainer.add(weapon);

  body.add([aura, rigContainer]);
  if (lungeSprite) body.add(lungeSprite);
  body.add(smearFist);
  root.add(body);

  let labelText: Phaser.GameObjects.Text | undefined;
  let hpBg: Phaser.GameObjects.Rectangle | undefined;
  let hpBar: Phaser.GameObjects.Rectangle | undefined;
  let armorBg: Phaser.GameObjects.Rectangle | undefined;
  let armorBar: Phaser.GameObjects.Rectangle | undefined;

  if (!opts.isPlayer) {
    const uiTop = -282 * opts.scaleFactor;
    if (opts.label) {
      labelText = scene.add
        .text(0, uiTop - 8, opts.label, {
          fontSize: opts.isBoss ? '15px' : '13px',
          fontStyle: 'bold',
          color: opts.isBoss ? '#ffe45e' : opts.isAlly ? '#6bffa8' : '#fff3d6',
          backgroundColor: opts.isBoss ? 'rgba(34, 10, 22, 0.88)' : 'rgba(14, 12, 22, 0.82)',
          padding: { x: 7, y: 3 },
          stroke: '#09080f',
          strokeThickness: 4
        })
        .setOrigin(0.5, 1);
      root.add(labelText);
    }

    if (!opts.isBoss && !opts.isAlly) {
      hpBg = scene.add.rectangle(0, uiTop + 7, 68, 8, 0x111111);
      hpBar = scene.add.rectangle(-32, uiTop + 7, 64, 5, 0xff4040).setOrigin(0, 0.5);
      armorBg = scene.add.rectangle(0, uiTop + 14, 68, 5, 0x111111).setVisible(false);
      armorBar = scene.add.rectangle(-32, uiTop + 14, 64, 3, 0xffcc33).setOrigin(0, 0.5).setVisible(false);
      root.add([hpBg, hpBar, armorBg, armorBar]);
    }
  }

  return {
    shadow,
    root,
    body,
    aura,
    rigContainer,
    armBack,
    legBack,
    legFront,
    torso,
    head,
    armFront,
    fullBodySprite,
    dizzyHeadOverlay,
    weapon,
    chairSprite,
    extinguisherSprite,
    golfSprite,
    staplerSprite,
    shieldSprite,
    wigSprite,
    customWeaponSprite,
    statusBadge,
    dizzyBadge,
    telegraphBadge,
    lungeSprite,
    smearFist,
    labelText,
    hpBg,
    hpBar,
    armorBg,
    armorBar
  };
}

export function syncFighterVisual(f: Fighter, rageActive: boolean): { stepped: boolean } {
  const v = f.visual;
  let stepped = false;

  v.shadow.setPosition(f.gx, f.gy);
  const shadowScale = Math.max(0.35, (1 - f.gz / 320) * 1.05 * f.scaleFactor);
  v.shadow.setScale(shadowScale);
  v.shadow.setDepth(f.gy - 2);

  v.root.setPosition(f.gx, f.gy);
  v.root.setDepth(f.gy);

  // Swap head expression (normal vs rage vs dizzy hurt)
  const isHurtPose =
    f.hitFlashTimer > 0 ||
    f.state === 'hurt' ||
    f.state === 'juggle' ||
    f.state === 'downed' ||
    f.state === 'thrown' ||
    f.state === 'grabbed' ||
    f.state === 'boss_dizzy' ||
    f.state === 'boss_fake_beg' ||
    f.state === 'dead';

  const targetHead = (
    isHurtPose
      ? f.rig.headHurt
      : f.isPlayer && rageActive && f.rig.headRage
        ? f.rig.headRage
        : f.rig.headNormal
  ).replace(/^rig_/, '');

  if (!v.fullBodySprite && v.head.frame.name !== targetHead) {
    const atlasTex = v.head.scene.textures.get('rig_atlas');
    if (atlasTex && atlasTex.has(targetHead)) {
      v.head.setFrame(targetHead);
    }
  }
  if (v.dizzyHeadOverlay) {
    v.dizzyHeadOverlay.setVisible(false);
  }
  v.dizzyBadge.setVisible(
    f.state === 'grabbed' ||
      f.state === 'juggle' ||
      f.state === 'boss_dizzy' ||
      f.state === 'thrown' ||
      f.state === 'boss_fake_beg'
  );
  if (v.dizzyBadge.visible) {
    v.dizzyBadge.setText(f.state === 'boss_fake_beg' ? '😭🙏' : '💫');
    v.dizzyBadge.setPosition(8 + Math.sin(f.animTime * 11) * 14, -248 + Math.cos(f.animTime * 11) * 4);
  }

  const statusIcons: string[] = [];
  if (f.shockedTimer > 0) statusIcons.push('⚡');
  if (f.wetTimer > 0) statusIcons.push('💧');
  if (f.burnTimer > 0) statusIcons.push('🔥');
  if (f.tapedTimer > 0) statusIcons.push('📦');
  v.statusBadge.setVisible(statusIcons.length > 0 && f.state !== 'dead');
  if (v.statusBadge.visible) {
    v.statusBadge.setText(statusIcons.join('')).setPosition(0, -252);
  }

  v.telegraphBadge.setVisible(f.state === 'windup' || f.state === 'boss_windup' || f.state === 'boss_jump');
  if (v.telegraphBadge.visible) {
    const pulse = 1 + Math.sin(f.animTime * 28) * 0.16;
    v.telegraphBadge.setScale(pulse).setPosition(4, -276);
  }

  // Decide whether to show full heavy-lunge illustration or articulated rig
  const hasLungeTex = Boolean(
    v.lungeSprite && f.rig.lungePoseTex && v.lungeSprite.scene.textures.exists(f.rig.lungePoseTex)
  );
  if (hasLungeTex && v.lungeSprite && f.rig.lungePoseTex && v.lungeSprite.texture.key !== f.rig.lungePoseTex) {
    v.lungeSprite.setTexture(f.rig.lungePoseTex);
  }
  const useLungePose = Boolean(
    hasLungeTex &&
      f.equippedWeapon === 'native' &&
      !f.carriedPropKind &&
      f.state === 'attack' &&
      f.activeStrikeHeavy &&
      f.activeStrikeKind !== 'extinguisher' &&
      f.activeStrikeKind !== 'chair' &&
      f.activeStrikeKind !== 'golf' &&
      f.activeStrikeKind !== 'stapler' &&
      f.activeStrikeKind !== 'whirlwind' &&
      f.activeStrikeKind !== 'execute'
  );
  v.rigContainer.setVisible(!useLungePose);
  if (v.lungeSprite) {
    v.lungeSprite.setVisible(useLungePose);
  }

  // Crisp comic hit recoil tint + elemental status tints (never turns into blinding solid white!)
  const parts: Phaser.GameObjects.Image[] = [v.armBack, v.legBack, v.legFront, v.torso, v.head, v.armFront];
  if (v.fullBodySprite) parts.push(v.fullBodySprite);
  if (v.dizzyHeadOverlay) parts.push(v.dizzyHeadOverlay);
  if (v.lungeSprite) parts.push(v.lungeSprite);

  for (const part of parts) {
    if (f.hitFlashTimer > 0) {
      part.setTint(0xff5263);
    } else if (f.shockedTimer > 0 || f.wetTimer > 0 || f.slowTimer > 0) {
      part.setTint(f.shockedTimer > 0 ? 0x60a5fa : 0x90e8ff);
    } else if (f.burnTimer > 0) {
      part.setTint(0xfb923c);
    } else if (f.tapedTimer > 0) {
      part.setTint(0xfef08a);
    } else if (f.bossPhase2) {
      part.setTint(0xffb8bd);
    } else if (f.baseTint) {
      part.setTint(f.baseTint);
    } else {
      part.clearTint();
    }
  }

  if (f.isPlayer && rageActive) {
    v.aura.setFillStyle(f.id === 'laozhang' ? 0x24d2ff : 0xff5a1f, 0.42 + Math.sin(f.animTime * 18) * 0.14);
  } else if (f.bossPhase2) {
    v.aura.setFillStyle(0xd920ff, 0.48 + Math.sin(f.animTime * 14) * 0.15);
  } else if (f.state === 'windup' || f.state === 'boss_windup' || f.state === 'boss_charge') {
    v.aura.setFillStyle(0xff2040, 0.44);
  } else {
    v.aura.setFillStyle(0xff5a1f, 0);
  }

  if (v.hpBar) {
    v.hpBar.width = 64 * Math.max(0, f.hp / f.maxHp);
  }
  if (v.armorBg && v.armorBar) {
    const showArmor = f.maxArmor > 0 && f.armor > 0 && f.state !== 'dead';
    v.armorBg.setVisible(showArmor);
    v.armorBar.setVisible(showArmor);
    if (showArmor) {
      v.armorBar.width = 64 * Math.max(0, f.armor / f.maxArmor);
    }
  }

  // Reset articulated joint defaults + elastic cartoon squash & stretch
  const bw = f.rig.bodyWidthScale ?? 1.0;
  let liftY = -f.gz;
  let bodyAngle = 0;
  const effScale = f.scaleFactor * (f.bugShrunkTimer > 0 ? 0.45 : f.bossPhase2 ? 1.15 : 1);
  f.squashX = Phaser.Math.Linear(f.squashX, 1, 0.22);
  f.squashY = Phaser.Math.Linear(f.squashY, 1, 0.22);
  let scaleX = f.facing * effScale * f.squashX;
  let scaleY = effScale * f.squashY;

  v.wigSprite.setVisible(f.wigDisguiseTimer > 0);
  if (v.shieldSprite) {
    v.shieldSprite.setVisible(Boolean(f.hasShield && f.state !== 'downed' && f.state !== 'dead'));
  }

  v.armBack.setAngle(-6).setPosition(30 * bw, -146).setScale(0.90);
  v.legBack.setAngle(0).setPosition(-10, -96);
  v.legFront.setAngle(0).setPosition(12, -96);
  v.torso.setAngle(0).setPosition(0, -82);
  v.head.setAngle(0).setPosition(f.rig.torsoOnly ? 0 : 5, f.rig.torsoOnly ? -168 : -155);
  v.armFront.setAngle(4).setPosition(14 * bw, -135).setScale(1);

  if (f.state === 'move' || f.state === 'boss_charge' || f.state === 'grabbing') {
    const speedMag = Math.hypot(f.vx, f.vy);
    const isMoving = speedMag > 25 || f.state === 'boss_charge';
    if (isMoving) {
      const freq = f.state === 'boss_charge' ? 18 : speedMag > 290 ? 15 : 11;
      const phase = f.walkPhase;
      const swing = Math.sin(phase);
      const bob = Math.abs(Math.cos(phase));

      // Detect each half-step footplant for dust puffs
      const currentHalf = Math.floor(phase / Math.PI);
      if (currentHalf !== f.lastStepHalf) {
        f.lastStepHalf = currentHalf;
        stepped = true;
      }

      // Expressive alternating leg stride + knee lift + two-arm counter-swing!
      v.legFront.setAngle(swing * 42);
      v.legBack.setAngle(-swing * 42);
      v.legFront.setY(-96 - Math.max(0, swing) * 9);
      v.legBack.setY(-96 - Math.max(0, -swing) * 9);

      v.armFront.setAngle(-swing * 36);
      v.armBack.setAngle(-6 + swing * 32);
      v.torso.setAngle(6 + swing * 4);
      v.head.setAngle(-4 + swing * 4);
      v.head.setY(-155 - bob * 5);
      liftY -= bob * 10;
      bodyAngle = speedMag > 290 ? (f.id === 'laozhang' ? 14 : 7) : f.id === 'laozhang' ? 8 : 3;
      if (v.weapon && f.id === 'laozhang') {
        v.weapon.setPosition(44, -126 - bob * 4).setRotation(-0.12 + swing * 0.14).setScale(1.38);
      }
      void freq;
    }
  } else if (f.state === 'windup' || f.state === 'boss_windup') {
    bodyAngle = -14;
    scaleX *= 1.1;
    scaleY *= 0.88;
    v.torso.setAngle(-16);
    v.armFront.setPosition(6 * bw, -142).setAngle(64);
    v.armBack.setAngle(-30);
  } else if (f.state === 'boss_jump') {
    bodyAngle = f.vz >= 0 ? -8 : 14;
    scaleX *= 0.88;
    scaleY *= 1.16;
    v.torso.setAngle(12);
    v.legFront.setAngle(-38);
    v.legBack.setAngle(38);
    v.armFront.setPosition(34 * bw, -168).setAngle(-95).setScale(1.25);
    v.armBack.setPosition(24 * bw, -165).setAngle(-80).setScale(1.2);
  } else if (f.state === 'boss_backstep') {
    bodyAngle = -20;
    scaleX *= 0.94;
    scaleY *= 1.08;
    v.legFront.setAngle(35);
    v.legBack.setAngle(-30);
    v.armFront.setAngle(32);
  } else if (f.state === 'boss_fake_beg') {
    liftY = 26;
    scaleY *= 0.86;
    scaleX *= 1.08;
    bodyAngle = 12 + Math.sin(f.animTime * 16) * 4;
    v.armFront.setPosition(34 * bw, -152).setAngle(-70 + Math.sin(f.animTime * 22) * 14);
    v.armBack.setPosition(28 * bw, -150).setAngle(-62);
  } else if (f.state === 'clash') {
    const tremor = Math.sin(f.animTime * 48) * 3;
    bodyAngle = 16;
    v.torso.setAngle(20);
    v.armFront.setPosition((46 + tremor) * bw, -138).setAngle(-32).setScale(1.38);
    v.armBack.setPosition((38 - tremor) * bw, -136).setAngle(-22).setScale(1.25);
    v.legFront.setAngle(-28);
    v.legBack.setAngle(34);
  } else if (f.state === 'attack') {
    if (f.activeStrikeKind === 'execute') {
      const flurry = Math.sin(f.animTime * 42);
      bodyAngle = 14;
      v.torso.setAngle(22);
      v.armFront.setPosition((46 + flurry * 12) * bw, -148).setAngle(-50 + flurry * 25).setScale(1.42);
      v.armBack.setPosition((38 - flurry * 10) * bw, -142).setAngle(-35 - flurry * 25).setScale(1.3);
    } else if (f.activeStrikeKind === 'git_smash') {
      // Bulky Laozhang overhead two-handed keyboard smash!
      bodyAngle = 16;
      v.torso.setAngle(24);
      v.armFront.setPosition(42 * bw, -118).setAngle(-18).setScale(1.35);
      v.armBack.setPosition(34 * bw, -122).setAngle(-10);
      if (v.weapon) {
        v.weapon.setPosition(88, -82).setRotation(1.18).setScale(1.78);
      }
    } else if (f.activeStrikeKind === 'code_shot') {
      bodyAngle = -6;
      v.torso.setAngle(-8);
      v.armFront.setPosition(44 * bw, -144).setAngle(-42).setScale(1.25);
      if (v.weapon) {
        v.weapon.setPosition(76, -138).setRotation(0.05).setScale(1.55);
      }
    } else if (f.activeStrikeKind === 'slap_rush') {
      const alt = Math.floor(f.animTime * 28) % 2 === 0;
      bodyAngle = 10;
      v.armFront.setPosition(52 * bw, -146).setAngle(alt ? -48 : 18).setScale(1.35);
      v.armBack.setPosition(40 * bw, -142).setAngle(alt ? 15 : -45);
    } else if (f.activeStrikeKind === 'whirlwind') {
      bodyAngle = (f.animTime * 980) % 360;
      v.legFront.setAngle(48);
      v.legBack.setAngle(-48);
      v.armFront.setAngle(-45);
      v.armBack.setAngle(45);
    } else if (f.activeStrikeKind === 'fly_knee') {
      bodyAngle = 20;
      v.torso.setAngle(22);
      v.head.setAngle(-12);
      v.legFront.setPosition(22, -112).setAngle(-76);
      v.legBack.setAngle(46);
      v.armFront.setAngle(-48);
      v.armBack.setAngle(45);
    } else if (f.activeStrikeKind === 'jjk_finisher' || f.activeStrikeKind === 'half_rage') {
      bodyAngle = f.activeStrikeKind === 'half_rage' ? -10 : 12;
      v.torso.setAngle(18);
      v.head.setAngle(-12);
      v.legFront.setAngle(-26);
      v.legBack.setAngle(32);
      v.armFront.setPosition(44 * bw, -162).setAngle(-88).setScale(1.45);
      v.armBack.setPosition(36 * bw, -158).setAngle(-72).setScale(1.3);
    } else if (!useLungePose) {
      // Snappy jab/hook/chair swing twist on articulated rig
      const alt = f.comboStep % 2 === 0;
      v.torso.setAngle(14);
      v.head.setAngle(-8);
      v.legFront.setAngle(-20);
      v.legBack.setAngle(24);
      v.armBack.setAngle(48);
      v.armFront.setPosition((alt ? 48 : 40) * bw, -144).setAngle(-34).setScale(alt ? 1.35 : 1.18);
      if (v.weapon) {
        if (f.id === 'laozhang') {
          const swingAng = alt ? 1.15 : -0.85;
          v.weapon.setPosition(92, -118).setRotation(swingAng).setScale(1.62);
        } else if (f.id === 'amei') {
          v.weapon.setPosition(82, -138).setRotation(0.42).setScale(1.15);
        } else if (f.id === 'xiaoge') {
          v.weapon.setPosition(-28, -138);
        } else {
          v.weapon.setPosition(86, -124);
        }
      }
    }
    scaleX *= 1.05;
    scaleY *= 0.97;
  } else if (f.state === 'downed' || f.state === 'dead') {
    bodyAngle = -86;
    liftY = -28 - f.gz;
    v.legFront.setAngle(12);
    v.legBack.setAngle(-15);
  } else if (f.state === 'juggle' || f.state === 'thrown') {
    // Wild flailing limbs in mid-air!
    bodyAngle = Math.sin(f.animTime * 15) * 42;
    const flail = Math.sin(f.animTime * 22);
    v.legFront.setAngle(flail * 42);
    v.legBack.setAngle(-flail * 42);
    v.armFront.setAngle(-65 + flail * 30);
    v.armBack.setAngle(65 - flail * 30);
    v.head.setAngle(-15);
  } else if (f.state === 'hurt' || f.state === 'boss_dizzy') {
    bodyAngle = f.state === 'boss_dizzy' ? Math.sin(f.animTime * 9) * 8 : -11;
    v.head.setAngle(-12);
    v.armFront.setAngle(25);
    v.armBack.setAngle(-20);
  } else if (f.state === 'dodge') {
    bodyAngle = 18;
    v.legFront.setAngle(30);
    v.legBack.setAngle(-32);
    v.armFront.setAngle(-30);
    v.armBack.setAngle(32);
  } else {
    // Idle combat breathing bounce
    const breathe = Math.sin(f.animTime * 4.5);
    v.torso.setY(-82 + breathe * 2);
    v.head.setY(-155 + breathe * 3);
    v.armFront.setY(-135 + breathe * 3).setAngle(4 + breathe * 5);
    v.armBack.setY(-146 + breathe * 3).setAngle(-6 - breathe * 5);
    v.legFront.setAngle(6);
    v.legBack.setAngle(-10);
  }

  v.chairSprite.setVisible(f.carriedPropKind === 'chair' && f.state !== 'downed' && f.state !== 'dead');
  if (v.chairSprite.visible) {
    if (f.state === 'attack' && f.activeStrikeKind === 'chair') {
      v.chairSprite.setPosition(84, -124).setRotation(0.85).setScale(1.16);
    } else {
      v.chairSprite.setPosition(38, -148).setRotation(-0.42).setScale(0.92);
    }
  }

  v.extinguisherSprite.setVisible(
    f.carriedPropKind === 'extinguisher' && f.state !== 'downed' && f.state !== 'dead'
  );
  if (v.extinguisherSprite.visible) {
    if (f.state === 'attack' && f.activeStrikeKind === 'extinguisher') {
      v.extinguisherSprite.setPosition(62, -130).setRotation(0.42).setScale(0.4);
    } else {
      v.extinguisherSprite.setPosition(34, -124).setRotation(-0.14).setScale(0.35);
    }
  }

  v.golfSprite.setVisible(f.carriedPropKind === 'golf' && f.state !== 'downed' && f.state !== 'dead');
  if (v.golfSprite.visible) {
    if (f.state === 'attack' && f.activeStrikeKind === 'golf') {
      v.golfSprite.setPosition(82, -124).setRotation(0.85).setScale(1.3);
    } else {
      v.golfSprite.setPosition(34, -142).setRotation(-0.78).setScale(1.08);
    }
  }

  v.staplerSprite.setVisible(f.carriedPropKind === 'stapler' && f.state !== 'downed' && f.state !== 'dead');
  if (v.staplerSprite.visible) {
    if (f.state === 'attack' && f.activeStrikeKind === 'stapler') {
      v.staplerSprite.setPosition(74, -132).setRotation(0.08).setScale(1.05);
    } else {
      v.staplerSprite.setPosition(48, -128).setRotation(-0.15).setScale(0.92);
    }
  }

  const showCustomWpn =
    f.equippedWeapon !== 'native' && !f.carriedPropKind && f.state !== 'downed' && f.state !== 'dead';
  v.customWeaponSprite.setVisible(showCustomWpn);
  if (showCustomWpn) {
    const texKey = `wpn_${f.equippedWeapon}`;
    if (v.customWeaponSprite.texture.key !== texKey && v.customWeaponSprite.scene.textures.exists(texKey)) {
      v.customWeaponSprite.setTexture(texKey);
    }
    const swinging = f.state === 'attack';
    const altSwing = f.comboStep % 2 === 0;
    const isGun = f.equippedWeapon === 'laser' || f.equippedWeapon === 'tapegun';
    if (swinging) {
      v.customWeaponSprite
        .setPosition(isGun ? 56 : 72, -132)
        .setRotation(isGun ? (f.activeStrikeHeavy ? -0.05 : 0.02) : altSwing ? 0.95 : -0.75)
        .setScale(f.equippedWeapon === 'katana' ? 1.25 : 1.08);
    } else {
      const bob = f.state === 'move' ? Math.sin(f.walkPhase) * 5 : Math.sin(f.animTime * 4) * 3;
      v.customWeaponSprite
        .setPosition(isGun ? 48 : 38, -130 + bob)
        .setRotation(isGun ? -0.05 : -0.58)
        .setScale(f.equippedWeapon === 'katana' ? 1.1 : 0.98);
    }
  }

  if (v.weapon && f.state !== 'attack') {
    v.weapon.setVisible(f.state !== 'downed' && f.state !== 'dead' && !showCustomWpn && !f.carriedPropKind);
    if (f.id === 'laozhang') {
      const bobK = f.state === 'move' ? Math.sin(f.walkPhase) * 6 : Math.sin(f.animTime * 4) * 3;
      v.weapon.setPosition(36, -132 + bobK).setRotation(f.state === 'move' ? -0.18 : -0.52).setScale(1.38);
    } else if (f.id === 'amei') {
      v.weapon.setPosition(44, -144 + (f.state === 'move' ? Math.sin(f.walkPhase) * 4 : 0)).setRotation(-0.55).setScale(0.95);
    } else if (f.id === 'xiaoge') {
      v.weapon.setPosition(-30, -138 + (f.state === 'move' ? Math.sin(f.walkPhase) * 4 : 0)).setRotation(-0.18).setScale(0.46);
    } else {
      v.weapon.setPosition(56, -122 + (f.state === 'move' ? Math.sin(f.walkPhase) * 6 : 0));
    }
  } else if (v.weapon && (useLungePose || showCustomWpn)) {
    v.weapon.setVisible(false);
  }

  const hoverOffset = f.rig.hoverBob ? Math.sin(f.animTime * 4.5) * 9 - 14 : 0;
  const fullWalkBob = v.fullBodySprite && (f.state === 'move' || f.state === 'boss_charge') ? -Math.abs(Math.sin(f.walkPhase)) * 5 : 0;
  v.body.setPosition(0, liftY + hoverOffset + fullWalkBob);
  v.body.setScale(scaleX, scaleY);
  v.body.setAngle(bodyAngle);

  return { stepped };
}
