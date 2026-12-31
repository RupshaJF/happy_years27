import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Volume2, VolumeX } from 'lucide-react';
import Moon from '../components/Moon';
import { content } from '../data/siteContent';
import { chime, heartbeat, sfx } from '../hooks/sfx';

type Actions = { onClose: () => void; onReplay: () => void; onLetter: () => void };
const colors = ['#D6B779', '#ffe9b8', '#f2a7bd', '#fff8e2'];

// Intro-র মতো: নাম লুকানো canvas-এ লিখে সেখান থেকে কণার ঠিকানা নেওয়া
function namePoints(w: number, h: number, y: number) {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', { willReadFrequently: true })!;
  const parts = w < 700 ? content.herName.split(' ') : [content.herName];
  const max = Math.min(w, h * 0.7) * (parts.length > 1 ? 0.34 : 0.3);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  parts.forEach((s, i) => {
    c.font = `400 ${max}px "Great Vibes", cursive`;
    const f = max * Math.min(1, (w * 0.78) / c.measureText(s).width);
    c.font = `400 ${f}px "Great Vibes", cursive`;
    c.fillText(s, w / 2, y + (i - (parts.length - 1) / 2) * f * 0.85);
  });
  const data = c.getImageData(0, 0, w, h).data, points: [number, number][] = [];
  for (let py = 0; py < h; py += 3) for (let px = 0; px < w; px += 3) if (data[(py * w + px) * 4 + 3] > 128) points.push([px, py]);
  return points;
}

function Party({ onClose, onReplay, onLetter }: Actions) {
  const sky = useRef<HTMLCanvasElement>(null);
  const paper = useRef<HTMLCanvasElement>(null);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    chime();
    try { navigator.vibrate?.([200, 100, 200, 100, 400]); } catch { /* iPhone-এ নেই */ }
    const canvas = sky.current, ctx = canvas?.getContext('2d');
    if (still || !canvas || !ctx || !paper.current) return;
    const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = w * d; canvas.height = h * d; ctx.scale(d, d);
    const radius = Math.min(w, h) * 0.22, cy = h * 0.32;
    const weak = (navigator.hardwareConcurrency || 4) <= 4;
    const dust = Array.from({ length: weak ? 1300 : 2200 }, (_, n) => {
      const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * radius, v = 2 + Math.random() * 7;
      return { x: w / 2 + Math.cos(a) * r, y: cy + Math.sin(a) * r, vx: Math.cos(a) * v, vy: Math.sin(a) * v, k: 0.04 + Math.random() * 0.06, c: colors[n % 4] };
    });
    let name: [number, number][] = [];
    let sparks: { x: number; y: number; vx: number; vy: number; life: number; c: string }[] = [];
    let raf = 0, start = 0, last = 0, next = 900;
    document.fonts.load('80px "Great Vibes"', content.herName).catch(() => {}).then(() => { name = namePoints(w, h, cy); });

    const frame = (now: number) => {
      start ||= now; last ||= now;
      const t = now - start, s = Math.min(3, (now - last) / 16.7);
      last = now;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,.3)';
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
      if (t < 700) { // পূর্ণ চাঁদ
        ctx.fillStyle = '#f6e3ae'; ctx.shadowColor = '#D6B779'; ctx.shadowBlur = 30;
        ctx.beginPath(); ctx.arc(w / 2, cy, radius, 0, 6.283); ctx.fill();
        ctx.shadowBlur = 0;
      } else dust.forEach((p, n) => { // সোনার ধুলো → নাম
        const q = t > 2400 ? name[Math.floor((n * name.length) / dust.length)] : undefined;
        if (q) { const k = 1 - (1 - p.k) ** s; p.x += (q[0] - p.x) * k; p.y += (q[1] - p.y) * k; }
        else { p.x += p.vx * s; p.y += p.vy * s; p.vx *= 0.96 ** s; p.vy = p.vy * 0.96 ** s + 0.03 * s; }
        ctx.fillStyle = p.c;
        ctx.fillRect(p.x + Math.sin(now / 300 + n) * 0.6, p.y + Math.cos(now / 300 + n) * 0.6, 1.8, 1.8);
      });
      if (t > next && t < 30000) { // আতশবাজি
        next = t + 700;
        const x = w * (0.12 + Math.random() * 0.76), y = h * (0.08 + Math.random() * 0.34), c = colors[Math.floor(Math.random() * 4)];
        for (let i = 0; i < 46; i++) {
          const a = (i * 6.283) / 46, v = 1.5 + Math.random() * 2.6;
          sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 60 + Math.random() * 20, c });
        }
      }
      ctx.globalCompositeOperation = 'lighter';
      sparks = sparks.filter((p) => (p.life -= s) > 0);
      sparks.forEach((p) => {
        p.x += p.vx * s; p.y += p.vy * s; p.vy += 0.035 * s; p.vx *= 0.985 ** s;
        ctx.globalAlpha = Math.min(1, p.life / 40); ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, 2.4, 2.4);
      });
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const fire = confetti.create(paper.current, { resize: true });
    const burst = () => [[0, 60], [1, 120]].forEach(([x, angle]) => fire({ particleCount: weak ? 40 : 70, angle, spread: 65, startVelocity: 48, origin: { x, y: 0.8 }, colors }));
    const timers = [setTimeout(burst, 1200), setTimeout(burst, 3800)];
    return () => { cancelAnimationFrame(raf); timers.forEach(clearTimeout); fire.reset(); };
  }, []);

  return (
    <>
      <canvas ref={sky} />
      <canvas ref={paper} />
      <div className="party-text">
        {still && <><Moon phase={1} /><p className="signature">{content.herName}</p></>}
        <h2 className="bloom">{content.heading}</h2>
      </div>
      <div className="party-actions">
        {content.midnightLetter.length > 0 && <button className="btn" onClick={onLetter}>{content.midnightLetterLabel}</button>}
        <button className="btn" onClick={onReplay}>{content.replayLabel}</button>
        <button className="textlink" onClick={onClose}>{content.closeLabel}</button>
      </div>
    </>
  );
}

export default function Midnight({ left, ...actions }: Actions & { left: number }) {
  const box = useRef<HTMLDialogElement>(null);
  const [muted, setMuted] = useState(sfx.muted);
  const counting = left > 0;
  useEffect(() => {
    document.querySelectorAll<HTMLDialogElement>('dialog[open]').forEach((d) => d.close()); // lightbox খোলা থাকলে বন্ধ
    dispatchEvent(new Event('midnight')); // চিঠি পড়া চললে থামবে
  }, []);
  useEffect(() => { if (!box.current?.open) box.current?.showModal(); }, [counting]);
  useEffect(() => { if (left > 0) heartbeat(); }, [left]);
  return (
    <dialog ref={box} className="midnight" aria-label={content.heading} onCancel={(e) => { e.preventDefault(); if (!counting) actions.onClose(); }}>
      <button className="icon sound" aria-label={content.muteLabel} aria-pressed={muted} onClick={() => { sfx.muted = !muted; setMuted(!muted); }}>
        {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
      </button>
      {counting ? <div className="count" key={left}><i /><b>{left}</b></div> : <Party {...actions} />}
    </dialog>
  );
}
