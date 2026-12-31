export const settings = {
  effects: 65,
  crowd: 30,
  shake: true,
  difficulty: 1,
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
export function sound(id: string, gainFactor = 1) {
  if (!ctx) return;
  if (id === "Crowd" && cheer) {
    let src = ctx.createBufferSource(),
      volume = ctx.createGain();
    volume.gain.value = (settings.crowd / 100) * gainFactor;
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
  if (id === "Rise") {
    play(156, 264, 0.075, 0.18);
    return;
  }
  if (id === "Tie") {
    play(0, 370, 0.28, 0.35);
    return;
  }
  if (id === "Crowd")
    for (let i = 0; i < 6; i++) play(0, 1100 + i * 120, 0.96, 0.23, 0.14 * i);
  else if (id === "Bell" || id === "Win")
    for (let f of [746, 1152, 1725, 2360]) {
      play(f + 8, f, 1.3, 0.14);
      if (id === "Win") play(f, f, 1, 0.15, 0.29);
    }
  else if (id === "Perfect") {
    play(0, 1400, 0.36, 0.4);
    play(1280, 420, 0.3, 0.14);
  } else if (id === "Break") {
    play(0, 6700, 0.22, 0.64);
    play(240, 38, 0.26, 0.83);
  } else if (id === "Body") {
    play(124, 28, 0.22, 0.83);
    play(0, 870, 0.15, 0.43);
  } else if (id === "Menu") play(390, 860, 0.09, 0.25);
  else if (["Miss", "Dodge"].includes(id)) play(0, 900, 0.21, 0.32);
  else {
    play(170, 40, 0.18, 0.7);
    play(0, id === "Block" ? 590 : 3900, 0.12, 0.52);
  }
}
