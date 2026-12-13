export type SfxName =
  | 'dice_roll'
  | 'pawn_move'
  | 'vettudhal'
  | 'jodu_merge'
  | 'pazhuthal'
  | 'ui_click'
  | 'victory';

const SFX_PATHS: Record<SfxName, string> = {
  dice_roll: 'assets/audio/dice_roll.wav',
  pawn_move: 'assets/audio/pawn_move.wav',
  vettudhal: 'assets/audio/vettudhal.wav',
  jodu_merge: 'assets/audio/jodu_merge.wav',
  pazhuthal: 'assets/audio/pazhuthal.wav',
  ui_click: 'assets/audio/ui_click.wav',
  victory: 'assets/audio/victory.wav',
};

export class AudioManager {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SfxName, AudioBuffer>();
  private bgmEl: HTMLAudioElement | null = null;
  private unlocked = false;
  public muted = false;

  public unlock(): void {
    if (this.unlocked) return;
    this.unlocked = true;

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        this.preloadSfx();
      }
    } catch {
      // ignore audio context errors in headless environments
    }

    try {
      this.bgmEl = new Audio('assets/audio/bgm_royal.mp3');
      this.bgmEl.loop = true;
      this.bgmEl.volume = 0.24;
      if (!this.muted) {
        this.bgmEl.play().catch(() => {});
      }
    } catch {
      // ignore
    }
  }

  private async preloadSfx(): Promise<void> {
    if (!this.ctx) return;
    const entries = Object.entries(SFX_PATHS) as Array<[SfxName, string]>;
    for (const [name, url] of entries) {
      try {
        const res = await fetch(url);
        if (!res.ok) continue;
        const arr = await res.arrayBuffer();
        const buf = await this.ctx.decodeAudioData(arr);
        this.buffers.set(name, buf);
      } catch {
        // ignore decode failures
      }
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.bgmEl) {
      if (muted) {
        this.bgmEl.pause();
      } else if (this.unlocked) {
        this.bgmEl.play().catch(() => {});
      }
    }
  }

  public play(name: SfxName, volume = 0.7): void {
    if (this.muted || !this.unlocked || !this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    const buf = this.buffers.get(name);
    if (!buf) return;
    try {
      const src = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      src.buffer = buf;
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(0);
    } catch {
      // ignore
    }
  }
}
