// 『宵桜（よいざくら）』 Aタイプ（ノーマルタイプ）専用エンジン＆こだわりリール制御
// コンセプト：ジャグラーの約2倍の当たり確率、払い出しは約2/3（BB 168枚 / RB 64枚）

export const A_CONSTANTS = {
  TITLE: '宵桜',
  BET: 3,
  BONUS_BET: 2,
  BB_MAX_PAYOUT: 168,   // ジャグラーBB(約252枚)の2/3
  RB_MAX_PAYOUT: 64,    // ジャグラーRB(約96枚)の2/3
  BELL_PAYOUT: 8,       // ブドウ/小判相当（8枚）
  WATERMELON_PAYOUT: 8, // スイカ（要目押し）
  CHERRY_PAYOUT: 2,     // チェリー（角）
  BONUS_GAME_PAYOUT: 15,// ボーナス中1G払出
  STRIP_LEN: 21,
  MAX_SLIP: 4,
};

export const A_SYMBOLS = {
  RED7: 'R7',      // 赤7（BB）
  BAR: 'B',        // BAR（RB / チェリー対角用）
  BLUE7: 'B7',     // 青7/白7枠（提灯・小役絡みリーチ目用）
  BELL: 'L',       // 小判（メイン小役）
  REPLAY: 'R',     // 勾玉（リプレイ）
  WATERMELON: 'W', // 瓢箪（スイカ）
  CHERRY: 'C',     // 桜花（チェリー）
};

// Aタイプ専用 21コマ配列（出目・ゲチェナ・小役挟みテンパイを意識した設計）
export const A_REEL_STRIPS = [
  // 左リール：赤7の上にチェリー、BAR付近にチェリー、間にスイカ＆ベルをバランス配置
  [
    'C', 'R7', 'L', 'R', 'W', 'L', 'R',
    'B', 'C', 'L', 'R', 'W', 'L', 'R',
    'B7', 'L', 'R', 'W', 'L', 'R', 'B',
  ],
  // 中リール：赤7・BAR・青7が等間隔、リプレイとベルを規則配置（挟み打ち2確が楽しい）
  [
    'R7', 'R', 'L', 'W', 'R', 'L', 'B',
    'R', 'L', 'W', 'R', 'L', 'B7', 'R',
    'L', 'W', 'C', 'R', 'L', 'W', 'R',
  ],
  // 右リール：下段チェリー付き赤7（ゲチェナ！）あり、BAR・青7の対角リーチ目配置
  [
    'C', 'R7', 'R', 'L', 'W', 'R', 'L',
    'B', 'R', 'L', 'W', 'R', 'L', 'B7',
    'R', 'L', 'W', 'R', 'L', 'C', 'R',
  ],
];

export const A_PAY_LINES = [
  { name: '中段', rows: [1, 1, 1] },
  { name: '上段', rows: [0, 0, 0] },
  { name: '下段', rows: [2, 2, 2] },
  { name: '右下がり', rows: [0, 1, 2] },
  { name: '右上がり', rows: [2, 1, 0] },
];

export const A_FLAGS = {
  HAZURE: 'HAZURE',
  REPLAY: 'REPLAY',
  BELL: 'BELL',
  WATERMELON: 'WATERMELON',
  CHERRY: 'CHERRY',
  // ボーナス単独成立
  BB_ONLY: 'BB_ONLY',
  RB_ONLY: 'RB_ONLY',
  // 小役同時当選（重複）
  CHERRY_BB: 'CHERRY_BB',
  CHERRY_RB: 'CHERRY_RB',
  WATERMELON_BB: 'WATERMELON_BB',
  REPLAY_BB: 'REPLAY_BB',
};

// 設定1〜6（分母 65536）
// 目標：合算 約1/88（設定1）〜 約1/66（設定6）※ジャグラーの約2倍
// 出玉率：設定1 約97.7% 〜 設定6 約112.9%
export const A_SETTING_CONFIG = {
  1: {
    label: '設定 1',
    targetRtp: 97.7,
    flags: {
      REPLAY: 8978, BELL: 9400, WATERMELON: 620, CHERRY: 1500,
      BB_ONLY: 315, RB_ONLY: 225, CHERRY_BB: 80, CHERRY_RB: 75, WATERMELON_BB: 28, REPLAY_BB: 24,
    },
  },
  2: {
    label: '設定 2',
    targetRtp: 100.1,
    flags: {
      REPLAY: 8978, BELL: 9500, WATERMELON: 630, CHERRY: 1520,
      BB_ONLY: 326, RB_ONLY: 242, CHERRY_BB: 82, CHERRY_RB: 79, WATERMELON_BB: 29, REPLAY_BB: 25,
    },
  },
  3: {
    label: '設定 3',
    targetRtp: 102.7,
    flags: {
      REPLAY: 8978, BELL: 9600, WATERMELON: 640, CHERRY: 1540,
      BB_ONLY: 338, RB_ONLY: 260, CHERRY_BB: 86, CHERRY_RB: 84, WATERMELON_BB: 30, REPLAY_BB: 26,
    },
  },
  4: {
    label: '設定 4',
    targetRtp: 105.9,
    flags: {
      REPLAY: 8978, BELL: 9720, WATERMELON: 655, CHERRY: 1565,
      BB_ONLY: 352, RB_ONLY: 282, CHERRY_BB: 90, CHERRY_RB: 90, WATERMELON_BB: 32, REPLAY_BB: 28,
    },
  },
  5: {
    label: '設定 5',
    targetRtp: 109.2,
    flags: {
      REPLAY: 8978, BELL: 9840, WATERMELON: 670, CHERRY: 1590,
      BB_ONLY: 366, RB_ONLY: 308, CHERRY_BB: 94, CHERRY_RB: 96, WATERMELON_BB: 34, REPLAY_BB: 30,
    },
  },
  6: {
    label: '設定 6',
    targetRtp: 112.9,
    flags: {
      REPLAY: 8978, BELL: 9980, WATERMELON: 685, CHERRY: 1620,
      BB_ONLY: 382, RB_ONLY: 338, CHERRY_BB: 98, CHERRY_RB: 104, WATERMELON_BB: 36, REPLAY_BB: 32,
    },
  },
};

export const A_STATES = {
  NORMAL: 'NORMAL',
  BIG: 'BIG',
  REG: 'REG',
};

export function getASymbolAt(reelIdx, pos) {
  const strip = A_REEL_STRIPS[reelIdx];
  const len = A_CONSTANTS.STRIP_LEN;
  return strip[((pos % len) + len) % len];
}

export function getAWindow(reelIdx, topPos) {
  return [
    getASymbolAt(reelIdx, topPos),
    getASymbolAt(reelIdx, topPos + 1),
    getASymbolAt(reelIdx, topPos + 2),
  ];
}

function isBonusSym(s) {
  return s === A_SYMBOLS.RED7 || s === A_SYMBOLS.BAR || s === A_SYMBOLS.BLUE7;
}

// リーチ目自動判定（成立中またはボーナス直後の停止出目に対して名前を付ける）
export function detectReachEye(stoppedTopPos, bonusActive) {
  if (stoppedTopPos.some((p) => p === null)) return null;
  const w = [
    getAWindow(0, stoppedTopPos[0]),
    getAWindow(1, stoppedTopPos[1]),
    getAWindow(2, stoppedTopPos[2]),
  ];

  // 1) ゲチェナ（右リール下段に赤7 + 左か中にチェリーorボーナス）
  if (
    w[2][2] === A_SYMBOLS.RED7 &&
    (w[2][1] === A_SYMBOLS.CHERRY || bonusActive) &&
    (w[0].includes(A_SYMBOLS.CHERRY) || isBonusSym(w[0][1]))
  ) {
    return { name: 'ゲチェナ！（2確〜確定級）', strong: true };
  }

  // 2) チェリー付きボーナス（左角チェリー ＋ 右中段ボーナス）
  const leftCherryCorner = w[0][0] === A_SYMBOLS.CHERRY || w[0][2] === A_SYMBOLS.CHERRY;
  if (leftCherryCorner && (w[2][1] === A_SYMBOLS.RED7 || w[2][1] === A_SYMBOLS.BAR) && bonusActive) {
    return { name: 'チェリー対角ボーナス目！', strong: true };
  }

  // 3) ボーナス図柄の一直線・斜め（揃い除く異種ボーナス並び）
  for (const line of A_PAY_LINES) {
    const s0 = w[0][line.rows[0]];
    const s1 = w[1][line.rows[1]];
    const s2 = w[2][line.rows[2]];
    if (isBonusSym(s0) && isBonusSym(s1) && isBonusSym(s2) && !(s0 === s1 && s1 === s2)) {
      return { name: `ボーナス一直線（${line.name}）！`, strong: true };
    }
  }

  // 4) 小役ハズレ目（左右でベル/スイカがテンパイしてるのに中が非小役で外れ）
  for (const line of A_PAY_LINES) {
    const s0 = w[0][line.rows[0]];
    const s1 = w[1][line.rows[1]];
    const s2 = w[2][line.rows[2]];
    if (s0 === A_SYMBOLS.WATERMELON && s2 === A_SYMBOLS.WATERMELON && s1 !== A_SYMBOLS.WATERMELON && bonusActive) {
      return { name: 'スイカ挟みハズレ目！', strong: true };
    }
    if (s0 === A_SYMBOLS.BELL && s1 === A_SYMBOLS.BELL && s2 !== A_SYMBOLS.BELL && bonusActive) {
      return { name: '小判テンパイハズレ目！', strong: false };
    }
    if (s0 === A_SYMBOLS.REPLAY && s1 === A_SYMBOLS.REPLAY && s2 !== A_SYMBOLS.REPLAY && bonusActive) {
      return { name: 'リプレイハズレ目！', strong: false };
    }
  }

  // 5) 左下段BAR or 赤7 ＋ 中下段赤7/青7（V字・ズレ目）
  if (bonusActive && isBonusSym(w[0][0]) && isBonusSym(w[1][1]) && isBonusSym(w[2][0])) {
    return { name: 'V字リーチ目！', strong: true };
  }
  if (bonusActive && isBonusSym(w[0][2]) && isBonusSym(w[1][1]) && isBonusSym(w[2][2])) {
    return { name: '山型リーチ目！', strong: true };
  }

  return null;
}

// こだわり4コマスベリ制御
// - ボーナス成立後は「揃えにいけば4コマ引き込む」＋「小役ハズレやゲチェナを作りやすい」
// - 重複小役成立時は「小役を引き込みつつ、ボーナス対角を意識」
// - ハズレ時は「小役をテンパイさせてもきっちり外す」
export function chooseAStopPosition(
  reelIdx,
  pressedTopPos,
  flag,
  pendingBonus,
  stopOrderSoFar,
  stoppedTopPos,
  state
) {
  const len = A_CONSTANTS.STRIP_LEN;
  const candidates = [];
  for (let slip = 0; slip <= A_CONSTANTS.MAX_SLIP; slip++) {
    candidates.push((pressedTopPos - slip + len) % len);
  }

  const getExisting = (rIdx, row) => {
    if (stoppedTopPos[rIdx] === null) return null;
    return getASymbolAt(rIdx, stoppedTopPos[rIdx] + row);
  };

  // ボーナス中は毎ゲーム15枚ベル揃い
  if (state === A_STATES.BIG || state === A_STATES.REG) {
    let best = candidates[0];
    let bestScore = -9999;
    for (const pos of candidates) {
      const win = getAWindow(reelIdx, pos);
      let score = 0;
      for (const line of A_PAY_LINES) {
        if (win[line.rows[reelIdx]] === A_SYMBOLS.BELL) {
          let m = 1;
          for (let r = 0; r < 3; r++) {
            if (r !== reelIdx && getExisting(r, line.rows[r]) === A_SYMBOLS.BELL) m++;
          }
          score += m * 35 + (line.name === '中段' ? 12 : 0);
        }
      }
      const slip = (pressedTopPos - pos + len) % len;
      score -= slip * 0.4;
      if (score > bestScore) {
        bestScore = score;
        best = pos;
      }
    }
    return best;
  }

  const wantCherry =
    flag === A_FLAGS.CHERRY || flag === A_FLAGS.CHERRY_BB || flag === A_FLAGS.CHERRY_RB;
  const wantWatermelon = flag === A_FLAGS.WATERMELON || flag === A_FLAGS.WATERMELON_BB;
  const wantReplay = flag === A_FLAGS.REPLAY || flag === A_FLAGS.REPLAY_BB;
  const wantBell = flag === A_FLAGS.BELL;
  const isDuplicate =
    flag === A_FLAGS.CHERRY_BB ||
    flag === A_FLAGS.CHERRY_RB ||
    flag === A_FLAGS.WATERMELON_BB ||
    flag === A_FLAGS.REPLAY_BB;

  const targetSym = pendingBonus === 'BIG' ? A_SYMBOLS.RED7 : A_SYMBOLS.BAR;

  let bestPos = candidates[0];
  let bestScore = -9999;

  for (const pos of candidates) {
    const win = getAWindow(reelIdx, pos);
    let score = 0;
    const slip = (pressedTopPos - pos + len) % len;

    // 1) 重複チェリー：左角チェリー＋右中段ボーナスで激アツ出目！
    if (wantCherry) {
      if (reelIdx === 0) {
        if (win[0] === A_SYMBOLS.CHERRY || win[2] === A_SYMBOLS.CHERRY) score += 110;
        if (win[1] === A_SYMBOLS.CHERRY) score -= 40;
      } else if (reelIdx === 2) {
        if (isDuplicate && (win[1] === A_SYMBOLS.RED7 || win[1] === A_SYMBOLS.BAR)) {
          score += 95;
        } else if (!isDuplicate && !isBonusSym(win[1])) {
          score += 35;
        }
      } else if (reelIdx === 1 && isDuplicate && win.includes(A_SYMBOLS.RED7)) {
        score += 40;
      }
    } else if (wantBell) {
      // 小役優先：ベルを引き込む
      for (const line of A_PAY_LINES) {
        if (win[line.rows[reelIdx]] !== A_SYMBOLS.BELL) continue;
        let m = 1;
        for (let r = 0; r < 3; r++) {
          if (r !== reelIdx && getExisting(r, line.rows[r]) === A_SYMBOLS.BELL) m++;
        }
        score += m * 34 + (line.name === '中段' ? 14 : 0);
      }
    } else if (wantReplay) {
      for (const line of A_PAY_LINES) {
        if (win[line.rows[reelIdx]] !== A_SYMBOLS.REPLAY) continue;
        let m = 1;
        for (let r = 0; r < 3; r++) {
          if (r !== reelIdx && getExisting(r, line.rows[r]) === A_SYMBOLS.REPLAY) m++;
        }
        score += m * 34 + (line.name === '中段' ? 10 : 0);
      }
    } else if (wantWatermelon) {
      if (win.includes(A_SYMBOLS.WATERMELON)) score += 35;
      for (const line of A_PAY_LINES) {
        if (win[line.rows[reelIdx]] !== A_SYMBOLS.WATERMELON) continue;
        let m = 1;
        for (let r = 0; r < 3; r++) {
          if (r !== reelIdx && getExisting(r, line.rows[r]) === A_SYMBOLS.WATERMELON) m++;
        }
        score += m * 42;
      }
    } else if (pendingBonus) {
      // ボーナス成立中（小役ハズレ時）：
      // ボーナス図柄を積極的に引き込み、揃える/リーチ目を魅せる！
      for (const line of A_PAY_LINES) {
        const mySym = win[line.rows[reelIdx]];
        if (mySym === targetSym) {
          let m = 1;
          for (let r = 0; r < 3; r++) {
            if (r !== reelIdx && getExisting(r, line.rows[r]) === targetSym) m++;
          }
          score += m * 55 + (line.name === '中段' ? 15 : 0);
        }
      }
      // 右リールでゲチェナ演出（赤7が下段）も優遇
      if (pendingBonus === 'BIG' && reelIdx === 2 && win[2] === A_SYMBOLS.RED7) {
        score += 48;
      }
      // 小役が揃わないようにガード
      if (stopOrderSoFar.length === 2) {
        for (const line of A_PAY_LINES) {
          const syms = [0, 1, 2].map((r) =>
            r === reelIdx ? win[line.rows[r]] : getExisting(r, line.rows[r])
          );
          if (
            syms[0] &&
            syms[0] === syms[1] &&
            syms[1] === syms[2] &&
            (syms[0] === A_SYMBOLS.BELL || syms[0] === A_SYMBOLS.REPLAY || syms[0] === A_SYMBOLS.WATERMELON)
          ) {
            score -= 180;
          }
        }
      }
    } else {
      // 通常ハズレ：チェリーと小役揃いとボーナス揃いを回避
      if (reelIdx === 0 && win.includes(A_SYMBOLS.CHERRY)) score -= 80;
      if (stopOrderSoFar.length === 2) {
        for (const line of A_PAY_LINES) {
          const syms = [0, 1, 2].map((r) =>
            r === reelIdx ? win[line.rows[r]] : getExisting(r, line.rows[r])
          );
          if (syms[0] && syms[0] === syms[1] && syms[1] === syms[2]) {
            score -= 220;
          }
        }
      }
    }

    // 自然なスベリ優先（ただし重複やボーナス成立時は大スベリを少し許容）
    score -= slip * (pendingBonus || isDuplicate ? 0.15 : 0.45);

    if (score > bestScore) {
      bestScore = score;
      bestPos = pos;
    }
  }

  return bestPos;
}

export class ATypeEngine {
  constructor(setting = 6, rng = Math.random) {
    this.rng = rng;
    this.setting = setting;
    this.noticeMode = 'LAMP'; // 'LAMP'（先/後告知） | 'REACH'（リーチ目玄人モード）
    this.resetAll();
  }

  get cfg() {
    return A_SETTING_CONFIG[this.setting];
  }

  setSetting(s) {
    if (A_SETTING_CONFIG[s]) this.setting = s;
  }

  setNoticeMode(mode) {
    this.noticeMode = mode;
  }

  resetAll() {
    this.state = A_STATES.NORMAL;
    this.pendingBonus = null; // 'BIG' | 'REG' | null
    this.lampLit = false;
    this.lampPreLit = false; // レバーON先告知
    this.isReplayPending = false;
    this.bonusPayout = 0;
    this.bonusMaxPayout = 0;

    this.totalGames = 0;
    this.normalGames = 0;
    this.gameCount = 0;
    this.totalIn = 0;
    this.totalOut = 0;
    this.bbCount = 0;
    this.rbCount = 0;
    this.slumpHistory = [0];
    this.hitHistory = [];
    this.smallRoleCounts = {
      REPLAY: 0,
      BELL: 0,
      WATERMELON: 0,
      CHERRY: 0,
    };
    this.lastFlag = A_FLAGS.HAZURE;
    this.lastPayout = 0;
    this.lastReachEye = null;
  }

  get totalDiff() {
    return this.totalOut - this.totalIn;
  }

  drawFlag() {
    if (this.state === A_STATES.BIG || this.state === A_STATES.REG) {
      return A_FLAGS.BELL;
    }
    const f = this.cfg.flags;
    let r = this.rng() * 65536;
    // すでにボーナス成立中なら小役のみ抽選
    if (!this.pendingBonus) {
      if ((r -= f.BB_ONLY) < 0) return A_FLAGS.BB_ONLY;
      if ((r -= f.RB_ONLY) < 0) return A_FLAGS.RB_ONLY;
      if ((r -= f.CHERRY_BB) < 0) return A_FLAGS.CHERRY_BB;
      if ((r -= f.CHERRY_RB) < 0) return A_FLAGS.CHERRY_RB;
      if ((r -= f.WATERMELON_BB) < 0) return A_FLAGS.WATERMELON_BB;
      if ((r -= f.REPLAY_BB) < 0) return A_FLAGS.REPLAY_BB;
    }
    if ((r -= f.CHERRY) < 0) return A_FLAGS.CHERRY;
    if ((r -= f.WATERMELON) < 0) return A_FLAGS.WATERMELON;
    if ((r -= f.BELL) < 0) return A_FLAGS.BELL;
    if ((r -= f.REPLAY) < 0) return A_FLAGS.REPLAY;
    return A_FLAGS.HAZURE;
  }

  spinStart() {
    const bet = this.isReplayPending
      ? 0
      : this.state === A_STATES.NORMAL
        ? A_CONSTANTS.BET
        : A_CONSTANTS.BONUS_BET;

    this.isReplayPending = false;
    this.totalIn += bet;
    this.totalGames += 1;
    if (this.state === A_STATES.NORMAL) {
      this.normalGames += 1;
      this.gameCount += 1;
    }

    const flag = this.drawFlag();
    this.lastFlag = flag;

    // ボーナス当選セット
    let newBonus = false;
    if (!this.pendingBonus) {
      if (
        flag === A_FLAGS.BB_ONLY ||
        flag === A_FLAGS.CHERRY_BB ||
        flag === A_FLAGS.WATERMELON_BB ||
        flag === A_FLAGS.REPLAY_BB
      ) {
        this.pendingBonus = 'BIG';
        newBonus = true;
      } else if (flag === A_FLAGS.RB_ONLY || flag === A_FLAGS.CHERRY_RB) {
        this.pendingBonus = 'REG';
        newBonus = true;
      }
    }

    // 先告知抽選（単独当選時の35%）
    const isPreGako =
      newBonus &&
      this.noticeMode === 'LAMP' &&
      (flag === A_FLAGS.BB_ONLY || flag === A_FLAGS.RB_ONLY) &&
      this.rng() < 0.35;

    if (isPreGako) {
      this.lampLit = true;
      this.lampPreLit = true;
    } else {
      this.lampPreLit = false;
    }

    return {
      flag,
      bet,
      pendingBonus: this.pendingBonus,
      preGako: isPreGako,
      isDuplicate:
        flag === A_FLAGS.CHERRY_BB ||
        flag === A_FLAGS.CHERRY_RB ||
        flag === A_FLAGS.WATERMELON_BB ||
        flag === A_FLAGS.REPLAY_BB,
    };
  }

  resolveStop(stoppedTopPos) {
    const flag = this.lastFlag;
    let payout = 0;
    let isReplay = false;
    const events = [];

    // ボーナス消化中
    if (this.state === A_STATES.BIG || this.state === A_STATES.REG) {
      payout = A_CONSTANTS.BONUS_GAME_PAYOUT;
      this.totalOut += payout;
      this.bonusPayout += payout;
      this.lastPayout = payout;

      if (this.bonusPayout >= this.bonusMaxPayout) {
        const type = this.state;
        this.state = A_STATES.NORMAL;
        this.bonusPayout = 0;
        this.bonusMaxPayout = 0;
        events.push({ type: 'BONUS_END', label: `${type} 終了！` });
      }
      if (this.totalGames % 10 === 0 || events.length > 0) this.recordSlump();
      return { payout, isReplay, events, reachEye: null, bonusAligned: false };
    }

    // 3つ揃いボーナス入賞チェック（自力目押し揃え）
    let bonusAligned = null;
    if (this.pendingBonus && stoppedTopPos.every((p) => p !== null)) {
      const targetSym = this.pendingBonus === 'BIG' ? A_SYMBOLS.RED7 : A_SYMBOLS.BAR;
      for (const line of A_PAY_LINES) {
        const s0 = getASymbolAt(0, stoppedTopPos[0] + line.rows[0]);
        const s1 = getASymbolAt(1, stoppedTopPos[1] + line.rows[1]);
        const s2 = getASymbolAt(2, stoppedTopPos[2] + line.rows[2]);
        if (s0 === targetSym && s1 === targetSym && s2 === targetSym) {
          bonusAligned = this.pendingBonus;
          break;
        }
      }
    }

    if (bonusAligned) {
      this.startBonus(bonusAligned, events);
      this.lastPayout = 0;
      this.recordSlump();
      return { payout: 0, isReplay: false, events, reachEye: null, bonusAligned };
    }

    // 通常時の小役払出
    if (flag === A_FLAGS.REPLAY || flag === A_FLAGS.REPLAY_BB) {
      isReplay = true;
      this.isReplayPending = true;
      this.smallRoleCounts.REPLAY += 1;
    } else if (flag === A_FLAGS.BELL) {
      payout = A_CONSTANTS.BELL_PAYOUT;
      this.smallRoleCounts.BELL += 1;
    } else if (flag === A_FLAGS.WATERMELON || flag === A_FLAGS.WATERMELON_BB) {
      payout = A_CONSTANTS.WATERMELON_PAYOUT;
      this.smallRoleCounts.WATERMELON += 1;
    } else if (
      flag === A_FLAGS.CHERRY ||
      flag === A_FLAGS.CHERRY_BB ||
      flag === A_FLAGS.CHERRY_RB
    ) {
      payout = A_CONSTANTS.CHERRY_PAYOUT;
      this.smallRoleCounts.CHERRY += 1;
    }

    this.totalOut += payout;
    this.lastPayout = payout;

    // リーチ目検出
    const reachEye = detectReachEye(stoppedTopPos, Boolean(this.pendingBonus));
    this.lastReachEye = reachEye;
    if (reachEye) {
      events.push({ type: 'REACH_EYE', label: reachEye.name, strong: reachEye.strong });
    }

    // 後告知（宵桜ランプ点灯！）
    if (this.pendingBonus && !this.lampLit && this.noticeMode === 'LAMP') {
      this.lampLit = true;
      events.push({ type: 'LAMP_ON', label: '宵桜ランプ 点灯！' });
    }

    if (this.totalGames % 10 === 0 || events.some((e) => e.type === 'LAMP_ON')) {
      this.recordSlump();
    }

    return { payout, isReplay, events, reachEye, bonusAligned: null };
  }

  startBonus(type, events) {
    this.hitHistory.unshift({ g: this.gameCount, type });
    if (this.hitHistory.length > 30) this.hitHistory.pop();
    this.gameCount = 0;
    this.pendingBonus = null;
    this.lampLit = false;
    this.lampPreLit = false;
    if (type === 'BIG') {
      this.state = A_STATES.BIG;
      this.bbCount += 1;
      this.bonusMaxPayout = A_CONSTANTS.BB_MAX_PAYOUT;
      events.push({ type: 'BIG_START', label: '赤7 BIG開始！（168枚）' });
    } else {
      this.state = A_STATES.REG;
      this.rbCount += 1;
      this.bonusMaxPayout = A_CONSTANTS.RB_MAX_PAYOUT;
      events.push({ type: 'REG_START', label: 'BAR REG開始！（64枚）' });
    }
    this.bonusPayout = 0;
  }

  recordSlump() {
    if (this.slumpHistory.length < 5000) {
      this.slumpHistory.push(this.totalDiff);
    }
  }

  // 高速1000G / オート用：ボーナス成立中は自動で即揃え
  playAutoGame() {
    const start = this.spinStart();
    if (this.state === A_STATES.NORMAL && this.pendingBonus && this.lastFlag === A_FLAGS.HAZURE) {
      const ev = [];
      this.startBonus(this.pendingBonus, ev);
      this.recordSlump();
      return { start, res: { payout: 0, isReplay: false, events: ev } };
    }
    // 小役/ボーナス中の払出処理
    const dummyPos = [null, null, null];
    const res = this.resolveStop(dummyPos);
    return { start, res };
  }

  getSummary() {
    const rtp = this.totalIn > 0 ? (this.totalOut / this.totalIn) * 100 : 0;
    const totalHits = this.bbCount + this.rbCount;
    const bbRate = this.bbCount > 0 ? (this.normalGames / this.bbCount).toFixed(1) : '-';
    const rbRate = this.rbCount > 0 ? (this.normalGames / this.rbCount).toFixed(1) : '-';
    const totalRate = totalHits > 0 ? (this.normalGames / totalHits).toFixed(1) : '-';
    return {
      setting: this.setting,
      totalGames: this.totalGames,
      normalGames: this.normalGames,
      diff: this.totalDiff,
      rtp: rtp.toFixed(2),
      bbCount: this.bbCount,
      rbCount: this.rbCount,
      totalHits,
      bbRate,
      rbRate,
      totalRate,
    };
  }
}
