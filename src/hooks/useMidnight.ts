import { useEffect, useRef, useState } from 'react';
import { content } from '../data/siteContent';

// before → last10 → after; ট্যাব আবার সামনে এলে সময় নতুন করে হিসাব হয়
export function useMidnight(active: boolean, test: boolean) {
  const target = useRef(0);
  const [left, setLeft] = useState(-1);
  useEffect(() => {
    if (!active) return;
    target.current ||= test ? Date.now() + 15000 : Date.parse(content.countdownTarget);
    const tick = () => setLeft(Math.max(0, Math.ceil((target.current - Date.now()) / 1000)));
    tick();
    const id = setInterval(tick, 200);
    document.addEventListener('visibilitychange', tick);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', tick); };
  }, [active, test]);
  const state: 'idle' | 'before' | 'last10' | 'after' = left < 0 ? 'idle' : left === 0 ? 'after' : left <= 10 ? 'last10' : 'before';
  const phase = left < 0 ? 0.06 : Math.min(1, Math.max(0.06, 1 - left / (test ? 15 : 86400)));
  return { left: Math.max(0, left), state, phase };
}
