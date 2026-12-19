// 出玉率・スペック検証用シミュレーター（Node.js 実行可能）
import { SlotEngine } from './engine.js';
import { SETTING_CONFIG } from './config.js';

const DAYS = 20;
const GAMES_PER_DAY = 7000;

console.log('=== 『紅蓮ノ刻』 設定1〜6 出玉率シミュレーション ===');
console.log(`(${DAYS}日 × ${GAMES_PER_DAY}G = 合計 ${DAYS * GAMES_PER_DAY}G/設定)`);
console.log('');

for (let s = 1; s <= 6; s++) {
  let totalIn = 0;
  let totalOut = 0;
  let totalNormal = 0;
  let totalHits = 0;
  let totalCuts = 0;
  let completeDays = 0;
  let maxDayDiff = -999999;

  for (let d = 0; d < DAYS; d++) {
    const engine = new SlotEngine(s);
    for (let g = 0; g < GAMES_PER_DAY; g++) {
      const r = engine.playAutoGame();
      if (r.blocked) {
        completeDays++;
        break;
      }
    }
    const sum = engine.getSummary();
    totalIn += sum.totalIn;
    totalOut += sum.totalOut;
    totalNormal += sum.normalGames;
    totalHits += sum.hitCount;
    totalCuts += sum.yuuriCutCount;
    if (sum.diff > maxDayDiff) maxDayDiff = sum.diff;
  }

  const rtp = (totalOut / totalIn) * 100;
  const hitRate = totalHits > 0 ? totalNormal / totalHits : 0;
  const target = SETTING_CONFIG[s].targetRtp;
  console.log(
    `設定${s} | 実測出玉率: ${rtp.toFixed(2)}% (目標 ${target.toFixed(1)}%) | ` +
    `初当: 1/${hitRate.toFixed(1)} | ツラヌキ切断: ${totalCuts}回 | ` +
    `最大日差枚: +${maxDayDiff} | コンプ: ${completeDays}日`
  );
}
