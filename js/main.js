// 『紅蓮ノ刻』 メインアプリケーション統合
import { SlotEngine, STATES } from './engine.js';
import { ReelController } from './reels.js';
import { SoundManager } from './sound.js';
import { GAME_CONSTANTS, FLAGS } from './config.js';
import { STATE_LABELS, drawSlumpGraph, formatYuuriBar } from './ui.js';
import { initATypeTab } from './a-main.js';

const STORAGE_KEY = 'guren_slot_save_v1';

const FLAG_NAMES = {
  [FLAGS.HAZURE]: 'ハズレ',
  [FLAGS.REPLAY]: 'リプレイ(勾玉)',
  [FLAGS.BELL_COMMON]: '共通ベル(小判)',
  [FLAGS.BELL_NAVI_1]: '押し順ベル(左中右)',
  [FLAGS.BELL_NAVI_2]: '押し順ベル(左右中)',
  [FLAGS.BELL_NAVI_3]: '押し順ベル(中左右)',
  [FLAGS.BELL_NAVI_4]: '押し順ベル(中右左)',
  [FLAGS.BELL_NAVI_5]: '押し順ベル(右左中)',
  [FLAGS.BELL_NAVI_6]: '押し順ベル(右中左)',
  [FLAGS.WATERMELON]: 'スイカ(瓢箪)',
  [FLAGS.WEAK_CHERRY]: '弱チェリー(桜)',
  [FLAGS.STRONG_CHERRY]: '強チェリー(桜)',
  [FLAGS.CHANCE_ME]: 'チャンス目',
  [FLAGS.MIDDLE_CHERRY]: '中段チェリー★',
  [FLAGS.BONUS_7]: '赤7揃い！',
};

const el = {
  settingBadge: document.getElementById('settingBadge'),
  stateBadge: document.getElementById('stateBadge'),
  muteBtn: document.getElementById('muteBtn'),
  lcdScreen: document.getElementById('lcdScreen'),
  lcdStageName: document.getElementById('lcdStageName'),
  lcdStageSub: document.getElementById('lcdStageSub'),
  lcdMainNumber: document.getElementById('lcdMainNumber'),
  lcdBanner: document.getElementById('lcdBanner'),
  naviPanel: document.getElementById('naviPanel'),
  naviSlots: Array.from(document.querySelectorAll('.navi-slot')),
  yuuriDiffText: document.getElementById('yuuriDiffText'),
  yuuriBarFill: document.getElementById('yuuriBarFill'),
  cutinOverlay: document.getElementById('cutinOverlay'),
  cutinText: document.getElementById('cutinText'),
  lastRoleText: document.getElementById('lastRoleText'),
  lastPayoutText: document.getElementById('lastPayoutText'),
  slipText: document.getElementById('slipText'),
  stopBtns: [
    document.getElementById('stop0'),
    document.getElementById('stop1'),
    document.getElementById('stop2'),
  ],
  leverBtn: document.getElementById('leverBtn'),
  autoBtn: document.getElementById('autoBtn'),
  settingSelect: document.getElementById('settingSelect'),
  sim1000Btn: document.getElementById('sim1000Btn'),
  resetBtn: document.getElementById('resetBtn'),
  statTotalG: document.getElementById('statTotalG'),
  statCurrentG: document.getElementById('statCurrentG'),
  statDiff: document.getElementById('statDiff'),
  statRtp: document.getElementById('statRtp'),
  statHits: document.getElementById('statHits'),
  statMaxPayout: document.getElementById('statMaxPayout'),
  statCuts: document.getElementById('statCuts'),
  statSuperHits: document.getElementById('statSuperHits'),
  slumpCanvas: document.getElementById('slumpCanvas'),
  cntReplay: document.getElementById('cntReplay'),
  cntBell: document.getElementById('cntBell'),
  cntWatermelon: document.getElementById('cntWatermelon'),
  cntWCherry: document.getElementById('cntWCherry'),
  cntSCherry: document.getElementById('cntSCherry'),
  cntChance: document.getElementById('cntChance'),
  cntMCherry: document.getElementById('cntMCherry'),
  historyList: document.getElementById('historyList'),
};

const engine = new SlotEngine(6);
const sound = new SoundManager();
const aTab = initATypeTab(sound);
const reels = new ReelController([
  document.getElementById('reel0'),
  document.getElementById('reel1'),
  document.getElementById('reel2'),
]);

let isSpinning = false;
let autoPlay = false;
let autoTimer = 0;
let autoStopStage = 0;
let cutinTimer = null;
let lastSlips = [0, 0, 0];

// ローカルストレージ復元
function loadSave() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (data && typeof data.totalGames === 'number') {
      Object.assign(engine, data);
      el.settingSelect.value = String(engine.setting);
    }
  } catch {
    // 破損データは無視
  }
}

function saveState() {
  try {
    const copy = {
      setting: engine.setting,
      totalGames: engine.totalGames,
      normalGames: engine.normalGames,
      atTotalGames: engine.atTotalGames,
      totalIn: engine.totalIn,
      totalOut: engine.totalOut,
      yuuriIn: engine.yuuriIn,
      yuuriOut: engine.yuuriOut,
      yuuriGames: engine.yuuriGames,
      firstHitCount: engine.firstHitCount,
      superAtHitCount: engine.superAtHitCount,
      tsuranukiSuccessCount: engine.tsuranukiSuccessCount,
      tsuranukiChallengeCount: engine.tsuranukiChallengeCount,
      maxSinglePayout: engine.maxSinglePayout,
      slumpHistory: engine.slumpHistory.slice(-2000),
      hitHistory: engine.hitHistory,
      smallRoleCounts: engine.smallRoleCounts,
      state: engine.state,
      gameCount: engine.gameCount,
      mode: engine.mode,
      targetGames: engine.targetGames,
      zenchoRemain: engine.zenchoRemain,
      zenchoWin: engine.zenchoWin,
      czRemain: engine.czRemain,
      czGauge: engine.czGauge,
      czWin: engine.czWin,
      atRemain: engine.atRemain,
      atSetCount: engine.atSetCount,
      atCurrentPayout: engine.atCurrentPayout,
      atCurrentGames: engine.atCurrentGames,
      atStartedFromGame: engine.atStartedFromGame,
      tokkaRemain: engine.tokkaRemain,
      tokkaTotalAdd: engine.tokkaTotalAdd,
      superAtRemain: engine.superAtRemain,
      superAtSetCount: engine.superAtSetCount,
      tsuranukiRemain: engine.tsuranukiRemain,
      tsuranukiWin: engine.tsuranukiWin,
      isReplayPending: engine.isReplayPending,
      isComplete: engine.isComplete,
      yuuriCutCount: engine.yuuriCutCount,
      pendingUpperAt: engine.pendingUpperAt,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(copy));
  } catch {
    // 容量オーバー等は無視
  }
}

function showCutin(text, duration = 1200) {
  el.cutinText.textContent = text;
  el.cutinOverlay.classList.remove('hidden');
  if (cutinTimer) clearTimeout(cutinTimer);
  cutinTimer = setTimeout(() => {
    el.cutinOverlay.classList.add('hidden');
  }, duration);
}

function updateNaviDisplay(naviOrder) {
  if (!naviOrder) {
    el.naviPanel.classList.remove('active');
    el.naviSlots.forEach((slot) => {
      slot.textContent = '-';
      slot.classList.remove('first');
    });
    return;
  }
  el.naviPanel.classList.add('active');
  // naviOrder = [最初に押すリール, 2番目, 3番目]
  naviOrder.forEach((reelIdx, step) => {
    const slot = el.naviSlots[reelIdx];
    slot.textContent = String(step + 1);
    slot.classList.toggle('first', step === 0);
  });
}

function updateUI() {
  const sum = engine.getSummary();
  const info = STATE_LABELS[engine.state] || STATE_LABELS[STATES.NORMAL];

  el.settingBadge.textContent = `設定 ${engine.setting}`;
  el.stateBadge.textContent = info.name;
  el.stateBadge.className = `badge ${info.cls}`;
  el.lcdScreen.className = `lcd-screen ${info.cls}`;
  el.lcdStageName.textContent = info.name;
  el.lcdStageSub.textContent = info.sub;

  // 液晶のメイン数値
  if (engine.state === STATES.AT || engine.state === STATES.TOKKA) {
    el.lcdMainNumber.textContent = `残 ${engine.atRemain}G`;
  } else if (engine.state === STATES.SUPER_AT) {
    el.lcdMainNumber.textContent = `第${engine.superAtSetCount}S 残${engine.superAtRemain}G`;
  } else if (engine.state === STATES.CZ) {
    el.lcdMainNumber.textContent = `残 ${engine.czRemain}G / ${engine.czGauge}%`;
  } else if (engine.state === STATES.TSURANUKI) {
    el.lcdMainNumber.textContent = `残 ${engine.tsuranukiRemain}G`;
  } else if (engine.state === STATES.ENDING) {
    el.lcdMainNumber.textContent = `獲得 ${engine.atCurrentPayout}枚`;
  } else if (engine.state === STATES.COMPLETE) {
    el.lcdMainNumber.textContent = `+19,000枚`;
  } else {
    el.lcdMainNumber.textContent = `${engine.gameCount}G`;
  }

  // 有利区間バー
  const ySign = engine.yuuriDiff >= 0 ? '+' : '';
  el.yuuriDiffText.textContent = `${ySign}${engine.yuuriDiff.toLocaleString()} / +${GAME_CONSTANTS.YUURI_LIMIT_DIFF.toLocaleString()}枚`;
  el.yuuriBarFill.style.width = `${formatYuuriBar(engine.yuuriDiff)}%`;

  // データカウンター
  el.statTotalG.textContent = `${sum.totalGames.toLocaleString()}G`;
  el.statCurrentG.textContent = `${engine.gameCount}G`;
  const dSign = sum.diff > 0 ? '+' : '';
  el.statDiff.textContent = `${dSign}${sum.diff.toLocaleString()}枚`;
  el.statDiff.className = `stat-val ${sum.diff > 0 ? 'plus' : sum.diff < 0 ? 'minus' : ''}`;
  el.statRtp.textContent = `${sum.rtp}%`;
  el.statHits.textContent = `${sum.hitCount}回 (1/${sum.hitRate})`;
  el.statMaxPayout.textContent = `${sum.maxSinglePayout.toLocaleString()}枚`;
  el.statCuts.textContent = `${sum.yuuriCutCount}回`;
  el.statSuperHits.textContent = `${sum.superAtHitCount}回`;

  // 小役カウンター
  el.cntReplay.textContent = engine.smallRoleCounts.REPLAY;
  el.cntBell.textContent = engine.smallRoleCounts.BELL;
  el.cntWatermelon.textContent = engine.smallRoleCounts.WATERMELON;
  el.cntWCherry.textContent = engine.smallRoleCounts.WEAK_CHERRY;
  el.cntSCherry.textContent = engine.smallRoleCounts.STRONG_CHERRY;
  el.cntChance.textContent = engine.smallRoleCounts.CHANCE_ME;
  el.cntMCherry.textContent = engine.smallRoleCounts.MIDDLE_CHERRY;

  // 履歴
  if (engine.hitHistory.length === 0) {
    el.historyList.innerHTML = '<li class="history-empty">まだ当たりがありません</li>';
  } else {
    el.historyList.innerHTML = engine.hitHistory
      .map((h) => {
        const cls = h.super ? 'is-super' : '';
        const tag = h.super ? '極AT' : 'AT';
        return `<li class="${cls}"><span>${h.g}G当選 [${tag}]</span><strong>${h.payout.toLocaleString()}枚 (${h.games}G)</strong></li>`;
      })
      .join('');
  }

  // ボタン活性
  el.leverBtn.disabled = isSpinning || engine.isComplete;
  el.stopBtns.forEach((btn, idx) => {
    btn.disabled = !reels.spinning[idx];
  });

  drawSlumpGraph(el.slumpCanvas, engine.slumpHistory);
}

function handleLever() {
  if (isSpinning || engine.isComplete) return;
  const ev = engine.spinStart();
  if (ev.blocked) {
    updateUI();
    return;
  }

  isSpinning = true;
  lastSlips = [0, 0, 0];
  autoStopStage = 0;
  autoTimer = 0.22;

  sound.playLever();
  if (ev.isFreeze) {
    sound.playFreeze();
    showCutin('紅蓮フリーズ！', 1800);
  } else if (ev.isRare) {
    sound.playRare();
    el.lcdBanner.textContent = '好機到来！';
  } else {
    el.lcdBanner.textContent = engine.isReplayPending ? 'REPLAY' : '停止ボタンを押せ！';
  }

  reels.startSpin(ev.flag);
  updateNaviDisplay(ev.naviOrder);
  el.lastRoleText.textContent = '役: 回転中...';
  el.lastPayoutText.textContent = '払出: -';
  el.slipText.textContent = 'スベリ: -';
  updateUI();
}

function handleStop(reelIdx) {
  if (!isSpinning || !reels.spinning[reelIdx]) return;
  const res = reels.stopReel(reelIdx);
  if (!res) return;

  lastSlips[reelIdx] = res.slip;
  sound.playStop();
  el.slipText.textContent = `スベリ: ${lastSlips.join('/')}コマ`;

  if (res.allStopped) {
    isSpinning = false;
    const outcome = engine.resolveStop(res.stopOrder);
    el.lastRoleText.textContent = `役: ${FLAG_NAMES[engine.lastFlag] || engine.lastFlag}`;
    el.lastPayoutText.textContent = outcome.isReplay
      ? '払出: REPLAY'
      : `払出: ${outcome.payout}枚`;

    // 効果音
    if (outcome.isReplay) sound.playReplay();
    else if (outcome.payout >= 10) sound.playBell();

    // イベント演出
    let banner = outcome.payout > 0 ? `+${outcome.payout}枚` : outcome.isReplay ? 'リプレイ！' : '';
    for (const e of outcome.events) {
      banner = e.label || banner;
      if (e.type === 'AT_START') {
        sound.playAtStart();
        showCutin('紅蓮ラッシュ 突入！', 1300);
      } else if (e.type === 'SUPER_AT_START') {
        sound.playSuperAtStart();
        showCutin('極・紅蓮ラッシュ！', 1600);
      } else if (e.type === 'ADD_GAMES' || e.type === 'TOKKA_ADD') {
        sound.playAddGames(e.games || 10);
        if ((e.games || 0) >= 30) showCutin(`+${e.games}G!!`, 900);
      } else if (e.type === 'TSURANUKI_START') {
        sound.playAtStart();
        showCutin('有利区間切断！天照チャレンジ！', 1400);
      } else if (e.type === 'ENDING_START') {
        sound.playSuperAtStart();
        showCutin('終焉ノ刻（エンディング）', 1400);
      } else if (e.type === 'COMPLETE') {
        sound.playComplete();
        showCutin('コンプリート達成！ +19,000枚', 3000);
        autoPlay = false;
        el.autoBtn.classList.remove('active');
        el.autoBtn.textContent = 'オート: OFF';
      } else if (e.type === 'TOKKA_START') {
        sound.playAtStart();
        showCutin('桜花乱舞！', 1200);
      }
    }
    el.lcdBanner.textContent = banner || 'レバーONで勝負！';
    updateNaviDisplay(null);
    saveState();
  }

  updateUI();
}

// イベント接続
el.leverBtn.addEventListener('click', handleLever);
el.stopBtns.forEach((btn, idx) => {
  btn.addEventListener('click', () => handleStop(idx));
});

el.autoBtn.addEventListener('click', () => {
  sound.unlock();
  autoPlay = !autoPlay;
  el.autoBtn.classList.toggle('active', autoPlay);
  el.autoBtn.textContent = autoPlay ? 'オート: ON' : 'オート: OFF';
  autoTimer = 0.05;
});

el.settingSelect.addEventListener('change', (e) => {
  const s = Number(e.target.value);
  engine.setSetting(s);
  saveState();
  updateUI();
});

el.muteBtn.addEventListener('click', () => {
  sound.unlock();
  sound.setMuted(!sound.muted);
  el.muteBtn.textContent = sound.muted ? '🔇' : '🔊';
});

el.sim1000Btn.addEventListener('click', () => {
  if (isSpinning) {
    reels.snapStopAll();
    isSpinning = false;
  }
  if (engine.isComplete) return;
  let played = 0;
  for (let i = 0; i < 1000; i++) {
    const r = engine.playAutoGame();
    if (r.blocked) {
      showCutin('コンプリート達成！ +19,000枚', 2500);
      break;
    }
    played++;
  }
  el.lcdBanner.textContent = `${played}G 高速シミュレーション完了！`;
  saveState();
  updateUI();
});

el.resetBtn.addEventListener('click', () => {
  if (!confirm('データをリセットして設定を打ち直しますか？')) return;
  autoPlay = false;
  isSpinning = false;
  el.autoBtn.classList.remove('active');
  el.autoBtn.textContent = 'オート: OFF';
  engine.setSetting(Number(el.settingSelect.value));
  engine.resetAll();
  localStorage.removeItem(STORAGE_KEY);
  el.lcdBanner.textContent = 'リセット完了！レバーONで勝負！';
  updateNaviDisplay(null);
  updateUI();
});

// キーボード操作（Spaceでレバー/順押し停止、A/S/Dで個別停止）
window.addEventListener('keydown', (e) => {
  if (aTab.getActiveTab() !== 'AT' || e.repeat) return;
  const k = e.key.toLowerCase();
  if (k === ' ') {
    e.preventDefault();
    if (!isSpinning) {
      handleLever();
    } else {
      // ナビがある場合はナビ順に押してくれる快適アシスト
      const order = engine.lastNavi || [0, 1, 2];
      const next = order.find((idx) => reels.spinning[idx]);
      if (next !== undefined) handleStop(next);
    }
  } else if (k === 'a' || k === 'arrowleft') {
    handleStop(0);
  } else if (k === 's' || k === 'arrowdown') {
    handleStop(1);
  } else if (k === 'd' || k === 'arrowright') {
    handleStop(2);
  }
});

window.addEventListener('resize', () => {
  if (aTab.getActiveTab() === 'AT') {
    reels.resize();
    reels.render();
    updateUI();
  }
});

// アニメーションループ
let prevTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - prevTime) / 1000);
  prevTime = now;

  reels.update(dt);
  aTab.tick(dt);

  if (autoPlay && aTab.getActiveTab() === 'AT' && !engine.isComplete) {
    autoTimer -= dt;
    if (autoTimer <= 0) {
      if (!isSpinning) {
        handleLever();
        autoTimer = 0.25;
      } else {
        const order = engine.lastNavi || [0, 1, 2];
        const next = order[autoStopStage];
        if (next !== undefined && reels.spinning[next]) {
          handleStop(next);
        }
        autoStopStage += 1;
        autoTimer = 0.14;
      }
    }
  }

  requestAnimationFrame(loop);
}

// 起動
loadSave();
updateUI();
requestAnimationFrame(loop);
