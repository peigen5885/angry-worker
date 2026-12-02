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

export function preloadGameAssets(scene: Phaser.Scene, characterId = 'xiaowang'): void {
  const startBgKey =
    characterId === 'laozhang'
      ? 'bg_zhang_scrum'
      : characterId === 'xiaoge'
        ? 'bg_xg_gate'
        : characterId === 'amei'
          ? 'bg_am_studio'
          : 'bg_office_wide';
  const startBgUrl =
    characterId === 'laozhang'
      ? './assets/bg/zhang_bg1_scrum.jpg'
      : characterId === 'xiaoge'
        ? './assets/bg/xiaoge_bg1_gate.jpg'
        : characterId === 'amei'
          ? './assets/bg/amei_bg1_studio.jpg'
          : './assets/bg/office_panorama.jpg';
  if (!scene.textures.exists(startBgKey)) {
    scene.load.image(startBgKey, startBgUrl);
  }
  if (!scene.textures.exists('rig_atlas')) {
    scene.load.atlas('rig_atlas', './assets/rig_atlas.png', './assets/rig_atlas.json');
  }

  const baseAssets: Array<[string, string]> = [
    ['pose_xiaowang_punch', './assets/heroes/xiaowang_punch.png'],
    ['fx_giant_fist', './assets/fx/giant_fist.png'],
    ['fx_buddha_palm', './assets/fx/buddha_palm_true.png'],
    ['fx_palm_crater', './assets/fx/palm_crater.png'],
    ['prop_coffee', './assets/props/coffee.png'],
    ['prop_waterjug', './assets/props/waterjug.png'],
    ['prop_chair', './assets/props/chair.png'],
    ['prop_extinguisher', './assets/props/extinguisher.png'],
    ['prop_crate', './assets/props/crate_papers.png'],
    ['prop_bento', './assets/props/bento.png'],
    ['prop_keyboard', './assets/props/keyboard.png'],
    ['prop_delivery_box', './assets/props/delivery_box.png'],
    ['prop_stylus', './assets/props/stylus.png'],
    ['full_boss_ai_core', './assets/enemies/boss_ai_core_idle.png'],
    ['full_boss_station', './assets/enemies/boss_station_idle.png'],
    ['full_boss_algo', './assets/enemies/boss_algo_idle.png'],
    ['full_boss_4a', './assets/enemies/boss_4a_idle.png'],
    ['full_boss_client_king', './assets/enemies/boss_client_king_idle.png'],
    ['full_gate_guard', './assets/enemies/gate_guard_idle.png'],
    ['full_dispatcher', './assets/enemies/dispatcher_idle.png'],
    ['full_revision_clerk', './assets/enemies/revision_clerk_idle.png'],
    ['full_client_exec', './assets/enemies/client_exec_idle.png']
  ];
  for (const [k, u] of baseAssets) {
    if (!scene.textures.exists(k)) scene.load.image(k, u);
  }
}

export function preloadLateAssets(scene: Phaser.Scene): void {
  const lateList: Array<[string, string]> = [
    ['bg_office_wide', './assets/bg/office_panorama.jpg'],
    ['bg_stage2', './assets/bg/stage2_conference.jpg'],
    ['bg_stage3', './assets/bg/stage3_night_neon.jpg'],
    ['bg_stage4', './assets/bg/stage4_rooftop.jpg'],
    ['bg_zhang_scrum', './assets/bg/zhang_bg1_scrum.jpg'],
    ['bg_zhang_server', './assets/bg/zhang_bg2_server.jpg'],
    ['bg_zhang_matrix', './assets/bg/zhang_bg3_matrix.jpg'],
    ['bg_zhang_aicore', './assets/bg/zhang_bg4_aicore.jpg'],
    ['bg_xg_gate', './assets/bg/xiaoge_bg1_gate.jpg'],
    ['bg_xg_station', './assets/bg/xiaoge_bg2_station.jpg'],
    ['bg_xg_highway', './assets/bg/xiaoge_bg3_highway.jpg'],
    ['bg_xg_hub', './assets/bg/xiaoge_bg4_hub.jpg'],
    ['bg_am_studio', './assets/bg/amei_bg1_studio.jpg'],
    ['bg_am_printing', './assets/bg/amei_bg2_printing.jpg'],
    ['bg_am_gallery', './assets/bg/amei_bg3_gallery.jpg'],
    ['bg_am_tower', './assets/bg/amei_bg4_tower.jpg'],
    ['pose_boss_punch', './assets/enemies/boss_punch.png'],
    ['pose_boss_pie', './assets/enemies/boss_pie_idle.png'],
    ['prop_megaphone', './assets/props/megaphone.png'],
    ['prop_delivery_box', './assets/props/delivery_box.png'],
    ['prop_stylus', './assets/props/stylus.png']
  ];
  let queued = false;
  for (const [key, url] of lateList) {
    if (!scene.textures.exists(key)) {
      scene.load.image(key, url);
      queued = true;
    }
  }
  if (queued && !scene.load.isLoading()) {
    scene.load.start();
  }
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

  // Comic Slapstick Gore: Crimson Blood/Ketchup Splatters & Floor Puddles!
  createCanvasTex(scene, 'particle_splat', 26, 26, (ctx) => {
    ctx.fillStyle = '#d9162a';
    ctx.strokeStyle = '#4a060e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(13, 13, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff4757';
    ctx.beginPath();
    ctx.arc(10, 10, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  createCanvasTex(scene, 'fx_floor_splat', 130, 56, (ctx) => {
    ctx.fillStyle = 'rgba(175, 16, 28, 0.72)';
    ctx.beginPath();
    ctx.ellipse(65, 28, 44, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    for (const [dx, dy, rx, ry] of [
      [-45, -6, 14, 6],
      [48, 5, 16, 6],
      [-26, 15, 11, 5],
      [28, -14, 10, 5]
    ]) {
      ctx.beginPath();
      ctx.ellipse(65 + dx, 28 + dy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // Knocked-out Tooth & Broken Glasses Particles
  createCanvasTex(scene, 'particle_tooth', 18, 22, (ctx) => {
    ctx.fillStyle = '#fffdf5';
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, 4, 2, 10, 14, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(6, 14, 2, 5);
    ctx.fillRect(10, 14, 2, 5);
  });

  createCanvasTex(scene, 'particle_glasses', 34, 16, (ctx) => {
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 3;
    ctx.fillStyle = 'rgba(130, 220, 255, 0.55)';
    ctx.fillRect(2, 3, 12, 10);
    ctx.strokeRect(2, 3, 12, 10);
    ctx.fillRect(20, 3, 12, 10);
    ctx.strokeRect(20, 3, 12, 10);
    ctx.beginPath();
    ctx.moveTo(14, 7);
    ctx.lineTo(20, 7);
    ctx.stroke();
  });

  // CEO Golden Golf Club (Home-run weapon!)
  createCanvasTex(scene, 'prop_golf', 96, 36, (ctx) => {
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 3;
    ctx.fillStyle = '#d4d9e6';
    ctx.fillRect(8, 15, 68, 6);
    ctx.strokeRect(8, 15, 68, 6);
    ctx.fillStyle = '#ffd700';
    drawRoundedRect(ctx, 70, 8, 22, 20, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d92b2b';
    ctx.fillRect(6, 13, 18, 10);
    ctx.strokeRect(6, 13, 18, 10);
  });

  // Heavy Gatling Red Stapler!
  createCanvasTex(scene, 'prop_stapler', 86, 48, (ctx) => {
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 3.5;
    ctx.fillStyle = '#2d2d39';
    drawRoundedRect(ctx, 10, 30, 66, 12, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e52538';
    drawRoundedRect(ctx, 8, 10, 68, 18, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffcc33';
    ctx.fillRect(58, 14, 12, 6);
  });

  // Destructible Glowing Work Monitor PC
  createCanvasTex(scene, 'prop_pc', 100, 96, (ctx) => {
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 4;
    ctx.fillStyle = '#2d3242';
    ctx.fillRect(42, 66, 16, 18);
    ctx.strokeRect(42, 66, 16, 18);
    drawRoundedRect(ctx, 24, 80, 52, 10, 4);
    ctx.fill();
    ctx.stroke();
    drawRoundedRect(ctx, 8, 10, 84, 58, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1ea8ff';
    ctx.fillRect(15, 17, 70, 44);
    ctx.fillStyle = '#ffdf3b';
    ctx.font = '900 13px sans-serif';
    ctx.fillText('在吗?', 28, 43);
  });

  // Spinning Heavy Paper Shredder Hazard (slam dizzy enemies in!)
  createCanvasTex(scene, 'prop_shredder', 106, 114, (ctx) => {
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 4;
    ctx.fillStyle = '#33394a';
    drawRoundedRect(ctx, 14, 24, 78, 82, 8);
    ctx.fill();
    ctx.stroke();
    // Danger hazard stripes on top slot
    ctx.fillStyle = '#ff4b2b';
    drawRoundedRect(ctx, 10, 12, 86, 22, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#141418';
    ctx.fillRect(22, 18, 62, 10);
    ctx.fillStyle = '#ffcc33';
    ctx.font = '900 12px sans-serif';
    ctx.fillText('碎纸处刑!', 22, 66);
    ctx.fillStyle = '#d9162a';
    ctx.beginPath();
    ctx.arc(53, 86, 8, 0, Math.PI * 2);
    ctx.fill();
  });

  // Microwave Hazard (shove stunned enemies in for Ding! Popcorn stun)
  createCanvasTex(scene, 'prop_microwave', 106, 84, (ctx) => {
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 4;
    ctx.fillStyle = '#e2e8f0';
    drawRoundedRect(ctx, 8, 12, 90, 62, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(16, 22, 50, 40);
    ctx.strokeRect(16, 22, 50, 40);
    ctx.fillStyle = '#fb923c';
    ctx.fillRect(72, 24, 18, 16);
    ctx.fillStyle = '#ffcc33';
    ctx.font = '900 12px sans-serif';
    ctx.fillText('叮!', 31, 46);
  });

  // Demand/Administrative Front Shield for shield_guard enemies
  createCanvasTex(scene, 'prop_shield', 54, 106, (ctx) => {
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 4;
    ctx.fillStyle = '#f8fafc';
    drawRoundedRect(ctx, 6, 8, 42, 90, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(10, 14, 34, 18);
    ctx.fillStyle = '#111';
    ctx.font = '900 12px sans-serif';
    ctx.fillText('免责', 14, 48);
    ctx.fillText('挡牌', 14, 66);
    ctx.fillText('勿打', 14, 84);
  });

  // Boss Balding Wig Disguise!
  createCanvasTex(scene, 'prop_wig', 72, 42, (ctx) => {
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 3.5;
    ctx.fillStyle = '#ffd6a5';
    ctx.beginPath();
    ctx.ellipse(36, 24, 24, 14, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#27272a';
    ctx.fillRect(10, 20, 12, 16);
    ctx.strokeRect(10, 20, 12, 16);
    ctx.fillRect(50, 20, 12, 16);
    ctx.strokeRect(50, 20, 12, 16);
    ctx.fillStyle = '#ffcc33';
    ctx.font = '900 10px sans-serif';
    ctx.fillText('总', 30, 22);
  });

  // Cleaning Auntie Wet Slippery Floor Puddle
  createCanvasTex(scene, 'fx_wet_floor', 140, 62, (ctx) => {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.5)';
    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(70, 31, 60, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 12px sans-serif';
    ctx.fillText('⚠️ 地滑', 44, 35);
  });

  // Reflectable WeChat Voice/Message Brick!
  createCanvasTex(scene, 'fx_wechat_brick', 120, 56, (ctx) => {
    ctx.fillStyle = '#95ec69';
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, 6, 6, 108, 44, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#111';
    ctx.font = '900 16px sans-serif';
    ctx.fillText('在吗？语音59"', 14, 34);
  });

  // 3 Smashable Ending Finale Props!
  createCanvasTex(scene, 'prop_end_chair', 96, 118, (ctx) => {
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 4;
    ctx.fillStyle = '#ffd700';
    drawRoundedRect(ctx, 22, 14, 52, 62, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#b91c1c';
    drawRoundedRect(ctx, 26, 72, 44, 16, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#475569';
    ctx.fillRect(43, 88, 10, 20);
    ctx.fillRect(24, 104, 48, 8);
  });

  createCanvasTex(scene, 'prop_end_safe', 96, 108, (ctx) => {
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 4;
    ctx.fillStyle = '#475569';
    drawRoundedRect(ctx, 12, 14, 72, 82, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(48, 55, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#111';
    ctx.font = '900 14px sans-serif';
    ctx.fillText('金库', 34, 60);
  });

  createCanvasTex(scene, 'prop_end_breaker', 84, 114, (ctx) => {
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 4;
    ctx.fillStyle = '#e11d48';
    drawRoundedRect(ctx, 14, 14, 56, 86, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(26, 30, 32, 44);
    ctx.strokeRect(26, 30, 32, 44);
    ctx.fillStyle = '#111';
    ctx.font = '900 18px sans-serif';
    ctx.fillText('⚡闸', 28, 60);
  });

  // ===== V8 EQUIPABLE SHOP WEAPONS =====
  // 1. ⚡ High-Voltage Stun Baton
  createCanvasTex(scene, 'wpn_baton', 88, 30, (ctx) => {
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 3;
    ctx.fillStyle = '#1e293b';
    drawRoundedRect(ctx, 6, 9, 54, 12, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    drawRoundedRect(ctx, 56, 6, 26, 18, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(70, 9, 10, 4);
    ctx.fillRect(70, 17, 10, 4);
  });

  // 2. ⚔️ Obsidian Iaijutsu Katana
  createCanvasTex(scene, 'wpn_katana', 124, 34, (ctx) => {
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 3;
    ctx.fillStyle = '#a855f7';
    drawRoundedRect(ctx, 6, 13, 28, 8, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(32, 7, 6, 20);
    ctx.strokeRect(32, 7, 6, 20);
    ctx.fillStyle = '#f1f5f9';
    ctx.beginPath();
    ctx.moveTo(38, 12);
    ctx.quadraticCurveTo(88, 10, 120, 15);
    ctx.quadraticCurveTo(88, 22, 38, 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  // 3. 🔫 Plasma Laser Cannon
  createCanvasTex(scene, 'wpn_laser', 96, 44, (ctx) => {
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 3.5;
    ctx.fillStyle = '#334155';
    drawRoundedRect(ctx, 10, 22, 16, 18, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e11d48';
    drawRoundedRect(ctx, 8, 8, 72, 20, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#7ef9ff';
    ctx.fillRect(24, 13, 30, 8);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(76, 11, 14, 14);
    ctx.strokeRect(76, 11, 14, 14);
  });

  // 4. 🧹 Cleaning Auntie Wet Industrial Mop
  createCanvasTex(scene, 'wpn_mop', 112, 42, (ctx) => {
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 3;
    ctx.fillStyle = '#d97706';
    ctx.fillRect(6, 18, 74, 7);
    ctx.strokeRect(6, 18, 74, 7);
    ctx.fillStyle = '#bae6fd';
    drawRoundedRect(ctx, 74, 6, 32, 30, 8);
    ctx.fill();
    ctx.stroke();
  });

  // 5. 🍳 Night-Market Flaming Iron Wok
  createCanvasTex(scene, 'wpn_wok', 94, 54, (ctx) => {
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 3.5;
    ctx.fillStyle = '#92400e';
    ctx.fillRect(6, 23, 36, 9);
    ctx.strokeRect(6, 23, 36, 9);
    ctx.fillStyle = '#1f2937';
    ctx.beginPath();
    ctx.ellipse(64, 27, 24, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // 6. 📦 Express Packing Tape Gun
  createCanvasTex(scene, 'wpn_tapegun', 84, 48, (ctx) => {
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 3.5;
    ctx.fillStyle = '#f59e0b';
    drawRoundedRect(ctx, 10, 14, 62, 18, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(36, 16, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(14, 28, 12, 16);
  });

  // Weapon Projectiles & VFX + Gold Coin + [R] Giant Stool & Red Stamp
  createCanvasTex(scene, 'proj_laser', 96, 18, (ctx) => {
    ctx.fillStyle = 'rgba(244, 63, 94, 0.92)';
    drawRoundedRect(ctx, 2, 3, 92, 12, 6);
    ctx.fill();
    ctx.fillStyle = '#fff';
    drawRoundedRect(ctx, 6, 6, 84, 6, 3);
    ctx.fill();
  });

  createCanvasTex(scene, 'proj_tape', 48, 22, (ctx) => {
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, 3, 3, 42, 16, 5);
    ctx.fill();
    ctx.stroke();
  });

  createCanvasTex(scene, 'proj_fireball', 44, 34, (ctx) => {
    ctx.fillStyle = '#f97316';
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(24, 17, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(26, 17, 7, 0, Math.PI * 2);
    ctx.fill();
  });

  createCanvasTex(scene, 'fx_slash_katana', 180, 150, (ctx) => {
    ctx.fillStyle = 'rgba(232, 121, 249, 0.85)';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(20, 12);
    ctx.quadraticCurveTo(168, 75, 20, 138);
    ctx.quadraticCurveTo(106, 75, 20, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  createCanvasTex(scene, 'prop_gold_coin', 36, 36, (ctx) => {
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 3;
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(18, 18, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fffbeb';
    ctx.font = '900 13px sans-serif';
    ctx.fillText('¥', 13, 23);
  });

  createCanvasTex(scene, 'fx_wang_stamp', 340, 150, (ctx) => {
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 8;
    ctx.fillStyle = '#dc2626';
    drawRoundedRect(ctx, 10, 12, 320, 126, 18);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, 22, 24, 296, 102, 12);
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 42px sans-serif';
    ctx.fillText('N+1 全额赔付', 32, 92);
  });

  // Hero 3 (极速小哥) Comic Electric Scooter Phantom for Space Ultimate!
  createCanvasTex(scene, 'fx_scooter', 170, 118, (ctx) => {
    // Speed glow behind wheel
    ctx.fillStyle = 'rgba(255, 204, 51, 0.35)';
    ctx.fillRect(4, 72, 46, 16);
    // Wheels
    for (const wx of [44, 134]) {
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(wx, 92, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(wx, 92, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    // Scooter body + rear delivery box
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 5;
    drawRoundedRect(ctx, 20, 32, 42, 34, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f97316';
    drawRoundedRect(ctx, 36, 62, 108, 24, 8);
    ctx.fill();
    ctx.stroke();
    // Front stem & bright headlight
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(118, 68);
    ctx.lineTo(132, 26);
    ctx.lineTo(146, 28);
    ctx.lineTo(134, 72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(146, 36, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // Hero 4 (毒舌阿美) CMYK Neon Vector Slash Arc!
  createCanvasTex(scene, 'fx_cmyk_slash', 170, 150, (ctx) => {
    ctx.fillStyle = 'rgba(236, 72, 153, 0.85)';
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(16, 14);
    ctx.quadraticCurveTo(154, 75, 16, 136);
    ctx.quadraticCurveTo(96, 75, 16, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.fillRect(62, 68, 42, 6);
  });
}
