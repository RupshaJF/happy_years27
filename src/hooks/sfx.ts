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
