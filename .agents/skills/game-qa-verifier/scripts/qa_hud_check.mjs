#!/usr/bin/env node
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';

const ROOT_DIR = path.resolve(import.meta.dirname, '../../../..');
const OUT_DIR = process.env.QA_OUT_DIR || '/tmp/angry-worker-qa';
const CHROME_BIN =
  process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const VITE_BIN = path.join(ROOT_DIR, 'node_modules', '.bin', 'vite');

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      srv.close(() => resolve(addr.port));
    });
  });
}

async function waitForHttp(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.listeners = new Map();
  }

  async connect() {
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(`${msg.error.message} (${msg.error.code})`));
        else resolve(msg.result);
      } else if (msg.method) {
        const set = this.listeners.get(msg.method);
        if (set) {
          for (const fn of set) fn(msg.params);
        }
      }
    });
  }

  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, new Set());
    this.listeners.get(method).add(fn);
  }

  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true
    });
    if (res.exceptionDetails) {
      throw new Error(res.exceptionDetails.text || 'Runtime.evaluate exception');
    }
    return res.result?.value;
  }

  async close() {
    this.ws.close();
  }
}

async function waitUntil(fn, timeoutMs = 12000, intervalMs = 150) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const val = await fn();
    if (val) return val;
    await new Promise((r) => setTimeout(r, intervalMs));
  }
  throw new Error('waitUntil timed out');
}

async function capturePng(cdp, filePath) {
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(filePath, Buffer.from(data, 'base64'));
}

async function runViewportCheck(cdpHttpBase, appUrl, cfg) {
  const target = await (
    await fetch(`${cdpHttpBase}/json/new?about:blank`, { method: 'PUT' })
  ).json();
  const cdp = new CDPClient(target.webSocketDebuggerUrl);
  await cdp.connect();

  const consoleErrors = [];
  const failedRequests = [];

  cdp.on('Runtime.exceptionThrown', (p) => {
    consoleErrors.push(p.exceptionDetails?.text || 'Uncaught exception');
  });
  cdp.on('Log.entryAdded', (p) => {
    if (p.entry?.level === 'error') {
      consoleErrors.push(p.entry.text);
    }
  });
  cdp.on('Network.responseReceived', (p) => {
    if (p.response?.status >= 400 && !p.response.url.includes('favicon.ico')) {
      failedRequests.push(`${p.response.status} ${p.response.url}`);
    }
  });

  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Log.enable');
  await cdp.send('Network.enable');

  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: cfg.width,
    height: cfg.height,
    deviceScaleFactor: cfg.dpr,
    mobile: cfg.mobile
  });
  if (cfg.mobile) {
    await cdp.send('Emulation.setTouchEmulationEnabled', {
      enabled: true,
      maxTouchPoints: 5
    });
  }

  await cdp.send('Page.navigate', { url: appUrl });

  await waitUntil(() =>
    cdp.eval(`(() => {
      const btn = document.getElementById('btn-start-game');
      const splash = document.getElementById('boot-splash');
      return !!btn && !splash && btn.offsetParent !== null;
    })()`)
  );
  await new Promise((r) => setTimeout(r, 350));

  // Verify fullscreen character-select menu fits cleanly & all 4 heroes load without broken images
  const menuAudit = await cdp.eval(`(() => {
    const stage = document.getElementById('stage-frame').getBoundingClientRect();
    const goBtn = document.getElementById('btn-start-game').getBoundingClientRect();
    const cards = Array.from(document.querySelectorAll('#character-grid .char-card'));
    const brokenImgs = [];
    for (const c of cards) {
      c.click();
      const preview = document.getElementById('hero-preview-img');
      if (preview && preview.complete && preview.naturalWidth === 0) {
        brokenImgs.push(preview.src);
      }
    }
    const selectIdx = Number.isInteger(Number(${JSON.stringify(cfg.heroIdx ?? 1)})) ? ${cfg.heroIdx ?? 1} : 1;
    if (cards[selectIdx]) cards[selectIdx].click();
    return {
      heroCount: cards.length,
      goFitsStage: goBtn.right <= stage.right + 2 && goBtn.bottom <= stage.bottom + 2 && goBtn.top >= stage.top - 1,
      brokenImgs
    };
  })()`);

  await new Promise((r) => setTimeout(r, 300));
  await capturePng(cdp, path.join(OUT_DIR, `${cfg.name}_01_menu.png`));

  // Start battle
  await cdp.eval(`document.getElementById('btn-start-game').click()`);

  await waitUntil(() =>
    cdp.eval(`(() => {
      const hud = document.getElementById('hud-overlay');
      const load = document.getElementById('loading-overlay');
      return hud && !hud.classList.contains('hidden') && load && load.classList.contains('hidden');
    })()`)
  );

  // Skip intro dialog if present
  await new Promise((r) => setTimeout(r, 300));
  await cdp.eval(`(() => {
    const dlg = document.getElementById('dialog-overlay');
    const skip = document.getElementById('btn-dialog-skip');
    if (dlg && !dlg.classList.contains('hidden') && skip) skip.click();
  })()`);

  // Ensure virtual pad visible on mobile test
  if (cfg.mobile) {
    await cdp.eval(`(() => {
      const pad = document.getElementById('joystick-zone');
      const toggle = document.getElementById('btn-toggle-pad');
      if (pad && pad.classList.contains('hidden') && toggle) toggle.click();
    })()`);
  }

  // Walk right to trigger Wave 1 enemies so combat & overhead labels render
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'd', code: 'KeyD', windowsVirtualKeyCode: 68 });
  await new Promise((r) => setTimeout(r, 1400));
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'd', code: 'KeyD', windowsVirtualKeyCode: 68 });
  await new Promise((r) => setTimeout(r, 250));
  // Skip Wave 1 intro dialog if triggered so live combat & HUD controls are visible
  await cdp.eval(`(() => {
    const dlg = document.getElementById('dialog-overlay');
    const skip = document.getElementById('btn-dialog-skip');
    if (dlg && !dlg.classList.contains('hidden') && skip) skip.click();
  })()`);
  await new Promise((r) => setTimeout(r, 250));
  await capturePng(cdp, path.join(OUT_DIR, `${cfg.name}_02_battle.png`));

  // Run real HUD + occlusion audit BEFORE stress injection
  const liveAudit = await cdp.eval(`(() => {
    const isVisible = (el) => {
      if (!el) return false;
      const st = getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden' || st.opacity === '0') return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };
    const rectOf = (el) => {
      if (!isVisible(el)) return null;
      const r = el.getBoundingClientRect();
      return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
    };
    const overlaps = (a, b, pad = 2) => {
      if (!a || !b) return false;
      return !(a.right <= b.left + pad || a.left >= b.right - pad || a.bottom <= b.top + pad || a.top >= b.bottom - pad);
    };

    const stage = rectOf(document.getElementById('stage-frame'));
    const joyZone = document.getElementById('joystick-zone');
    const joyBase = document.getElementById('joystick-base');
    const weaponBar = document.getElementById('weapon-bar');
    const sigStatus = document.getElementById('hud-sig-status');
    const actionCluster = document.querySelector('.action-cluster');
    const rageRow = document.querySelector('.rage-row');

    const joyRect = rectOf(joyBase || joyZone);
    const wpnRect = rectOf(weaponBar);
    const sigRect = rectOf(sigStatus);
    const actRect = rectOf(actionCluster);
    const rageRect = rectOf(rageRow);

    // Sample elementFromPoint across joystick base
    const joystickOccludedBy = [];
    if (joyRect) {
      const pts = [
        [joyRect.left + joyRect.width * 0.5, joyRect.top + joyRect.height * 0.5],
        [joyRect.left + joyRect.width * 0.25, joyRect.top + joyRect.height * 0.5],
        [joyRect.left + joyRect.width * 0.75, joyRect.top + joyRect.height * 0.5],
        [joyRect.left + joyRect.width * 0.5, joyRect.top + joyRect.height * 0.25],
        [joyRect.left + joyRect.width * 0.5, joyRect.top + joyRect.height * 0.75]
      ];
      for (const [x, y] of pts) {
        const hit = document.elementFromPoint(x, y);
        if (hit && !joyZone.contains(hit)) {
          joystickOccludedBy.push({
            x: Math.round(x),
            y: Math.round(y),
            hitTag: hit.tagName,
            hitId: hit.id || null,
            hitClass: hit.className || null
          });
        }
      }
    }

    return {
      stage,
      joyRect,
      wpnRect,
      sigRect,
      actRect,
      rageRect,
      joystickOccludedBy,
      weaponOverlapsJoystick: overlaps(wpnRect, joyRect),
      sigOverlapsJoystick: overlaps(sigRect, joyRect),
      weaponOverlapsAction: overlaps(wpnRect, actRect),
      weaponAboveAction: wpnRect && actRect ? wpnRect.bottom <= actRect.top + 6 : null
    };
  })()`);

  // Stress-test HUD (max score, SSS rank, Boss bar, sig ready, laser heat)
  const stressAudit = await cdp.eval(`(() => {
    window.__qaPauseHud = true;
    const styleRank = document.getElementById('hud-style-rank');
    const combo = document.getElementById('hud-combo');
    const score = document.getElementById('hud-score');
    const bossWrap = document.getElementById('boss-bar-wrap');
    const bossName = document.getElementById('boss-name');
    const sigStatus = document.getElementById('hud-sig-status');
    const btnSigUlt = null;
    const btnRage = document.getElementById('btn-rage');
    const laserWrap = document.getElementById('laser-heat-wrap');

    score.textContent = '999999';
    combo.textContent = 'COMBO x48!';
    combo.classList.remove('hidden');
    if (styleRank) {
      styleRank.textContent = 'SSS';
      styleRank.classList.remove('hidden');
      styleRank.classList.add('sss');
    }
    bossWrap.classList.remove('hidden');
    bossName.textContent = '终极主脑·AI裁员核心 【💀护盾碎了！按 K 贴脸处决!】';
    sigStatus.textContent = '🌟 本命[R]就绪!';
    sigStatus.classList.add('ready');
    if (btnSigUlt) btnSigUlt.classList.remove('hidden');
    btnRage.classList.remove('hidden');
    laserWrap.classList.remove('hidden');

    // Test weapon library drawer open/close
    const drawer = document.getElementById('weapon-drawer');
    const btnLib = document.getElementById('btn-weapon-lib');
    let drawerOpensCleanly = false;
    let drawerOverlapsJoystick = false;
    if (drawer && btnLib) {
      btnLib.click();
      drawerOpensCleanly = !drawer.classList.contains('hidden');
      const dRect = drawer.getBoundingClientRect();
      const jRect = document.getElementById('joystick-zone')?.getBoundingClientRect();
      if (jRect && jRect.width > 0) {
        drawerOverlapsJoystick = !(
          dRect.right <= jRect.left + 2 ||
          dRect.left >= jRect.right - 2 ||
          dRect.bottom <= jRect.top + 2 ||
          dRect.top >= jRect.bottom - 2
        );
      }
    }

    const checkSingleLine = (el) => {
      if (!el) return { visible: false };
      const st = getComputedStyle(el);
      if (st.display === 'none') return { visible: false };
      const r = el.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(el);
      const rects = Array.from(range.getClientRects()).filter((c) => c.width > 0.5 && c.height > 0.5);
      const distinctLines = new Set(rects.map((c) => Math.round(c.top / 4)));
      return {
        visible: true,
        text: el.textContent.trim(),
        wrapped: distinctLines.size > 1 || r.height > parseFloat(st.fontSize) * 2.2,
        lines: distinctLines.size,
        width: Math.round(r.width),
        height: Math.round(r.height),
        right: Math.round(r.right),
        left: Math.round(r.left),
        bottom: Math.round(r.bottom)
      };
    };

    const stage = document.getElementById('stage-frame').getBoundingClientRect();
    const hudRight = document.querySelector('.hud-right').getBoundingClientRect();
    const hudCenter = document.querySelector('.hud-center').getBoundingClientRect();
    const hudLeft = document.querySelector('.hud-left').getBoundingClientRect();
    const wpnBar = document.getElementById('weapon-bar').getBoundingClientRect();
    const actCluster = document.querySelector('.action-cluster')?.getBoundingClientRect();
    const joyZone = document.getElementById('joystick-zone')?.getBoundingClientRect();

    const overlaps = (a, b) => {
      if (!a || !b || a.width === 0 || b.width === 0) return false;
      return !(a.right <= b.left + 2 || a.left >= b.right - 2 || a.bottom <= b.top + 2 || a.top >= b.bottom - 2);
    };

    const toastBanner = document.getElementById('toast-banner')?.getBoundingClientRect();
    const bossRect = bossWrap.getBoundingClientRect();

    return {
      styleRank: checkSingleLine(styleRank),
      sigStatus: checkSingleLine(sigStatus),
      waveBadge: checkSingleLine(document.getElementById('hud-wave-banner')),
      hudRightOverflowsStage: hudRight.right > stage.right + 1,
      hudCenterOverlapsRight: overlaps(hudCenter, hudRight),
      hudCenterOverlapsLeft: overlaps(hudCenter, hudLeft),
      toastOverlapsBoss: overlaps(toastBanner, bossRect),
      drawerOpensCleanly,
      drawerOverlapsJoystick,
      weaponBarCompactWidth: Math.round(wpnBar.width),
      stressWeaponOverlapsJoystick: overlaps(wpnBar, joyZone),
      stressWeaponOverlapsAction: overlaps(wpnBar, actCluster)
    };
  })()`);

  await capturePng(cdp, path.join(OUT_DIR, `${cfg.name}_03_hud_stress.png`));

  await cdp.close();
  await fetch(`${cdpHttpBase}/json/close/${target.id}`).catch(() => {});

  return { cfg, consoleErrors, failedRequests, menuAudit, liveAudit, stressAudit };
}

function evaluateResult(res) {
  const failures = [];
  const { cfg, consoleErrors, failedRequests, menuAudit, liveAudit, stressAudit } = res;

  if (consoleErrors.length) failures.push(`Console/runtime errors: ${consoleErrors.join('; ')}`);
  if (failedRequests.length) failures.push(`Failed HTTP requests: ${failedRequests.join('; ')}`);
  if (!menuAudit.goFitsStage) failures.push('Menu FIGHT button overflows stage frame');
  if (menuAudit.heroCount < 4) failures.push(`Expected 4 unlocked heroes in roster, got ${menuAudit.heroCount}`);
  if (menuAudit.brokenImgs.length) failures.push(`Broken menu hero images: ${menuAudit.brokenImgs.join(', ')}`);

  if (cfg.mobile) {
    if (liveAudit.joystickOccludedBy.length > 0) {
      failures.push(
        `Joystick occluded by ${JSON.stringify(liveAudit.joystickOccludedBy[0])}`
      );
    }
    if (liveAudit.weaponOverlapsJoystick || stressAudit.stressWeaponOverlapsJoystick) {
      failures.push('Weapon bar overlaps left movement joystick');
    }
    if (liveAudit.sigOverlapsJoystick) {
      failures.push('Signature skill button overlaps left movement joystick');
    }
    if (liveAudit.weaponOverlapsAction || stressAudit.stressWeaponOverlapsAction) {
      failures.push('Weapon bar overlaps right attack buttons');
    }
    if (liveAudit.weaponAboveAction === false) {
      failures.push('Weapon bar is NOT positioned above right-side attack buttons');
    }
  }

  if (stressAudit.styleRank.visible && stressAudit.styleRank.wrapped) {
    failures.push(
      `Top-right style rank wrapped onto ${stressAudit.styleRank.lines} lines ("${stressAudit.styleRank.text}")`
    );
  }
  if (stressAudit.hudRightOverflowsStage) {
    failures.push('Top-right HUD overflows stage right edge');
  }
  if (stressAudit.hudCenterOverlapsRight || stressAudit.hudCenterOverlapsLeft) {
    failures.push('Top-center boss/wave HUD overlaps left or right HUD');
  }
  if (stressAudit.toastOverlapsBoss) {
    failures.push('Toast banner overlaps Boss HP bar');
  }
  if (!stressAudit.drawerOpensCleanly) {
    failures.push('Weapon library drawer failed to open when clicked');
  }
  if (stressAudit.drawerOverlapsJoystick) {
    failures.push('Open weapon library drawer overlaps left movement joystick');
  }
  if (stressAudit.weaponBarCompactWidth > 420) {
    failures.push(`Weapon bar too wide (${stressAudit.weaponBarCompactWidth}px > 420px), blocks combat view`);
  }

  return failures;
}

async function main() {
  if (!fs.existsSync(CHROME_BIN)) {
    console.error(`Chrome not found at: ${CHROME_BIN}`);
    process.exit(2);
  }
  if (!fs.existsSync(path.join(ROOT_DIR, 'dist', 'index.html'))) {
    console.error('dist/index.html missing. Run "npm run build" first.');
    process.exit(2);
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const appPort = await getFreePort();
  const cdpPort = await getFreePort();
  const chromeProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'aw-qa-chrome-'));

  let previewProc = null;
  let chromeProc = null;

  try {
    previewProc = spawn(VITE_BIN, ['preview', '--host', '127.0.0.1', '--port', String(appPort), '--strictPort'], {
      cwd: ROOT_DIR,
      stdio: ['ignore', 'pipe', 'pipe']
    });
    const appUrl = `http://127.0.0.1:${appPort}/`;
    await waitForHttp(appUrl, 15000);

    chromeProc = spawn(
      CHROME_BIN,
      [
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        '--mute-audio',
        `--remote-debugging-port=${cdpPort}`,
        `--user-data-dir=${chromeProfile}`,
        'about:blank'
      ],
      { stdio: ['ignore', 'pipe', 'pipe'] }
    );
    const cdpBase = `http://127.0.0.1:${cdpPort}`;
    await waitForHttp(`${cdpBase}/json/version`, 15000);

    const viewports = [
      { name: 'desktop_1280x720', width: 1280, height: 720, dpr: 1, mobile: false, heroIdx: 1 },
      { name: 'mobile_844x390', width: 844, height: 390, dpr: 2, mobile: true, heroIdx: 1 },
      { name: 'mobile_xiaoge', width: 844, height: 390, dpr: 2, mobile: true, heroIdx: 2 },
      { name: 'mobile_amei', width: 844, height: 390, dpr: 2, mobile: true, heroIdx: 3 }
    ];

    let allPassed = true;
    for (const vp of viewports) {
      const res = await runViewportCheck(cdpBase, appUrl, vp);
      const failures = evaluateResult(res);
      console.log(`\n=== QA Viewport: ${vp.name} ===`);
      if (failures.length === 0) {
        console.log('[PASS] All automated HUD, occlusion, and error checks passed.');
      } else {
        allPassed = false;
        for (const f of failures) console.log(`[FAIL] ${f}`);
      }
      console.log(`Screenshots saved in ${OUT_DIR}/${vp.name}_*.png`);
    }

    if (!allPassed) {
      console.log('\nQA GATE RESULT: FAILED');
      process.exitCode = 1;
    } else {
      console.log('\nQA GATE RESULT: PASSED');
    }
  } finally {
    if (chromeProc && !chromeProc.killed) {
      chromeProc.kill('SIGTERM');
      await new Promise((resolve) => {
        chromeProc.once('exit', resolve);
        setTimeout(resolve, 1500);
      });
    }
    if (previewProc && !previewProc.killed) {
      previewProc.kill('SIGTERM');
    }
    fs.rmSync(chromeProfile, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
