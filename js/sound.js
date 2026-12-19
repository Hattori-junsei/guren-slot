// 『紅蓮ノ刻』 Web Audio API 効果音シンセ（素材不要・著作権フリー）
export class SoundManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(muted) {
    this.muted = muted;
  }

  tone(freq, dur, type = 'triangle', vol = 0.12, delay = 0, endFreq = null) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
    }
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  }

  playLever() {
    this.unlock();
    this.tone(180, 0.06, 'sawtooth', 0.08, 0, 90);
    this.tone(620, 0.05, 'triangle', 0.06, 0.01, 420);
  }

  playStop() {
    this.tone(240, 0.05, 'square', 0.07, 0, 80);
  }

  playReplay() {
    this.tone(587, 0.09, 'sine', 0.11, 0);
    this.tone(784, 0.12, 'sine', 0.11, 0.07);
  }

  playBell() {
    this.tone(880, 0.07, 'triangle', 0.10, 0);
    this.tone(1174, 0.09, 'triangle', 0.10, 0.05);
    this.tone(1568, 0.12, 'triangle', 0.08, 0.10);
  }

  playRare() {
    // 和風・緊張感のある音
    this.tone(440, 0.12, 'sawtooth', 0.10, 0);
    this.tone(659, 0.12, 'sawtooth', 0.10, 0.08);
    this.tone(880, 0.25, 'triangle', 0.12, 0.16, 987);
  }

  playAtStart() {
    // ドン！和太鼓＋ファンファーレ
    this.tone(110, 0.35, 'sine', 0.25, 0, 48);
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, i) => {
      this.tone(n, 0.22, 'sawtooth', 0.10, 0.08 + i * 0.09);
    });
  }

  playSuperAtStart() {
    // 極・紅蓮ラッシュ（激熱ファンファーレ）
    this.tone(95, 0.5, 'sine', 0.28, 0, 40);
    const notes = [523, 622, 784, 932, 1046, 1244, 1568];
    notes.forEach((n, i) => {
      this.tone(n, 0.28, 'sawtooth', 0.11, 0.06 + i * 0.075);
    });
  }

  playAddGames(games) {
    const pitch = games >= 100 ? 1.35 : games >= 50 ? 1.2 : 1.0;
    this.tone(587 * pitch, 0.08, 'square', 0.10, 0);
    this.tone(880 * pitch, 0.14, 'sawtooth', 0.12, 0.06);
    if (games >= 50) {
      this.tone(1174 * pitch, 0.28, 'sawtooth', 0.12, 0.14);
    }
  }

  playFreeze() {
    // フリーズ用・長音降下＋衝撃
    this.tone(1200, 0.65, 'sine', 0.16, 0, 140);
    this.tone(75, 0.7, 'sawtooth', 0.20, 0.65, 38);
  }

  playComplete() {
    const notes = [523, 659, 784, 1046, 1318, 1568];
    notes.forEach((n, i) => {
      this.tone(n, 0.45, 'triangle', 0.12, i * 0.11);
    });
  }

  playGako() {
    // 「ガコッ！」＆「ペカッ！」風のAタイプ告知音
    this.unlock();
    this.tone(95, 0.16, 'sawtooth', 0.24, 0, 38);
    this.tone(1320, 0.18, 'triangle', 0.11, 0.02, 1760);
    this.tone(2093, 0.24, 'sine', 0.09, 0.05);
  }

  playReachEye() {
    this.tone(659, 0.10, 'triangle', 0.10, 0);
    this.tone(987, 0.14, 'triangle', 0.10, 0.08);
    this.tone(1318, 0.20, 'sine', 0.10, 0.16);
  }
}
