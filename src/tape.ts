import type { Bout } from "./engine.ts";
// Ring buffer of actual canvas frames. Replay never advances combat or payouts.
export class Tape {
  frames: HTMLCanvasElement[] = [];
  index = 0;
  length = 0;
  delay = 0;
  reset() {
    this.index = this.length = this.delay = 0;
  }
  record(canvas: HTMLCanvasElement, b: Bout, dt: number) {
    if (b.phase !== "fight" && !(b.phase === "down" && b.clock < 0.52)) return;
    if ((this.delay -= dt) > 0) return;
    this.delay = 65;
    let f = this.frames[this.index];
    if (!f) {
      f = document.createElement("canvas");
      f.width = 480;
      f.height = 270;
      this.frames.push(f);
    }
    f.getContext("2d")!.drawImage(canvas, 0, 0);
    this.index = (this.index + 1) % 30;
    this.length = Math.min(30, this.length + 1);
  }
  show(canvas: HTMLCanvasElement, active: () => boolean, done: () => void) {
    const ctx = canvas.getContext("2d")!;
    // Use the first presentation timestamp, even when a queued RAF predates the click.
    let start: number | undefined;
    const draw = (now: number) => {
      if (!active()) return;
      start ??= now;
      const i = Math.max(0, Math.floor((now - start) / 108));
      if (i >= this.length) {
        done();
        return;
      }
      ctx.drawImage(
        this.frames[(this.index + 30 - this.length + i) % 30],
        0,
        0,
      );
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }
}
