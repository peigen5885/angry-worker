import Phaser from 'phaser';
import './style.css';
import { sfx } from './audio/sfx';
import { CHARACTERS, getCharacterById } from './data/characters';
import {
  buyMetaUpgrade,
  buyOrUpgradeWeapon,
  getMetaUpgradeCost,
  getWeaponNextCost,
  loadMetaState,
  META_ITEMS,
  TROPHIES
} from './data/meta';
import { WEAPONS } from './data/weapons';
import { HudSnapshot, OfficeScene, SceneCallbacks } from './game/OfficeScene';
import { InputManager } from './input/InputManager';
import { DialogLine, GameMode, RouteChoice, RunSummary, UpgradeDef } from './types';

const inputMgr = new InputManager();

let selectedMode: GameMode = 'story';
let selectedCharId = 'xiaowang';
let shopTab: 'meta' | 'weapons' = 'meta';
let lastWeaponBarKey = '';

const isTouchDevice = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
let showVirtualPad = isTouchDevice;

// DOM Elements
const stageRotator = document.getElementById('stage-rotator')!;
const stageFrame = document.getElementById('stage-frame')!;
const menuOverlay = document.getElementById('menu-overlay')!;
const heroPreviewImg = document.getElementById('hero-preview-img') as HTMLImageElement;
const heroLoadingBadge = document.getElementById('hero-loading-badge')!;
const heroBgWord = document.getElementById('hero-bg-word')!;
const heroBossChain = document.getElementById('hero-boss-chain')!;
const heroWeaponLabel = document.getElementById('hero-weapon-label')!;
const heroWeaponText = document.getElementById('hero-weapon-text')!;
const statPow = document.getElementById('stat-pow')!;
const statSpd = document.getElementById('stat-spd')!;
const statRng = document.getElementById('stat-rng')!;
const heroPreviewName = document.getElementById('hero-preview-name')!;
const heroPreviewTag = document.getElementById('hero-preview-tag')!;
const heroPreviewDesc = document.getElementById('hero-preview-desc')!;
const heroPreviewUlt = document.getElementById('hero-preview-ult')!;
const characterGrid = document.getElementById('character-grid')!;
const bestRecordText = document.getElementById('best-record-text')!;
const btnStartGame = document.getElementById('btn-start-game')!;
const btnOpenShop = document.getElementById('btn-open-shop')!;
const metaCoinPill = document.getElementById('meta-coin-pill')!;

const bootSplash = document.getElementById('boot-splash');
const loadingOverlay = document.getElementById('loading-overlay')!;
const loadingTitle = document.getElementById('loading-title')!;
const loadingBarFill = document.getElementById('loading-bar-fill')!;
const loadingTip = document.getElementById('loading-tip')!;

const shopOverlay = document.getElementById('shop-overlay')!;
const shopCoinVal = document.getElementById('shop-coin-val')!;
const tabShopMeta = document.getElementById('tab-shop-meta')!;
const tabShopWeapons = document.getElementById('tab-shop-weapons')!;
const shopGrid = document.getElementById('shop-grid')!;
const trophyGrid = document.getElementById('trophy-grid')!;
const btnCloseShop = document.getElementById('btn-close-shop')!;

const routeOverlay = document.getElementById('route-overlay')!;
const routeCards = document.getElementById('route-cards')!;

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
const bossArmorTrack = document.getElementById('boss-armor-track')!;
const bossArmorFill = document.getElementById('boss-armor-fill')!;
const hudStyleRank = document.getElementById('hud-style-rank')!;
const hudScore = document.getElementById('hud-score')!;
const hudRunCoins = document.getElementById('hud-run-coins')!;
const hudCombo = document.getElementById('hud-combo')!;
const btnTogglePad = document.getElementById('btn-toggle-pad')!;
const btnSound = document.getElementById('btn-sound')!;
const btnHome = document.getElementById('btn-home')!;
const toastBanner = document.getElementById('toast-banner')!;
const weaponSlotsEl = document.getElementById('weapon-slots')!;
const weaponDrawer = document.getElementById('weapon-drawer')!;
const btnWeaponLib = document.getElementById('btn-weapon-lib')!;
const btnCloseWeaponDrawer = document.getElementById('btn-close-weapon-drawer')!;
const weaponLibCur = document.getElementById('weapon-lib-cur')!;
const laserHeatWrap = document.getElementById('laser-heat-wrap')!;
const laserHeatFill = document.getElementById('laser-heat-fill')!;
const hudSigStatus = document.getElementById('hud-sig-status')!;
const joystickZone = document.getElementById('joystick-zone')!;
const touchActions = document.getElementById('touch-actions')!;
const pcKeysBar = document.getElementById('pc-keys-bar')!;
const btnHalfRage = document.getElementById('btn-half-rage')!;
const btnHalfRageLabel = document.getElementById('btn-half-rage-label')!;
const btnRage = document.getElementById('btn-rage')!;
const btnRageLabel = document.getElementById('btn-rage-label')!;
const btnHeavyLabel = document.getElementById('btn-heavy-label')!;
const btnLightLabel = document.getElementById('btn-light-label')!;

const upgradeOverlay = document.getElementById('upgrade-overlay')!;
const upgradeCards = document.getElementById('upgrade-cards')!;

const resultOverlay = document.getElementById('result-overlay')!;
const resultTag = document.getElementById('result-tag')!;
const resultTitle = document.getElementById('result-title')!;
const resultSubtitle = document.getElementById('result-subtitle')!;
const resultPayout = document.getElementById('result-payout')!;
const resultStats = document.getElementById('result-stats')!;
const resultUpgrades = document.getElementById('result-upgrades')!;
const btnCopySummary = document.getElementById('btn-copy-summary')!;
const btnResultShop = document.getElementById('btn-result-shop')!;
const btnPlayAgain = document.getElementById('btn-play-again')!;
const btnBackMenu = document.getElementById('btn-back-menu')!;

let toastTimer: number | null = null;
let lastSummary: RunSummary | null = null;

function syncPadVisibility(): void {
  joystickZone.classList.toggle('hidden', !showVirtualPad);
  touchActions.classList.toggle('hidden', !showVirtualPad);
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

const portraitCache = new Map<string, HTMLImageElement>();
function precachePortraits(): void {
  const urls = [...Object.values(PORTRAIT_MAP), ...Object.values(HEAD_MAP), './assets/bg/office_panorama.jpg'];
  for (const url of urls) {
    const img = new Image();
    img.src = url;
    portraitCache.set(url, img);
  }
}

function renderMetaWallet(): void {
  const meta = loadMetaState();
  metaCoinPill.textContent = `${meta.coins}`;
  shopCoinVal.textContent = `${meta.coins}`;
  const hellBtn = document.querySelector('.mode-btn[data-mode="hell996"]') as HTMLButtonElement | null;
  if (hellBtn) {
    hellBtn.classList.toggle('locked-mode', !meta.hellUnlocked);
    hellBtn.textContent = meta.hellUnlocked ? '🔥 996 魔鬼加班' : '🔒 996 魔鬼加班';
  }
}

function renderShop(): void {
  const meta = loadMetaState();
  shopCoinVal.textContent = `${meta.coins}`;
  metaCoinPill.textContent = `${meta.coins}`;

  tabShopMeta.classList.toggle('active', shopTab === 'meta');
  tabShopWeapons.classList.toggle('active', shopTab === 'weapons');

  shopGrid.innerHTML = '';
  if (shopTab === 'weapons') {
    for (const w of WEAPONS) {
      const unlocked = meta.unlockedWeapons.includes(w.id);
      const lvl = meta.weaponLevels[w.id] ?? (unlocked ? 1 : 0);
      const nextCost = getWeaponNextCost(w.id, meta);
      const canAfford = nextCost !== null && meta.coins >= nextCost;

      const card = document.createElement('div');
      card.className = 'shop-item weapon-shop-card';
      card.innerHTML = `
        <div>
          <div class="shop-item-top">
            <span>${w.icon} [${w.slot}] ${w.name}</span>
            <span class="shop-lvl">${unlocked ? `Lv.${lvl}/${w.maxLevel}` : '未解锁'}</span>
          </div>
          <div class="wpn-meta-row">
            <span class="wpn-prof-badge">${w.profession}</span>
            <span class="wpn-prof-badge">${w.archetype}</span>
          </div>
          <div class="shop-item-desc">${w.desc}<br /><span class="wpn-synergy">${w.synergyHint}</span></div>
        </div>
        <div class="shop-card-actions">
          <button class="shop-preview-btn" type="button">🔊 试音</button>
          <button class="shop-buy-btn" type="button" ${canAfford ? '' : 'disabled'}>
            ${nextCost === null ? '已满级 MAX' : unlocked ? `💰 ${nextCost} 强化` : `💰 ${nextCost} 解锁`}
          </button>
        </div>
      `;
      const previewBtn = card.querySelector('.shop-preview-btn') as HTMLButtonElement;
      previewBtn.addEventListener('click', () => {
        sfx.unlock();
        sfx.playWeaponPreview(w.id);
      });
      const buyBtn = card.querySelector('.shop-buy-btn') as HTMLButtonElement;
      buyBtn.addEventListener('click', () => {
        const res = buyOrUpgradeWeapon(w.id);
        if (res.ok) {
          sfx.playWeaponSwitch();
          renderShop();
          renderMetaWallet();
        }
      });
      shopGrid.appendChild(card);
    }
  } else {
    for (const item of META_ITEMS) {
      const lvl = meta.levels[item.id] ?? 0;
      const isMax = lvl >= item.maxLevel;
      const cost = getMetaUpgradeCost(item, lvl);
      const canAfford = meta.coins >= cost && !isMax;

      const card = document.createElement('div');
      card.className = 'shop-item';
      card.innerHTML = `
        <div>
          <div class="shop-item-top">
            <span>${item.icon} ${item.name}</span>
            <span class="shop-lvl">Lv.${lvl}/${item.maxLevel}</span>
          </div>
          <div class="shop-item-desc">${item.desc}</div>
        </div>
        <button class="shop-buy-btn" ${canAfford ? '' : 'disabled'}>
          ${isMax ? '已满级 MAX' : `💰 ${cost} 升级`}
        </button>
      `;
      const btn = card.querySelector('.shop-buy-btn') as HTMLButtonElement;
      btn.addEventListener('click', () => {
        const res = buyMetaUpgrade(item.id);
        if (res.ok) {
          sfx.playPickup();
          renderShop();
        }
      });
      shopGrid.appendChild(card);
    }
  }

  trophyGrid.innerHTML = '';
  for (const tr of TROPHIES) {
    const unlocked = meta.trophies.includes(tr.id);
    const el = document.createElement('div');
    el.className = `trophy-card ${unlocked ? '' : 'locked'}`;
    el.title = tr.desc;
    el.innerHTML = `
      <div class="trophy-icon">${tr.icon}</div>
      <div class="trophy-name">${unlocked ? tr.name : '未解锁'}</div>
    `;
    trophyGrid.appendChild(el);
  }
}

const HERO_MENU_META: Record<
  string,
  {
    bgWord: string;
    bgUrl: string;
    glow: string;
    bossChain: string;
    weaponTitle: string;
    weaponText: string;
    pow: number;
    spd: number;
    rng: number;
  }
> = {
  xiaowang: {
    bgWord: 'XIAOWANG',
    bgUrl: './assets/bg/office_panorama.jpg',
    glow: 'rgba(255, 75, 43, 0.44)',
    bossChain: '冷面考勤专员 ➔ 画饼董事长',
    weaponTitle: '专属武器 · 铁拳 & 十米折凳',
    weaponText: '4段疾风重拳 + K键抓投同事当保龄球砸飞全场',
    pow: 84,
    spd: 86,
    rng: 64
  },
  laozhang: {
    bgWord: 'LAOZHANG',
    bgUrl: './assets/bg/zhang_bg2_server.jpg',
    glow: 'rgba(36, 210, 255, 0.44)',
    bossChain: '否决总监 ➔ CTO ➔ AI裁员主脑',
    weaponTitle: '专属武器 · 发光机械键盘巨剑',
    weaponText: '宽幅横扫 + 青轴键帽飞剑 + Ctrl+Z 黑洞吸怪',
    pow: 92,
    spd: 68,
    rng: 94
  },
  xiaoge: {
    bgWord: 'XIAOGE',
    bgUrl: './assets/bg/xiaoge_bg1_gate.jpg',
    glow: 'rgba(255, 204, 51, 0.44)',
    bossChain: '苛刻站长 ➔ 超时算法中枢',
    weaponTitle: '专属武器 · 恒温防爆箱 & 电驴车队',
    weaponText: '最高移速滑铲突击 + Space电驴冲锋 + R百箱空投',
    pow: 78,
    spd: 98,
    rng: 74
  },
  amei: {
    bgWord: 'AMEI',
    bgUrl: './assets/bg/amei_bg1_studio.jpg',
    glow: 'rgba(200, 80, 255, 0.44)',
    bossChain: '4A设计总监 ➔ 第99版甲方大鳄',
    weaponTitle: '专属武器 · 两米压感笔 & 矢量裁切',
    weaponText: '中距穿透连刺 + K矢量禁锢阵 + R全屏CMYK裁切斩',
    pow: 86,
    spd: 82,
    rng: 88
  }
};

function updateHeroPreview(): void {
  const ch = getCharacterById(selectedCharId);
  const meta = HERO_MENU_META[ch.id] ?? HERO_MENU_META.xiaowang;
  const targetUrl = PORTRAIT_MAP[ch.id] ?? './assets/heroes/xiaowang_idle.png';
  heroPreviewName.textContent = ch.name;
  heroPreviewTag.textContent = ch.title;
  heroPreviewDesc.textContent = ch.description;
  heroPreviewUlt.textContent = ch.ultimateName;
  heroBgWord.textContent = meta.bgWord;
  heroBossChain.textContent = meta.bossChain;
  heroWeaponLabel.textContent = meta.weaponTitle;
  heroWeaponText.textContent = meta.weaponText;
  statPow.style.width = `${meta.pow}%`;
  statSpd.style.width = `${meta.spd}%`;
  statRng.style.width = `${meta.rng}%`;
  menuOverlay.style.setProperty('--hero-color', ch.badgeColor);
  menuOverlay.style.setProperty('--hero-glow', meta.glow);
  menuOverlay.style.backgroundImage = `url('${meta.bgUrl}')`;

  const cached = portraitCache.get(targetUrl);
  if (cached && cached.complete && cached.naturalWidth > 0) {
    heroLoadingBadge.classList.add('hidden');
    heroPreviewImg.classList.remove('swapping');
    heroPreviewImg.src = targetUrl;
    return;
  }

  heroLoadingBadge.classList.remove('hidden');
  heroPreviewImg.classList.add('swapping');
  const loader = new Image();
  loader.onload = () => {
    portraitCache.set(targetUrl, loader);
    if (selectedCharId === ch.id) {
      heroPreviewImg.src = targetUrl;
      heroPreviewImg.classList.remove('swapping');
      heroLoadingBadge.classList.add('hidden');
    }
  };
  loader.onerror = () => {
    heroPreviewImg.classList.remove('swapping');
    heroLoadingBadge.classList.add('hidden');
  };
  loader.src = targetUrl;
}

function renderCharacters(): void {
  const existing = characterGrid.querySelectorAll('.char-card');
  if (existing.length === CHARACTERS.length) {
    existing.forEach((el, idx) => {
      el.classList.toggle('selected', CHARACTERS[idx].id === selectedCharId);
    });
    return;
  }

  characterGrid.innerHTML = '';
  for (const ch of CHARACTERS) {
    const headSrc = HEAD_MAP[ch.id];
    const thumbHtml = headSrc ? `<img src="${headSrc}" alt="" />` : ch.emoji;

    const card = document.createElement('button');
    card.type = 'button';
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
        bestRecordText.textContent = `🚧 「${ch.name}」正在从零重铸机制，先体验暴走小王 / 格子衫老张！`;
        bestRecordText.style.color = '#ffcc33';
        window.setTimeout(() => {
          bestRecordText.style.color = '';
          renderBestRecord();
        }, 2500);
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
    const mode = (btn as HTMLElement).dataset.mode as GameMode;
    if (mode === 'hell996' && !loadMetaState().hellUnlocked) {
      bestRecordText.textContent = '🔒 先通关一次「写字楼大逃杀」即可解锁「996 魔鬼加班」地狱模式！';
      bestRecordText.style.color = '#ff7b8a';
      window.setTimeout(() => {
        bestRecordText.style.color = '';
        renderBestRecord();
      }, 2600);
      return;
    }
    document.querySelectorAll('.mode-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    selectedMode = mode;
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

const LOADING_TIPS = [
  '小贴士：精英怪与Boss有金色护盾，击碎后靠近按 K 触发贴脸处决！',
  '小贴士：敌人头顶闪出 ⚠️ 预警时按 L 闪避，触发子弹时间反打！',
  '小贴士：J → J → K 可触发超帅派生技「辞职升龙破」；跑动+J 直接飞膝突袭！',
  '小贴士：场景里的红色灭火器可冻结全场，冒烟打印机一拳打爆能炸翻四周！'
];

const WEAPON_SHORT_LABELS: Record<string, string> = {
  native: '本命',
  mop: '拖把',
  tapegun: '胶带',
  baton: '电棒',
  wok: '铁勺',
  katana: '武士',
  laser: '激光'
};

function renderWeaponBar(hud: HudSnapshot): void {
  const activeDef = WEAPONS.find((w) => w.id === hud.equippedWeapon) ?? WEAPONS[0];
  const shortActive = WEAPON_SHORT_LABELS[activeDef.id] ?? activeDef.name;
  weaponLibCur.textContent = `${activeDef.icon} ${shortActive}`;

  const key = `${hud.equippedWeapon}:${hud.unlockedWeapons.join(',')}`;
  if (key === lastWeaponBarKey) return;
  lastWeaponBarKey = key;
  weaponSlotsEl.innerHTML = '';
  for (const w of WEAPONS) {
    const owned = hud.unlockedWeapons.includes(w.id);
    const active = hud.equippedWeapon === w.id;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `weapon-slot-btn ${active ? 'active' : ''} ${owned ? '' : 'locked'}`;
    btn.title = `${w.profession} · ${w.name} (${w.synergyHint})`;
    btn.textContent = `[${w.slot}] ${w.icon} ${w.name}${owned ? '' : ' 🔒'}`;
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      btn.blur();
      if (!owned) return;
      inputMgr.queueWeaponSlot(w.slot);
      weaponDrawer.classList.add('hidden');
    });
    weaponSlotsEl.appendChild(btn);
  }
}

const callbacks: SceneCallbacks = {
  onLoadProgress: (pct: number, fileLabel: string) => {
    loadingOverlay.classList.remove('hidden');
    loadingTitle.textContent = `${fileLabel}（${pct}%）`;
    loadingBarFill.style.width = `${Math.max(8, pct)}%`;
  },

  onLoadComplete: () => {
    loadingBarFill.style.width = '100%';
    loadingOverlay.classList.add('hidden');
  },

  onHudUpdate: (hud: HudSnapshot) => {
    if ((window as unknown as { __qaPauseHud?: boolean }).__qaPauseHud) return;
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
    hudRunCoins.textContent = `💰 +${hud.runCoins}`;
    renderWeaponBar(hud);

    laserHeatWrap.classList.toggle('hidden', hud.equippedWeapon !== 'laser' && hud.laserHeat <= 0);
    laserHeatFill.style.width = `${hud.laserHeat}%`;

    if (hud.timeStopActive) {
      hudSigStatus.textContent = '⏱️ 时停中!! 快打标记!';
      hudSigStatus.classList.add('ready');
    } else if (hud.signatureReady) {
      hudSigStatus.textContent = '🌟 本命[R]就绪!';
      hudSigStatus.classList.add('ready');
    } else {
      hudSigStatus.textContent = `🔒 [R]本命 ${hud.rage}%·${hud.combo}/25`;
      hudSigStatus.classList.remove('ready');
    }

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
      bossName.textContent = hud.bossCanExecute
        ? `${hud.bossName} 【💀护盾碎了！按 K 贴脸处决!】`
        : hud.bossName;
      bossHpFill.style.width = `${Math.max(0, (hud.bossHp / hud.bossMaxHp) * 100)}%`;
      if (hud.bossMaxArmor > 0) {
        bossArmorTrack.classList.remove('hidden');
        bossArmorFill.style.width = `${Math.max(0, (hud.bossArmor / hud.bossMaxArmor) * 100)}%`;
      } else {
        bossArmorTrack.classList.add('hidden');
      }
    } else {
      bossBarWrap.classList.add('hidden');
      bossArmorTrack.classList.add('hidden');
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

  onRequestRoute: (choices: RouteChoice[], onPick: (route: RouteChoice) => void) => {
    inputMgr.resetJoystick();
    routeCards.innerHTML = '';
    for (const r of choices) {
      const card = document.createElement('button');
      card.className = 'route-card';
      card.innerHTML = `
        <span class="route-tag">${r.tag}</span>
        <div class="route-title">${r.title}</div>
        <div class="route-desc">${r.desc}</div>
      `;
      card.addEventListener('click', () => {
        sfx.playPickup();
        routeOverlay.classList.add('hidden');
        onPick(r);
      });
      routeCards.appendChild(card);
    }
    routeOverlay.classList.remove('hidden');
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
    resultTag.textContent = summary.endingTitle
      ? summary.endingTitle
      : summary.victory
        ? '喜提 N+1 + 全勤奖荣归故里!'
        : '加班过度 · 被第18版方案埋了';
    resultTitle.textContent = summary.victory ? '准点下班大胜利！' : '今天暂时没顶住...';
    resultSubtitle.textContent = summary.endingDesc
      ? `${summary.characterName} · ${summary.endingDesc}`
      : `${summary.characterName} · ${
          summary.mode === 'story'
            ? '写字楼大逃杀'
            : summary.mode === 'hell996'
              ? '🔥 996 魔鬼加班'
              : '18:00 准点突围(无尽)'
        }`;
    const trophyHint = summary.newTrophies.length ? ` · 🏆解锁新战利品 x${summary.newTrophies.length}!` : '';
    resultPayout.textContent = `💰 本局 N+1 结算：+${summary.coinsEarned} 赔偿金${trophyHint}`;
    renderMetaWallet();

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
  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }
  const p = getCharacterById(selectedCharId);
  hudAvatarImg.src = HEAD_MAP[p.id] ?? './assets/rig/head_xiaowang.png';
  hudAvatarImg.style.background = p.badgeColor;
  hudCharName.textContent = p.name;

  if (p.id === 'laozhang') {
    btnRageLabel.textContent = '404蓝屏劫';
    btnHalfRageLabel.textContent = 'Ctrl+Alt+Del';
    pcKeysBar.textContent =
      'WASD移动 · J重击/JJK全栈斩 · K黑洞吸怪 · 1-7/Tab切武器 · L闪避 · E震飞 · Space大招 · R本命时停';
  } else if (p.id === 'xiaoge') {
    btnRageLabel.textContent = '无敌风火轮';
    btnHalfRageLabel.textContent = '甩单加速爆';
    pcKeysBar.textContent =
      'WASD移动 · J旋风连击/JJK爆箱 · K回旋保温箱 · 1-7/Tab切武器 · L闪避 · E震飞 · Space电驴车队 · R百箱空投';
  } else if (p.id === 'amei') {
    btnRageLabel.textContent = '终稿.psd轰炸';
    btnHalfRageLabel.textContent = '一键Ctrl+Z';
    pcKeysBar.textContent =
      'WASD移动 · J压感突刺/JJK爆破 · K矢量禁锢阵 · 1-7/Tab切武器 · L闪避 · E震飞 · Space终稿图层 · R矢量裁切斩';
  } else {
    btnRageLabel.textContent = '如来神掌';
    btnHalfRageLabel.textContent = '拍桌震飞';
    pcKeysBar.textContent =
      'WASD移动 · J连拳/JJK升龙破 · K抓投/绝技 · 1-7/Tab切武器 · L闪避 · E震飞 · Space大招 · R本命十米折凳';
  }

  menuOverlay.classList.add('hidden');
  dialogOverlay.classList.add('hidden');
  resultOverlay.classList.add('hidden');
  upgradeOverlay.classList.add('hidden');
  routeOverlay.classList.add('hidden');
  shopOverlay.classList.add('hidden');
  loadingTip.textContent = LOADING_TIPS[Math.floor(Math.random() * LOADING_TIPS.length)];
  loadingBarFill.style.width = '10%';
  loadingOverlay.classList.remove('hidden');
  hudOverlay.classList.remove('hidden');

  sfx.startBgm(false);
  syncPadVisibility();
  game.scene.start('OfficeScene', { mode: selectedMode, characterId: selectedCharId });
  syncViewportLayout();
}

btnOpenShop.addEventListener('click', () => {
  renderShop();
  shopOverlay.classList.remove('hidden');
});

tabShopMeta.addEventListener('click', () => {
  shopTab = 'meta';
  renderShop();
});

tabShopWeapons.addEventListener('click', () => {
  shopTab = 'weapons';
  renderShop();
});

hudSigStatus.addEventListener('click', (ev) => {
  ev.stopPropagation();
  hudSigStatus.blur();
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyR' }));
});

btnWeaponLib.addEventListener('click', (ev) => {
  ev.stopPropagation();
  btnWeaponLib.blur();
  weaponDrawer.classList.toggle('hidden');
});

btnCloseWeaponDrawer.addEventListener('click', (ev) => {
  ev.stopPropagation();
  weaponDrawer.classList.add('hidden');
});

window.addEventListener('pointerdown', (ev) => {
  if (weaponDrawer.classList.contains('hidden')) return;
  const target = ev.target as Node | null;
  if (target && !weaponDrawer.contains(target) && !btnWeaponLib.contains(target)) {
    weaponDrawer.classList.add('hidden');
  }
});

btnCloseShop.addEventListener('click', () => {
  shopOverlay.classList.add('hidden');
  renderMetaWallet();
});

btnResultShop.addEventListener('click', () => {
  resultOverlay.classList.add('hidden');
  hudOverlay.classList.add('hidden');
  menuOverlay.classList.remove('hidden');
  renderShop();
  shopOverlay.classList.remove('hidden');
});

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

menuOverlay.style.backgroundImage = "url('./assets/bg/office_panorama.jpg')";

precachePortraits();
renderMetaWallet();
renderCharacters();
updateHeroPreview();
renderBestRecord();
syncPadVisibility();

if (bootSplash) {
  bootSplash.classList.add('fade-out');
  window.setTimeout(() => bootSplash.remove(), 300);
}
