// 『紅蓮ノ刻』 設定・確率・ゲーム定数
export const GAME_CONSTANTS = {
  TITLE: '紅蓮ノ刻',
  BET: 3,
  // 現行スマスロ規制パラメータ
  YUURI_LIMIT_DIFF: 2400,       // 同一有利区間の最大獲得差枚
  ENDING_TRIGGER_DIFF: 2150,    // エンディング開始目安（凹み考慮で差枚+2150〜）
  COMPLETE_DIFF: 19000,         // コンプリート発動（当日差枚+19,000枚）
  // 純増（メダル払出設計の基準値）
  AT_PAYOUT_RATE: 3.2,          // メインAT 純増 3.2枚/G
  SUPER_AT_PAYOUT_RATE: 6.5,    // 上位AT 純増 6.5枚/G
  // 規定G数天井
  CEILINGS: {
    A: 999,
    B: 777,
    CHANCE: 300,
    TENGOKU: 100,
  },
  // 押し順ナビのベル払出
  BELL_PAYOUT_CORRECT: 15,      // 上位AT・AT中のナビ正解ベル（高純増用）
  BELL_PAYOUT_NORMAL: 10,       // 通常時のベル
  BELL_PAYOUT_MISS: 1,          // 押し順不正解
  REPLAY_PAYOUT: 0,             // リプレイは次ゲームBET不要として処理
  WATERMELON_PAYOUT: 5,         // スイカ（瓢箪）
  CHERRY_PAYOUT: 2,             // チェリー（桜花）
};

// 役（フラグ）定義
export const FLAGS = {
  HAZURE: 'HAZURE',
  REPLAY: 'REPLAY',
  BELL_COMMON: 'BELL_COMMON',
  BELL_NAVI_1: 'BELL_NAVI_1',   // 左中右
  BELL_NAVI_2: 'BELL_NAVI_2',   // 左右中
  BELL_NAVI_3: 'BELL_NAVI_3',   // 中左右
  BELL_NAVI_4: 'BELL_NAVI_4',   // 中右左
  BELL_NAVI_5: 'BELL_NAVI_5',   // 右左中
  BELL_NAVI_6: 'BELL_NAVI_6',   // 右中左
  WATERMELON: 'WATERMELON',     // スイカ（弱レア）
  WEAK_CHERRY: 'WEAK_CHERRY',   // 弱チェリー
  STRONG_CHERRY: 'STRONG_CHERRY', // 強チェリー
  CHANCE_ME: 'CHANCE_ME',       // チャンス目（強レア）
  MIDDLE_CHERRY: 'MIDDLE_CHERRY', // 中段チェリー（プレミアム）
  BONUS_7: 'BONUS_7',           // 赤7揃いフラグ（AT確定・前兆本前兆・ナビ）
};

// リール図柄ID
export const SYMBOLS = {
  SEVEN: '7',
  BAR: 'B',
  BELL: 'L',
  REPLAY: 'R',
  WATERMELON: 'W',
  CHERRY: 'C',
};

// 21コマ リール配列（左・中・右）
export const REEL_STRIPS = [
  // 左リール (21コマ)
  [
    '7', 'L', 'R', 'W', 'L', 'R', 'C',
    'B', 'L', 'R', 'W', 'L', 'R', 'L',
    '7', 'R', 'C', 'W', 'L', 'R', 'B',
  ],
  // 中リール (21コマ)
  [
    '7', 'R', 'L', 'W', 'C', 'R', 'L',
    'B', 'R', 'L', 'W', 'R', 'L', 'C',
    '7', 'R', 'L', 'W', 'R', 'L', 'B',
  ],
  // 右リール (21コマ)
  [
    '7', 'L', 'R', 'C', 'W', 'L', 'R',
    'B', 'L', 'R', 'W', 'L', 'R', 'W',
    '7', 'L', 'R', 'C', 'L', 'R', 'B',
  ],
];

// 有効ライン（上段=0, 中段=1, 下段=2）
export const PAY_LINES = [
  { name: '中段', rows: [1, 1, 1] },
  { name: '上段', rows: [0, 0, 0] },
  { name: '下段', rows: [2, 2, 2] },
  { name: '右下がり', rows: [0, 1, 2] },
  { name: '右上がり', rows: [2, 1, 0] },
];

// 設定別テーブル（1〜6）
// 分母 65536 の抽選値
export const SETTING_CONFIG = {
  1: {
    label: '設定 1',
    targetRtp: 97.5,
    modeDist: { A: 0.58, B: 0.24, CHANCE: 0.12, TENGOKU: 0.06 },
    czHitFromWeak: 0.06,
    czHitFromStrong: 0.28,
    czSuccessRate: 0.36,
    atDirectFromStrong: 0.04,
    atInitialGames: 50,
    zoneHitBonus: 0.0,
    addBonusRate: 1.0,
    tokkaFromStrong: 0.22,
    tsuranukiRate: 0.62,
    superAtContinue: 0.80,
    superAtExtraGames: 0,
    bellNaviCommonRate: 0.12, // AT中の15枚ベル発生強化係数
    atBellBonusPayout: 15,
    flags: {
      REPLAY: 8978,        // 約1/7.3
      BELL_COMMON: 1850,   // 約1/35.4
      BELL_NAVI_TOTAL: 19200, // 押し順ベル合計（通常時取りこぼし含む、ベース約31.5G）
      WATERMELON: 680,     // 約1/96
      WEAK_CHERRY: 720,    // 約1/91
      STRONG_CHERRY: 220,  // 約1/298
      CHANCE_ME: 260,      // 約1/252
      MIDDLE_CHERRY: 4,    // 1/16384
    },
  },
  2: {
    label: '設定 2',
    targetRtp: 98.9,
    modeDist: { A: 0.54, B: 0.26, CHANCE: 0.13, TENGOKU: 0.07 },
    czHitFromWeak: 0.065,
    czHitFromStrong: 0.30,
    czSuccessRate: 0.38,
    atDirectFromStrong: 0.05,
    atInitialGames: 50,
    zoneHitBonus: 0.02,
    addBonusRate: 1.04,
    tokkaFromStrong: 0.24,
    tsuranukiRate: 0.64,
    superAtContinue: 0.82,
    superAtExtraGames: 0,
    bellNaviCommonRate: 0.13,
    atBellBonusPayout: 15,
    flags: {
      REPLAY: 8978,
      BELL_COMMON: 1890,
      BELL_NAVI_TOTAL: 19300,
      WATERMELON: 700,
      WEAK_CHERRY: 740,
      STRONG_CHERRY: 228,
      CHANCE_ME: 268,
      MIDDLE_CHERRY: 4,
    },
  },
  3: {
    label: '設定 3',
    targetRtp: 101.2,
    modeDist: { A: 0.48, B: 0.28, CHANCE: 0.15, TENGOKU: 0.09 },
    czHitFromWeak: 0.075,
    czHitFromStrong: 0.33,
    czSuccessRate: 0.41,
    atDirectFromStrong: 0.065,
    atInitialGames: 50,
    zoneHitBonus: 0.04,
    addBonusRate: 1.08,
    tokkaFromStrong: 0.26,
    tsuranukiRate: 0.67,
    superAtContinue: 0.84,
    superAtExtraGames: 0,
    bellNaviCommonRate: 0.14,
    atBellBonusPayout: 15,
    flags: {
      REPLAY: 8978,
      BELL_COMMON: 1930,
      BELL_NAVI_TOTAL: 19450,
      WATERMELON: 720,
      WEAK_CHERRY: 760,
      STRONG_CHERRY: 235,
      CHANCE_ME: 276,
      MIDDLE_CHERRY: 4,
    },
  },
  4: {
    label: '設定 4',
    targetRtp: 105.5,
    modeDist: { A: 0.42, B: 0.30, CHANCE: 0.17, TENGOKU: 0.11 },
    czHitFromWeak: 0.09,
    czHitFromStrong: 0.36,
    czSuccessRate: 0.45,
    atDirectFromStrong: 0.09,
    atInitialGames: 55,
    zoneHitBonus: 0.07,
    addBonusRate: 1.14,
    tokkaFromStrong: 0.29,
    tsuranukiRate: 0.70,
    superAtContinue: 0.85,
    superAtExtraGames: 5,
    bellNaviCommonRate: 0.15,
    atBellBonusPayout: 15,
    flags: {
      REPLAY: 8978,
      BELL_COMMON: 1980,
      BELL_NAVI_TOTAL: 19650,
      WATERMELON: 750,
      WEAK_CHERRY: 790,
      STRONG_CHERRY: 245,
      CHANCE_ME: 285,
      MIDDLE_CHERRY: 4,
    },
  },
  5: {
    label: '設定 5',
    targetRtp: 110.2,
    modeDist: { A: 0.35, B: 0.30, CHANCE: 0.20, TENGOKU: 0.15 },
    czHitFromWeak: 0.105,
    czHitFromStrong: 0.40,
    czSuccessRate: 0.49,
    atDirectFromStrong: 0.12,
    atInitialGames: 60,
    zoneHitBonus: 0.10,
    addBonusRate: 1.22,
    tokkaFromStrong: 0.33,
    tsuranukiRate: 0.74,
    superAtContinue: 0.87,
    superAtExtraGames: 5,
    bellNaviCommonRate: 0.16,
    atBellBonusPayout: 15,
    flags: {
      REPLAY: 8978,
      BELL_COMMON: 2020,
      BELL_NAVI_TOTAL: 19850,
      WATERMELON: 780,
      WEAK_CHERRY: 820,
      STRONG_CHERRY: 258,
      CHANCE_ME: 298,
      MIDDLE_CHERRY: 4,
    },
  },
  6: {
    label: '設定 6',
    targetRtp: 114.9,
    modeDist: { A: 0.26, B: 0.30, CHANCE: 0.24, TENGOKU: 0.20 },
    czHitFromWeak: 0.125,
    czHitFromStrong: 0.45,
    czSuccessRate: 0.54,
    atDirectFromStrong: 0.16,
    atInitialGames: 65,
    zoneHitBonus: 0.14,
    addBonusRate: 1.32,
    tokkaFromStrong: 0.38,
    tsuranukiRate: 0.78,
    superAtContinue: 0.89,
    superAtExtraGames: 10,
    bellNaviCommonRate: 0.17,
    atBellBonusPayout: 15,
    flags: {
      REPLAY: 8978,
      BELL_COMMON: 2060,
      BELL_NAVI_TOTAL: 20050,
      WATERMELON: 810,
      WEAK_CHERRY: 850,
      STRONG_CHERRY: 270,
      CHANCE_ME: 310,
      MIDDLE_CHERRY: 4,
    },
  },
};

// モード別 規定ゲーム数振り分け（ゾーン当選）
export const G_ZONE_DIST = {
  A: [
    { games: 100, weight: 8 },
    { games: 200, weight: 12 },
    { games: 300, weight: 14 },
    { games: 400, weight: 10 },
    { games: 500, weight: 16 },
    { games: 600, weight: 8 },
    { games: 700, weight: 12 },
    { games: 999, weight: 20 },
  ],
  B: [
    { games: 100, weight: 14 },
    { games: 200, weight: 16 },
    { games: 300, weight: 18 },
    { games: 400, weight: 12 },
    { games: 500, weight: 16 },
    { games: 777, weight: 24 },
  ],
  CHANCE: [
    { games: 100, weight: 32 },
    { games: 200, weight: 36 },
    { games: 300, weight: 32 },
  ],
  TENGOKU: [
    { games: 32, weight: 25 },
    { games: 64, weight: 35 },
    { games: 100, weight: 40 },
  ],
};

// 押し順マップ（ナビ番号 → 停止順インデックス 0=左,1=中,2=右）
export const NAVI_ORDER_MAP = {
  BELL_NAVI_1: [0, 1, 2],
  BELL_NAVI_2: [0, 2, 1],
  BELL_NAVI_3: [1, 0, 2],
  BELL_NAVI_4: [1, 2, 0],
  BELL_NAVI_5: [2, 0, 1],
  BELL_NAVI_6: [2, 1, 0],
};

export const NAVI_FLAGS = Object.keys(NAVI_ORDER_MAP);
