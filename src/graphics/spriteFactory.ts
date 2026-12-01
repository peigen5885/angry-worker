import Phaser from 'phaser';

function createCanvasTex(
  scene: Phaser.Scene,
  key: string,
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): void {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.clearRect(0, 0, w, h);
  draw(ctx, w, h);
  tex.refresh();
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function preloadGameAssets(scene: Phaser.Scene): void {
  if (scene.textures.exists('bg_office_wide')) return;

  scene.load.image('bg_office_wide', './assets/bg/office_panorama.jpg');
  scene.load.image('bg_stage2', './assets/bg/stage2_conference.jpg');
  scene.load.image('bg_stage3', './assets/bg/stage3_night_neon.jpg');
  scene.load.image('bg_stage4', './assets/bg/stage4_rooftop.jpg');

  // Articulated Rig Parts (Torso, Legs, Arms)
  const roles = [
    { key: 'white', torso: 'torso_white', arm: 'arm_white', legSuffix: 'dark' },
    { key: 'laozhang', torso: 'torso_laozhang', arm: 'arm_laozhang', legSuffix: 'laozhang' },
    { key: 'xiaoge', torso: 'torso_xiaoge', arm: 'arm_xiaoge', legSuffix: 'xiaoge' },
    { key: 'amei', torso: 'torso_amei', arm: 'arm_amei', legSuffix: 'amei' },
    { key: 'intern', torso: 'torso_intern', arm: 'arm_intern', legSuffix: 'intern' },
    { key: 'coffee', torso: 'torso_coffee', arm: 'arm_coffee', legSuffix: 'coffee' },
    { key: 'ppt', torso: 'torso_ppt', arm: 'arm_ppt', legSuffix: 'ppt' },
    { key: 'elite', torso: 'torso_elite', arm: 'arm_elite', legSuffix: 'elite' },
    { key: 'boss', torso: 'torso_boss', arm: 'arm_boss', legSuffix: 'boss' }
  ];

  for (const r of roles) {
    scene.load.image(`rig_torso_${r.key}`, `./assets/rig/${r.torso}.png`);
    scene.load.image(`rig_arm_${r.key}`, `./assets/rig/${r.arm}.png`);
    scene.load.image(`rig_arm_back_${r.key}`, `./assets/rig/arm_back_${r.key}.png`);
    scene.load.image(`rig_leg_back_${r.key}`, `./assets/rig/leg_back_${r.legSuffix}.png`);
    scene.load.image(`rig_leg_front_${r.key}`, `./assets/rig/leg_front_${r.legSuffix}.png`);
  }

  // Distinct Character & NPC Heads
  const heads = [
    'head_xiaowang',
    'head_xiaowang_rage',
    'head_laozhang',
    'head_laozhang_dizzy',
    'head_xiaoge',
    'head_xiaoge_dizzy',
    'head_amei',
    'head_amei_rage',
    'head_dizzy',
    'head_intern',
    'head_intern_dizzy',
    'head_coffee',
    'head_coffee_dizzy',
    'head_ppt',
    'head_manager',
    'head_boss',
    'head_boss_dizzy',
    'head_boss_pie'
  ];
  for (const h of heads) {
    scene.load.image(`rig_${h}`, `./assets/rig/${h}.png`);
  }

  // Full dynamic heavy lunge poses for heroes/boss
  scene.load.image('pose_xiaowang_punch', './assets/heroes/xiaowang_punch.png');
  scene.load.image('pose_laozhang_punch', './assets/heroes/laozhang_punch.png');
  scene.load.image('pose_xiaoge_idle', './assets/heroes/xiaoge_idle.png');
  scene.load.image('pose_amei_idle', './assets/heroes/amei_idle.png');
  scene.load.image('pose_boss_punch', './assets/enemies/boss_punch.png');
  scene.load.image('pose_boss_pie', './assets/enemies/boss_pie_idle.png');

  // Props & Kung-Fu FX
  scene.load.image('fx_giant_fist', './assets/fx/giant_fist.png');
  scene.load.image('fx_buddha_palm', './assets/fx/buddha_palm_true.png');
  scene.load.image('fx_palm_crater', './assets/fx/palm_crater.png');
  scene.load.image('prop_coffee', './assets/props/coffee.png');
  scene.load.image('prop_waterjug', './assets/props/waterjug.png');
  scene.load.image('prop_chair', './assets/props/chair.png');
  scene.load.image('prop_extinguisher', './assets/props/extinguisher.png');
  scene.load.image('prop_crate', './assets/props/crate_papers.png');
  scene.load.image('prop_bento', './assets/props/bento.png');
  scene.load.image('prop_delivery_box', './assets/props/delivery_box.png');
  scene.load.image('prop_megaphone', './assets/props/megaphone.png');
  scene.load.image('prop_stylus', './assets/props/stylus.png');
  scene.load.image('prop_keyboard', './assets/props/keyboard.png');
}

export function ensureGameTextures(scene: Phaser.Scene): void {
  // Ground oval shadow
  createCanvasTex(scene, 'tex_shadow', 148, 46, (ctx) => {
    ctx.fillStyle = 'rgba(12, 8, 16, 0.44)';
    ctx.beginPath();
    ctx.ellipse(74, 23, 66, 17, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // Comic walk dust puff
  createCanvasTex(scene, 'fx_dust', 44, 30, (ctx) => {
    ctx.fillStyle = 'rgba(248, 240, 224, 0.78)';
    ctx.strokeStyle = 'rgba(28, 22, 26, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(15, 18, 9, 0, Math.PI * 2);
    ctx.arc(25, 14, 11, 0, Math.PI * 2);
    ctx.arc(33, 19, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // Projectiles & Particles
  createCanvasTex(scene, 'proj_paper', 44, 34, (ctx) => {
    ctx.fillStyle = '#fff5d6';
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, 3, 3, 38, 28, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff2b4e';
    ctx.fillRect(8, 9, 24, 5);
    ctx.fillStyle = '#333';
    ctx.fillRect(8, 18, 16, 4);
  });

  createCanvasTex(scene, 'particle_keycap', 20, 20, (ctx) => {
    ctx.fillStyle = '#eef2f9';
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 2.5;
    drawRoundedRect(ctx, 2, 2, 16, 16, 3);
    ctx.fill();
    ctx.stroke();
  });

  // Extinguisher icy foam puff particle
  createCanvasTex(scene, 'fx_foam', 54, 40, (ctx) => {
    ctx.fillStyle = 'rgba(232, 248, 255, 0.92)';
    ctx.strokeStyle = '#6ec8ff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(16, 22, 12, 0, Math.PI * 2);
    ctx.arc(30, 16, 14, 0, Math.PI * 2);
    ctx.arc(40, 24, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // 终稿.psd comic explosion projectile for 毒舌阿美
  createCanvasTex(scene, 'proj_psd', 66, 54, (ctx) => {
    ctx.fillStyle = '#2d1c48';
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 3.5;
    drawRoundedRect(ctx, 4, 4, 58, 46, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#c850ff';
    ctx.fillRect(8, 8, 50, 14);
    ctx.fillStyle = '#fff';
    ctx.font = '900 13px sans-serif';
    ctx.fillText('PSD', 18, 20);
    ctx.fillStyle = '#ffdf3b';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('终稿18', 13, 39);
  });

  // Explosive Overloaded Office Printer (destructible hazard)
  createCanvasTex(scene, 'prop_printer', 110, 96, (ctx) => {
    ctx.fillStyle = '#4e556b';
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, 14, 34, 82, 54, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#d7deed';
    drawRoundedRect(ctx, 10, 16, 90, 26, 7);
    ctx.fill();
    ctx.stroke();

    // Glowing red warning lamp & jammed paper
    ctx.fillStyle = '#fff9e6';
    ctx.fillRect(32, 4, 46, 14);
    ctx.strokeRect(32, 4, 46, 14);
    ctx.fillStyle = '#ff2b4e';
    ctx.beginPath();
    ctx.arc(82, 29, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffdf3b';
    ctx.fillRect(24, 52, 52, 18);
    ctx.strokeRect(24, 52, 52, 18);
  });

  // Black Pot Dodge Mine
  createCanvasTex(scene, 'fx_blackpot', 68, 52, (ctx) => {
    ctx.fillStyle = '#1f1d28';
    ctx.strokeStyle = '#ff5a1f';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(34, 30, 24, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffdf3b';
    ctx.font = '900 14px sans-serif';
    ctx.fillText('锅!', 25, 35);
  });

  // Hero 1 (Xiaowang) Orange Fist Slash Crescent
  createCanvasTex(scene, 'fx_orange_arc', 130, 140, (ctx) => {
    ctx.fillStyle = 'rgba(255, 110, 28, 0.88)';
    ctx.strokeStyle = '#ffea75';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(20, 12);
    ctx.quadraticCurveTo(126, 70, 20, 128);
    ctx.quadraticCurveTo(80, 70, 20, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  // Hero 2 (Laozhang) Cyan Cyber Code Arc Slash
  createCanvasTex(scene, 'fx_code_slash', 150, 150, (ctx) => {
    ctx.fillStyle = 'rgba(36, 210, 255, 0.85)';
    ctx.strokeStyle = '#d4fbff';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(18, 15);
    ctx.quadraticCurveTo(142, 75, 18, 135);
    ctx.quadraticCurveTo(96, 75, 18, 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#111827';
    ctx.font = '900 14px monospace';
    ctx.fillText('0101', 64, 62);
    ctx.fillText('</>', 70, 92);
  });

  // Hero 2 (Laozhang) 404 BSOD Sky-Drop Error Popup!
  createCanvasTex(scene, 'fx_bsod_popup', 176, 122, (ctx) => {
    ctx.fillStyle = '#0057d9';
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 5;
    drawRoundedRect(ctx, 4, 4, 168, 114, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#003a96';
    ctx.fillRect(8, 8, 160, 24);
    ctx.fillStyle = '#fff';
    ctx.font = '900 13px monospace';
    ctx.fillText('SYSTEM CRASH :(', 16, 25);
    ctx.fillStyle = '#7ef9ff';
    ctx.font = '900 26px monospace';
    ctx.fillText('404 ERROR', 18, 66);
    ctx.fillStyle = '#ffe55c';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('已强行删库 下班生效!', 18, 96);
  });

  createCanvasTex(scene, 'fx_impact', 110, 110, (ctx) => {
    ctx.fillStyle = '#ffdf3b';
    ctx.strokeStyle = '#ff4518';
    ctx.lineWidth = 5;
    ctx.beginPath();
    const cx = 55;
    const cy = 55;
    for (let i = 0; i < 16; i++) {
      const r = i % 2 === 0 ? 50 : 21;
      const a = (i * Math.PI) / 8;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });
}
