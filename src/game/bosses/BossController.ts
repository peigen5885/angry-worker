import Phaser from 'phaser';
import { sfx } from '../../audio/sfx';
import { Fighter } from '../FighterEntity';

export interface BossSceneBridge {
  arenaMinX: number;
  arenaMaxX: number;
  floorMinY: number;
  floorMaxY: number;
  player: Fighter;
  enemies: Fighter[];
  showBanter: (f: Fighter, msg: string, color?: string, big?: boolean) => void;
  spawnPaperProjectile: (x: number, y: number, vx: number, dmg: number, isBossCard?: boolean, vy?: number) => void;
  spawnWechatBrick: () => void;
  spawnLaserSweep: (originX: number, y: number, dirX: number, color: number, dmg: number, label: string) => void;
  spawnHazardZone: (x: number, y: number, radius: number, color: number, delaySec: number, dmg: number, label: string, pullStrength?: number) => void;
  spawnBoomerangPie: (boss: Fighter, color: number, label: string) => void;
  damagePlayer: (dmg: number, knockVx: number) => void;
}

/**
 * Distinct per-Boss Phase 1 & Phase 2 AI patterns with readable telegraphs.
 */
export function runBossSpecialAction(e: Fighter, bridge: BossSceneBridge): boolean {
  const p = bridge.player;
  const dxToPlayer = p.gx - e.gx;
  const roll = Math.random();
  const phase2 = Boolean(e.bossPhase2);

  // Common occasional minion toss if an expendable grunt is right beside the boss
  const sacrifice = bridge.enemies.find(
    (m) =>
      m !== e &&
      m.hp > 0 &&
      !m.kind.startsWith('boss') &&
      m.state !== 'dead' &&
      m.state !== 'grabbed' &&
      Math.abs(m.gx - e.gx) < 165
  );
  if (roll < 0.14 && sacrifice) {
    sacrifice.state = 'thrown';
    sacrifice.gx = e.gx + e.facing * 45;
    sacrifice.gy = p.gy;
    sacrifice.gz = 90;
    sacrifice.vx = e.facing * 640;
    sacrifice.vz = 260;
    bridge.showBanter(e, `🏃 ${sacrifice.name}快去帮老板挡刀！！`, '#ffcc33', true);
    e.aiCooldown = 1.25;
    return true;
  }

  switch (e.kind) {
    case 'boss_hr': {
      if (roll < 0.52 && Math.abs(dxToPlayer) > 105) {
        triggerDriftCharge(e, bridge, phase2 ? 1 : 0, '⚡ 平衡车全勤冲锋！！');
        return true;
      }
      if (roll < 0.8) {
        for (const vy of phase2 ? [-95, 0, 95] : [-65, 65]) {
          bridge.spawnPaperProjectile(e.gx + e.facing * 50, e.gy, e.facing * 450, 12, true, vy);
        }
        bridge.showBanter(e, '给你连发三张迟到扣款单！！', '#ffdf6b', true);
        e.aiCooldown = 1.25;
        return true;
      }
      bridge.spawnLaserSweep(e.gx, p.gy, e.facing, 0xff2b4e, 20, '🚨 考勤激光闸机扫描！');
      e.aiCooldown = 1.45;
      return true;
    }

    case 'boss_pm': {
      if (roll < 0.45) {
        // Red X Veto ground blast zones with 0.65s warning
        const count = phase2 ? 2 : 1;
        for (let i = 0; i < count; i++) {
          const zx = Phaser.Math.Clamp(p.gx + (i === 0 ? 0 : (Math.random() - 0.5) * 190), bridge.arenaMinX + 80, bridge.arenaMaxX - 80);
          const zy = Phaser.Math.Clamp(p.gy + (i === 0 ? 0 : (Math.random() - 0.5) * 70), bridge.floorMinY + 25, bridge.floorMaxY - 25);
          bridge.spawnHazardZone(zx, zy, 115, 0xff3b5c, 0.68, 22, '❌ 一票否决红区！！');
        }
        bridge.showBanter(e, '这版方案全票否决！重改红区爆破！！', '#ff4b6e', true);
        e.aiCooldown = 1.35;
        return true;
      }
      if (roll < 0.78 && Math.abs(dxToPlayer) > 100) {
        triggerDriftCharge(e, bridge, phase2 ? 2 : 0, '🛡️ 否决钢盾三连顶撞！！');
        return true;
      }
      bridge.spawnWechatBrick();
      bridge.spawnPaperProjectile(e.gx + e.facing * 50, e.gy, e.facing * 420, 11, false);
      bridge.showBanter(e, '再微调第20版！接59秒语音砖！', '#95ec69', true);
      e.aiCooldown = 1.25;
      return true;
    }

    case 'boss_cto': {
      if (roll < 0.42) {
        bridge.spawnLaserSweep(e.gx, p.gy, e.facing, 0x24d2ff, 22, '💻 404 架构重构激光！！');
        e.aiCooldown = 1.3;
        return true;
      }
      if (roll < 0.76) {
        triggerJumpSlam(e, bridge, '⚡ 机械重拳·生产库砸地！！');
        if (phase2) {
          bridge.spawnHazardZone(p.gx, p.gy, 130, 0x24d2ff, 0.72, 20, '⚡ 高并发故障电网！');
        }
        return true;
      }
      bridge.spawnHazardZone(p.gx, p.gy, 125, 0x00e5ff, 0.65, 20, '⚠️ 生产环境熔断区！');
      e.aiCooldown = 1.25;
      return true;
    }

    case 'boss_ai_core': {
      if (roll < 0.48) {
        // Crosshair laser sweeps + teleport repositioning
        bridge.spawnLaserSweep(e.gx, p.gy, e.facing, 0xff2e63, 24, '🔴 AI 裁员扫描射线！！');
        if (phase2) {
          bridge.spawnHazardZone(p.gx, p.gy, 110, 0xff2e63, 0.62, 22, '🤖 算力清理锁定！');
        }
        e.aiCooldown = 1.2;
        return true;
      }
      if (roll < 0.8) {
        // Hover warp behind/away from player to create space
        const targetX = p.gx < (bridge.arenaMinX + bridge.arenaMaxX) * 0.5 ? p.gx + 290 : p.gx - 290;
        e.gx = Phaser.Math.Clamp(targetX, bridge.arenaMinX + 90, bridge.arenaMaxX - 90);
        e.gy = Phaser.Math.Clamp(p.gy + (Math.random() - 0.5) * 90, bridge.floorMinY + 30, bridge.floorMaxY - 30);
        bridge.showBanter(e, '⚡ 空间算力跃迁！拒绝35岁贴脸！！', '#70e8ff', true);
        for (const vy of [-85, 0, 85]) {
          bridge.spawnPaperProjectile(e.gx, e.gy, (p.gx >= e.gx ? 1 : -1) * 440, 12, true, vy);
        }
        e.aiCooldown = 1.3;
        return true;
      }
      triggerJumpSlam(e, bridge, '💥 核心过载坠击！！');
      return true;
    }

    case 'boss_pie': {
      if (roll < 0.48) {
        bridge.spawnBoomerangPie(e, 0xffd700, '🥧 回旋黄金大饼！！');
        e.aiCooldown = 1.35;
        return true;
      }
      if (roll < 0.82) {
        const pull = phase2 ? 230 : 120;
        bridge.spawnHazardZone(p.gx, p.gy, 155, 0xffaa00, 0.78, 25, '🌀 上市期权画饼黑洞！', pull);
        bridge.showBanter(e, '上市就给你分期权！别跑，吸过来！！', '#ffdf3b', true);
        e.aiCooldown = 1.4;
        return true;
      }
      triggerDriftCharge(e, bridge, phase2 ? 2 : 0, '🔥 霸总豪横冲撞！！');
      return true;
    }

    case 'boss_station': {
      if (roll < 0.45) {
        // Megaphone shockwave + lock-wheel clamp hazard
        bridge.spawnHazardZone(p.gx, p.gy, 120, 0xfbbf24, 0.64, 21, '🔒 锁车铁钳封路区！！');
        bridge.showBanter(e, '📢 敢在站点闹事？铁钳锁车警告！！', '#ffcc33', true);
        e.aiCooldown = 1.25;
        return true;
      }
      if (roll < 0.78 && Math.abs(dxToPlayer) > 105) {
        triggerDriftCharge(e, bridge, phase2 ? 1 : 0, '📢 大喇叭音浪冲撞！！');
        return true;
      }
      triggerJumpSlam(e, bridge, '🔧 站长重钳砸地！！');
      return true;
    }

    case 'boss_algo': {
      if (roll < 0.52) {
        const drops = phase2 ? 3 : 2;
        for (let i = 0; i < drops; i++) {
          const zx = Phaser.Math.Clamp(p.gx + (i - 0.5) * 140, bridge.arenaMinX + 80, bridge.arenaMaxX - 80);
          const zy = Phaser.Math.Clamp(p.gy + (Math.random() - 0.5) * 70, bridge.floorMinY + 25, bridge.floorMaxY - 25);
          bridge.spawnHazardZone(zx, zy, 105, 0xff2e4c, 0.66, 22, '⏱️ 00:00 超时倒计时爆破！');
        }
        bridge.showBanter(e, '⏱️ [00:00] 超时扣款已自动锁定！！', '#ff4b5c', true);
        e.aiCooldown = 1.3;
        return true;
      }
      if (roll < 0.85) {
        bridge.spawnLaserSweep(e.gx, p.gy, e.facing, 0xff2e4c, 23, '📡 算法红眼扫描线！');
        e.aiCooldown = 1.25;
        return true;
      }
      triggerJumpSlam(e, bridge, '🤖 算法中枢重压！！');
      return true;
    }

    case 'boss_4a': {
      if (roll < 0.48) {
        bridge.spawnLaserSweep(e.gx, p.gy, e.facing, 0xc850ff, 21, '📏 黄金比例审美激光线！');
        e.aiCooldown = 1.25;
        return true;
      }
      if (roll < 0.82) {
        bridge.spawnBoomerangPie(e, 0xc850ff, '🌀 PPT 评审飞轮！！');
        if (phase2) {
          bridge.spawnHazardZone(p.gx, p.gy, 125, 0x9b5de5, 0.7, 20, '🖤 五彩斑斓黑涂鸦区！');
        }
        e.aiCooldown = 1.3;
        return true;
      }
      triggerDriftCharge(e, bridge, phase2 ? 1 : 0, '📏 4A 比例尺突刺冲锋！！');
      return true;
    }

    case 'boss_client_king': {
      if (roll < 0.45) {
        const count = phase2 ? 2 : 1;
        for (let i = 0; i < count; i++) {
          const zx = Phaser.Math.Clamp(p.gx + (i === 0 ? 0 : (Math.random() - 0.5) * 160), bridge.arenaMinX + 80, bridge.arenaMaxX - 80);
          bridge.spawnHazardZone(zx, p.gy, 135, 0x22c55e, 0.72, 24, '🟩 「再改一版」玉玺砸地！', phase2 ? 160 : 0);
        }
        bridge.showBanter(e, '阿美啊！加个大气特效再改第99版！！', '#ffdf3b', true);
        e.aiCooldown = 1.35;
        return true;
      }
      if (roll < 0.78) {
        triggerJumpSlam(e, bridge, '💎 玉玺泰山压顶！！');
        return true;
      }
      bridge.spawnWechatBrick();
      triggerDriftCharge(e, bridge, phase2 ? 2 : 0, '💰 甲方大鳄豪横冲撞！！');
      return true;
    }

    default:
      return false;
  }
}

function triggerDriftCharge(e: Fighter, bridge: BossSceneBridge, extraDashes: number, banter: string): void {
  const p = bridge.player;
  e.state = 'boss_windup';
  e.stateTimer = 0.75;
  e.bossChargeDirX = e.facing;
  e.bossDashLeft = extraDashes;
  e.gy = Phaser.Math.Linear(e.gy, p.gy, 0.55);
  sfx.playSwing(true);
  bridge.showBanter(e, banter, '#ffdf6b', true);
}

function triggerJumpSlam(e: Fighter, bridge: BossSceneBridge, banter: string): void {
  const p = bridge.player;
  const gravity = 1950;
  e.state = 'boss_jump';
  e.bossJumpTargetX = Phaser.Math.Clamp(p.gx, bridge.arenaMinX + 70, bridge.arenaMaxX - 70);
  e.bossJumpTargetY = Phaser.Math.Clamp(p.gy, bridge.floorMinY + 25, bridge.floorMaxY - 25);
  const flightTime = 1.02;
  e.vx = (e.bossJumpTargetX - e.gx) / flightTime;
  e.vy = (e.bossJumpTargetY - e.gy) / flightTime;
  e.vz = 0.5 * gravity * 0.9 * flightTime;
  e.gz = 10;
  e.squashX = 0.84;
  e.squashY = 1.24;
  sfx.playSwing(true);
  bridge.showBanter(e, banter, '#ff4b2b', true);
}
