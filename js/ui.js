// 『紅蓮ノ刻』 スランプグラフ描画・UI更新ヘルパー
import { STATES } from './engine.js';
import { GAME_CONSTANTS } from './config.js';

export const STATE_LABELS = {
  [STATES.NORMAL]: { name: '通常時', cls: 'state-normal', sub: '規定G数・レア役でATを狙え' },
  [STATES.ZENCHO]: { name: '百鬼夜行', cls: 'state-zencho', sub: '前兆ステージ！期待度UP' },
  [STATES.CZ]: { name: '鬼斬りチャレンジ', cls: 'state-cz', sub: '斬撃でATを掴み取れ！' },
  [STATES.AT_INTRO]: { name: 'AT確定', cls: 'state-at', sub: '赤7を狙え！' },
  [STATES.AT]: { name: '紅蓮ラッシュ', cls: 'state-at', sub: '純増 3.2枚/G' },
  [STATES.TOKKA]: { name: '桜花乱舞', cls: 'state-tokka', sub: '毎ゲーム上乗せ特化ゾーン！' },
  [STATES.ENDING]: { name: '終焉ノ刻', cls: 'state-ending', sub: '差枚上限到達でツラヌキ突入！' },
  [STATES.TSURANUKI]: { name: '天照チャレンジ', cls: 'state-tsuranuki', sub: '突破で極・紅蓮ラッシュ！' },
  [STATES.SUPER_AT]: { name: '極・紅蓮ラッシュ', cls: 'state-super', sub: '純増 6.5枚/G・高継続ループ！' },
  [STATES.COMPLETE]: { name: 'コンプリート', cls: 'state-complete', sub: '当日差枚 +19,000枚 達成！' },
};

export function drawSlumpGraph(canvas, history) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(200, Math.floor((rect.width || 320) * dpr));
  const h = Math.max(90, Math.floor((rect.height || 120) * dpr));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }

  ctx.clearRect(0, 0, w, h);

  // 背景
  ctx.fillStyle = '#0e0b0a';
  ctx.fillRect(0, 0, w, h);

  const pts = history.length >= 2 ? history : [0, 0];
  let minV = Math.min(-2000, ...pts);
  let maxV = Math.max(3000, ...pts);
  const pad = Math.max(500, (maxV - minV) * 0.12);
  minV -= pad;
  maxV += pad;

  const mapX = (i) => (i / Math.max(1, pts.length - 1)) * (w - 16) + 8;
  const mapY = (v) => h - 10 - ((v - minV) / (maxV - minV)) * (h - 20);

  // 水平グリッド（+19000 / +10000 / +5000 / 0 / -2000）
  const grids = [
    { v: 0, color: 'rgba(255, 255, 255, 0.35)', dash: [] },
    { v: 2400, color: 'rgba(245, 158, 11, 0.25)', dash: [4, 4] },
    { v: 5000, color: 'rgba(255, 255, 255, 0.12)', dash: [3, 4] },
    { v: 10000, color: 'rgba(255, 255, 255, 0.12)', dash: [3, 4] },
    { v: 19000, color: 'rgba(244, 63, 94, 0.45)', dash: [6, 3] },
    { v: -2000, color: 'rgba(255, 255, 255, 0.12)', dash: [3, 4] },
  ];

  ctx.font = `${Math.round(10 * dpr)}px sans-serif`;
  ctx.textBaseline = 'middle';
  for (const g of grids) {
    if (g.v < minV || g.v > maxV) continue;
    const y = mapY(g.v);
    ctx.save();
    ctx.strokeStyle = g.color;
    ctx.lineWidth = g.v === 0 ? 1.5 : 1;
    ctx.setLineDash(g.dash);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
    ctx.restore();
    if (g.v === 0 || g.v === 2400 || g.v === 19000 || g.v === -2000) {
      ctx.fillStyle = 'rgba(255, 240, 200, 0.55)';
      ctx.fillText(g.v > 0 ? `+${g.v}` : `${g.v}`, 6, y - 6 * dpr);
    }
  }

  // スランプ折れ線
  const latest = pts[pts.length - 1];
  const lineColor = latest >= 0 ? '#ef4444' : '#38bdf8';
  ctx.save();
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 2.2 * dpr;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  pts.forEach((v, i) => {
    const x = mapX(i);
    const y = mapY(v);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.restore();

  // 現在値ラベル
  ctx.fillStyle = latest >= 0 ? '#fca5a5' : '#bae6fd';
  ctx.font = `bold ${Math.round(11 * dpr)}px monospace`;
  ctx.textAlign = 'right';
  const sign = latest >= 0 ? '+' : '';
  ctx.fillText(`${sign}${latest.toLocaleString()}枚`, w - 8, 12 * dpr);
}

export function formatYuuriBar(yuuriDiff) {
  const pct = Math.max(0, Math.min(100, (yuuriDiff / GAME_CONSTANTS.YUURI_LIMIT_DIFF) * 100));
  return pct;
}
