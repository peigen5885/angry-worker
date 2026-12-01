import Phaser from 'phaser';
import './style.css';
import { sfx } from './audio/sfx';
import { CHARACTERS, getCharacterById } from './data/characters';
import { HudSnapshot, OfficeScene, SceneCallbacks } from './game/OfficeScene';
import { InputManager } from './input/InputManager';
import { DialogLine, GameMode, RunSummary, UpgradeDef } from './types';

const inputMgr = new InputManager();

let selectedMode: GameMode = 'story';
let selectedCharId = 'xiaowang';

const isTouchDevice = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
let showVirtualPad = isTouchDevice;

// DOM Elements
const stageRotator = document.getElementById('stage-rotator')!;
const stageFrame = document.getElementById('stage-frame')!;
const menuOverlay = document.getElementById('menu-overlay')!;
const heroPreviewImg = document.getElementById('hero-preview-img') as HTMLImageElement;
const heroPreviewName = document.getElementById('hero-preview-name')!;
const heroPreviewTag = document.getElementById('hero-preview-tag')!;
const heroPreviewDesc = document.getElementById('hero-preview-desc')!;
const heroPreviewUlt = document.getElementById('hero-preview-ult')!;
const characterGrid = document.getElementById('character-grid')!;
const bestRecordText = document.getElementById('best-record-text')!;
const btnStartGame = document.getElementById('btn-start-game')!;

const dialogOverlay = document.getElementById('dialog-overlay')!;
const dialogAvatar = document.getElementById('dialog-avatar') as HTMLImageElement;
const dialogSpeaker = document.getElementById('dialog-speaker')!;
const dialogText = document.getElementById('dialog-text')!;
const btnDialogSkip = document.getElementById('btn-dialog-skip')!;

const hudOverlay = document.getElementById('hud-overlay')!;
const hudAvatarImg = document.getElementById('hud-avatar-img') as HTMLImageElement;
const hudCharName = document.getElementById('hud-char-name')!;
const hudBuffPill = document.getElementById('hud-buff-pill')!;
const hudHpFill = document.getElementById('hud-hp-fill')!;
const hudHpText = document.getElementById('hud-hp-text')!;
const hudRageFill = document.getElementById('hud-rage-fill')!;
const hudRageText = document.getElementById('hud-rage-text')!;
const hudWaveBanner = document.getElementById('hud-wave-banner')!;
const bossBarWrap = document.getElementById('boss-bar-wrap')!;
const bossName = document.getElementById('boss-name')!;
const bossHpFill = document.getElementById('boss-hp-fill')!;
const hudStyleRank = document.getElementById('hud-style-rank')!;
const hudScore = document.getElementById('hud-score')!;
const hudCombo = document.getElementById('hud-combo')!;
const btnTogglePad = document.getElementById('btn-toggle-pad')!;
const btnSound = document.getElementById('btn-sound')!;
const btnHome = document.getElementById('btn-home')!;
const toastBanner = document.getElementById('toast-banner')!;
const touchControls = document.getElementById('touch-controls')!;
const pcKeysBar = document.getElementById('pc-keys-bar')!;
const btnHalfRage = document.getElementById('btn-half-rage')!;
const btnRage = document.getElementById('btn-rage')!;
const btnHeavyLabel = document.getElementById('btn-heavy-label')!;
const btnLightLabel = document.getElementById('btn-light-label')!;

const upgradeOverlay = document.getElementById('upgrade-overlay')!;
const upgradeCards = document.getElementById('upgrade-cards')!;

const resultOverlay = document.getElementById('result-overlay')!;
const resultTag = document.getElementById('result-tag')!;
const resultTitle = document.getElementById('result-title')!;
const resultSubtitle = document.getElementById('result-subtitle')!;
const resultStats = document.getElementById('result-stats')!;
const resultUpgrades = document.getElementById('result-upgrades')!;
const btnCopySummary = document.getElementById('btn-copy-summary')!;
const btnPlayAgain = document.getElementById('btn-play-again')!;
const btnBackMenu = document.getElementById('btn-back-menu')!;

let toastTimer: number | null = null;
let lastSummary: RunSummary | null = null;

function syncPadVisibility(): void {
  touchControls.classList.toggle('hidden', !showVirtualPad);
  pcKeysBar.classList.toggle('hidden', showVirtualPad || isTouchDevice);
  btnTogglePad.style.opacity = showVirtualPad ? '1' : '0.6';
}

function loadBestRecord(): { score: number; wave: number } {
  try {
    const raw = localStorage.getItem('aw_best_record');
    if (raw) return JSON.parse(raw) as { score: number; wave: number };
  } catch {
    // ignore
  }
  return { score: 0, wave: 0 };
}

function saveBestRecord(score: number, wave: number): void {
  const prev = loadBestRecord();
  const next = {
    score: Math.max(prev.score, score),
    wave: Math.max(prev.wave, wave)
  };
  try {
    localStorage.setItem('aw_best_record', JSON.stringify(next));
  } catch {
    // ignore
  }
  renderBestRecord();
}

function renderBestRecord(): void {
  const best = loadBestRecord();
  bestRecordText.textContent = best.score > 0 ? `最高：${best.score}分 · 第${best.wave}波` : '选好职业，准备暴走';
}

const PORTRAIT_MAP: Record<string, string> = {
  xiaowang: './assets/heroes/xiaowang_idle.png',
  laozhang: './assets/heroes/laozhang_idle.png',
  xiaoge: './assets/heroes/xiaoge_idle.png',
  amei: './assets/heroes/amei_idle.png'
};

const HEAD_MAP: Record<string, string> = {
  xiaowang: './assets/rig/head_xiaowang.png',
  laozhang: './assets/rig/head_laozhang.png',
  xiaoge: './assets/rig/head_xiaoge.png',
  amei: './assets/rig/head_amei.png'
};

function updateHeroPreview(): void {
  const ch = getCharacterById(selectedCharId);
  heroPreviewImg.src = PORTRAIT_MAP[ch.id] ?? './assets/heroes/xiaowang_idle.png';
  heroPreviewName.textContent = ch.name;
  heroPreviewTag.textContent = ch.title.split(' · ')[1] ?? ch.title;
  heroPreviewDesc.textContent = ch.description;
  heroPreviewUlt.textContent = ch.ultimateName;
}

function renderCharacters(): void {
  characterGrid.innerHTML = '';
  for (const ch of CHARACTERS) {
    const headSrc = HEAD_MAP[ch.id];
    const thumbHtml = headSrc ? `<img src="${headSrc}" alt="" />` : ch.emoji;

    const card = document.createElement('div');
    card.className = `char-card ${ch.id === selectedCharId ? 'selected' : ''} ${ch.unlocked ? '' : 'locked'}`;
    card.innerHTML = `
      <div class="char-avatar-thumb" style="background:${ch.badgeColor}">${thumbHtml}</div>
      <div class="char-meta">
        <div class="char-name">${ch.name}</div>
        <div class="char-role">${ch.unlocked ? ch.title : '敬请期待'}</div>
      </div>
    `;
    card.addEventListener('click', () => {
      if (!ch.unlocked) {
        showToast('该打工人即将解锁！');
        return;
      }
      selectedCharId = ch.id;
      renderCharacters();
      updateHeroPreview();
    });
    characterGrid.appendChild(card);
  }
}

document.querySelectorAll('.mode-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.mode-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    selectedMode = (btn as HTMLElement).dataset.mode as GameMode;
  });
});

function showToast(msg: string): void {
  if (!msg) {
    toastBanner.classList.add('hidden');
    return;
  }
  toastBanner.textContent = msg;
  toastBanner.classList.remove('hidden');
  if (toastTimer !== null) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastBanner.classList.add('hidden');
  }, 3200);
}

const callbacks: SceneCallbacks = {
  onHudUpdate: (hud: HudSnapshot) => {
    const hpPct = Math.max(0, Math.min(100, (hud.hp / hud.maxHp) * 100));
    hudHpFill.style.width = `${hpPct}%`;
    hudHpText.textContent = `${hud.hp} / ${hud.maxHp}`;

    hudRageFill.style.width = `${hud.rage}%`;
    if (hud.rageActive) {
      hudRageFill.classList.add('full');
      hudRageText.textContent = '暴走中!!';
      btnRage.classList.add('hidden');
      btnHalfRage.classList.add('hidden');
    } else if (hud.rage >= 100) {
      hudRageFill.classList.add('full');
      hudRageText.textContent = '血压爆表 100%!';
      btnRage.classList.remove('hidden');
      btnHalfRage.classList.add('hidden');
    } else if (hud.rage >= 50) {
      hudRageFill.classList.remove('full');
      hudRageText.textContent = `血压 ${hud.rage}% (可按E小爆!)`;
      btnRage.classList.add('hidden');
      btnHalfRage.classList.remove('hidden');
    } else {
      hudRageFill.classList.remove('full');
      hudRageText.textContent = `血压 ${hud.rage}%`;
      btnRage.classList.add('hidden');
      btnHalfRage.classList.add('hidden');
    }

    if (hud.coffeeTimer > 0) {
      hudBuffPill.textContent = `冰美式 ${hud.coffeeTimer.toFixed(1)}s`;
      hudBuffPill.classList.remove('hidden');
    } else {
      hudBuffPill.classList.add('hidden');
    }

    hudWaveBanner.textContent = hud.waveLabel;
    hudScore.textContent = `${hud.score}`;

    if (hud.combo >= 2) {
      hudCombo.textContent = `COMBO x${hud.combo}!`;
      hudCombo.classList.remove('hidden');
      hudStyleRank.textContent = hud.styleRank;
      hudStyleRank.classList.remove('hidden');
      hudStyleRank.classList.toggle('sss', hud.styleRank.startsWith('SS'));
    } else {
      hudCombo.classList.add('hidden');
      hudStyleRank.classList.add('hidden');
    }

    if (hud.bossName) {
      bossBarWrap.classList.remove('hidden');
      bossName.textContent = hud.bossName;
      bossHpFill.style.width = `${Math.max(0, (hud.bossHp / hud.bossMaxHp) * 100)}%`;
    } else {
      bossBarWrap.classList.add('hidden');
    }

    btnHeavyLabel.textContent = hud.heavyLabel;
    btnLightLabel.textContent = hud.lightLabel;
  },

  onToast: (msg: string) => {
    showToast(msg);
  },

  onRequestDialog: (lines: DialogLine[], onDone: () => void) => {
    inputMgr.resetJoystick();
    let idx = 0;
    const SPEAKER_AVATARS: Record<DialogLine['speaker'], string> = {
      player: HEAD_MAP[selectedCharId] ?? './assets/rig/head_xiaowang.png',
      leader: './assets/rig/head_manager.png',
      hr: './assets/rig/head_boss.png',
      ceo: './assets/rig/head_boss_pie.png'
    };

    const renderLine = () => {
      const line = lines[idx];
      dialogAvatar.src = SPEAKER_AVATARS[line.speaker];
      dialogSpeaker.textContent = line.speaker === 'player' ? getCharacterById(selectedCharId).name : line.name;
      dialogText.textContent = line.text;
      sfx.playDialogBlip(line.speaker === 'player' ? 520 : 340);
    };

    const finishDialog = () => {
      dialogOverlay.classList.add('hidden');
      window.removeEventListener('keydown', onKey);
      dialogOverlay.removeEventListener('click', onAdvance);
      btnDialogSkip.removeEventListener('click', onSkip);
      onDone();
    };

    const onAdvance = () => {
      idx++;
      if (idx >= lines.length) {
        finishDialog();
      } else {
        renderLine();
      }
    };

    const onSkip = (e: Event) => {
      e.stopPropagation();
      finishDialog();
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyJ' || e.code === 'KeyK' || e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        onAdvance();
      } else if (e.code === 'Escape') {
        finishDialog();
      }
    };

    renderLine();
    dialogOverlay.classList.remove('hidden');
    dialogOverlay.addEventListener('click', onAdvance);
    btnDialogSkip.addEventListener('click', onSkip);
    window.addEventListener('keydown', onKey);
  },

  onRequestUpgrade: (choices: UpgradeDef[], onPick: (id: string) => void) => {
    inputMgr.resetJoystick();
    upgradeCards.innerHTML = '';
    for (const c of choices) {
      const card = document.createElement('button');
      card.className = 'upgrade-card';
      card.innerHTML = `
        <div class="upgrade-card-icon">${c.icon}</div>
        <div class="upgrade-card-title">${c.title}</div>
        <div class="upgrade-card-desc">${c.desc}</div>
      `;
      card.addEventListener('click', () => {
        upgradeOverlay.classList.add('hidden');
        onPick(c.id);
      });
      upgradeCards.appendChild(card);
    }
    upgradeOverlay.classList.remove('hidden');
  },

  onRunEnd: (summary: RunSummary) => {
    sfx.stopBgm();
    inputMgr.resetJoystick();
    lastSummary = summary;
    saveBestRecord(summary.score, summary.waveReached);
    resultTag.textContent = summary.victory ? '喜提 N+1 + 全勤奖荣归故里!' : '加班过度 · 被第18版方案埋了';
    resultTitle.textContent = summary.victory ? '准点下班大胜利！' : '今天暂时没顶住...';
    resultSubtitle.textContent = `${summary.characterName} · ${
      summary.mode === 'story' ? '职场剧情闯关' : '18:00 准点突围(无尽)'
    }`;

    resultStats.innerHTML = `
      <div class="stat-tile"><div class="stat-label">最终得分</div><div class="stat-val">${summary.score}</div></div>
      <div class="stat-tile"><div class="stat-label">最高连击</div><div class="stat-val">x${summary.maxCombo}</div></div>
      <div class="stat-tile"><div class="stat-label">击倒同事数</div><div class="stat-val">${summary.kills}</div></div>
      <div class="stat-tile"><div class="stat-label">到达波次</div><div class="stat-val">第 ${summary.waveReached} 波</div></div>
    `;

    resultUpgrades.innerHTML = summary.upgrades.length
      ? summary.upgrades.map((u) => `<span class="mini-chip">${u}</span>`).join('')
      : '<span class="mini-chip">纯手打未选强化</span>';

    resultOverlay.classList.remove('hidden');
  }
};

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game-container',
  width: 1280,
  height: 720,
  backgroundColor: '#14121c',
  scale: {
    mode: Phaser.Scale.NONE
  },
  scene: []
});

game.registry.set('inputMgr', inputMgr);
game.registry.set('callbacks', callbacks);
game.scene.add('OfficeScene', OfficeScene, false);

function syncViewportLayout(): void {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const isPortrait = vh > vw;
  const shouldRotate = (isTouchDevice || vw < 760) && isPortrait;

  let stageW = vw;
  let stageH = vh;

  if (shouldRotate) {
    stageW = vh;
    stageH = vw;
    stageRotator.style.width = `${stageW}px`;
    stageRotator.style.height = `${stageH}px`;
    stageRotator.style.left = `${vw}px`;
    stageRotator.style.top = '0px';
    stageRotator.style.transformOrigin = '0 0';
    stageRotator.style.transform = 'rotate(90deg)';
    inputMgr.setRotated90(true);
  } else {
    stageRotator.style.width = `${stageW}px`;
    stageRotator.style.height = `${stageH}px`;
    stageRotator.style.left = '0px';
    stageRotator.style.top = '0px';
    stageRotator.style.transformOrigin = '0 0';
    stageRotator.style.transform = 'none';
    inputMgr.setRotated90(false);
  }

  stageRotator.classList.toggle('compact-landscape', stageH < 480);

  // Lock stageFrame (containing both canvas AND HUD/menus!) to crisp 16:9 inside stageRotator
  const fitW = Math.min(stageW, stageH * (16 / 9));
  const fitH = fitW * (9 / 16);
  stageFrame.style.width = `${Math.round(fitW)}px`;
  stageFrame.style.height = `${Math.round(fitH)}px`;
}

window.addEventListener('resize', syncViewportLayout);
window.addEventListener('orientationchange', () => {
  window.setTimeout(syncViewportLayout, 80);
});
game.events.once('ready', syncViewportLayout);
window.setTimeout(syncViewportLayout, 50);
syncViewportLayout();

function launchBattle(): void {
  const p = getCharacterById(selectedCharId);
  hudAvatarImg.src = HEAD_MAP[p.id] ?? './assets/rig/head_xiaowang.png';
  hudAvatarImg.style.background = p.badgeColor;
  hudCharName.textContent = p.name;

  menuOverlay.classList.add('hidden');
  dialogOverlay.classList.add('hidden');
  resultOverlay.classList.add('hidden');
  upgradeOverlay.classList.add('hidden');
  hudOverlay.classList.remove('hidden');

  sfx.startBgm(false);
  syncPadVisibility();
  game.scene.start('OfficeScene', { mode: selectedMode, characterId: selectedCharId });
  syncViewportLayout();
}

btnStartGame.addEventListener('click', () => {
  sfx.unlock();
  if (isTouchDevice && document.documentElement.requestFullscreen && !document.fullscreenElement) {
    document.documentElement
      .requestFullscreen()
      .then(() => {
        const ori = screen.orientation as unknown as { lock?: (mode: string) => Promise<void> };
        ori?.lock?.('landscape').catch(() => {});
      })
      .catch(() => {});
  }
  launchBattle();
});

btnTogglePad.addEventListener('click', () => {
  showVirtualPad = !showVirtualPad;
  syncPadVisibility();
});

btnSound.textContent = sfx.muted ? '🔇' : '🔊';
btnSound.addEventListener('click', () => {
  const muted = sfx.toggleMute();
  btnSound.textContent = muted ? '🔇' : '🔊';
  if (!muted && !hudOverlay.classList.contains('hidden')) {
    sfx.startBgm(false);
  }
});

btnHome.addEventListener('click', () => {
  sfx.stopBgm();
  inputMgr.resetJoystick();
  game.scene.stop('OfficeScene');
  hudOverlay.classList.add('hidden');
  dialogOverlay.classList.add('hidden');
  upgradeOverlay.classList.add('hidden');
  resultOverlay.classList.add('hidden');
  menuOverlay.classList.remove('hidden');
});

btnPlayAgain.addEventListener('click', launchBattle);
btnBackMenu.addEventListener('click', () => {
  sfx.stopBgm();
  inputMgr.resetJoystick();
  game.scene.stop('OfficeScene');
  resultOverlay.classList.add('hidden');
  hudOverlay.classList.add('hidden');
  dialogOverlay.classList.add('hidden');
  menuOverlay.classList.remove('hidden');
});

btnCopySummary.addEventListener('click', async () => {
  if (!lastSummary) return;
  const text = `【暴走打工人战报】我用「${lastSummary.characterName}」打到第 ${lastSummary.waveReached} 波，狂扁 ${lastSummary.kills} 个拦路同事，最高连击 x${lastSummary.maxCombo}，总分 ${lastSummary.score}！${lastSummary.victory ? '成功准点下班！' : '差点就下班了！'}`;
  try {
    await navigator.clipboard.writeText(text);
    btnCopySummary.textContent = '已复制！去微信粘贴吧';
    window.setTimeout(() => {
      btnCopySummary.textContent = '复制战绩发群里';
    }, 2000);
  } catch {
    showToast(text);
  }
});

menuOverlay.style.background =
  "linear-gradient(120deg, rgba(16, 13, 24, 0.78), rgba(28, 18, 28, 0.65)), url('./assets/bg/office_panorama.jpg') center / cover no-repeat";

renderCharacters();
updateHeroPreview();
renderBestRecord();
syncPadVisibility();
