import { useEffect, useRef } from 'react';

type Spark = { x: number; y: number; vx: number; vy: number; life: number; color: string };
const colors = ['#D6B779', '#ffe9b8', '#f2a7bd', '#fff8e2'];

// শেষ পাতার আকাশ: নিজে থেকে আতশবাজি ফোটে, ছুঁলে হৃদয় ফোটে
export default function FireworksCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current, ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let sparks: Spark[] = [];
    let raf = 0, last = 0, next = 0, w = 0, h = 0;

    const resize = () => {
      const d = Math.min(devicePixelRatio || 1, 1.5);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * d; canvas.height = h * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    const burst = (x: number, y: number, heart: boolean) => {
      const color = heart ? '#f2a7bd' : colors[Math.floor(Math.random() * colors.length)];
      for (let i = 0; i < 44; i++) {
        const a = (i / 44) * Math.PI * 2, v = 1.2 + Math.random() * 2.4;
        const vx = heart ? (16 * Math.sin(a) ** 3) / 6 : Math.cos(a) * v;
        const vy = heart ? -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 6 : Math.sin(a) * v;
        sparks.push({ x, y, vx, vy, life: 60 + Math.random() * 20, color });
      }
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const s = Math.min(3, (now - (last || now)) / 16.7);
      last = now;
      ctx.globalCompositeOperation = 'destination-out'; // পেছনের আকাশ দেখা যায়, শুধু লেজ মিলিয়ে যায়
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(0,0,0,.25)';
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      if (now > next) {
        next = now + 1100;
        burst(w * (0.12 + Math.random() * 0.76), h * (0.08 + Math.random() * 0.35), false);
      }
      sparks = sparks.filter((p) => (p.life -= s) > 0);
      for (const p of sparks) {
        p.x += p.vx * s; p.y += p.vy * s; p.vx *= 0.96 ** s; p.vy = p.vy * 0.96 ** s + 0.02 * s;
        ctx.globalAlpha = Math.min(1, p.life / 35);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, 2.4, 2.4);
      }
    };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; last = 0; };
    const watch = new IntersectionObserver(([entry]) => { // চোখের সামনে থাকলেই চলবে
      if (!entry.isIntersecting) stop();
      else if (!raf) raf = requestAnimationFrame(frame);
    });
    const size = new ResizeObserver(resize);
    const tap = (e: MouseEvent) => {
      const r = canvas.getBoundingClientRect();
      burst(e.clientX - r.left, e.clientY - r.top, true);
    };
    resize();
    size.observe(canvas);
    watch.observe(canvas);
    canvas.addEventListener('click', tap);
    return () => { stop(); watch.disconnect(); size.disconnect(); canvas.removeEventListener('click', tap); };
  }, []);

  return <canvas ref={ref} className="fireworks" aria-hidden />;
}
