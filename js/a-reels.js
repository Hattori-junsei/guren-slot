// 『宵桜』 Aタイプ専用 21コマリール描画・こだわり4コマスベリ制御
import {
  A_CONSTANTS,
  A_SYMBOLS,
  A_PAY_LINES,
  getASymbolAt,
  getAWindow,
  chooseAStopPosition,
} from './a-type.js';

const STRIP_LEN = A_CONSTANTS.STRIP_LEN;
const VISIBLE_ROWS = 3;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function createASprites(width, height) {
  const sprites = {};
  const types = Object.values(A_SYMBOLS);

  for (const sym of types) {
    const c = document.createElement('canvas');
    c.width = width;
    c.height = height;
    const ctx = c.getContext('2d');

    // 和紙クリーム背景
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#faf3e6');
    bg.addColorStop(0.5, '#fffdf9');
    bg.addColorStop(1, '#ede0cc');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = 'rgba(120, 88, 45, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 1);
    ctx.lineTo(width, 1);
    ctx.stroke();

    const cx = width / 2;
    const cy = height / 2;
    const unit = Math.min(width, height);

    if (sym === A_SYMBOLS.RED7 || sym === A_SYMBOLS.BLUE7) {
      const isRed = sym === A_SYMBOLS.RED7;
      ctx.save();
      ctx.shadowColor = isRed ? 'rgba(220,38,38,0.5)' : 'rgba(37,99,235,0.5)';
      ctx.shadowBlur = 10;
      const g = ctx.createLinearGradient(cx - width * 0.4, cy - height * 0.4, cx + width * 0.4, cy + height * 0.4);
      if (isRed) {
        g.addColorStop(0, '#ff5c77');
        g.addColorStop(0.5, '#d11232');
        g.addColorStop(1, '#6f0013');
      } else {
        g.addColorStop(0, '#7dd3fc');
        g.addColorStop(0.5, '#2563eb');
        g.addColorStop(1, '#1e1b4b');
      }
      ctx.fillStyle = g;
      ctx.strokeStyle = isRed ? '#fde047' : '#e0f2fe';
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
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.font = `900 ${Math.round(Math.min(height * 0.24, width * 0.17))}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(isRed ? '宵桜' : '青七', cx - width * 0.08, cy - height * 0.25);
      ctx.restore();
    } else if (sym === A_SYMBOLS.BAR) {
      ctx.save();
      const rw = width * 0.86;
      const rh = height * 0.62;
      const rx = cx - rw / 2;
      const ry = cy - rh / 2;
      ctx.fillStyle = '#120b0f';
      roundRect(ctx, rx, ry, rw, rh, 10);
      ctx.fill();
      ctx.strokeStyle = '#f9a8d4';
      ctx.lineWidth = Math.max(3, Math.min(width, height) * 0.05);
      ctx.stroke();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.5;
      roundRect(ctx, rx + 5, ry + 5, rw - 10, rh - 10, 6);
      ctx.stroke();
      ctx.fillStyle = '#fce7f3';
      ctx.font = `900 ${Math.round(Math.min(height * 0.38, width * 0.26))}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('BAR', cx, cy + 1);
      ctx.restore();
    } else if (sym === A_SYMBOLS.BELL) {
      ctx.save();
      const g = ctx.createLinearGradient(cx - unit * 0.22, cy - unit * 0.34, cx + unit * 0.22, cy + unit * 0.34);
      g.addColorStop(0, '#fff2a6');
      g.addColorStop(0.5, '#eab308');
      g.addColorStop(1, '#a16207');
      ctx.fillStyle = g;
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = Math.max(2, unit * 0.03);
      ctx.beginPath();
      ctx.ellipse(cx, cy, unit * 0.21, unit * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#713f12';
      ctx.font = `bold ${Math.round(unit * 0.16)}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('八両', cx, cy);
      ctx.restore();
    } else if (sym === A_SYMBOLS.REPLAY) {
      ctx.save();
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = Math.max(3, unit * 0.05);
      ctx.beginPath();
      ctx.arc(cx, cy, unit * 0.27, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath();
      ctx.arc(cx, cy - unit * 0.04, unit * 0.17, Math.PI * 0.1, Math.PI * 1.9);
      ctx.quadraticCurveTo(cx + unit * 0.24, cy + unit * 0.22, cx + unit * 0.02, cy + unit * 0.24);
      ctx.quadraticCurveTo(cx + unit * 0.08, cy + unit * 0.08, cx - unit * 0.02, cy + unit * 0.08);
      ctx.fill();
      ctx.fillStyle = '#fffdf9';
      ctx.beginPath();
      ctx.arc(cx - unit * 0.02, cy - unit * 0.08, unit * 0.045, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (sym === A_SYMBOLS.WATERMELON) {
      ctx.save();
      const g = ctx.createLinearGradient(cx - unit * 0.2, cy - unit * 0.3, cx + unit * 0.2, cy + unit * 0.3);
      g.addColorStop(0, '#4ade80');
      g.addColorStop(0.5, '#15803d');
      g.addColorStop(1, '#064e3b');
      ctx.fillStyle = g;
      ctx.strokeStyle = '#052e16';
      ctx.lineWidth = Math.max(2, unit * 0.03);
      ctx.beginPath();
      ctx.arc(cx, cy - unit * 0.15, unit * 0.13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy + unit * 0.13, unit * 0.20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#e11d48';
      ctx.lineWidth = Math.max(3, unit * 0.04);
      ctx.beginPath();
      ctx.moveTo(cx - unit * 0.13, cy - unit * 0.04);
      ctx.lineTo(cx + unit * 0.13, cy - unit * 0.04);
      ctx.stroke();
      ctx.restore();
    } else if (sym === A_SYMBOLS.CHERRY) {
      ctx.save();
      ctx.translate(cx, cy);
      for (let i = 0; i < 5; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI * 2) / 5 - Math.PI / 2);
        const g = ctx.createLinearGradient(0, -unit * 0.05, 0, -unit * 0.33);
        g.addColorStop(0, '#fbcfe8');
        g.addColorStop(0.6, '#f472b6');
        g.addColorStop(1, '#be185d');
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

export class ATypeReelController {
  constructor(canvases) {
    this.canvases = canvases;
    this.ctxs = canvases.map((c) => c.getContext('2d'));
    this.positions = [0, 0, 0];
    this.spinning = [false, false, false];
    this.stoppedTopPos = [0, 0, 0];
    this.bounceOffsets = [0, 0, 0];
    this.bounceVels = [0, 0, 0];
    this.stopOrder = [];
    // 実機規定 79.7回転/分 = 27.9コマ/秒（1周 約0.753秒）
    this.speed = 27.9;
    this.flashLines = [];
    this.flashTimer = 0;
    this.currentFlag = null;
    this.pendingBonus = null;
    this.currentState = 'NORMAL';

    this.resize();
    this.render();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvases[0].getBoundingClientRect();
    const w = Math.max(80, Math.floor((rect.width || 110) * dpr));
    const h = Math.max(180, Math.floor((rect.height || 228) * dpr));
    this.cellW = w;
    this.cellH = Math.floor(h / VISIBLE_ROWS);
    for (const c of this.canvases) {
      c.width = w;
      c.height = h;
    }
    this.sprites = createASprites(this.cellW, this.cellH);
  }

  startSpin(flag, pendingBonus, state) {
    this.currentFlag = flag;
    this.pendingBonus = pendingBonus;
    this.currentState = state;
    this.spinning = [true, true, true];
    this.stoppedTopPos = [null, null, null];
    this.stopOrder = [];
    this.flashLines = [];
    this.flashTimer = 0;
  }

  stopReel(reelIdx) {
    if (!this.spinning[reelIdx]) return null;
    const pressedTopPos = Math.floor(this.positions[reelIdx]) % STRIP_LEN;
    const targetTopPos = chooseAStopPosition(
      reelIdx,
      pressedTopPos,
      this.currentFlag,
      this.pendingBonus,
      this.stopOrder,
      this.stoppedTopPos,
      this.currentState
    );
    const slip = (pressedTopPos - targetTopPos + STRIP_LEN) % STRIP_LEN;
    this.positions[reelIdx] = targetTopPos;
    this.stoppedTopPos[reelIdx] = targetTopPos;
    this.spinning[reelIdx] = false;
    this.stopOrder.push(reelIdx);
    this.bounceOffsets[reelIdx] = 10;
    this.bounceVels[reelIdx] = 0;

    const allStopped = this.spinning.every((s) => !s);
    if (allStopped) {
      this.detectLines();
    }

    return {
      reelIdx,
      slip,
      allStopped,
      stoppedTopPos: [...this.stoppedTopPos],
      symbols: getAWindow(reelIdx, targetTopPos),
    };
  }

  detectLines() {
    this.flashLines = [];
    for (const line of A_PAY_LINES) {
      const s0 = getASymbolAt(0, this.stoppedTopPos[0] + line.rows[0]);
      const s1 = getASymbolAt(1, this.stoppedTopPos[1] + line.rows[1]);
      const s2 = getASymbolAt(2, this.stoppedTopPos[2] + line.rows[2]);
      if (s0 === s1 && s1 === s2) {
        this.flashLines.push({ rows: line.rows, cherryOnly: false });
        this.flashTimer = 1.1;
      }
    }
    const leftWin = getAWindow(0, this.stoppedTopPos[0]);
    if (
      (leftWin[0] === A_SYMBOLS.CHERRY || leftWin[2] === A_SYMBOLS.CHERRY) &&
      (this.currentFlag === 'CHERRY' || this.currentFlag === 'CHERRY_BB' || this.currentFlag === 'CHERRY_RB')
    ) {
      const row = leftWin[0] === A_SYMBOLS.CHERRY ? 0 : 2;
      this.flashLines.push({ rows: [row, row, row], cherryOnly: true });
      this.flashTimer = 1.1;
    }
  }

  snapStopAll() {
    for (let i = 0; i < 3; i++) {
      if (this.spinning[i]) this.stopReel(i);
    }
  }

  update(dt) {
    let changed = false;
    for (let i = 0; i < 3; i++) {
      if (this.spinning[i]) {
        this.positions[i] = (this.positions[i] - this.speed * dt + STRIP_LEN * 10) % STRIP_LEN;
        changed = true;
      } else if (Math.abs(this.bounceOffsets[i]) > 0.2 || Math.abs(this.bounceVels[i]) > 0.2) {
        const acc = -280 * this.bounceOffsets[i] - 18 * this.bounceVels[i];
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
    if (changed) this.render();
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

      for (let row = -1; row <= VISIBLE_ROWS; row++) {
        const sym = getASymbolAt(i, baseIdx + row);
        const sprite = this.sprites[sym];
        if (sprite) ctx.drawImage(sprite, 0, Math.round(row * this.cellH + yOffset), this.cellW, this.cellH);
      }

      if (this.spinning[i]) {
        ctx.fillStyle = 'rgba(255, 250, 245, 0.16)';
        ctx.fillRect(0, 0, w, h);
      }

      if (this.flashTimer > 0 && Math.floor(this.flashTimer * 12) % 2 === 0) {
        for (const fl of this.flashLines) {
          if (fl.cherryOnly && i !== 0) continue;
          const r = fl.rows[i];
          ctx.strokeStyle = '#f472b6';
          ctx.lineWidth = 6;
          ctx.strokeRect(3, r * this.cellH + 3, w - 6, this.cellH - 6);
          ctx.fillStyle = 'rgba(244, 114, 182, 0.22)';
          ctx.fillRect(0, r * this.cellH, w, this.cellH);
        }
      }

      const topShadow = ctx.createLinearGradient(0, 0, 0, h * 0.2);
      topShadow.addColorStop(0, 'rgba(0,0,0,0.55)');
      topShadow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = topShadow;
      ctx.fillRect(0, 0, w, h * 0.2);

      const botShadow = ctx.createLinearGradient(0, h * 0.8, 0, h);
      botShadow.addColorStop(0, 'rgba(0,0,0,0)');
      botShadow.addColorStop(1, 'rgba(0,0,0,0.55)');
      ctx.fillStyle = botShadow;
      ctx.fillRect(0, h * 0.8, w, h * 0.2);
    }
  }
}
