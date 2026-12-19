// 『紅蓮ノ刻（AT機）』＆『宵桜（Aタイプ）』 タブ統合コントローラー
import { ATypeEngine, A_STATES, A_FLAGS } from './a-type.js';
import { ATypeReelController } from './a-reels.js';
import { drawSlumpGraph } from './ui.js';

const A_STORAGE_KEY = 'yoizakura_a_save_v1';

const A_FLAG_NAMES = {
  [A_FLAGS.HAZURE]: 'ハズレ',
  [A_FLAGS.REPLAY]: 'リプレイ(勾玉)',
  [A_FLAGS.BELL]: '小判(8枚)',
  [A_FLAGS.WATERMELON]: '瓢箪(スイカ)',
  [A_FLAGS.CHERRY]: '桜花(チェリー)',
  [A_FLAGS.BB_ONLY]: '単独 BIG成立！',
  [A_FLAGS.RB_ONLY]: '単独 REG成立！',
  [A_FLAGS.CHERRY_BB]: 'チェリー重複 BIG！',
  [A_FLAGS.CHERRY_RB]: 'チェリー重複 REG！',
  [A_FLAGS.WATERMELON_BB]: 'スイカ重複 BIG！',
  [A_FLAGS.REPLAY_BB]: 'リプレイ重複 BIG！',
};

export function initATypeTab(sound) {
  const brandSub = document.getElementById('brandSub');
  const brandTitle = document.getElementById('brandTitle');
  const tabAT = document.getElementById('tabAT');
  const tabA = document.getElementById('tabA');
  const panelAT = document.getElementById('panelAT');
  const panelA = document.getElementById('panelA');
  const settingBadge = document.getElementById('settingBadge');
  const stateBadge = document.getElementById('stateBadge');

  const aEl = {
    lamp: document.getElementById('yoizakuraLamp'),
    stageName: document.getElementById('aStageName'),
    mainNumber: document.getElementById('aMainNumber'),
    banner: document.getElementById('aBanner'),
    reachBox: document.getElementById('aReachBox'),
    lastRole: document.getElementById('aLastRoleText'),
    lastPayout: document.getElementById('aLastPayoutText'),
    slipText: document.getElementById('aSlipText'),
    stopBtns: [
      document.getElementById('aStop0'),
      document.getElementById('aStop1'),
      document.getElementById('aStop2'),
    ],
    leverBtn: document.getElementById('aLeverBtn'),
    autoBtn: document.getElementById('aAutoBtn'),
    settingSelect: document.getElementById('aSettingSelect'),
    noticeSelect: document.getElementById('aNoticeSelect'),
    sim1000Btn: document.getElementById('aSim1000Btn'),
    resetBtn: document.getElementById('aResetBtn'),
    statTotalG: document.getElementById('aStatTotalG'),
    statCurrentG: document.getElementById('aStatCurrentG'),
    statDiff: document.getElementById('aStatDiff'),
    statRtp: document.getElementById('aStatRtp'),
    statBB: document.getElementById('aStatBB'),
    statRB: document.getElementById('aStatRB'),
    statTotal: document.getElementById('aStatTotal'),
    slumpCanvas: document.getElementById('aSlumpCanvas'),
    cntReplay: document.getElementById('aCntReplay'),
    cntBell: document.getElementById('aCntBell'),
    cntWatermelon: document.getElementById('aCntWatermelon'),
    cntCherry: document.getElementById('aCntCherry'),
    historyList: document.getElementById('aHistoryList'),
  };

  const engine = new ATypeEngine(6);
  const reels = new ATypeReelController([
    document.getElementById('aReel0'),
    document.getElementById('aReel1'),
    document.getElementById('aReel2'),
  ]);

  let activeTab = 'AT';
  let isSpinning = false;
  let autoPlay = false;
  let autoTimer = 0;
  let autoStopStage = 0;
  let lastSlips = [0, 0, 0];

  function loadSave() {
    try {
      const raw = localStorage.getItem(A_STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (data && typeof data.totalGames === 'number') {
        Object.assign(engine, data);
        aEl.settingSelect.value = String(engine.setting);
        aEl.noticeSelect.value = engine.noticeMode || 'LAMP';
      }
    } catch {
      // ignore
    }
  }

  function saveState() {
    try {
      const copy = {
        setting: engine.setting,
        noticeMode: engine.noticeMode,
        state: engine.state,
        pendingBonus: engine.pendingBonus,
        lampLit: engine.lampLit,
        isReplayPending: engine.isReplayPending,
        bonusPayout: engine.bonusPayout,
        bonusMaxPayout: engine.bonusMaxPayout,
        totalGames: engine.totalGames,
        normalGames: engine.normalGames,
        gameCount: engine.gameCount,
        totalIn: engine.totalIn,
        totalOut: engine.totalOut,
        bbCount: engine.bbCount,
        rbCount: engine.rbCount,
        slumpHistory: engine.slumpHistory.slice(-2000),
        hitHistory: engine.hitHistory,
        smallRoleCounts: engine.smallRoleCounts,
      };
      localStorage.setItem(A_STORAGE_KEY, JSON.stringify(copy));
    } catch {
      // ignore
    }
  }

  function updateUI() {
    const sum = engine.getSummary();
    aEl.lamp.classList.toggle('lit', engine.lampLit);

    if (engine.state === A_STATES.BIG) {
      aEl.stageName.textContent = 'BIG BONUS';
      aEl.mainNumber.textContent = `${engine.bonusPayout} / ${engine.bonusMaxPayout}枚`;
    } else if (engine.state === A_STATES.REG) {
      aEl.stageName.textContent = 'REG BONUS';
      aEl.mainNumber.textContent = `${engine.bonusPayout} / ${engine.bonusMaxPayout}枚`;
    } else {
      aEl.stageName.textContent = engine.pendingBonus ? `ボーナス成立中（${engine.pendingBonus}）` : '通常時';
      aEl.mainNumber.textContent = `${engine.gameCount}G`;
    }

    if (activeTab === 'A') {
      settingBadge.textContent = `設定 ${engine.setting}`;
      stateBadge.textContent =
        engine.state === A_STATES.BIG ? 'BIG中' : engine.state === A_STATES.REG ? 'REG中' : '通常時';
      stateBadge.className = `badge ${engine.state === A_STATES.NORMAL ? 'state-normal' : 'state-at'}`;
    }

    aEl.statTotalG.textContent = `${sum.totalGames.toLocaleString()}G`;
    aEl.statCurrentG.textContent = `${engine.gameCount}G`;
    const sign = sum.diff > 0 ? '+' : '';
    aEl.statDiff.textContent = `${sign}${sum.diff.toLocaleString()}枚`;
    aEl.statDiff.className = `stat-val ${sum.diff > 0 ? 'plus' : sum.diff < 0 ? 'minus' : ''}`;
    aEl.statRtp.textContent = `${sum.rtp}%`;
    aEl.statBB.textContent = `${sum.bbCount}回 (1/${sum.bbRate})`;
    aEl.statRB.textContent = `${sum.rbCount}回 (1/${sum.rbRate})`;
    aEl.statTotal.textContent = `${sum.totalHits}回 (1/${sum.totalRate})`;

    aEl.cntReplay.textContent = engine.smallRoleCounts.REPLAY;
    aEl.cntBell.textContent = engine.smallRoleCounts.BELL;
    aEl.cntWatermelon.textContent = engine.smallRoleCounts.WATERMELON;
    aEl.cntCherry.textContent = engine.smallRoleCounts.CHERRY;

    if (engine.hitHistory.length === 0) {
      aEl.historyList.innerHTML = '<li class="history-empty">まだ当たりがありません</li>';
    } else {
      aEl.historyList.innerHTML = engine.hitHistory
        .map((h) => {
          const isBB = h.type === 'BIG';
          return `<li class="${isBB ? 'is-super' : ''}"><span>${h.g}G当選</span><strong>${isBB ? 'BIG (168枚)' : 'REG (64枚)'}</strong></li>`;
        })
        .join('');
    }

    aEl.leverBtn.disabled = isSpinning;
    aEl.stopBtns.forEach((btn, idx) => {
      btn.disabled = !reels.spinning[idx];
    });

    if (activeTab === 'A') {
      drawSlumpGraph(aEl.slumpCanvas, engine.slumpHistory);
    }
  }

  function handleLever() {
    if (isSpinning) return;
    const ev = engine.spinStart();
    isSpinning = true;
    lastSlips = [0, 0, 0];
    autoStopStage = 0;
    autoTimer = 0.22;

    aEl.reachBox.classList.add('hidden');
    sound.playLever();
    if (ev.preGako) {
      sound.playGako();
      aEl.banner.textContent = '先告知！宵桜ランプ点灯！赤7/BARを狙え！';
    } else if (engine.state !== A_STATES.NORMAL) {
      aEl.banner.textContent = `${engine.state}消化中（15枚小判）`;
    } else if (engine.pendingBonus) {
      aEl.banner.textContent = engine.lampLit
        ? `${engine.pendingBonus}成立中！赤7/BARを揃えよう`
        : 'ボーナスを狙え！';
    } else {
      aEl.banner.textContent = ev.isReplay ? 'REPLAY' : '停止ボタンを押せ！';
    }

    reels.startSpin(ev.flag, engine.pendingBonus, engine.state);
    aEl.lastRole.textContent = '役: 回転中...';
    aEl.lastPayout.textContent = '払出: -';
    aEl.slipText.textContent = 'スベリ: -';
    updateUI();
  }

  function handleStop(reelIdx) {
    if (!isSpinning || !reels.spinning[reelIdx]) return;
    const res = reels.stopReel(reelIdx);
    if (!res) return;

    lastSlips[reelIdx] = res.slip;
    sound.playStop();
    aEl.slipText.textContent = `スベリ: ${lastSlips.join('/')}コマ`;

    if (res.allStopped) {
      isSpinning = false;
      const out = engine.resolveStop(res.stoppedTopPos);
      aEl.lastRole.textContent = `役: ${A_FLAG_NAMES[engine.lastFlag] || engine.lastFlag}`;
      aEl.lastPayout.textContent = out.isReplay ? '払出: REPLAY' : `払出: ${out.payout}枚`;

      if (out.isReplay) sound.playReplay();
      else if (out.payout >= 8) sound.playBell();

      let banner = out.payout > 0 ? `+${out.payout}枚` : out.isReplay ? 'リプレイ！' : 'ハズレ';
      for (const e of out.events) {
        if (e.type === 'LAMP_ON') {
          sound.playGako();
          banner = e.label;
        } else if (e.type === 'REACH_EYE') {
          sound.playReachEye();
          aEl.reachBox.textContent = `リーチ目：${e.label}`;
          aEl.reachBox.classList.remove('hidden');
          banner = e.label;
        } else if (e.type === 'BIG_START') {
          sound.playSuperAtStart();
          banner = e.label;
        } else if (e.type === 'REG_START') {
          sound.playAtStart();
          banner = e.label;
        } else if (e.type === 'BONUS_END') {
          banner = e.label;
        }
      }
      aEl.banner.textContent = banner;
      saveState();
    }

    updateUI();
  }

  function switchTab(nextTab) {
    activeTab = nextTab;
    const isAT = nextTab === 'AT';
    if (window.__switchSlotTab) {
      window.__switchSlotTab(nextTab);
    } else {
      tabAT.classList.toggle('active', isAT);
      tabA.classList.toggle('active', !isAT);
      panelAT.classList.toggle('hidden', !isAT);
      panelA.classList.toggle('hidden', isAT);
      panelAT.style.display = isAT ? '' : 'none';
      panelA.style.display = isAT ? 'none' : '';
      brandSub.textContent = isAT ? 'スマスロ' : 'Aタイプ';
      brandTitle.textContent = isAT ? '紅蓮ノ刻' : '宵桜';
    }
    if (isAT) {
      window.dispatchEvent(new Event('resize'));
    } else {
      reels.resize();
      reels.render();
      updateUI();
    }
  }

  tabAT.addEventListener('click', () => switchTab('AT'));
  tabA.addEventListener('click', () => switchTab('A'));
  if (location.hash === '#a') {
    setTimeout(() => switchTab('A'), 0);
  }

  aEl.leverBtn.addEventListener('click', handleLever);
  aEl.stopBtns.forEach((btn, idx) => btn.addEventListener('click', () => handleStop(idx)));

  aEl.autoBtn.addEventListener('click', () => {
    sound.unlock();
    autoPlay = !autoPlay;
    aEl.autoBtn.classList.toggle('active', autoPlay);
    aEl.autoBtn.textContent = autoPlay ? 'オート: ON' : 'オート: OFF';
    autoTimer = 0.05;
  });

  aEl.settingSelect.addEventListener('change', (e) => {
    engine.setSetting(Number(e.target.value));
    saveState();
    updateUI();
  });

  aEl.noticeSelect.addEventListener('change', (e) => {
    engine.setNoticeMode(e.target.value);
    saveState();
    updateUI();
  });

  aEl.sim1000Btn.addEventListener('click', () => {
    if (isSpinning) {
      reels.snapStopAll();
      isSpinning = false;
    }
    for (let i = 0; i < 1000; i++) {
      engine.playAutoGame();
    }
    aEl.banner.textContent = '1000G 高速シミュレーション完了！';
    saveState();
    updateUI();
  });

  aEl.resetBtn.addEventListener('click', () => {
    if (!confirm('宵桜（Aタイプ）のデータをリセットしますか？')) return;
    autoPlay = false;
    isSpinning = false;
    aEl.autoBtn.classList.remove('active');
    aEl.autoBtn.textContent = 'オート: OFF';
    engine.setSetting(Number(aEl.settingSelect.value));
    engine.resetAll();
    localStorage.removeItem(A_STORAGE_KEY);
    aEl.reachBox.classList.add('hidden');
    aEl.banner.textContent = 'リセット完了！レバーONで勝負！';
    updateUI();
  });

  window.addEventListener('resize', () => {
    if (activeTab === 'A') {
      reels.resize();
      reels.render();
      drawSlumpGraph(aEl.slumpCanvas, engine.slumpHistory);
    }
  });

  // キーボード制御（Aタイプタブがアクティブ時）
  window.addEventListener('keydown', (e) => {
    if (activeTab !== 'A' || e.repeat) return;
    const k = e.key.toLowerCase();
    if (k === ' ') {
      e.preventDefault();
      if (!isSpinning) handleLever();
      else {
        const next = [0, 1, 2].find((idx) => reels.spinning[idx]);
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

  loadSave();
  updateUI();

  return {
    getActiveTab: () => activeTab,
    tick(dt) {
      reels.update(dt);
      if (autoPlay && activeTab === 'A') {
        autoTimer -= dt;
        if (autoTimer <= 0) {
          if (!isSpinning) {
            handleLever();
            autoTimer = 0.25;
          } else {
            const next = autoStopStage;
            if (next < 3 && reels.spinning[next]) {
              handleStop(next);
            }
            autoStopStage += 1;
            autoTimer = 0.14;
          }
        }
      }
    },
  };
}
