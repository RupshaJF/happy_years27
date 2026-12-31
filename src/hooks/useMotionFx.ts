import { useEffect, useState, type RefObject } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let lenis: Lenis | null = null;

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el);
  else el.scrollIntoView({ behavior: still() ? 'auto' : 'smooth' });
}

export function useSmoothScroll(on: boolean) {
  useEffect(() => {
    if (!on || still()) return;
    const smooth = (lenis = new Lenis({ lerp: 0.1 }));
    smooth.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => smooth.raf(time * 1000);
    gsap.ticker.add(tick);
    // dialog খোলা থাকলে পেছনে স্ক্রল বন্ধ
    const watch = new MutationObserver(() => (document.querySelector('dialog[open]') ? smooth.stop() : smooth.start()));
    watch.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['open'] });
    return () => { watch.disconnect(); gsap.ticker.remove(tick); smooth.destroy(); lenis = null; };
  }, [on]);
}

// প্রতিটা অধ্যায়ের নিজস্ব আগমন। বাংলা শুধু শব্দ ধরে ভাঙা হয়, অক্ষর ধরে নয়
export function useChapters(scope: RefObject<HTMLDivElement | null>, on: boolean) {
  useGSAP(() => {
    const root = scope.current;
    if (!on || !root || still()) return;
    const all = (s: string) => Array.from(root.querySelectorAll<HTMLElement>(s));
    const words = (el: HTMLElement) => SplitText.create(el, { type: 'words' }).words;
    const when = (trigger: Element | string, start = 'top 85%') => ({ trigger, start, once: true });

    gsap.from('.hero .moon', { y: 200, opacity: 0, duration: 2.4, delay: 0.4, ease: 'expo.out' }); // চাঁদ উদয়
    gsap.from(all('.hero h1, .hero p').flatMap(words), { y: 26, opacity: 0, duration: 1.2, delay: 1.6, stagger: 0.07, ease: 'expo.out' });
    gsap.from('.hero .cta', { opacity: 0, duration: 1, delay: 3 });
    all('#memories h2, #reasons h2').forEach((h) => gsap.from(words(h), { y: 30, opacity: 0, stagger: 0.07, duration: 0.9, ease: 'expo.out', scrollTrigger: when(h) }));
    all('.gallery > div').forEach((el, i, list) => gsap.from(el, { delay: (list.length - 1 - i) * 0.12, x: i % 2 ? 140 : -140, y: -90, rotation: i % 2 ? 22 : -22, scale: 1.25, opacity: 0, duration: 1, ease: 'back.out(1.3)', scrollTrigger: when(el, 'top 90%') })); // টেবিলে ছুড়ে রাখা
    all('.reason').forEach((el) => { // তারা জ্বলে ওঠা
      gsap.timeline({ scrollTrigger: when(el) })
        .from(el.querySelector('svg'), { scale: 0, rotation: -120, opacity: 0, duration: 1.1, ease: 'back.out(2.5)' })
        .from(el.querySelector('div'), { opacity: 0, x: 18, duration: 0.7, ease: 'expo.out' }, 0.25);
    });
    gsap.to('.curtain', { xPercent: (i: number) => (i ? 101 : -101), duration: 1.8, ease: 'expo.inOut', scrollTrigger: when('#finale', 'top 55%') }); // পর্দা সরে যাওয়া

    let timer = 0; // চিঠি খুললে পাতার উচ্চতা বদলায়
    const size = new ResizeObserver(() => { clearTimeout(timer); timer = window.setTimeout(() => ScrollTrigger.refresh(), 250); });
    size.observe(root);
    return () => { size.disconnect(); clearTimeout(timer); };
  }, { scope, dependencies: [on], revertOnUpdate: true });
}

export function useActiveSection(on: boolean) {
  const [active, setActive] = useState('home');
  useEffect(() => {
    if (!on) return;
    setActive('home');
    const watch = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }), { rootMargin: '-45% 0px -50% 0px' });
    ['home', 'letter', 'memories', 'countdown', 'reasons', 'finale'].forEach((id) => { const el = document.getElementById(id); if (el) watch.observe(el); });
    return () => watch.disconnect();
  }, [on]);
  return active;
}

// বাটনে ছোঁয়ার ripple; মাউস থাকলে magnetic hover
export function useButtonFx() {
  useEffect(() => {
    if (still()) return;
    const find = (e: Event) => (e.target as Element).closest?.<HTMLElement>('.btn');
    const down = (e: PointerEvent) => {
      const b = find(e);
      if (!b) return;
      const r = b.getBoundingClientRect(), s = document.createElement('span');
      s.className = 'ripple';
      s.style.left = `${e.clientX - r.left}px`;
      s.style.top = `${e.clientY - r.top}px`;
      s.onanimationend = () => s.remove();
      b.appendChild(s);
    };
    const move = (e: PointerEvent) => {
      const b = e.pointerType === 'mouse' && find(e);
      if (!b) return;
      const r = b.getBoundingClientRect();
      b.style.translate = `${(e.clientX - r.x - r.width / 2) * 0.15}px ${(e.clientY - r.y - r.height / 2) * 0.25}px`;
    };
    const out = (e: PointerEvent) => { const b = find(e); if (b && !b.contains(e.relatedTarget as Node)) b.style.translate = ''; };
    document.addEventListener('pointerdown', down);
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerout', out);
    return () => { document.removeEventListener('pointerdown', down); document.removeEventListener('pointermove', move); document.removeEventListener('pointerout', out); };
  }, []);
}
