import { useEffect } from 'react';

// ঝরা পাপড়ি: লেখা যেন না ঢাকে, তাই CSS এগুলোকে দুই ধারে রাখে
export function Petals() {
  return (
    <div className="petals" aria-hidden>
      {Array.from({ length: 14 }, (_, i) => <i key={i} style={{ animationDuration: `${9 + (i % 5) * 2}s`, animationDelay: `${-i * 1.7}s` }} />)}
    </div>
  );
}

// যেখানেই ছোঁবে, ছোট একটা হৃদয় ভেসে উঠবে
export function useTapHearts() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const pop = (e: MouseEvent) => {
      if (!e.detail) return; // কীবোর্ডের ক্লিকে কোনো জায়গা থাকে না
      const heart = document.createElement('span');
      heart.className = 'tap-heart';
      heart.textContent = '♥';
      heart.setAttribute('aria-hidden', 'true');
      heart.style.left = `${e.clientX - 7}px`;
      heart.style.top = `${e.clientY - 14}px`;
      heart.style.setProperty('--dx', `${Math.round(Math.random() * 60 - 30)}px`);
      heart.onanimationend = () => heart.remove();
      document.body.appendChild(heart);
    };
    addEventListener('click', pop);
    return () => removeEventListener('click', pop);
  }, []);
}
