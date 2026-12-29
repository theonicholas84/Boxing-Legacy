export const settings = {
  effects: 65,
  crowd: 30,
  shake: true,
  ...JSON.parse(localStorage.getItem("bl.options") || "{}"),
};
let ctx: AudioContext, noise: AudioBuffer, cheer: AudioBuffer;
const crowd = fetch("/crowd.wav")
  .then((r) => r.arrayBuffer())
  .catch(() => null);
export function unlock() {
  if (!ctx) {
    ctx = new AudioContext();
    void crowd.then(async (data) => {
      if (data) cheer = await ctx.decodeAudioData(data);
    });
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    let a = noise.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") void ctx.resume();
}
export function sound(id: string) {
  if (!ctx) return;
  if (id === "Crowd" && cheer) {
    let src = ctx.createBufferSource(),
      volume = ctx.createGain();
    volume.gain.value = settings.crowd / 100;
    src.buffer = cheer;
    src.connect(volume).connect(ctx.destination);
    src.start();
    return;
  }
  function play(
    freq: number,
    end: number,
    duration: number,
    gain: number,
    delay = 0,
  ) {
    const t = ctx.currentTime + delay,
      g = ctx.createGain();
    g.connect(ctx.destination);
    g.gain.setValueAtTime(
      (gain * settings[id === "Crowd" ? "crowd" : "effects"]) / 100,
      t,
    );
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    if (freq) {
      let osc = ctx.createOscillator();
      osc.frequency.value = freq;
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(end, t + duration);
      osc.connect(g);
      osc.start(t);
      osc.stop(t + duration);
    } else {
      let n = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter();
      n.buffer = noise;
      filter.frequency.value = end;
      n.connect(filter).connect(g);
      n.start(t);
      n.stop(t + duration);
    }
  }
  if (id === "Crowd")
    for (let i = 0; i < 6; i++) play(0, 1100 + i * 120, 0.96, 0.23, 0.14 * i);
  else if (id === "Bell" || id === "Win")
    for (let f of [820, 1253, 2075]) {
      play(f, f, 1, 0.16);
      if (id === "Win") play(f, f, 1, 0.15, 0.29);
    }
  else if (id === "Menu") play(390, 860, 0.09, 0.25);
  else if (["Miss", "Dodge"].includes(id)) play(0, 900, 0.21, 0.32);
  else {
    play(170, 40, 0.18, 0.7);
    play(0, id === "Block" ? 590 : 3900, 0.12, 0.52);
  }
}
