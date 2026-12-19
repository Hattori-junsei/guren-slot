// 『紅蓮ノ刻』 コア抽選・状態遷移エンジン
import {
  GAME_CONSTANTS,
  FLAGS,
  SETTING_CONFIG,
  G_ZONE_DIST,
  NAVI_FLAGS,
  NAVI_ORDER_MAP,
} from './config.js';

export const STATES = {
  NORMAL: 'NORMAL',             // 通常時
  ZENCHO: 'ZENCHO',             // 前兆「百鬼夜行」
  CZ: 'CZ',                     // 自力CZ「鬼斬りチャレンジ」
  AT_INTRO: 'AT_INTRO',         // AT開始（赤7揃え準備）
  AT: 'AT',                     // メインAT「紅蓮ラッシュ」
  TOKKA: 'TOKKA',               // 上乗せ特化「桜花乱舞」
  ENDING: 'ENDING',             // エンディング「終焉ノ刻」（差枚+2400到達まで）
  TSURANUKI: 'TSURANUKI',       // ツラヌキCZ「天照チャレンジ」
  SUPER_AT: 'SUPER_AT',         // 上位AT「極・紅蓮ラッシュ」
  COMPLETE: 'COMPLETE',         // コンプリート発動（+19,000枚）
};

function weightedPick(items, rng = Math.random) {
  const total = items.reduce((s, x) => s + x.weight, 0);
  let r = rng() * total;
  for (const item of items) {
    r -= item.weight;
    if (r <= 0) return item;
  }
  return items[items.length - 1];
}

function pickMode(modeDist, rng = Math.random) {
  const entries = Object.entries(modeDist).map(([mode, weight]) => ({ mode, weight }));
  return weightedPick(entries, rng).mode;
}

export class SlotEngine {
  constructor(setting = 1, rng = Math.random) {
    this.rng = rng;
    this.setting = setting;
    this.resetAll();
  }

  setSetting(setting) {
    if (SETTING_CONFIG[setting]) {
      this.setting = setting;
    }
  }

  get cfg() {
    return SETTING_CONFIG[this.setting];
  }

  resetAll() {
    // 統計・差枚データ
    this.totalGames = 0;
    this.normalGames = 0;
    this.atTotalGames = 0;
    this.totalIn = 0;
    this.totalOut = 0;
    this.yuuriIn = 0;
    this.yuuriOut = 0;
    this.yuuriGames = 0;
    this.firstHitCount = 0;
    this.superAtHitCount = 0;
    this.tsuranukiSuccessCount = 0;
    this.tsuranukiChallengeCount = 0;
    this.maxSinglePayout = 0;
    this.slumpHistory = [0]; // 10Gごとorイベントごとの差枚
    this.hitHistory = [];    // { g, type, payout, super: bool }
    this.smallRoleCounts = {
      REPLAY: 0,
      BELL: 0,
      WATERMELON: 0,
      WEAK_CHERRY: 0,
      STRONG_CHERRY: 0,
      CHANCE_ME: 0,
      MIDDLE_CHERRY: 0,
    };

    // ゲーム状態
    this.state = STATES.NORMAL;
    this.gameCount = 0;          // 通常時ハマリG数
    this.mode = pickMode(this.cfg.modeDist, this.rng);
    this.targetGames = this.rollTargetGames(this.mode);
    this.zenchoRemain = 0;
    this.zenchoWin = false;
    this.zenchoReason = '';
    this.czRemain = 0;
    this.czGauge = 0;
    this.czWin = false;
    this.atRemain = 0;
    this.atSetCount = 0;
    this.atCurrentPayout = 0;
    this.atCurrentGames = 0;
    this.atStartedFromGame = 0;
    this.tokkaRemain = 0;
    this.tokkaTotalAdd = 0;
    this.superAtLoopStock = 0;
    this.superAtRemain = 0;
    this.superAtSetCount = 0;
    this.tsuranukiRemain = 0;
    this.tsuranukiWin = false;
    this.isReplayPending = false;
    this.isComplete = false;
    this.yuuriCutCount = 0;
    this.lastEvent = null;
    this.lastFlag = FLAGS.HAZURE;
    this.lastNavi = null;
    this.lastPayout = 0;
    this.pendingUpperAt = false; // ツラヌキ経由フラグ
  }

  get totalDiff() {
    return this.totalOut - this.totalIn;
  }

  get yuuriDiff() {
    return this.yuuriOut - this.yuuriIn;
  }

  rollTargetGames(mode) {
    const dist = G_ZONE_DIST[mode] || G_ZONE_DIST.A;
    const picked = weightedPick(dist, this.rng);
    // ゾーン前兆の少し揺らぎ（±8G程度）
    const jitter = picked.games >= 999 || picked.games <= 32
      ? 0
      : Math.floor((this.rng() - 0.5) * 16);
    return Math.max(16, Math.min(GAME_CONSTANTS.CEILINGS[mode] || 999, picked.games + jitter));
  }

  // 有利区間切断（リセット）
  cutYuuri(reason = 'DIFF_LIMIT') {
    this.yuuriIn = 0;
    this.yuuriOut = 0;
    this.yuuriGames = 0;
    this.yuuriCutCount += 1;
    this.mode = pickMode(this.cfg.modeDist, this.rng);
    this.targetGames = this.rollTargetGames(this.mode);
    return { type: 'YUURI_CUT', reason };
  }

  // 1ゲームの成立フラグ抽選（分母65536）
  drawFlag() {
    const f = this.cfg.flags;
    // 上位AT・AT中は純増アップのためナビベル確率を調整
    if (this.state === STATES.AT || this.state === STATES.TOKKA) {
      const r = this.rng();
      if (r < 0.04) return FLAGS.CHANCE_ME;
      if (r < 0.065) return FLAGS.WATERMELON;
      if (r < 0.088) return FLAGS.WEAK_CHERRY;
      if (r < 0.095) return FLAGS.STRONG_CHERRY;
      if (r < 0.0952) return FLAGS.MIDDLE_CHERRY;
      if (r < 0.23) return FLAGS.REPLAY;
      // 約37.1%がナビベル（15枚）→ 純増 約3.2枚/G
      if (r < 0.601) {
        return NAVI_FLAGS[Math.floor(this.rng() * NAVI_FLAGS.length)];
      }
      return FLAGS.HAZURE;
    }

    if (this.state === STATES.SUPER_AT || this.state === STATES.ENDING) {
      const r = this.rng();
      if (r < 0.04) return FLAGS.CHANCE_ME;
      if (r < 0.068) return FLAGS.WATERMELON;
      if (r < 0.092) return FLAGS.WEAK_CHERRY;
      if (r < 0.102) return FLAGS.STRONG_CHERRY;
      if (r < 0.1023) return FLAGS.MIDDLE_CHERRY;
      if (r < 0.20) return FLAGS.REPLAY;
      // 約59.7%がナビベル（15枚）→ 純増 約6.5枚/G
      if (r < 0.799) {
        return NAVI_FLAGS[Math.floor(this.rng() * NAVI_FLAGS.length)];
      }
      return FLAGS.HAZURE;
    }

    // 通常・前兆・CZ・ツラヌキ（65536分母）
    let r = this.rng() * 65536;
    if ((r -= f.MIDDLE_CHERRY) < 0) return FLAGS.MIDDLE_CHERRY;
    if ((r -= f.STRONG_CHERRY) < 0) return FLAGS.STRONG_CHERRY;
    if ((r -= f.CHANCE_ME) < 0) return FLAGS.CHANCE_ME;
    if ((r -= f.WEAK_CHERRY) < 0) return FLAGS.WEAK_CHERRY;
    if ((r -= f.WATERMELON) < 0) return FLAGS.WATERMELON;
    if ((r -= f.BELL_COMMON) < 0) return FLAGS.BELL_COMMON;
    if ((r -= f.REPLAY) < 0) return FLAGS.REPLAY;
    if ((r -= f.BELL_NAVI_TOTAL) < 0) {
      return NAVI_FLAGS[Math.floor(this.rng() * NAVI_FLAGS.length)];
    }
    return FLAGS.HAZURE;
  }

  // レバーON処理：成立フラグとナビを決定
  spinStart() {
    if (this.isComplete) {
      return { blocked: true, reason: 'COMPLETE' };
    }

    const bet = this.isReplayPending ? 0 : GAME_CONSTANTS.BET;
    this.isReplayPending = false;

    this.totalIn += bet;
    this.yuuriIn += bet;
    this.totalGames += 1;
    this.yuuriGames += 1;

    // 状態ごとのゲーム数カウント
    if (this.state === STATES.NORMAL || this.state === STATES.ZENCHO || this.state === STATES.CZ) {
      this.normalGames += 1;
      this.gameCount += 1;
    } else if (
      this.state === STATES.AT ||
      this.state === STATES.TOKKA ||
      this.state === STATES.ENDING ||
      this.state === STATES.SUPER_AT
    ) {
      this.atTotalGames += 1;
      this.atCurrentGames += 1;
    }

    let flag = this.drawFlag();
    // AT開始準備中は高確率で赤7揃い（演出用）
    if (this.state === STATES.AT_INTRO) {
      flag = FLAGS.BONUS_7;
    }

    // ナビ判定
    let naviOrder = null;
    const isAtState =
      this.state === STATES.AT ||
      this.state === STATES.TOKKA ||
      this.state === STATES.ENDING ||
      this.state === STATES.SUPER_AT ||
      this.state === STATES.TSURANUKI;
    if (isAtState && NAVI_ORDER_MAP[flag]) {
      naviOrder = NAVI_ORDER_MAP[flag];
    }

    this.lastFlag = flag;
    this.lastNavi = naviOrder;

    // レバーON演出ヒント
    const event = {
      flag,
      naviOrder,
      bet,
      stateBefore: this.state,
      isFreeze: flag === FLAGS.MIDDLE_CHERRY && this.state === STATES.NORMAL,
      isRare:
        flag === FLAGS.WATERMELON ||
        flag === FLAGS.WEAK_CHERRY ||
        flag === FLAGS.STRONG_CHERRY ||
        flag === FLAGS.CHANCE_ME ||
        flag === FLAGS.MIDDLE_CHERRY,
    };

    return event;
  }

  // 全リール停止後：押し順判定・払出・状態遷移
  resolveStop(stopOrder = [0, 1, 2]) {
    const flag = this.lastFlag;
    let payout = 0;
    let isReplay = false;
    const events = [];

    // 1) 払出計算
    if (flag === FLAGS.REPLAY) {
      isReplay = true;
      this.isReplayPending = true;
      this.smallRoleCounts.REPLAY += 1;
    } else if (flag === FLAGS.BELL_COMMON) {
      payout = GAME_CONSTANTS.BELL_PAYOUT_NORMAL;
      this.smallRoleCounts.BELL += 1;
    } else if (NAVI_ORDER_MAP[flag]) {
      const targetOrder = NAVI_ORDER_MAP[flag];
      const isCorrectOrder =
        stopOrder[0] === targetOrder[0] &&
        stopOrder[1] === targetOrder[1] &&
        stopOrder[2] === targetOrder[2];
      if (isCorrectOrder) {
        this.smallRoleCounts.BELL += 1;
        if (this.state === STATES.SUPER_AT) {
          // 上位AT: 純増6.5枚/G（約52% × 15枚 + 補助ベル = 平均約9.5枚払出 → 9.5 - 3 = 6.5）
          payout = 15;
        } else if (this.state === STATES.AT || this.state === STATES.TOKKA || this.state === STATES.ENDING) {
          // メインAT: 純増3.2枚/G（約35% × 15枚 or 13枚 → 平均約6.2枚払出 → 6.2 - 3 = 3.2）
          payout = this.cfg.atBellBonusPayout;
        } else {
          // 通常時は6択正解で10枚
          payout = GAME_CONSTANTS.BELL_PAYOUT_NORMAL;
        }
      } else {
        payout = GAME_CONSTANTS.BELL_PAYOUT_MISS;
      }
    } else if (flag === FLAGS.WATERMELON) {
      payout = GAME_CONSTANTS.WATERMELON_PAYOUT;
      this.smallRoleCounts.WATERMELON += 1;
    } else if (flag === FLAGS.WEAK_CHERRY) {
      payout = GAME_CONSTANTS.CHERRY_PAYOUT;
      this.smallRoleCounts.WEAK_CHERRY += 1;
    } else if (flag === FLAGS.STRONG_CHERRY) {
      payout = GAME_CONSTANTS.CHERRY_PAYOUT;
      this.smallRoleCounts.STRONG_CHERRY += 1;
    } else if (flag === FLAGS.MIDDLE_CHERRY) {
      payout = GAME_CONSTANTS.CHERRY_PAYOUT;
      this.smallRoleCounts.MIDDLE_CHERRY += 1;
      events.push({ type: 'FREEZE', label: '紅蓮フリーズ！' });
    } else if (flag === FLAGS.CHANCE_ME) {
      payout = 1;
      this.smallRoleCounts.CHANCE_ME += 1;
    }

    // 払出上限クリップ（コンプリート・有利区間2400）
    if (this.totalDiff + payout >= GAME_CONSTANTS.COMPLETE_DIFF) {
      payout = Math.max(0, GAME_CONSTANTS.COMPLETE_DIFF - this.totalDiff);
    }

    // AT / 上位AT中のメダル加算
    this.totalOut += payout;
    this.yuuriOut += payout;
    this.lastPayout = payout;
    if (
      this.state === STATES.AT ||
      this.state === STATES.TOKKA ||
      this.state === STATES.ENDING ||
      this.state === STATES.SUPER_AT ||
      this.state === STATES.TSURANUKI
    ) {
      this.atCurrentPayout += payout;
    }

    // コンプリート到達チェック
    if (this.totalDiff >= GAME_CONSTANTS.COMPLETE_DIFF) {
      this.isComplete = true;
      this.state = STATES.COMPLETE;
      events.push({ type: 'COMPLETE', label: 'コンプリート達成！ (+19,000枚)' });
      this.recordSlump(true);
      this.lastEvent = events;
      return { payout, isReplay, events, state: this.state };
    }

    // 2) 状態ごとの遷移処理
    switch (this.state) {
      case STATES.NORMAL:
        this.processNormal(flag, events);
        break;
      case STATES.ZENCHO:
        this.processZencho(flag, events);
        break;
      case STATES.CZ:
        this.processCZ(flag, events);
        break;
      case STATES.AT_INTRO:
        this.processAtIntro(events);
        break;
      case STATES.AT:
        this.processAT(flag, events);
        break;
      case STATES.TOKKA:
        this.processTokka(flag, events);
        break;
      case STATES.ENDING:
        this.processEnding(events);
        break;
      case STATES.TSURANUKI:
        this.processTsuranuki(flag, events);
        break;
      case STATES.SUPER_AT:
        this.processSuperAT(flag, events);
        break;
      default:
        break;
    }

    // スランプグラフ記録（10Gごと or 重要イベント）
    const important = events.some((e) =>
      ['AT_START', 'AT_END', 'SUPER_AT_START', 'ENDING_START', 'YUURI_CUT', 'FREEZE', 'COMPLETE'].includes(e.type)
    );
    if (this.totalGames % 10 === 0 || important) {
      this.recordSlump(false);
    }

    this.lastEvent = events;
    return { payout, isReplay, events, state: this.state };
  }

  recordSlump(force) {
    if (force || this.slumpHistory.length < 5000) {
      this.slumpHistory.push(this.totalDiff);
    }
  }

  processNormal(flag, events) {
    const isWeakRare = flag === FLAGS.WATERMELON || flag === FLAGS.WEAK_CHERRY;
    const isStrongRare = flag === FLAGS.STRONG_CHERRY || flag === FLAGS.CHANCE_ME;

    // 中段チェリーは即AT（上位期待大）
    if (flag === FLAGS.MIDDLE_CHERRY) {
      this.pendingUpperAt = true;
      this.startAtIntro('MIDDLE_CHERRY', events);
      return;
    }

    // 規定G数到達で前兆「百鬼夜行」へ
    if (this.gameCount >= this.targetGames) {
      this.state = STATES.ZENCHO;
      this.zenchoRemain = 12 + Math.floor(this.rng() * 10);
      this.zenchoWin = true;
      this.zenchoReason = '規定G数';
      events.push({ type: 'ZENCHO_START', label: '百鬼夜行 突入！' });
      return;
    }

    // ゾーンフェイク前兆（100G/200G/300G等）
    if (this.gameCount % 100 === 0 && this.gameCount < this.targetGames) {
      if (this.rng() < 0.25 + this.cfg.zoneHitBonus) {
        this.state = STATES.ZENCHO;
        this.zenchoRemain = 10 + Math.floor(this.rng() * 8);
        this.zenchoWin = this.rng() < (0.04 + this.cfg.zoneHitBonus * 0.5);
        this.zenchoReason = 'ゾーン';
        events.push({ type: 'ZENCHO_START', label: '百鬼夜行（前兆）' });
        return;
      }
    }

    // 強レア役：直撃AT or CZ
    if (isStrongRare) {
      if (this.rng() < this.cfg.atDirectFromStrong) {
        this.state = STATES.ZENCHO;
        this.zenchoRemain = 8 + Math.floor(this.rng() * 6);
        this.zenchoWin = true;
        this.zenchoReason = '強レア直撃';
        events.push({ type: 'ZENCHO_START', label: '強レア！百鬼夜行 突入！' });
      } else if (this.rng() < this.cfg.czHitFromStrong) {
        this.startCZ(events);
      }
      return;
    }

    // 弱レア役：CZ抽選
    if (isWeakRare && this.rng() < this.cfg.czHitFromWeak) {
      this.startCZ(events);
    }
  }

  startCZ(events) {
    this.state = STATES.CZ;
    this.czRemain = 10;
    this.czGauge = 0;
    this.czWin = false;
    events.push({ type: 'CZ_START', label: '鬼斬りチャレンジ 突入！' });
  }

  processZencho(flag, events) {
    // 前兆中のレア役で書き換え抽選
    if (
      !this.zenchoWin &&
      (flag === FLAGS.STRONG_CHERRY || flag === FLAGS.CHANCE_ME || flag === FLAGS.MIDDLE_CHERRY)
    ) {
      if (flag === FLAGS.MIDDLE_CHERRY || this.rng() < 0.35) {
        this.zenchoWin = true;
        events.push({ type: 'REWRITE', label: '本前兆へ昇格！' });
      }
    }

    this.zenchoRemain -= 1;
    if (this.zenchoRemain <= 0) {
      if (this.zenchoWin) {
        this.startAtIntro(this.zenchoReason || 'AT', events);
      } else {
        this.state = STATES.NORMAL;
        events.push({ type: 'ZENCHO_END', label: '前兆終了…' });
      }
    }
  }

  processCZ(flag, events) {
    const isWeak = flag === FLAGS.WATERMELON || flag === FLAGS.WEAK_CHERRY;
    const isStrong = flag === FLAGS.STRONG_CHERRY || flag === FLAGS.CHANCE_ME;
    const isMiddle = flag === FLAGS.MIDDLE_CHERRY;

    if (isMiddle) {
      this.czGauge = 100;
      this.czWin = true;
    } else if (isStrong) {
      this.czGauge = Math.min(100, this.czGauge + 45);
      if (this.rng() < 0.6) this.czWin = true;
      events.push({ type: 'CZ_HIT', label: '一撃斬撃！大チャンス！' });
    } else if (isWeak) {
      this.czGauge = Math.min(100, this.czGauge + 25);
      if (this.rng() < 0.25) this.czWin = true;
    } else if (flag === FLAGS.REPLAY || flag === FLAGS.BELL_COMMON || NAVI_ORDER_MAP[flag]) {
      this.czGauge = Math.min(100, this.czGauge + 8);
    }

    this.czRemain -= 1;
    if (this.czWin || this.czGauge >= 100) {
      this.startAtIntro('CZ突破', events);
      return;
    }
    if (this.czRemain <= 0) {
      // 最終ゲーム当落判定
      if (this.rng() < this.cfg.czSuccessRate * (0.5 + this.czGauge / 100)) {
        this.startAtIntro('CZ突破', events);
      } else {
        this.state = STATES.NORMAL;
        events.push({ type: 'CZ_FAIL', label: '鬼斬り失敗…' });
      }
    }
  }

  startAtIntro(reason, events) {
    this.atStartedFromGame = this.gameCount;
    this.gameCount = 0;
    this.state = STATES.AT_INTRO;
    this.firstHitCount += 1;
    this.atCurrentPayout = 0;
    this.atCurrentGames = 0;
    this.atSetCount = 1;
    events.push({ type: 'AT_CONFIRM', label: `紅蓮ラッシュ確定！（${reason}）` });
  }

  processAtIntro(events) {
    if (this.pendingUpperAt) {
      this.pendingUpperAt = false;
      this.startSuperAT(events);
      return;
    }
    this.state = STATES.AT;
    this.atRemain = this.cfg.atInitialGames;
    events.push({ type: 'AT_START', label: `紅蓮ラッシュ 開始！（${this.atRemain}G）` });
  }

  checkEndingTrigger(events) {
    if (this.yuuriDiff >= GAME_CONSTANTS.ENDING_TRIGGER_DIFF && this.state !== STATES.ENDING) {
      this.state = STATES.ENDING;
      events.push({ type: 'ENDING_START', label: '終焉ノ刻（エンディング）突入！' });
      return true;
    }
    return false;
  }

  processAT(flag, events) {
    if (this.checkEndingTrigger(events)) return;

    this.atRemain -= 1;
    const isWeak = flag === FLAGS.WATERMELON || flag === FLAGS.WEAK_CHERRY;
    const isStrong = flag === FLAGS.STRONG_CHERRY || flag === FLAGS.CHANCE_ME;
    const isMiddle = flag === FLAGS.MIDDLE_CHERRY;

    // 上乗せ＆特化抽選
    if (isMiddle) {
      this.atRemain += 100;
      events.push({ type: 'ADD_GAMES', games: 100, label: '+100G！' });
      this.startTokka(events);
      return;
    } else if (isStrong) {
      if (this.rng() < this.cfg.tokkaFromStrong) {
        this.startTokka(events);
        return;
      }
      const add = this.rollAddGames(true);
      this.atRemain += add;
      events.push({ type: 'ADD_GAMES', games: add, label: `+${add}G 上乗せ！` });
    } else if (isWeak) {
      if (this.rng() < 0.28 * this.cfg.addBonusRate) {
        const add = this.rollAddGames(false);
        this.atRemain += add;
        events.push({ type: 'ADD_GAMES', games: add, label: `+${add}G 上乗せ！` });
      }
    }

    if (this.atRemain <= 0) {
      // 差枚+2000以上なら終了間際にツラヌキチャンス
      if (this.yuuriDiff >= 1900) {
        this.state = STATES.ENDING;
        events.push({ type: 'ENDING_START', label: '終焉ノ刻（エンディング）！' });
        return;
      }
      // 引き戻し・AT終了
      this.finishAT(false, events);
    }
  }

  rollAddGames(isStrong) {
    const table = isStrong
      ? [
          { games: 20, weight: 45 },
          { games: 30, weight: 30 },
          { games: 50, weight: 16 },
          { games: 100, weight: 7 },
          { games: 200, weight: 2 },
        ]
      : [
          { games: 10, weight: 65 },
          { games: 20, weight: 22 },
          { games: 30, weight: 10 },
          { games: 50, weight: 3 },
        ];
    return weightedPick(table, this.rng).games;
  }

  startTokka(events) {
    this.state = STATES.TOKKA;
    this.tokkaRemain = 5; // 最低5G保証
    this.tokkaTotalAdd = 0;
    events.push({ type: 'TOKKA_START', label: '桜花乱舞（上乗せ特化）突入！' });
  }

  processTokka(flag, events) {
    if (this.checkEndingTrigger(events)) return;

    const isRare =
      flag === FLAGS.WATERMELON ||
      flag === FLAGS.WEAK_CHERRY ||
      flag === FLAGS.STRONG_CHERRY ||
      flag === FLAGS.CHANCE_ME ||
      flag === FLAGS.MIDDLE_CHERRY;

    const add = isRare ? this.rollAddGames(true) : weightedPick([
      { games: 5, weight: 50 },
      { games: 10, weight: 30 },
      { games: 20, weight: 15 },
      { games: 30, weight: 5 },
    ], this.rng).games;

    this.atRemain += add;
    this.tokkaTotalAdd += add;
    events.push({ type: 'TOKKA_ADD', games: add, total: this.tokkaTotalAdd, label: `+${add}G！` });

    this.tokkaRemain -= 1;
    // 継続判定（高継続75%）
    if (this.tokkaRemain <= 0 && this.rng() < 0.65) {
      this.tokkaRemain = 1;
    }

    if (this.tokkaRemain <= 0) {
      this.state = STATES.AT;
      events.push({ type: 'TOKKA_END', total: this.tokkaTotalAdd, label: `桜花乱舞 終了（+${this.tokkaTotalAdd}G）` });
    }
  }

  processEnding(events) {
    if (this.yuuriDiff >= GAME_CONSTANTS.YUURI_LIMIT_DIFF) {
      // 有利区間切断 → ツラヌキチャレンジ！
      events.push(this.cutYuuri('DIFF_2400'));
      this.startTsuranuki(events);
    }
  }

  startTsuranuki(events) {
    this.state = STATES.TSURANUKI;
    this.tsuranukiRemain = 5;
    this.tsuranukiWin = false;
    this.tsuranukiChallengeCount += 1;
    events.push({ type: 'TSURANUKI_START', label: '天照チャレンジ（ツラヌキ）！' });
  }

  processTsuranuki(flag, events) {
    const isRare =
      flag === FLAGS.WATERMELON ||
      flag === FLAGS.WEAK_CHERRY ||
      flag === FLAGS.STRONG_CHERRY ||
      flag === FLAGS.CHANCE_ME ||
      flag === FLAGS.MIDDLE_CHERRY;

    if (isRare) {
      this.tsuranukiWin = true;
    }

    this.tsuranukiRemain -= 1;
    if (this.tsuranukiWin || this.tsuranukiRemain <= 0) {
      const win = this.tsuranukiWin || this.rng() < this.cfg.tsuranukiRate;
      if (win) {
        this.tsuranukiSuccessCount += 1;
        this.startSuperAT(events);
      } else {
        this.finishAT(true, events);
      }
    }
  }

  startSuperAT(events) {
    this.state = STATES.SUPER_AT;
    this.superAtHitCount += 1;
    this.superAtSetCount = 1;
    this.superAtRemain = 30 + this.cfg.superAtExtraGames;
    events.push({ type: 'SUPER_AT_START', label: '極・紅蓮ラッシュ 突入！（純増6.5枚/G）' });
  }

  processSuperAT(flag, events) {
    // 2400枚上限チェック
    if (this.yuuriDiff >= GAME_CONSTANTS.YUURI_LIMIT_DIFF) {
      events.push(this.cutYuuri('SUPER_DIFF_2400'));
      this.startTsuranuki(events);
      return;
    }

    this.superAtRemain -= 1;
    const isStrong =
      flag === FLAGS.STRONG_CHERRY ||
      flag === FLAGS.CHANCE_ME ||
      flag === FLAGS.MIDDLE_CHERRY;

    if (isStrong) {
      const add = flag === FLAGS.MIDDLE_CHERRY ? 100 : this.rollAddGames(true);
      this.superAtRemain += add;
      events.push({ type: 'ADD_GAMES', games: add, label: `極乗せ +${add}G！` });
    }

    if (this.superAtRemain <= 0) {
      if (this.rng() < this.cfg.superAtContinue) {
        this.superAtSetCount += 1;
        this.superAtRemain = 25 + this.cfg.superAtExtraGames;
        events.push({ type: 'SUPER_AT_CONTINUE', set: this.superAtSetCount, label: `継続！第${this.superAtSetCount}セット` });
      } else {
        // 終了時にも有利区間を切ってツラヌキ再チャレンジ！
        events.push(this.cutYuuri('SUPER_END'));
        this.startTsuranuki(events);
      }
    }
  }

  finishAT(wasSuper, events) {
    if (this.atCurrentPayout > this.maxSinglePayout) {
      this.maxSinglePayout = this.atCurrentPayout;
    }
    this.hitHistory.unshift({
      g: this.atStartedFromGame,
      payout: this.atCurrentPayout,
      games: this.atCurrentGames,
      super: wasSuper || this.superAtSetCount > 0,
    });
    if (this.hitHistory.length > 30) this.hitHistory.pop();

    this.superAtSetCount = 0;
    this.state = STATES.NORMAL;
    this.mode = pickMode(this.cfg.modeDist, this.rng);
    this.targetGames = this.rollTargetGames(this.mode);
    events.push({
      type: 'AT_END',
      payout: this.atCurrentPayout,
      games: this.atCurrentGames,
      label: `AT終了 獲得 ${this.atCurrentPayout}枚`,
    });
  }

  // 自動で1ゲーム回す（シミュレーター・高速オート用）
  playAutoGame() {
    const start = this.spinStart();
    if (start.blocked) return start;
    // AT中はナビに従う、通常時は順押し
    const order = start.naviOrder || [0, 1, 2];
    const res = this.resolveStop(order);
    return { start, res };
  }

  getSummary() {
    const rtp = this.totalIn > 0 ? (this.totalOut / this.totalIn) * 100 : 0;
    const hitRate = this.firstHitCount > 0 ? (this.normalGames / this.firstHitCount).toFixed(1) : '-';
    return {
      setting: this.setting,
      totalGames: this.totalGames,
      normalGames: this.normalGames,
      atTotalGames: this.atTotalGames,
      totalIn: this.totalIn,
      totalOut: this.totalOut,
      diff: this.totalDiff,
      yuuriDiff: this.yuuriDiff,
      rtp: rtp.toFixed(2),
      hitCount: this.firstHitCount,
      hitRate,
      superAtHitCount: this.superAtHitCount,
      yuuriCutCount: this.yuuriCutCount,
      maxSinglePayout: this.maxSinglePayout,
      isComplete: this.isComplete,
    };
  }
}
