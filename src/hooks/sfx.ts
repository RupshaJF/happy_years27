// কোনো ফাইল ছাড়া Web Audio দিয়ে ছোট সাউন্ড ইফেক্ট
let ctx: AudioContext | null = null;
export const sfx = { muted: false };
const wake = () => { try { ctx ||= new AudioContext(); if (ctx.state !== 'running') void ctx.resume(); } catch { /* শব্দ ছাড়াই চলবে */ } };
addEventListener('pointerdown', wake);
addEventListener('keydown', wake);

function tone(from: number, to: number, at: number, length: number, volume: number, type: OscillatorType = 'sine') {
  if (!ctx || sfx.muted || ctx.state !== 'running') return;
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + length);
  g.gain.setValueAtTime(volume, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + length);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + length);
}
export const heartbeat = () => { tone(160, 60, 0, 0.18, 0.6, 'triangle'); tone(140, 55, 0.22, 0.2, 0.45, 'triangle'); };
export const chime = () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, i * 0.12, 1.4, 0.18));

// কাগজ আর মোমের সিলের শব্দ: ছেঁকে নেওয়া noise
function noise(at: number, length: number, volume: number, frequency: number, type: BiquadFilterType = 'bandpass') {
  if (!ctx || sfx.muted || ctx.state !== 'running') return;
  const t = ctx.currentTime + at, buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate), data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (Math.random() < 0.4 ? 1 : 0.25);
  const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), g = ctx.createGain();
  source.buffer = buffer;
  filter.type = type;
  filter.frequency.value = frequency;
  g.gain.setValueAtTime(0.001, t);
  g.gain.exponentialRampToValueAtTime(volume, t + length * 0.25);
  g.gain.exponentialRampToValueAtTime(0.001, t + length);
  source.connect(filter).connect(g).connect(ctx.destination);
  source.start(t);
}
export const crack = () => { noise(0, 0.09, 0.5, 2600, 'highpass'); noise(0.06, 0.12, 0.35, 1400); tone(220, 70, 0, 0.12, 0.35, 'triangle'); };
export const rustle = () => { noise(0, 0.35, 0.22, 3200); noise(0.22, 0.45, 0.16, 1800); };
