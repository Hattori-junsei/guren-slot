// 『紅蓮ノ刻』 21コマ リール描画・最大4コマスベリ制御
import { REEL_STRIPS, FLAGS, SYMBOLS, PAY_LINES, NAVI_ORDER_MAP } from './config.js';

const STRIP_LEN = 21;
const VISIBLE_ROWS = 3;
const MAX_SLIP = 4;

// 図柄のオフスクリーンCanvasキャッシュ（高解像度・高速描画）
function createSymbolSprites(width, height) {
  const sprites = {};
  const types = Object.values(SYMBOLS);

  for (const sym of types) {
    const c = document.createElement('canvas');
    c.width = width;
    c.height = height;
    const ctx = c.getContext('2d');

    // 背景（わずかな和紙調クリーム）
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, '#fcf7e8');
    bgGrad.addColorStop(0.5, '#fffdf5');
    bgGrad.addColorStop(1, '#efe4c8');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // 上下の薄い仕切り線
    ctx.strokeStyle = 'rgba(120, 88, 45, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 1);
    ctx.lineTo(width, 1);
    ctx.stroke();

    const cx = width / 2;
    const cy = height / 2;
    const unit = Math.min(width, height);

    if (sym === SYMBOLS.SEVEN) {
      // 紅蓮の赤7（横幅を大きくして高速回転中でも目押ししやすい塊感）
      ctx.save();
      ctx.shadowColor = 'rgba(220, 38, 38, 0.55)';
      ctx.shadowBlur = 10;
      const g = ctx.createLinearGradient(cx - width * 0.4, cy - height * 0.4, cx + width * 0.4, cy + height * 0.4);
      g.addColorStop(0, '#ff4d4d');
      g.addColorStop(0.5, '#c8102e');
      g.addColorStop(1, '#6e000e');
      ctx.fillStyle = g;
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = Math.max(3, Math.min(width, height) * 0.055);
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - width * 0.40, cy - height * 0.38);
      ctx.lineTo(cx + width * 0.40, cy - height * 0.38);
      ctx.lineTo(cx + width * 0.36, cy - height * 0.14);
      ctx.lineTo(cx + width * 0.06, cy + height * 0.40);
      ctx.lineTo(cx - width * 0.18, cy + height * 0.40);
      ctx.lineTo(cx + width * 0.11, cy - height * 0.12);
      ctx.lineTo(cx - width * 0.36, cy - height * 0.12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(255, 244, 196, 0.95)';
      ctx.font = `900 ${Math.round(Math.min(height * 0.24, width * 0.17))}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('紅蓮', cx - width * 0.08, cy - height * 0.25);
      ctx.restore();
    } else if (sym === SYMBOLS.BAR) {
      // 黒漆の鬼札 BAR（横幅いっぱいで目押ししやすい帯型）
      ctx.save();
      const rw = width * 0.86;
      const rh = height * 0.62;
      const rx = cx - rw / 2;
      const ry = cy - rh / 2;
      const grad = ctx.createLinearGradient(rx, ry, rx, ry + rh);
      grad.addColorStop(0, '#2a2220');
      grad.addColorStop(0.5, '#0b0807');
      grad.addColorStop(1, '#261b18');
      ctx.fillStyle = grad;
      roundRect(ctx, rx, ry, rw, rh, 10);
      ctx.fill();
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = Math.max(3, Math.min(width, height) * 0.05);
      ctx.stroke();
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2;
      roundRect(ctx, rx + 5, ry + 5, rw - 10, rh - 10, 6);
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.font = `900 ${Math.round(Math.min(height * 0.36, width * 0.24))}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('鬼 刻', cx, cy + 1);
      ctx.restore();
    } else if (sym === SYMBOLS.BELL) {
      // 黄金の小判
      ctx.save();
      const g = ctx.createLinearGradient(cx - unit * 0.22, cy - unit * 0.34, cx + unit * 0.22, cy + unit * 0.34);
      g.addColorStop(0, '#fff2a6');
      g.addColorStop(0.4, '#eab308');
      g.addColorStop(0.8, '#b45309');
      g.addColorStop(1, '#fde047');
      ctx.fillStyle = g;
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = Math.max(2, unit * 0.03);
      ctx.beginPath();
      ctx.ellipse(cx, cy, unit * 0.22, unit * 0.33, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 茣蓙目
      ctx.strokeStyle = 'rgba(120, 53, 15, 0.35)';
      ctx.lineWidth = 1.5;
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(cx - unit * 0.14, cy + i * unit * 0.075);
        ctx.lineTo(cx + unit * 0.14, cy + i * unit * 0.075);
        ctx.stroke();
      }
      ctx.fillStyle = '#78350f';
      ctx.font = `bold ${Math.round(unit * 0.16)}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('拾両', cx, cy);
      ctx.restore();
    } else if (sym === SYMBOLS.REPLAY) {
      // 翡翠・瑠璃の勾玉（リプレイ）
      ctx.save();
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = Math.max(3, unit * 0.05);
      ctx.beginPath();
      ctx.arc(cx, cy, unit * 0.28, 0, Math.PI * 2);
      ctx.stroke();
      const g = ctx.createRadialGradient(cx - 4, cy - 6, 3, cx, cy, unit * 0.26);
      g.addColorStop(0, '#bae6fd');
      g.addColorStop(0.5, '#0ea5e9');
      g.addColorStop(1, '#0369a1');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy - unit * 0.04, unit * 0.18, Math.PI * 0.1, Math.PI * 1.9);
      ctx.quadraticCurveTo(cx + unit * 0.25, cy + unit * 0.22, cx + unit * 0.02, cy + unit * 0.24);
      ctx.quadraticCurveTo(cx + unit * 0.08, cy + unit * 0.08, cx - unit * 0.02, cy + unit * 0.08);
      ctx.fill();
      // 穴
      ctx.fillStyle = '#fffdf5';
      ctx.beginPath();
      ctx.arc(cx - unit * 0.02, cy - unit * 0.08, unit * 0.045, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (sym === SYMBOLS.WATERMELON) {
      // 瓢箪（スイカ枠）
      ctx.save();
      const g = ctx.createLinearGradient(cx - unit * 0.2, cy - unit * 0.3, cx + unit * 0.2, cy + unit * 0.3);
      g.addColorStop(0, '#4ade80');
      g.addColorStop(0.5, '#15803d');
      g.addColorStop(1, '#064e3b');
      ctx.fillStyle = g;
      ctx.strokeStyle = '#052e16';
      ctx.lineWidth = Math.max(2, unit * 0.03);
      // 上玉
      ctx.beginPath();
      ctx.arc(cx, cy - unit * 0.15, unit * 0.13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 下玉
      ctx.beginPath();
      ctx.arc(cx, cy + unit * 0.13, unit * 0.21, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 赤い紐
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = Math.max(3, unit * 0.04);
      ctx.beginPath();
      ctx.moveTo(cx - unit * 0.14, cy - unit * 0.04);
      ctx.lineTo(cx + unit * 0.14, cy - unit * 0.04);
      ctx.stroke();
      ctx.restore();
    } else if (sym === SYMBOLS.CHERRY) {
      // 桜花（チェリー枠）
      ctx.save();
      ctx.translate(cx, cy);
      for (let i = 0; i < 5; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI * 2) / 5 - Math.PI / 2);
        const g = ctx.createLinearGradient(0, -unit * 0.05, 0, -unit * 0.33);
        g.addColorStop(0, '#fda4af');
        g.addColorStop(0.6, '#f43f5e');
        g.addColorStop(1, '#be123c');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-unit * 0.16, -unit * 0.12, -unit * 0.13, -unit * 0.34, -unit * 0.03, -unit * 0.31);
        ctx.lineTo(0, -unit * 0.24);
        ctx.lineTo(unit * 0.03, -unit * 0.31);
        ctx.bezierCurveTo(unit * 0.13, -unit * 0.34, unit * 0.16, -unit * 0.12, 0, 0);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(0, 0, unit * 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    sprites[sym] = c;
  }

  return sprites;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function getSymbolAt(reelIdx, pos) {
  const strip = REEL_STRIPS[reelIdx];
  return strip[((pos % STRIP_LEN) + STRIP_LEN) % STRIP_LEN];
}

// 停止位置 pos を上段としたときの上・中・下段の3図柄を返す
function getWindow(reelIdx, topPos) {
  return [
    getSymbolAt(reelIdx, topPos),
    getSymbolAt(reelIdx, topPos + 1),
    getSymbolAt(reelIdx, topPos + 2),
  ];
}

// スベリ制御：押下位置から0〜4コマ先まで調べて、成立フラグに最適な停止位置を返す
function chooseStopPosition(reelIdx, pressedTopPos, flag, stopOrderSoFar, stoppedTopPos, currentStopIdx) {
  const candidates = [];
  for (let slip = 0; slip <= MAX_SLIP; slip++) {
    candidates.push((pressedTopPos - slip + STRIP_LEN) % STRIP_LEN);
  }
  // ※回転方向は上から下へ流れるため、押下後に下方向へズレる＝indexが減少する方向

  const targetOrder = NAVI_ORDER_MAP[flag] || null;
  const isBellFlag = flag === FLAGS.BELL_COMMON || Boolean(targetOrder);
  // これまでの停止順＋今回のリールが、ナビ順の先頭から完全一致しているか判定
  const isNaviMatchedSoFar = (() => {
    if (!targetOrder) return false;
    for (let i = 0; i < stopOrderSoFar.length; i++) {
      if (stopOrderSoFar[i] !== targetOrder[i]) return false;
    }
    return targetOrder[stopOrderSoFar.length] === reelIdx;
  })();

  const isCherryFlag =
    flag === FLAGS.WEAK_CHERRY ||
    flag === FLAGS.STRONG_CHERRY ||
    flag === FLAGS.MIDDLE_CHERRY;

  // 成立役として揃ってよい図柄（これ以外の3つ揃いは矛盾なので禁止）
  let expectedAlignedSym = null;
  if (flag === FLAGS.BONUS_7) expectedAlignedSym = SYMBOLS.SEVEN;
  else if (flag === FLAGS.WATERMELON) expectedAlignedSym = SYMBOLS.WATERMELON;
  else if (flag === FLAGS.REPLAY) expectedAlignedSym = SYMBOLS.REPLAY;
  else if (flag === FLAGS.BELL_COMMON || (targetOrder && isNaviMatchedSoFar)) {
    expectedAlignedSym = SYMBOLS.BELL;
  }

  // 既に確定しているリールの出目を取得
  const getExisting = (rIdx, row) => {
    if (stoppedTopPos[rIdx] === null) return null;
    return getSymbolAt(rIdx, stoppedTopPos[rIdx] + row);
  };

  // スコアリング関数
  let bestPos = candidates[0];
  let bestScore = -99999;

  for (const pos of candidates) {
    const win = getWindow(reelIdx, pos);
    let score = 0;

    if (flag === FLAGS.BONUS_7) {
      if (win[1] === SYMBOLS.SEVEN) score += 100;
      else if (win.includes(SYMBOLS.SEVEN)) score += 30;
    } else if (flag === FLAGS.MIDDLE_CHERRY) {
      if (reelIdx === 0 && win[1] === SYMBOLS.CHERRY) score += 140;
      if (reelIdx === 2 && (win[1] === SYMBOLS.SEVEN || win[1] === SYMBOLS.BAR)) score += 40;
    } else if (flag === FLAGS.STRONG_CHERRY) {
      if (reelIdx === 0 && (win[0] === SYMBOLS.CHERRY || win[2] === SYMBOLS.CHERRY)) score += 120;
      if (reelIdx === 0 && win[1] === SYMBOLS.CHERRY) score -= 200;
      if (reelIdx === 2 && (win[1] === SYMBOLS.SEVEN || win[1] === SYMBOLS.BAR || win[2] === SYMBOLS.SEVEN)) score += 60;
    } else if (flag === FLAGS.WEAK_CHERRY) {
      if (reelIdx === 0 && (win[0] === SYMBOLS.CHERRY || win[2] === SYMBOLS.CHERRY)) score += 120;
      if (reelIdx === 0 && win[1] === SYMBOLS.CHERRY) score -= 200;
      if (reelIdx === 2 && win[1] !== SYMBOLS.SEVEN && win[1] !== SYMBOLS.BAR) score += 30;
    } else if (flag === FLAGS.WATERMELON) {
      if (win.includes(SYMBOLS.WATERMELON)) score += 45;
      for (const line of PAY_LINES) {
        const mySym = win[line.rows[reelIdx]];
        if (mySym !== SYMBOLS.WATERMELON) continue;
        let matches = 1;
        for (let r = 0; r < 3; r++) {
          if (r !== reelIdx && getExisting(r, line.rows[r]) === SYMBOLS.WATERMELON) matches++;
        }
        score += matches * 45;
      }
    } else if (flag === FLAGS.REPLAY) {
      for (const line of PAY_LINES) {
        const mySym = win[line.rows[reelIdx]];
        if (mySym !== SYMBOLS.REPLAY) continue;
        let matches = 1;
        for (let r = 0; r < 3; r++) {
          if (r !== reelIdx && getExisting(r, line.rows[r]) === SYMBOLS.REPLAY) matches++;
        }
        score += matches * 40 + (line.name === '中段' ? 12 : 0);
      }
    } else if (flag === FLAGS.BELL_COMMON || (isBellFlag && isNaviMatchedSoFar)) {
      for (const line of PAY_LINES) {
        const mySym = win[line.rows[reelIdx]];
        if (mySym !== SYMBOLS.BELL) continue;
        let matches = 1;
        for (let r = 0; r < 3; r++) {
          if (r !== reelIdx && getExisting(r, line.rows[r]) === SYMBOLS.BELL) matches++;
        }
        score += matches * 42 + (line.name === '中段' ? 15 : 0);
      }
    } else if (isBellFlag && !isNaviMatchedSoFar) {
      if (win[1] !== SYMBOLS.BELL) score += 10;
    } else if (flag === FLAGS.CHANCE_ME) {
      if (reelIdx === 0 && win[1] === SYMBOLS.SEVEN) score += 15;
    }

    // === 矛盾防止ガード（全フラグ共通） ===
    // 1) チェリー非成立時に左リールへチェリーを絶対に出さない
    if (!isCherryFlag && reelIdx === 0 && win.includes(SYMBOLS.CHERRY)) {
      score -= 400;
    }
    // 2) 第3停止時：成立役以外の3つ揃いは全ライン徹底排除！
    if (stopOrderSoFar.length === 2) {
      for (const line of PAY_LINES) {
        const syms = [0, 1, 2].map((r) =>
          r === reelIdx ? win[line.rows[r]] : getExisting(r, line.rows[r])
        );
        if (syms[0] && syms[0] === syms[1] && syms[1] === syms[2]) {
          if (syms[0] === expectedAlignedSym) {
            score += 120; // 成立役が正しく揃うラインは加点
          } else {
            score -= 800; // 別役が揃う矛盾ラインは超絶ペナルティ
          }
        }
      }
    }

    // 少ないスベリを少し優先（自然な制御）
    const slip = (pressedTopPos - pos + STRIP_LEN) % STRIP_LEN;
    score -= slip * 0.5;

    if (score > bestScore) {
      bestScore = score;
      bestPos = pos;
    }
  }

  return bestPos;
}

export class ReelController {
  constructor(canvases) {
    this.canvases = canvases; // [left, mid, right]
    this.ctxs = canvases.map((c) => c.getContext('2d'));
    this.positions = [0, 0, 0]; // 浮動小数点のリール上端インデックス
    this.spinning = [false, false, false];
    this.stoppedTopPos = [0, 0, 0];
    this.bounceOffsets = [0, 0, 0];
    this.bounceVels = [0, 0, 0];
    this.stopOrder = [];
    this.currentFlag = FLAGS.HAZURE;
    this.flashLines = [];
    this.flashTimer = 0;

    // 回転速度（コマ/秒）：実機規定 79.7回転/分 = 27.9コマ/秒（1周 約0.753秒）
    this.speed = 27.9;

    this.resize();
    this.render();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const firstRect = this.canvases[0].getBoundingClientRect();
    const w = Math.max(80, Math.floor((firstRect.width || 110) * dpr));
    const h = Math.max(180, Math.floor((firstRect.height || 240) * dpr));

    this.cellW = w;
    this.cellH = Math.floor(h / VISIBLE_ROWS);

    for (const c of this.canvases) {
      c.width = w;
      c.height = h;
    }
    this.sprites = createSymbolSprites(this.cellW, this.cellH);
  }

  startSpin(flag) {
    this.currentFlag = flag;
    this.spinning = [true, true, true];
    this.stoppedTopPos = [null, null, null];
    this.stopOrder = [];
    this.flashLines = [];
    this.flashTimer = 0;
  }

  stopReel(reelIdx) {
    if (!this.spinning[reelIdx]) return null;
    const pressedTopPos = Math.floor(this.positions[reelIdx]) % STRIP_LEN;
    const targetTopPos = chooseStopPosition(
      reelIdx,
      pressedTopPos,
      this.currentFlag,
      this.stopOrder,
      this.stoppedTopPos,
      this.stopOrder.length
    );

    const slip = (pressedTopPos - targetTopPos + STRIP_LEN) % STRIP_LEN;
    this.positions[reelIdx] = targetTopPos;
    this.stoppedTopPos[reelIdx] = targetTopPos;
    this.spinning[reelIdx] = false;
    this.stopOrder.push(reelIdx);
    // 停止時の実機風ガコン反動
    this.bounceOffsets[reelIdx] = 10;
    this.bounceVels[reelIdx] = 0;

    const allStopped = this.spinning.every((s) => !s);
    if (allStopped) {
      this.detectWinningLines();
    }

    return {
      reelIdx,
      slip,
      stopOrder: [...this.stopOrder],
      allStopped,
      symbols: getWindow(reelIdx, targetTopPos),
    };
  }

  detectWinningLines() {
    this.flashLines = [];
    if (this.currentFlag === FLAGS.HAZURE || this.currentFlag === FLAGS.CHANCE_ME) {
      return;
    }
    // 角チェリー / 中段チェリー
    if (
      this.currentFlag === FLAGS.WEAK_CHERRY ||
      this.currentFlag === FLAGS.STRONG_CHERRY ||
      this.currentFlag === FLAGS.MIDDLE_CHERRY
    ) {
      const leftWin = getWindow(0, this.stoppedTopPos[0]);
      const row = leftWin.indexOf(SYMBOLS.CHERRY);
      if (row !== -1) {
        this.flashLines.push({ rows: [row, row, row], cherryOnly: true });
        this.flashTimer = 1.1;
      }
      return;
    }
    // 3つ揃いライン探索
    for (const line of PAY_LINES) {
      const s0 = getSymbolAt(0, this.stoppedTopPos[0] + line.rows[0]);
      const s1 = getSymbolAt(1, this.stoppedTopPos[1] + line.rows[1]);
      const s2 = getSymbolAt(2, this.stoppedTopPos[2] + line.rows[2]);
      if (s0 === s1 && s1 === s2) {
        this.flashLines.push({ rows: line.rows, cherryOnly: false });
        this.flashTimer = 1.1;
      }
    }
  }

  snapStopAll() {
    // オート・高速停止用
    for (let i = 0; i < 3; i++) {
      if (this.spinning[i]) this.stopReel(i);
    }
  }

  update(dt) {
    let changed = false;
    for (let i = 0; i < 3; i++) {
      if (this.spinning[i]) {
        // 上から下へ流れる＝indexを減少させる
        this.positions[i] = (this.positions[i] - this.speed * dt + STRIP_LEN * 10) % STRIP_LEN;
        changed = true;
      } else if (Math.abs(this.bounceOffsets[i]) > 0.2 || Math.abs(this.bounceVels[i]) > 0.2) {
        // バネ減衰
        const k = 280;
        const damp = 18;
        const acc = -k * this.bounceOffsets[i] - damp * this.bounceVels[i];
        this.bounceVels[i] += acc * dt;
        this.bounceOffsets[i] += this.bounceVels[i] * dt;
        changed = true;
      } else {
        this.bounceOffsets[i] = 0;
        this.bounceVels[i] = 0;
      }
    }
    if (this.flashTimer > 0) {
      this.flashTimer = Math.max(0, this.flashTimer - dt);
      changed = true;
    }
    if (changed) {
      this.render();
    }
  }

  render() {
    for (let i = 0; i < 3; i++) {
      const ctx = this.ctxs[i];
      const w = this.canvases[i].width;
      const h = this.canvases[i].height;
      ctx.clearRect(0, 0, w, h);

      const pos = this.positions[i];
      const baseIdx = Math.floor(pos);
      const frac = pos - baseIdx;
      const yOffset = -frac * this.cellH + this.bounceOffsets[i];

      // 描画範囲（前後1コマ余裕を持たせる）
      for (let row = -1; row <= VISIBLE_ROWS; row++) {
        const sym = getSymbolAt(i, baseIdx + row);
        const sprite = this.sprites[sym];
        const drawY = Math.round(row * this.cellH + yOffset);
        if (sprite) {
          ctx.drawImage(sprite, 0, drawY, this.cellW, this.cellH);
        }
      }

      // 回転中のわずかなモーションブラー感（縦グラデーション）
      if (this.spinning[i]) {
        ctx.fillStyle = 'rgba(255, 250, 235, 0.16)';
        ctx.fillRect(0, 0, w, h);
      }

      // 入賞フラッシュハイライト
      if (this.flashTimer > 0 && Math.floor(this.flashTimer * 12) % 2 === 0) {
        for (const fl of this.flashLines) {
          if (fl.cherryOnly && i !== 0) continue;
          const r = fl.rows[i];
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 6;
          ctx.strokeRect(3, r * this.cellH + 3, w - 6, this.cellH - 6);
          ctx.fillStyle = 'rgba(251, 191, 36, 0.22)';
          ctx.fillRect(0, r * this.cellH, w, this.cellH);
        }
      }

      // リール枠の上下シャドウ（筒の丸み表現）
      const topShadow = ctx.createLinearGradient(0, 0, 0, h * 0.2);
      topShadow.addColorStop(0, 'rgba(0, 0, 0, 0.58)');
      topShadow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = topShadow;
      ctx.fillRect(0, 0, w, h * 0.2);

      const botShadow = ctx.createLinearGradient(0, h * 0.8, 0, h);
      botShadow.addColorStop(0, 'rgba(0, 0, 0, 0)');
      botShadow.addColorStop(1, 'rgba(0, 0, 0, 0.58)');
      ctx.fillStyle = botShadow;
      ctx.fillRect(0, h * 0.8, w, h * 0.2);
    }
  }
}
